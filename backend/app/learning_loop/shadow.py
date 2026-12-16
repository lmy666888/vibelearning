"""ML shadow mode: the existing failure-prediction models (backend/app/ml_lab) score each concept, and the
result is only recorded next to the BKT estimate. It never changes the review queue.

The trusted worker needs the original academic interpreter and verified artifacts. When they are absent
(e.g. this repository's CI), `from_env()` returns None and the ETL records shadow='model_unavailable'.
"""
import json, os, subprocess
from pathlib import Path
from app.ml_lab.worker import CONTRACT as ML

FEATURES = ML['features']

def features(attempts, correct, recent_failure_rate, gap_days, hints_last5):
    """The six behaviour features the models were trained on, clipped to the training ranges."""
    raw = [min(attempts, 14), correct / attempts if attempts else 0.5, recent_failure_rate, gap_days, 0.5, min(hints_last5, 5)]
    out = []
    for value, rule in zip(raw, FEATURES):
        v = min(rule['maximum'], max(rule['minimum'], value))
        out.append(int(round(v)) if rule['integer'] else float(v))
    return out

class WorkerPredictor:
    """Calls ml_lab/worker.py in a subprocess (-I, no network). Records the behaviour-only models."""
    def __init__(self, root: Path, python: Path): self.root, self.python, self.problem = root, python, None
    def _call(self, data):
        out = subprocess.run([str(self.python), '-I', '-B', str(Path(__file__).resolve().parents[1] / 'ml_lab/worker.py'), str(self.root)],
                             input=json.dumps(data).encode(), capture_output=True, timeout=60, env={'PATH': '/usr/bin:/bin'})
        result = json.loads(out.stdout or b'{}')
        if not result.get('ok'): raise RuntimeError(result.get('error', 'model_runtime_unavailable'))
        return result['result']
    def __call__(self, batch):
        if self.problem is None: self.problem = self._call({'operation': 'inventory'})['problems'][0]
        scores = []
        for f in batch:
            models = self._call({'operation': 'predict', 'features': f, 'problem_id': self.problem})['models']
            scores.append({m['id']: m['prediction']['failure_probability'] for m in models if m['kind'].endswith('behavior')})
        return scores

def from_env():
    root = os.getenv('VIBELEARNING_ML_ROOT')
    if not root: return None
    python = Path(root) / '.venv/bin/python'
    return WorkerPredictor(Path(root), python) if python.is_file() else None
