import {t,useLocale} from '../../i18n';
import {useAIUsage} from '../../services/aiGovernance';
export function AIUsageFeedback(){useLocale();const usage=useAIUsage();return <div aria-label={t('tutor:ai_usage_guidance')} className="ai-usage-feedback">{usage.remaining!==null&&<p role="status">{t('tutor:allowance',{count:usage.remaining})}</p>}{usage.retry!==null&&usage.retry>0&&<p role="status">{t('tutor:retry_seconds',{seconds:usage.retry})}</p>}</div>;}
