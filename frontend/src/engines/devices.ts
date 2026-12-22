/** Textbook models of semiconductor devices: ideal diode, abrupt silicon junction, square-law transistors and the CMOS inverter. SI units unless stated. */
export class DeviceError extends Error {}
const need=(ok:boolean,code:string)=>{if(!ok)throw new DeviceError(code);};
export const Q=1.602176634e-19,KB=1.380649e-23,EPS_SI=11.7*8.8541878128e-12,/** Carriers per m³ in pure silicon at 300 K. */NI=1e16;
export const thermalVoltage=(T=300)=>KB*T/Q;
/** Ideal diode: I = Is (e^(V/nVt) − 1). */
export const diode=(V:number,Is=1e-14,T=300,n=1)=>Is*Math.expm1(V/(n*thermalVoltage(T)));
export const diodeVoltage=(I:number,Is=1e-14,T=300,n=1)=>{need(I>-Is,'current');return n*thermalVoltage(T)*Math.log1p(I/Is);};
/** Abrupt junction with doping in m⁻³ and applied forward voltage V: barrier in V, widths in m on the p and n side, peak field in V/m. */
export function junction(Na:number,Nd:number,V=0){need(Na>0&&Nd>0,'doping');const built=thermalVoltage()*Math.log(Na*Nd/NI**2),barrier=built-V;need(barrier>0,'barrier');const width=Math.sqrt(2*EPS_SI*barrier/Q*(1/Na+1/Nd));return {built,barrier,width,p:width*Nd/(Na+Nd),n:width*Na/(Na+Nd),field:2*barrier/width};}
/** Potential across the junction, 0 deep in the p side, x from the metallurgical junction in m. */
export function potential(Na:number,Nd:number,V:number,x:number){const j=junction(Na,Nd,V),k=Q/(2*EPS_SI);return x<=-j.p?0:x<0?k*Na*(x+j.p)**2:x<j.n?j.barrier-k*Nd*(j.n-x)**2:j.barrier;}
export interface Fet {/** A/V² */k:number;vt:number;/** 1/V */lambda:number}
export type Region='off'|'linear'|'saturated';
export const region=(f:Fet,vgs:number,vds:number):Region=>vgs<=f.vt?'off':vds<vgs-f.vt?'linear':'saturated';
/** Drain current of an n-channel transistor for vds ≥ 0. */
export function drain(f:Fet,vgs:number,vds:number):number{need(vds>=0,'vds');const o=vgs-f.vt;if(o<=0)return 0;return f.k*(vds<o?o*vds-vds*vds/2:o*o/2)*(1+f.lambda*vds);}
/** Inverter with matched n- and p-transistors: output and supply current for one input voltage. */
export function inverter(f:Fet,vdd:number,vin:number):{out:number;current:number}{
 need(vdd>0&&vin>=0&&vin<=vdd,'inverter');const down=(o:number)=>drain(f,vin,o),up=(o:number)=>drain(f,vdd-vin,vdd-o);let lo=0,hi=vdd;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(down(m)<up(m))lo=m;else hi=m;}const out=(lo+hi)/2;return {out,current:Math.min(down(out),up(out))};
}
/** Heat per second of a gate that charges C once per cycle: C V² f. */
export const switchingPower=(C:number,V:number,f:number)=>C*V*V*f;
/** Charges C from V through a resistor, step by step: energy drawn from the supply, stored, and turned into heat. */
export function chargeEnergy(C:number,V:number,R:number,steps=4000){need(C>0&&V>0&&R>0,'charge');const h=20*R*C/steps,k=Math.exp(-h/(R*C));let v=0,supply=0,heat=0;for(let i=0;i<steps;i++){const next=V+(v-V)*k;supply+=V*C*(next-v);heat+=C*((V-v)**2-(V-next)**2)/2;v=next;}return {supply,stored:C*v*v/2,heat};}
