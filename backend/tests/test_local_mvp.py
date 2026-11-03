"""Trusted dev-server launcher security: no inherited provider/cloud credentials."""
import importlib.util
from pathlib import Path
import pytest

spec=importlib.util.spec_from_file_location('local_mvp',Path(__file__).resolve().parents[2]/'scripts/start_local_mvp.py')
launcher=importlib.util.module_from_spec(spec);spec.loader.exec_module(launcher)

def test_launcher_removes_inherited_provider_judge_and_cloud_configuration(monkeypatch):
    for key in ['LLM_API_KEY','AWS_ACCESS_KEY_ID','AWS_SECRET_ACCESS_KEY','JUDGE0_ENABLED','JUDGE0_BASE_URL','VITE_API_BASE_URL','PYTHONPATH','NODE_OPTIONS']:
        monkeypatch.setenv(key,'SYNTHETIC_NOT_A_CREDENTIAL')
    env=launcher.environment(8000)
    assert env['LLM_API_KEY']=='' and env['LLM_MODEL']=='' and env['PYTHON_DOTENV_DISABLED']=='1' and env['VITE_API_BASE_URL']==''
    assert not any(key in env for key in ['AWS_ACCESS_KEY_ID','AWS_SECRET_ACCESS_KEY','JUDGE0_ENABLED','JUDGE0_BASE_URL','PYTHONPATH','NODE_OPTIONS'])
    assert env['LOCAL_MVP_BACKEND_URL']=='http://127.0.0.1:8000'

@pytest.mark.parametrize('ports',[['--backend-port','80'],['--frontend-port','8000']])
def test_invalid_or_privileged_ports_never_start_children(ports,monkeypatch):
    monkeypatch.setattr('sys.argv',['start_local_mvp.py',*ports])
    def forbidden(*args,**kwargs):raise AssertionError('Must not start any process')
    monkeypatch.setattr(launcher.subprocess,'Popen',forbidden)
    with pytest.raises(SystemExit) as error:launcher.main()
    assert error.value.code==2
