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
        for rid, article in articles.items():

            def put(tx, rid=rid, article=article):
                # A whole immutable revision becomes visible atomically in Neo4j.
                if tx.run(
                    "MATCH (n:ECGRevision:ECGEdu {key:$key}) RETURN n.key",
                    key=self.scope + "/" + rid,
                ).single():
                    return
                entities = [
                    {"id": e.id, "name": e.name, "kind": e.kind}
                    for e in article.entities
                ]
                tx.run(
                    """UNWIND $entities AS e
                    MERGE (n:ECGEdu {key:$ns+'/entity/'+e.id}) SET n:ECGConcept,n.id=e.id,n.name=e.name,n.kind=e.kind""",
                    entities=entities,
                    ns=self.scope,
                ).consume()
                for n, p in enumerate(article.passages, 1):
                    pid = f"{rid}.{n}"
                    tx.run(
                        """MERGE (p:ECGEdu {key:$ns+'/passage/'+$pid})
                        SET p:ECGPassage,p.id=$pid,p.rev=$rid
                        WITH p UNWIND $ids AS id MATCH (e:ECGEdu {key:$ns+'/entity/'+id})
                        MERGE (p)-[:MENTIONS]->(e)""",
                        ns=self.scope,
                        pid=pid,
                        rid=rid,
                        ids=p.entities,
                    ).consume()
                    for idx, rel in enumerate(p.relations):
                        tx.run(
                            """MATCH (s:ECGEdu {key:$ns+'/entity/'+$subject}),
                            (t:ECGEdu {key:$ns+'/entity/'+$object}),
                            (p:ECGEdu {key:$ns+'/passage/'+$pid})
                            MERGE (f:ECGEdu {key:$ns+'/fact/'+$pid+'/'+$idx})
                            SET f:ECGFact,f.predicate=$predicate,f.rev=$rid
                            MERGE (s)-[:SUBJECT_OF]->(f) MERGE (f)-[:OBJECT]->(t)
                            MERGE (f)-[:SUPPORTED_BY]->(p)""",
                            ns=self.scope,
                            pid=pid,
                            rid=rid,
                            idx=str(idx),
                            **rel.model_dump(),
                        ).consume()
                tx.run(
                    "MERGE (r:ECGEdu {key:$key}) SET r:ECGRevision,r.scope=$ns,r.id=$rid",
                    key=self.scope + "/" + rid,
                    ns=self.scope,
                    rid=rid,
                ).consume()

            self.run(put, True)

    def retrieve(self, anchors, revisions, limit):
        def read(tx):
            synced = tx.run(
                """MATCH (r:ECGRevision {scope:$ns}) WHERE r.id IN $revs
                            RETURN count(r) AS n""",
                ns=self.scope,
                revs=revisions,
            ).single()["n"]
            if synced != len(revisions):
                raise GraphUnavailable("图谱尚未同步当前资料版本")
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
                    MATCH (s:ECGConcept)-[:SUBJECT_OF]->(f)-[:OBJECT]->(t:ECGConcept)
                    RETURN p, 1 AS hops, {from:s.id, predicate:f.predicate, to:t.id,
                        support:support.id} AS via
                }
                RETURN p.id AS id,min(hops) AS hops,count(DISTINCT start) AS coverage,
                    collect(DISTINCT via) AS paths
                ORDER BY coverage DESC,hops,id LIMIT $cap""",
                ns=self.scope,
                ids=anchors,
                revs=revisions,
                cap=limit,
            ).data()

        return self.run(read)
