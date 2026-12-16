import os
from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    HttpUrl,
    PrivateAttr,
    StringConstraints,
    model_validator,
)

Key = Annotated[
    str, StringConstraints(strip_whitespace=True, pattern=r"^[a-zA-Z0-9_-]{1,64}$")
]
Short = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=160)
]
Text = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1600)
]
Mode = Literal["auto", "rag", "sag"]


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Entity(Model):
    id: Key
    name: Short
    kind: Short
    aliases: list[Short] = Field(default_factory=list, max_length=20)


class Relation(Model):
    subject: Key
    predicate: Short
    object: Key


class Passage(Model):
    misconception: Text | None = None
    section: Short
    excerpt: Text
    summary: Text
    terms: list[Short] = Field(min_length=1, max_length=24)
    entities: list[Key] = Field(min_length=1, max_length=24)
    relations: list[Relation] = Field(default_factory=list, max_length=32)
    kind: Literal["definition", "comparison", "procedure", "context", "limitation"] = (
        "context"
    )


class Article(Model):
    source: Key
    title: Short
    publisher: Short
    url: HttpUrl
    entities: list[Entity] = Field(min_length=1, max_length=100)
    passages: list[Passage] = Field(min_length=1, max_length=200)

    @model_validator(mode="after")
    def check_references(self):
        ids = {e.id for e in self.entities}
        if len(ids) != len(self.entities):
            raise ValueError("文中实体编号重复")
        for p in self.passages:
            linked = set(p.entities)
            if not linked <= ids or any(
                {r.subject, r.object} - linked for r in p.relations
            ):
                raise ValueError("段落或关系引用了未声明的实体")
        return self


class Draft(Model):
    base_revision: str | None = None
    article: Article


class Review(Model):
    decision: Literal["approved", "rejected"]
    note: Text


class Question(Model):
    _plan: dict = PrivateAttr(default_factory=dict)
    question: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)
    ]
    mode: Mode = "auto"
    decision: Literal["local", "jev"] = Field(
        default_factory=lambda: "jev" if os.getenv("ECG_ONLINE") == "1" else "local"
    )
    generator: Literal["extract", "ollama", "lora"] = "extract"
    reviewer: Literal["none", "dsh"] = "none"
    context_entity: Key | None = None
    candidate_limit: int = Field(default=16, ge=1, le=48)
    limit: int = Field(default=4, ge=1, le=12)


class Login(Model):
    username: Short
    password: Annotated[str, StringConstraints(min_length=1, max_length=256)] = Field(
        repr=False
    )
