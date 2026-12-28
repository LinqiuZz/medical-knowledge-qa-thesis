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
Mode = Literal["auto", "rag", "sag", "sag2", "fusion", "hybrid"]
AttachmentId = Annotated[
    str, StringConstraints(strip_whitespace=True, pattern=r"^[0-9a-f]{32}$")
]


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


class AttachmentConsent(Model):
    status: Literal["local", "granted", "cancelled", "revoked"] = "local"
    embedding: bool = False
    multimodal: bool = False
    attachment_ids: list[AttachmentId] | None = Field(default=None, max_length=5)


class Question(Model):
    _plan: dict = PrivateAttr(default_factory=dict)
    # Set only after checking ownership and publications. Never accepted as API input.
    _prior_pair: tuple[str, str] | None = PrivateAttr(default=None)
    # Cached request-scoped safety triage tuple (question_text, TriageResult).
    _triage: object | None = PrivateAttr(default=None)
    save_history: bool = True
    reply_to: int | None = Field(default=None, gt=0, le=2**63 - 1, strict=True)
    question: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)
    ]
    mode: Mode = "auto"
    decision: Literal["local", "jev", "trained"] = "jev"
    semantic: bool | None = None
    rerank: bool | Literal["jev"] | None = None
    scorer: Literal["rules", "seeds", "rule_rerank", "trained"] = "rules"
    generator: Literal["extract", "ollama", "lora", "lingshu"] = Field(
        default_factory=lambda data: (
            "lingshu"
            if data["decision"] == "jev" and os.getenv("LINGSHU_API_KEY", "").strip()
            else "extract"
        )
    )
    reviewer: Literal["none", "dsh"] = "none"
    context_entity: Key | None = None
    endpoint_lookup: bool = False
    # Omitted inherits the existing evidence-completion switch. Explicit
    # False retains the older terminal-only lookup for controlled comparisons.
    relation_lookup: bool | None = None
    candidate_limit: int = Field(default=16, ge=1, le=48)
    limit: int = Field(default=4, ge=1, le=12)
    attachments: list[AttachmentId] = Field(default_factory=list, max_length=5)
    attachment_consent: AttachmentConsent | None = None


EmailAddr = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$",
        max_length=160,
    ),
]
EmailOtp = Annotated[
    str, StringConstraints(strip_whitespace=True, pattern=r"^\d{6}$")
]


class EmailCodeRequest(Model):
    email: EmailAddr
    purpose: Literal["register", "reset"] = "register"


class Login(Model):
    username: Short
    password: Annotated[str, StringConstraints(min_length=1, max_length=256)] = Field(
        repr=False
    )


class Register(Login):
    username: Annotated[
        str,
        StringConstraints(strip_whitespace=True, pattern=r"^[a-zA-Z0-9_一-鿿-]{2,32}$"),
    ]
    password: Annotated[str, StringConstraints(min_length=12, max_length=256)] = Field(
        repr=False
    )
    email: EmailAddr | None = None
    email_code: EmailOtp | None = Field(default=None, repr=False)


class ResetPassword(Model):
    email: EmailAddr
    email_code: EmailOtp = Field(repr=False)
    new_password: Annotated[str, StringConstraints(min_length=12, max_length=256)] = (
        Field(repr=False)
    )


class Profile(Model):
    nickname: Annotated[str, StringConstraints(min_length=1, max_length=32)]


class ChangePassword(Model):
    current_password: Annotated[
        str, StringConstraints(min_length=1, max_length=256)
    ] = Field(repr=False)
    new_password: Annotated[str, StringConstraints(min_length=12, max_length=256)] = (
        Field(repr=False)
    )
