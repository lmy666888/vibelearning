/** Disabled PostHog preparation using the existing consent owner/taxonomy. No SDK or transport. */
import {createBetaAnalytics} from './betaConsent';
import type {AnalyticsEvent} from './events';
export function createDisabledPostHog(consent:ReturnType<typeof createBetaAnalytics>){return Object.freeze({
 enabled:false as const,capture(_event:AnalyticsEvent){/* No collection, even after consent. */},
 preview(event:AnalyticsEvent){const v=consent.prepare(event);return v?{...v,properties:{...v.properties,distinct_id:v.properties.session_id,$geoip_disable:true}}:null;},
});}
