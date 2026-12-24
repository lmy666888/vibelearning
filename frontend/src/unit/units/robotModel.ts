import {drive,type Gains,type RobotRow} from '../../lab/experiments/lineRobot/definition';
/** A practice robot with a known fault, driven by the same engine as the experiment (whose fault stays hidden). */
export const FAULT={bias:.2,lag:.1};
export const ride=(g:Gains,v=.3):RobotRow=>drive(FAULT.bias,FAULT.lag,g,v);
/** How often it crosses the line, not counting less than half a centimetre. */
export function crossings(r:Pick<RobotRow,'track'>){let side=0,n=0;for(const y of r.track){const s=y>.5?1:y<-.5?-1:0;if(s&&side&&s!==side)n++;if(s)side=s;}return n;}
export const calm=(r:RobotRow)=>crossings(r)<=1&&r.track.slice(-30).every((y,_,a)=>Math.abs(y-a[0])<=.3);
