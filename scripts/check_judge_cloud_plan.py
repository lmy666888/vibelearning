"""Offline policy/JSON consistency checks. NOT Terraform validation or cloud security proof."""
import argparse,json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]

def check(path):
    errors=[]
    def require(ok,code):
        if not ok:errors.append(code)
    try:
        tf=json.loads((path/'terraform/main.tf.json').read_text());example=json.loads((path/'terraform/terraform.tfvars.json.example').read_text());assumptions=json.loads((path/'planning/assumptions.json').read_text())
        v=tf['variable'];resources=tf['resource'];worker=resources['aws_instance']['worker'];app=resources['aws_instance']['application']
        require(v['enable_infrastructure']['default'] is False and example['enable_infrastructure'] is False,'infrastructure_default_not_off')
        require(v['worker_count']['default']==0 and example['worker_count']==0,'default_worker_count_not_zero')
        require(v['max_worker_count']['default']==1,'unexpected_worker_cap')
        require(v['app_ami_id']['default'] is None and v['worker_ami_id']['default'] is None,'unreviewed_ami_default')
        require(v['invitation_ipv4_cidrs']['default']==[] and example['invitation_ipv4_cidrs']==[],'unexpected_public_ingress_defaults')
        require('0.0.0.0/0' in v['invitation_ipv4_cidrs']['validation'][0]['condition'],'missing_global_ingress_guard')
        require(tf['terraform']['required_providers']['aws']['version']=='= 6.71.0','provider_not_review_pin')
        require(tf['provider']['aws']['region']=='${var.aws_region}' and v['aws_region']['default']==assumptions['provisionalRegion'],'region_model_mismatch')
        require(not {'access_key','secret_key','token','profile'} & set(tf['provider']['aws']),'provider_credential_configuration')
        require(not tf.get('data'),'unexpected_cloud_data_source')
        disabled_counts={'${var.enable_infrastructure ? 1 : 0}','${var.enable_infrastructure ? var.worker_count : 0}','${var.enable_infrastructure ? length(var.invitation_ipv4_cidrs) : 0}','${var.enable_infrastructure && length(var.app_secret_arns) > 0 ? 1 : 0}'}
        for kind,items in resources.items():
            for name,body in items.items():
                require(body.get('count') in disabled_counts,f'ungated_resource:{kind}.{name}')
                require(not {'user_data','user_data_base64','provisioner','connection'} & set(body),f'executable_bootstrap:{kind}.{name}')
        require(worker['associate_public_ip_address'] is False,'worker_public_ip')
        require('iam_instance_profile' not in worker,'worker_cloud_identity')
        require(worker['metadata_options'][0]['http_endpoint']=='disabled','worker_metadata_enabled')
        require(app['metadata_options'][0]['http_tokens']=='required' and app['metadata_options'][0]['http_put_response_hop_limit']==1,'application_imds_weak')
        require(worker['root_block_device'][0]['encrypted'] is True and worker['root_block_device'][0]['delete_on_termination'] is True,'worker_disk_not_encrypted_disposable')
        require(resources['aws_vpc']['worker']['enable_dns_support'] is False,'worker_vpc_dns_enabled')
        require(resources['aws_security_group']['worker']['egress']==[],'worker_egress_not_empty')
        for name,rule in resources.get('aws_vpc_security_group_egress_rule',{}).items():
            require('security_group.worker' not in rule.get('security_group_id',''),f'worker_initiated_egress:{name}')
        for name,rule in resources.get('aws_vpc_security_group_ingress_rule',{}).items():
            if 'security_group.worker' in rule.get('security_group_id',''):
                require(rule.get('from_port')==8443 and rule.get('to_port')==8443 and rule.get('referenced_security_group_id')=='${aws_security_group.application[0].id}' and 'cidr_ipv4' not in rule,f'worker_control_exposure:{name}')
        for name,rule in resources.get('aws_route',{}).items():
            if 'route_table.worker' in rule.get('route_table_id',''):
                require(rule.get('destination_cidr_block')=='${format("%s/32", aws_instance.application[0].private_ip)}' and 'gateway_id' not in rule,f'worker_route_not_controller_only:{name}')
        require(all('aws_vpc.worker' not in x.get('vpc_id','') for x in resources.get('aws_internet_gateway',{}).values()),'worker_internet_gateway')
        require(not resources.get('aws_nat_gateway'),'unexpected_nat_cost')
        require(tf['output']['student_execution_enabled']['value'] is False,'execution_output_not_off')
        require(resources['aws_s3_bucket']['backups']['force_destroy'] is False,'destructive_backup_default')
        require(resources['aws_s3_bucket_public_access_block']['backups']['block_public_policy'] is True,'public_backup_policy')
        require(resources['aws_ebs_volume']['application_data']['encrypted'] is True,'unencrypted_application_data')
        policy=json.loads(resources['aws_iam_role_policy']['application_runtime']['policy'])
        for statement in policy['Statement']:
            require(statement['Effect']=='Allow' and set(statement['Action']) <= {'logs:CreateLogStream','logs:PutLogEvents','s3:PutObject','s3:GetObject'} and statement['Resource']!='*','overbroad_application_runtime_policy')
        require('GetSecretValue' in resources['aws_iam_role_policy']['application_secrets']['policy'] and 'app_secret_arns' in resources['aws_iam_role_policy']['application_secrets']['policy'],'secret_scope_missing')
        for key in ['app_instance_type','worker_instance_type','app_root_gib','app_data_gib','worker_root_gib']:
            require(example[key]==v[key]['default'],f'example_default_drift:{key}')
    except (OSError,ValueError,KeyError,TypeError,IndexError):errors.append('invalid_or_incomplete_review_assets')
    return {'status':'OFFLINE_STRUCTURAL_CHECKS_PASSED' if not errors else 'OFFLINE_STRUCTURAL_CHECKS_FAILED','errors':errors,
            'terraform_validate':'NOT_EXECUTED','deployment_approved':False,'sandbox_verified':False,'student_execution_enabled':False}

def main():
    p=argparse.ArgumentParser();p.add_argument('--root',type=Path,default=ROOT/'deploy/aws-judge-m23b');p.add_argument('--output',type=Path);args=p.parse_args();result=check(args.root);text=json.dumps(result,indent=2)+'\n'
    if args.output:args.output.write_text(text)
    print(text,end='');return 0 if not result['errors'] else 2
if __name__=='__main__':raise SystemExit(main())
