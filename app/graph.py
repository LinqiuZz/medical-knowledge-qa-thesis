"""Revision-scoped Neo4j projection. SQLite decides which snapshots are visible."""

import os

from neo4j import GraphDatabase
from neo4j.exceptions import DriverError, Neo4jError


class GraphUnavailable(Exception):
    pass


class KnowledgeGraph:
    def __init__(self):
        self.scope = os.getenv("ECG_GRAPH_SCOPE", "ecg-education-v1")
        self.db = os.getenv("NEO4J_DATABASE", "neo4j")
        uri = os.getenv("NEO4J_URI")
        self.driver = (
            GraphDatabase.driver(
                uri,
                auth=(
                    os.getenv("NEO4J_USER", "neo4j"),
                    os.getenv("NEO4J_PASSWORD", ""),
                ),
                connection_timeout=3,
                connection_acquisition_timeout=5,
                max_transaction_retry_time=2,
            )
            if uri
            else None
        )

    def run(self, work, write=False):
        if not self.driver:
            raise GraphUnavailable("Neo4j 未配置")
        try:
            with self.driver.session(database=self.db) as session:
                return (session.execute_write if write else session.execute_read)(work)
        except (DriverError, Neo4jError, OSError) as ex:
            raise GraphUnavailable("Neo4j 连接、权限或查询失败") from ex

    def close(self):
        if self.driver:
            self.driver.close()

    def prepare(self):
        self.run(
            lambda tx: tx.run(
                "CREATE CONSTRAINT ecg_edu_key IF NOT EXISTS FOR (n:ECGEdu) REQUIRE n.key IS UNIQUE"
            ).consume(),
            True,
        )

    def sync(self, articles):
        self.prepare()

        rows = list(articles.items())
        for start in range(0, len(rows), 100):
            batch = dict(rows[start : start + 100])
            self.run(lambda tx, batch=batch: self._sync_batch(tx, batch), True)

    def _sync_batch(self, tx, batch):
        # One transactional batch. Mark revisions ready only after writing all supports.
        known = {
            row["id"]
            for row in tx.run(
                """UNWIND $ids AS rid MATCH (n:ECGEdu:ECGRevision {key:$ns+'/'+rid})
            RETURN n.id AS id""",
                ns=self.scope,
                ids=list(batch),
            )
        }
        fresh = {rid: a for rid, a in batch.items() if rid not in known}
        if not fresh:
            return
        entities = {}
        passages = []
        facts = []
        for rid, article in fresh.items():
            for e in article.entities:
                entities[e.id] = {"id": e.id, "name": e.name, "kind": e.kind}
            for n, p in enumerate(article.passages, 1):
                pid = f"{rid}.{n}"
                passages.append(
                    {
                        "id": pid,
                        "rev": rid,
                        "sort": f"{article.source}:{n:04d}",
                        "ids": p.entities,
                    }
                )
                for idx, rel in enumerate(p.relations):
                    facts.append(
                        {
                            "key": f"{pid}/{idx}",
                            "pid": pid,
                            "rev": rid,
                            **rel.model_dump(),
                        }
                    )
        tx.run(
            """UNWIND $entities AS e
           MERGE (n:ECGEdu {key:$ns+'/entity/'+e.id})
           SET n:ECGConcept,n.id=e.id,n.name=e.name,n.kind=e.kind""",
            entities=list(entities.values()),
            ns=self.scope,
        ).consume()
        tx.run(
            """UNWIND $passages AS row
           MERGE (p:ECGEdu {key:$ns+'/passage/'+row.id})
           SET p:ECGPassage,p.id=row.id,p.rev=row.rev,p.sort=row.sort,p.primary=row.ids[0]
           WITH p,row UNWIND row.ids AS id MATCH (e:ECGEdu {key:$ns+'/entity/'+id})
           MERGE (p)-[:MENTIONS]->(e)""",
            passages=passages,
            ns=self.scope,
        ).consume()
        count = tx.run(
            """UNWIND $facts AS row
           MATCH (s:ECGEdu {key:$ns+'/entity/'+row.subject}),
                 (t:ECGEdu {key:$ns+'/entity/'+row.object}),
                 (p:ECGEdu {key:$ns+'/passage/'+row.pid})
           MERGE (f:ECGEdu {key:$ns+'/fact/'+row.key})
           SET f:ECGFact,f.predicate=row.predicate,f.rev=row.rev
           MERGE (s)-[:SUBJECT_OF]->(f) MERGE (f)-[:OBJECT]->(t)
           MERGE (f)-[:SUPPORTED_BY]->(p)
           RETURN count(f) AS n""",
            facts=facts,
            ns=self.scope,
        ).single()["n"]
        if count != len(facts):
            raise GraphUnavailable("图谱缺少支撑段落或实体")
        tx.run(
            """UNWIND $ids AS rid
             MERGE (r:ECGEdu {key:$ns+'/'+rid})
             SET r:ECGRevision,r.scope=$ns,r.id=rid""",
            ns=self.scope,
            ids=list(fresh),
        ).consume()

    def _require_revisions(self, tx, revisions):
        synced = tx.run(
            """MATCH (r:ECGRevision {scope:$ns}) WHERE r.id IN $revs
                        RETURN count(r) AS n""",
            ns=self.scope,
            revs=revisions,
        ).single()["n"]
        if synced != len(revisions):
            raise GraphUnavailable("图谱尚未同步当前资料版本")

    def synced_revisions(self, revisions):
        """Return the subset of revision IDs already materialized in Neo4j."""
        revs = list(dict.fromkeys(str(rid) for rid in revisions))
        if not revs:
            # Even with an empty active publication set, verify Neo4j connectivity
            # so outages are never misreported as ready.
            self.run(lambda tx: tx.run("RETURN 1").consume())
            return set()
        return self.run(
            lambda tx: {
                row["id"]
                for row in tx.run(
                    """MATCH (r:ECGRevision {scope:$ns}) WHERE r.id IN $revs
                       RETURN r.id AS id""",
                    ns=self.scope,
                    revs=revs,
                )
            }
        )

    def neighborhood(self, anchors, revisions, limit):
        """One frontier of incident facts, never inferred co-occurrences."""

        def read(tx):
            self._require_revisions(tx, revisions)
            return tx.run(
                """UNWIND $ids AS id
                MATCH (start:ECGEdu {key:$ns+'/entity/'+id})-[:SUBJECT_OF|OBJECT]-(f:ECGFact)
                WHERE f.rev IN $revs
                WITH DISTINCT f
                MATCH (s:ECGConcept)-[:SUBJECT_OF]->(f)-[:OBJECT]->(t:ECGConcept),
                      (f)-[:SUPPORTED_BY]->(p:ECGPassage)
                WHERE p.rev = f.rev
                RETURN DISTINCT s.id AS src, f.predicate AS predicate, t.id AS dst, p.id AS support
                ORDER BY src, predicate, dst, support LIMIT $cap""",
                ids=anchors,
                ns=self.scope,
                revs=revisions,
                cap=limit,
            ).data()

        return self.run(read)

    def retrieve(self, anchors, revisions, limit):
        def read(tx):
            self._require_revisions(tx, revisions)
            return tx.run(
                """UNWIND $ids AS id
                MATCH (start:ECGEdu {key:$ns+'/entity/'+id})
                CALL (start) {
                    MATCH (start)<-[:MENTIONS]-(p:ECGPassage) WHERE p.rev IN $revs
                    RETURN p, 0 AS hops, null AS via
                    UNION ALL
                    MATCH (start)-[:SUBJECT_OF|OBJECT]-(f:ECGFact)-[:SUBJECT_OF|OBJECT]-(other:ECGConcept)
                    WHERE f.rev IN $revs AND other<>start
                    MATCH (other)<-[:MENTIONS]-(p:ECGPassage) WHERE p.rev IN $revs
                    MATCH (f)-[:SUPPORTED_BY]->(support:ECGPassage)
                    WHERE support.rev = f.rev
                    MATCH (s:ECGConcept)-[:SUBJECT_OF]->(f)-[:OBJECT]->(t:ECGConcept)
                    RETURN p, 1 AS hops, {from:s.id, predicate:f.predicate, to:t.id,
                        support:support.id} AS via
                }
                RETURN p.id AS id,min(hops) AS hops,count(DISTINCT start) AS coverage,
                    collect(DISTINCT via) AS paths, max(CASE WHEN p.primary IN $ids THEN 1 ELSE 0 END) AS primaryMatch, min(p.sort) AS sortKey
                ORDER BY coverage DESC,hops,primaryMatch DESC,sortKey,id LIMIT $cap""",
                ns=self.scope,
                ids=anchors,
                revs=revisions,
                cap=limit,
            ).data()

        return self.run(read)


def revision_sync_status(graph) -> str:
    """Classify whether ``graph`` can verify materialized revision IDs.

    ``supported`` means ``synced_revisions`` can be queried, either through a
    custom adapter method or a configured :class:`KnowledgeGraph` driver;
    ``not_configured`` is the default implementation without a driver, and
    ``unsupported`` is an adapter that does not expose the capability."""
    if not hasattr(graph, "synced_revisions"):
        return "unsupported"
    is_default = (
        getattr(type(graph), "synced_revisions", None)
        is KnowledgeGraph.synced_revisions
        and "synced_revisions" not in getattr(graph, "__dict__", {})
    )
    if not is_default:
        return "supported"
    driver = getattr(graph, "driver", None)
    if driver is None:
        return "not_configured"
    return "supported" if hasattr(driver, "session") else "unsupported"


def can_verify_revisions(graph) -> bool:
    """Single capability predicate for publication, jobs and availability."""
    return revision_sync_status(graph) == "supported"
