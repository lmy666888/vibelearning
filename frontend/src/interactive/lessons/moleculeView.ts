import {MOLECULES,build,type MoleculeId,type Shape} from '../../engines/molecules';
import type {Balls3DSpec} from '../primitives/Balls3D';
import type {Lang} from '../player/types';

/** Shared by the two lessons on molecules: names and a three-dimensional picture. */
export const FORMULA:Record<MoleculeId,string>={CO2:'CO₂',BF3:'BF₃',CH4:'CH₄',CCl4:'CCl₄',CHCl3:'CHCl₃',NH3:'NH₃',H2O:'H₂O',PCl5:'PCl₅',SF4:'SF₄',ClF3:'ClF₃',SF6:'SF₆',XeF4:'XeF₄'};
export const SHAPES:Record<Shape,[string,string]>={linear:['linear','直线形'],bent:['bent','弯曲形'],'trigonal-planar':['flat triangle','平面三角形'],pyramidal:['pyramid','三角锥形'],'t-shaped':['T shape','T 形'],tetrahedral:['tetrahedron','正四面体形'],seesaw:['seesaw','跷跷板形'],'square-planar':['flat square','平面正方形'],bipyramidal:['double pyramid','三角双锥形'],'square-pyramidal':['square pyramid','四方锥形'],octahedral:['octahedron','正八面体形']};
const cache=new Map<MoleculeId,ReturnType<typeof build>>();
export const built=(id:MoleculeId)=>{let b=cache.get(id);if(!b){b=build(MOLECULES[id]);cache.set(id,b);}return b;};
export function picture(id:MoleculeId,lang:Lang,o:{lone?:boolean;dipole?:boolean}={}):Balls3DSpec{
 const zh=lang==='zh-CN',m=MOLECULES[id],b=built(id),kinds=[...new Set(m.outer.map(x=>x[0]))],tone=(e:string)=>e==='H'?'plain' as const:'c' as const,name=SHAPES[b.shape][zh?1:0],size=(e:string)=>e==='H'?.27:.36;
 const balls:Balls3DSpec['balls']=[{at:[0,0,0],r:.42,tone:'d',label:m.centre},...b.bonds.map((at,i)=>({at,r:size(m.outer[i][0]),tone:tone(m.outer[i][0]),label:m.outer[i][0]})),...(o.lone?b.lone.map(([x,y,z])=>({at:[.62*x,.62*y,.62*z] as [number,number,number],r:.26,tone:'ghost' as const})):[])];
 const u=b.moment>.01?b.dipole.map(v=>v/b.moment*1.55) as [number,number,number]:null;
 return {balls,sticks:b.bonds.map((_,i)=>[0,i+1]),...(o.dipole&&u?{arrow:{from:[0,0,0] as [number,number,number],to:u,label:`${b.moment.toFixed(2)} D`}}:{}),key:[{tone:'d',label:zh?`中心原子 ${m.centre}`:`centre ${m.centre}`},...kinds.map(k=>({tone:tone(k),label:zh?`外围原子 ${k}`:`outer ${k}`})),...(o.lone&&b.lone.length?[{tone:'ghost' as const,label:zh?'孤对电子':'lone pair'}]:[])],
  text:(zh?`${FORMULA[id]}：${name}，相邻键的夹角为 ${b.angles[0].toFixed(1)}°`:`${FORMULA[id]}: ${name}, neighbouring bonds enclose ${b.angles[0].toFixed(1)}°`)+(o.dipole?(u?(zh?`，箭头指向带负电的一侧`:`; the arrow points to the negative side`):(zh?`，各键的极性互相抵消`:`; the bond dipoles cancel`)):'')+(zh?'。':'.')};
}
