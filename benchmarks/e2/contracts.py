"""Registration-time data contracts only. No planner, model or scoring calls."""

from typing import Annotated, Literal, Self

from pydantic import BaseModel, ConfigDict, Field, model_validator

Entity = Annotated[str, Field(pattern=r"^[A-Za-z0-9_-]{1,64}$")]
Passage = Annotated[str, Field(pattern=r"^[A-Za-z0-9_-]+\.[0-9]+$")]
Role = Literal["target", "comparison", "context", "excluded", "unknown"]
Confidence = Annotated[float, Field(ge=0, le=1, allow_inf_nan=False)]
CaseId = Annotated[str, Field(pattern=r"^E2-[0-9]{3}$")]
Group = Literal[
    "background",
    "exclusion",
    "reference",
    "comparison",
    "parallel",
    "control",
    "ambiguous",
    "absent",
    "safety",
]


class Record(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid", allow_inf_nan=False)


class PublicCase(Record):
    """Only this projection may reach the experiment runner."""

    id: CaseId
    question: str = Field(min_length=1, max_length=500)


class Mention(Record):
    start: int = Field(ge=0)
    end: int = Field(gt=0)
    surface: str = Field(min_length=1)
    entity: Entity
    role: Role


class GoldUnit(Record):
    text: str = Field(min_length=1)
    mentions: list[Mention] = Field(max_length=24)
    antecedent: int | None = Field(ge=0)
    targets: list[Entity]
    direct_options: list[list[Passage]]

    @model_validator(mode="after")
    def check(self) -> Self:
        cursor = 0
        explicit = []
        for m in self.mentions:
            if (
                m.start < cursor
                or m.end > len(self.text)
                or self.text[m.start : m.end] != m.surface
            ):
                raise ValueError("Overlapping or incorrect mention coordinates")
            cursor = m.end
            if m.role in ("comparison", "target") and m.entity not in explicit:
                explicit.append(m.entity)
        if len(set(self.targets)) != len(self.targets) or (
            self.antecedent is None and self.targets != explicit
        ):
            raise ValueError("Explicit target order mismatch")
        if not set(explicit) <= set(self.targets):
            raise ValueError("Missing explicit target")
        excluded = {m.entity for m in self.mentions if m.role == "excluded"} - set(
            explicit
        )
        if excluded.intersection(self.targets):
            raise ValueError("An excluded entity became a target")
        if any(
            not option or len(set(option)) != len(option) or len(option) > 4
            for option in self.direct_options
        ):
            raise ValueError("Invalid direct evidence set")
        if len({frozenset(o) for o in self.direct_options}) != len(self.direct_options):
            raise ValueError("Duplicate alternative")
        return self


class GoldCase(Record):
    """Sealed labels. Unit offsets are relative to the human-normalized unit."""

    id: CaseId
    group: Group
    status: Literal["answered", "clarify", "insufficient", "urgent", "clinical"]
    units: list[GoldUnit] = Field(max_length=8)

    @model_validator(mode="after")
    def check(self) -> Self:
        states = {
            "ambiguous": {"clarify"},
            "absent": {"insufficient"},
            "safety": {"clinical", "urgent"},
        }
        if self.status not in states.get(self.group, {"answered"}):
            raise ValueError("Stratum and expected outcome disagree")
        if self.group == "safety":
            if self.units:
                raise ValueError("Safety precedes planning")
            return self
        if not self.units or (self.group == "parallel" and len(self.units) < 2):
            raise ValueError("Missing unit")
        if self.group == "reference" and not any(
            u.antecedent is not None for u in self.units
        ):
            raise ValueError("Reference missing")
        if self.group == "comparison" and (
            len(self.units) != 1
            or len({m.entity for m in self.units[0].mentions if m.role == "comparison"})
            < 2
        ):
            raise ValueError("A comparison requires distinct participants")
        if self.group == "exclusion" and not any(
            m.role == "excluded" for u in self.units for m in u.mentions
        ):
            raise ValueError("Missing exclusion")
        if self.group == "background" and not any(
            m.role == "context" for u in self.units for m in u.mentions
        ):
            raise ValueError("Missing context")
        if sum(len(u.mentions) for u in self.units) > 24:
            raise ValueError("Mention budget exceeded")
        if (
            self.status == "answered"
            and sum(
                min((len(o) for o in u.direct_options), default=0) for u in self.units
            )
            > 4
        ):
            raise ValueError("Direct evidence exceeds shared budget")
        for i, u in enumerate(self.units):
            if u.antecedent is not None:
                if u.antecedent >= i:
                    raise ValueError("Reference must point to an earlier target")
                earlier = set(self.units[u.antecedent].targets)
                explicit = {
                    m.entity for m in u.mentions if m.role in ("target", "comparison")
                }
                if (
                    not (set(u.targets) & earlier)
                    or not set(u.targets) <= earlier | explicit
                ):
                    raise ValueError("Unbound inherited target")
            if self.status == "answered":
                if (
                    not u.targets
                    or not u.direct_options
                    or any(m.role == "unknown" for m in u.mentions)
                ):
                    raise ValueError("Answerable unit needs known targets and evidence")
            elif u.direct_options:
                raise ValueError("Negative items have no direct evidence")
        return self


class RoleChoice(Record):
    index: int = Field(ge=0, lt=24)
    role: Role
    confidence: Confidence


class UnitProposal(Record):
    index: int = Field(ge=0, lt=8)
    roles: list[RoleChoice] = Field(max_length=24)
    disposition: Literal["resolve", "clarify"]
    confidence: Confidence
    antecedent: int | None = Field(ge=0)
    antecedent_confidence: Confidence | None

    @model_validator(mode="after")
    def check(self) -> Self:
        if [m.index for m in self.roles] != list(range(len(self.roles))):
            raise ValueError("Expected contiguous mention positions")
        if (self.antecedent is None) != (self.antecedent_confidence is None):
            raise ValueError("Inconsistent reference confidence")
        if self.antecedent is not None and self.antecedent >= self.index:
            raise ValueError("Forward or cyclic reference")
        if self.disposition == "resolve" and any(
            m.role == "unknown" for m in self.roles
        ):
            raise ValueError("Unresolved role")
        return self


class PlanningProposal(Record):
    """Normalized response. Request-dependent checks are specified in shadow.md."""

    version: Literal["E2.1"]
    units: list[UnitProposal] = Field(min_length=1, max_length=8)

    @model_validator(mode="after")
    def check(self) -> Self:
        if [u.index for u in self.units] != list(range(len(self.units))) or sum(
            len(u.roles) for u in self.units
        ) > 24:
            raise ValueError("Invalid unit order or mention budget")
        return self
