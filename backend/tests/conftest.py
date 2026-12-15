import pytest
# Installs a process-wide audit hook forbidding sockets/subprocesses; run it with
# `python -m unittest tests/test_m52_gate_v2_unit.py` (see its docstring), never in-process with pytest.
collect_ignore=['test_m52_gate_v2_unit.py']
@pytest.fixture(autouse=True)
def isolated_usage(monkeypatch):
    from app.governance import quota
    monkeypatch.setattr(quota,'memory',quota.MemoryStore())
