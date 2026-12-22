import {SpecError} from './schema';

/** Shown instead of a drawing whose data failed validation. Never a half-correct picture. */
export function Invalid({error}:{error:unknown}){return <div className="ip-invalid" role="alert">{error instanceof SpecError?`Invalid ${error.primitive} spec: ${error.errors.slice(0,3).join('; ')}`:'Invalid visual spec'}</div>;}
