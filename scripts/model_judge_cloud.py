"""Offline cost/capacity arithmetic only. No AWS SDK, credentials, API or subprocess."""
import argparse,csv,json,math
from pathlib import Path

def erlang_wait(arrivals_per_minute,service_seconds,slots):
    """M/M/c unbounded-queue reference, NOT a measured finite-TTL queue SLO."""
    a=arrivals_per_minute*service_seconds/60;rho=a/slots
    if rho>=1:return None
    normal=sum(a**k/math.factorial(k) for k in range(slots))+a**slots/(math.factorial(slots)*(1-rho))
    probability=(a**slots/(math.factorial(slots)*(1-rho)))/normal
    return probability*service_seconds/(slots-a)

def capacity_rows(spec):
    c=spec['capacity'];mean=(c['runsPerUserDay']*c['runMeanSeconds']+c['submitsPerUserDay']*c['submitMeanSeconds'])/c['jobsPerUserDay'];rows=[]
    for shape in spec['workerShapes']:
        for dau in [10,50,200,1000]:
            perday=dau*c['jobsPerUserDay'];rate=perday*c['peakHourDailyShare']/60*c['burstMultiplier'];slots=shape['initialSlots'];rho=rate*mean/(60*slots)
            wait=erlang_wait(rate,mean,slots)
            rows.append({'instance_type':shape['type'],'vcpus':shape['vcpus'],'ram_gib':shape['ramGiB'],'reserved_os_control_margin_gib':shape['osGiB']+shape['controlGiB']+shape['reserveGiB'],
             'sandbox_reservation_gib_each':c['sandboxReservationGiB'],'slots_assumed':slots,'queue_length_planned':shape['queueLength'],'queue_ttl_seconds':c['queueTtlSeconds'],'dau':dau,
             'website_visitors_concurrent_estimate':math.ceil(dau*c['peakHourDailyShare']*c['visitorSessionMinutes']/60),'jobs_day_demand':perday,
             'jobs_min_peak':round(rate,4),'run_inflight_demand_estimate':round(rate*c['runsPerUserDay']/c['jobsPerUserDay']*c['runMeanSeconds']/60,4),
             'submit_inflight_demand_estimate':round(rate*c['submitsPerUserDay']/c['jobsPerUserDay']*c['submitMeanSeconds']/60,4),
             'mixed_service_mean_s_assumed':mean,'run_p95_s_assumed':c['runP95SecondsAssumed'],'submit_p95_s_assumed':c['submitP95SecondsAssumed'],
             'utilization_reference':round(rho,4),'mmc_wait_mean_seconds_reference':'UNSTABLE' if wait is None else round(wait,4),
             'existing_global_day_limit':c['currentGlobalJobsDay'],'exceeds_existing_day_limit':perday>c['currentGlobalJobsDay'],
             'jobs_min_at_3s':20*slots,'jobs_min_at_6s':10*slots,'jobs_min_at_15s':4*slots,
             'status':'UNBENCHMARKED; finite TTL admission rejects overload; current execution stays disabled'})
    return rows

def cost_rows(spec):
    r=spec['rates'];h=spec['monthlyHours'];rows=[]
    for s in spec['costScenarios']:
        app=(2*r['fargate_vcpu_hour']+4*r['fargate_gib_hour']) if s['appType'].startswith('fargate') else r[s['appType']+'_hour']
        fixed={'application_compute':app*s['appCount']*s['runningHours'],'worker_compute':r[s['workerType']+'_hour']*s['workerCount']*s['runningHours'],
          'ebs':s['ebsGiB']*r['gp3_gb_month'],'public_ipv4_retained':s['publicIpv4Count']*h*r['ipv4_hour'],
          'ingress_alb_base':s['albCount']*h*r['alb_hour'],'nat_base':s['natCount']*h*r['nat_hour'],
          'managed_db_allowance':s['databaseAllowance'],'managed_redis_allowance':s['redisAllowance'],
          'secrets_storage':s['secretCount']*r['secret_month'],'dns_zone':r['dns_zone_month']}
        usage={'logs_ingestion':s['logsGiB']*r['logs_ingested_gb'],'logs_storage':s['logsGiB']*r['logs_stored_gb_month'],
          'backups_snapshot':s['snapshotGiB']*r['snapshot_gb_month'],'backup_s3_10gib':10*r['s3_gb_month'],
          'cdn_transfer':s['cdnGiB']*r['cdn_gb'],'cdn_requests':s['cdnRequests']/10000*r['cdn_10000_requests'],
          'api_transfer':s['egressGiB']*r['ec2_egress_gb'],'dns_queries_100k':.1*r['dns_million_queries'],
          'secret_api_10k':r['secret_10000_calls'],'alb_one_lcu_allowance':s['albCount']*h*r['alb_lcu_hour'],
          'nat_20gib_allowance':s['natCount']*20*r['nat_gb']}
        for category,items in [('provisioned_or_scheduled',fixed),('usage_assumption',usage)]:
            for item,value in items.items():rows.append({'scenario':s['id'],'category':category,'item':item,'usd_month_estimate':round(value,4),'pricing_status':'ESTIMATE NOT QUOTE; see assumptions.json'})
        rows.append({'scenario':s['id'],'category':'total_excluding_external_ai','item':'TOTAL','usd_month_estimate':round(sum(fixed.values())+sum(usage.values()),4),'pricing_status':'ESTIMATE NOT QUOTE; no free-tier credits'})
    return rows

def write_csv(path,rows):
    with path.open('w',newline='') as output:
        writer=csv.DictWriter(output,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--assumptions',type=Path,required=True);parser.add_argument('--output-dir',type=Path,required=True);args=parser.parse_args()
    spec=json.loads(args.assumptions.read_text());args.output_dir.mkdir(parents=True,exist_ok=True)
    write_csv(args.output_dir/'capacity.csv',capacity_rows(spec));write_csv(args.output_dir/'costs.csv',cost_rows(spec))
    print('Offline estimates written; no cloud calls or runtime benchmark.')
if __name__=='__main__':main()
