/**
 * Acid–base equilibrium. pH is found by solving the charge balance numerically (no lookup tables,
 * no Henderson–Hasselbalch shortcut): [H+] + [Na+] = [OH-] + [Cl-] + C_A · n̄([H+]),
 * where n̄ is the mean negative charge of the weak-acid species. 25 °C, ideal solution (activities = concentrations).
 */
export const KW=1e-14;
export interface Acid {id:'hcl'|'acetic'|'phosphoric';strong:boolean;pKa:number[];protons:number}
export const ACIDS:Record<Acid['id'],Acid>={
 hcl:{id:'hcl',strong:true,pKa:[],protons:1},
 acetic:{id:'acetic',strong:false,pKa:[4.76],protons:1},
 phosphoric:{id:'phosphoric',strong:false,pKa:[2.15,7.20,12.35],protons:3},
};
/** Fractions α_j of each deprotonation state H_(n-j)A^(j-) at hydrogen ion concentration h. */
export function speciesFractions(pKa:readonly number[],h:number):number[]{
 const Ka=pKa.map(p=>10**-p),terms:number[]=[];let prod=1;
 for(let j=0;j<=Ka.length;j++){if(j>0)prod*=Ka[j-1];terms.push(prod*h**(Ka.length-j));}
 const sum=terms.reduce((a,b)=>a+b,0);return terms.map(t=>t/sum);
}
export const meanCharge=(pKa:readonly number[],h:number)=>speciesFractions(pKa,h).reduce((s,a,j)=>s+j*a,0);

export interface Mixture {acid:Acid;ca:number;va:number;cb:number;vb:number}
/** Charge-balance residual; strictly increasing in h, so bisection on log10(h) is guaranteed to converge. */
export function residual(m:Mixture,h:number){
 const vt=m.va+m.vb,cA=m.ca*m.va/vt,na=m.cb*m.vb/vt;
 const anions=m.acid.strong?cA:cA*meanCharge(m.acid.pKa,h);
 return h+na-KW/h-anions;
}
export function pH(m:Mixture):number{
 let lo=-2,hi=16; // pH bounds; residual(10^-pH) decreases as pH increases
 for(let i=0;i<200&&hi-lo>1e-12;i++){const mid=(lo+hi)/2;if(residual(m,10**-mid)>0)lo=mid;else hi=mid;}
 return (lo+hi)/2;
}
/** Equivalence volumes (mL) for each titratable proton. */
export const equivalenceVolumes=(acid:Acid,ca:number,va:number,cb:number)=>Array.from({length:acid.protons},(_,i)=>(i+1)*ca*va/cb);

export interface Indicator {id:'phenolphthalein'|'methyl-orange'|'bromothymol-blue';range:[number,number];acid:string;base:string;pKIn:number}
/** Transition ranges from standard tables. Colours are drawn by mixing the two forms by fraction. */
export const INDICATORS:Record<Indicator['id'],Indicator>={
 phenolphthalein:{id:'phenolphthalein',range:[8.2,10.0],acid:'#f6f4ef',base:'#e0368f',pKIn:9.3},
 'methyl-orange':{id:'methyl-orange',range:[3.1,4.4],acid:'#d8342c',base:'#f2c230',pKIn:3.7},
 'bromothymol-blue':{id:'bromothymol-blue',range:[6.0,7.6],acid:'#e8c931',base:'#2f6fd6',pKIn:7.1},
};
/** Fraction of the indicator in its base form, by the indicator's own acid–base equilibrium. */
export const baseFraction=(ind:Indicator,ph:number)=>1/(1+10**(ind.pKIn-ph));
export function indicatorColor(ind:Indicator|null,ph:number):string{
 if(!ind)return '#eef3f7';
 const f=baseFraction(ind,ph),a=parseInt(ind.acid.slice(1),16),b=parseInt(ind.base.slice(1),16);
 const ch=(v:number,s:number)=>(v>>s)&255,mix=(s:number)=>Math.round(ch(a,s)*(1-f)+ch(b,s)*f);
 return '#'+[16,8,0].map(s=>mix(s).toString(16).padStart(2,'0')).join('');
}
/**
 * Steep region around an equivalence point: the pH range covered by ±0.1 mL (two drops) of titrant.
 * An indicator is suitable when its colour-change midpoint (pK_In) falls inside that jump.
 */
export function jumpAt(acid:Acid,ca:number,va:number,cb:number,ve:number,window=0.1):[number,number]{
 return [pH({acid,ca,va,cb,vb:Math.max(0,ve-window)}),pH({acid,ca,va,cb,vb:ve+window})];
}
export const suitable=(ind:Indicator,jump:[number,number])=>ind.pKIn>=jump[0]&&ind.pKIn<=jump[1];
/** Titrant volume at which the mixture reaches a given pH (pH rises monotonically with added base). */
export function volumeAtPH(acid:Acid,ca:number,va:number,cb:number,target:number,max:number):number|null{
 if(pH({acid,ca,va,cb,vb:0})>target||pH({acid,ca,va,cb,vb:max})<target)return null;
 let lo=0,hi=max;for(let i=0;i<80;i++){const mid=(lo+hi)/2;if(pH({acid,ca,va,cb,vb:mid})<target)lo=mid;else hi=mid;}
 return (lo+hi)/2;
}
