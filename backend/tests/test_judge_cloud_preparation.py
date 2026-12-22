"""OFFLINE model and review-policy tests. No AWS SDK, network, Terraform or student execution."""
import csv,importlib.util,json,math,shutil
from pathlib import Path
import pytest

ROOT=Path(__file__).resolve().parents[2]
def module(name):
    spec=importlib.util.spec_from_file_location(name,ROOT/'scripts'/(name+'.py'));loaded=importlib.util.module_from_spec(spec);spec.loader.exec_module(loaded);return loaded
MODEL=module('model_judge_cloud');POLICY=module('check_judge_cloud_plan');ASSETS=ROOT/'deploy/aws-judge-m23b'

def test_review_defaults_pass_but_never_certify_terraform_runtime_or_approval():
    result=POLICY.check(ASSETS);assert not result['errors']
    assert result['terraform_validate']=='NOT_EXECUTED' and not result['deployment_approved'] and not result['sandbox_verified'] and not result['student_execution_enabled']

@pytest.mark.parametrize('mutation,expected',[
 ('public','worker_public_ip'),('identity','worker_cloud_identity'),('metadata','worker_metadata_enabled'),('dns','worker_vpc_dns_enabled'),
 ('egress','worker_egress_not_empty'),('control','worker_control_exposure:private_worker_control'),('route','worker_route_not_controller_only:worker_return_to_controller'),
 ('disk','worker_disk_not_encrypted_disposable'),('bootstrap','executable_bootstrap:aws_instance.worker'),('on','infrastructure_default_not_off'),
 ('ungated','ungated_resource:aws_instance.worker'),('false_branch','ungated_resource:aws_instance.worker'),('credentials','provider_credential_configuration'),('iam','overbroad_application_runtime_policy')])
def test_review_checker_detects_security_regressions_using_synthetic_json(tmp_path,mutation,expected):
    shutil.copytree(ASSETS,tmp_path/'assets');path=tmp_path/'assets/terraform/main.tf.json';d=json.loads(path.read_text());r=d['resource'];worker=r['aws_instance']['worker']
    if mutation=='public':worker['associate_public_ip_address']=True
    if mutation=='identity':worker['iam_instance_profile']='SYNTHETIC_PROFILE'
    if mutation=='metadata':worker['metadata_options'][0]['http_endpoint']='enabled'
    if mutation=='dns':r['aws_vpc']['worker']['enable_dns_support']=True
    if mutation=='egress':r['aws_security_group']['worker']['egress']=[{'cidr_blocks':['0.0.0.0/0']}]
    if mutation=='control':r['aws_vpc_security_group_ingress_rule']['private_worker_control']['cidr_ipv4']='0.0.0.0/0'
    if mutation=='route':r['aws_route']['worker_return_to_controller']['destination_cidr_block']='0.0.0.0/0'
    if mutation=='disk':worker['root_block_device'][0]['encrypted']=False
    if mutation=='bootstrap':worker['user_data']='SYNTHETIC_NONEXECUTED'
    if mutation=='on':d['variable']['enable_infrastructure']['default']=True
    if mutation=='ungated':worker['count']=1
    if mutation=='false_branch':worker['count']='${var.enable_infrastructure ? 1 : 1}'
    if mutation=='credentials':d['provider']['aws']['access_key']='SYNTHETIC_NOT_A_KEY'
    if mutation=='iam':r['aws_iam_role_policy']['application_runtime']['policy']=json.dumps({'Statement':[{'Effect':'Allow','Action':['*'],'Resource':'*'}]})
    path.write_text(json.dumps(d));assert expected in POLICY.check(tmp_path/'assets')['errors']

def test_capacity_erlang_formula_stability_and_idle_reference():
    assert MODEL.erlang_wait(0,5,1)==0
    assert MODEL.erlang_wait(6,5,1)==pytest.approx(5) # M/M/1 rho=.5, wait service*rho/(1-rho)
    assert MODEL.erlang_wait(12,5,1) is None and MODEL.erlang_wait(24,5,2) is None
    assert MODEL.erlang_wait(6,5,2)<MODEL.erlang_wait(6,5,1)

def test_capacity_separates_demand_and_current_quota_without_claiming_benchmarks():
    spec=json.loads((ASSETS/'planning/assumptions.json').read_text());rows=MODEL.capacity_rows(spec);assert len(rows)==16
    row=next(r for r in rows if r['instance_type']=='c7i.large' and r['dau']==50)
    assert row['jobs_day_demand']==600 and row['jobs_min_peak']==6 and row['mixed_service_mean_s_assumed']==5
    assert row['mmc_wait_mean_seconds_reference']==5 and row['website_visitors_concurrent_estimate']==2
    assert row['run_inflight_demand_estimate']==row['submit_inflight_demand_estimate']==.25
    assert all(r['exceeds_existing_day_limit'] for r in rows)
    assert all('UNBENCHMARKED' in r['status'] for r in rows)

def test_cost_stopped_instances_keep_ebs_ipv4_and_secrets_and_external_ai_is_excluded():
    spec=json.loads((ASSETS/'planning/assumptions.json').read_text());rows=MODEL.cost_rows(spec)
    dev={r['item']:r for r in rows if r['scenario']=='development_40_hours'}
    assert dev['ebs']['usd_month_estimate']==pytest.approx(8.8)
    assert dev['public_ipv4_retained']['usd_month_estimate']==pytest.approx(3.65)
    assert dev['application_compute']['usd_month_estimate']==pytest.approx(.0416*40)
    assert dev['TOTAL']['category']=='total_excluding_external_ai'
    assert all('QUOTE' in row['pricing_status'] for row in rows)

def test_committed_csv_matches_offline_generator_and_never_contains_formula_injection(tmp_path):
    spec=json.loads((ASSETS/'planning/assumptions.json').read_text())
    for filename,rows in [('capacity.csv',MODEL.capacity_rows(spec)),('costs.csv',MODEL.cost_rows(spec))]:
        path=tmp_path/filename;MODEL.write_csv(path,rows)
        assert path.read_bytes()==(ASSETS/'planning'/filename).read_bytes()
        with path.open() as f:
            for row in csv.reader(f):assert not any(value.startswith(('=','+','@')) for value in row)
