"""Shared per-request context variables kept in a leaf module.

Keeping the budget and experiment context vars here lets ``usage_governance``
read the active request scope without importing ``gateway`` or ``retrieval``,
which would reintroduce import cycles. ``gateway.budget`` and
``retrieval.experiment`` remain the same objects for existing callers.
"""

from contextvars import ContextVar

budget = ContextVar("heartqa_request_budget", default=None)
experiment = ContextVar("retrieval_experiment", default=None)
