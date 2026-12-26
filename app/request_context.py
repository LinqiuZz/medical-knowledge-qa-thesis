"""Shared request scopes, independent of transport and retrieval implementations."""

from contextvars import ContextVar

budget = ContextVar("heartqa_request_budget", default=None)
experiment = ContextVar("retrieval_experiment", default=None)
