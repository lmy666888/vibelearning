import {cell,packing,type Structure,type Vec3} from '../../engines/crystals';
import type {Balls3DSpec} from '../primitives/Balls3D';
import type {Lang} from '../player/types';

export const CRYSTAL:Record<Structure,[string,string]>={sc:['simple cubic','简单立方'],bcc:['body-centred cubic (bcc)','体心立方 (bcc)'],fcc:['face-centred cubic (fcc)','面心立方 (fcc)'],hcp:['hexagonal close-packed (hcp)','密排六方 (hcp)']};
/** One cell with every atom that touches it; atoms inside or on faces are marked. `size` 1 draws touching balls. */
export function cellPicture(s:Structure,lang:Lang,size:number):Balls3DSpec{
 const zh=lang==='zh-CN',{axes,basis}=cell(s),p=packing(s),at=(f:Vec3):Vec3=>[0,1,2].map(k=>f[0]*axes[0][k]+f[1]*axes[1][k]+f[2]*axes[2][k]) as Vec3,up=([x,y,z]:Vec3):Vec3=>[x,z,-y],r=size*p.near/2,balls:Balls3DSpec['balls']=[];
 for(const [n,b] of basis.entries())for(let i=0;i<=1;i++)for(let j=0;j<=1;j++)for(let k=0;k<=1;k++){const f:Vec3=[b[0]+i,b[1]+j,b[2]+k];if(f.every(v=>v<=1+1e-9))balls.push({at:up(at(f)),r,tone:n===0?'a':'b'});}
 const c=[0,1].flatMap(i=>[0,1].flatMap(j=>[0,1].map(k=>[i,j,k] as Vec3))),lines=c.flatMap((a,i)=>c.slice(i+1).filter(b=>a.reduce((n,v,k)=>n+Math.abs(v-b[k]),0)===1).map((b):[Vec3,Vec3]=>[up(at(a)),up(at(b))]));
 return {balls,lines,key:[{tone:'a',label:zh?'顶角的原子':'atoms at the corners'},...(basis.length>1?[{tone:'b' as const,label:s==='fcc'?(zh?'面上的原子':'atoms on the faces'):(zh?'内部的原子':'atom inside')}]:[])],text:zh?`${CRYSTAL[s][1]}：每个原子有 ${p.neighbours} 个相接触的邻居，填充率 ${(100*p.filled).toFixed(0)}%。`:`${CRYSTAL[s][0]}: each atom touches ${p.neighbours} others, ${(100*p.filled).toFixed(0)} % of the space is filled.`};
}
/** Close-packed layers seen as balls: positions A, B, C in turn. */
export function layers(order:string,lang:Lang):Balls3DSpec{
 const zh=lang==='zh-CN',h=Math.sqrt(3)/2,shift={A:[0,0],B:[.5,h/3],C:[1,2*h/3]} as Record<string,number[]>,tone={A:'a',B:'b',C:'c'} as const,balls:Balls3DSpec['balls']=[];[...order].forEach((l,n)=>{for(let i=0;i<4-(n>0?1:0);i++)for(let j=0;j<4-(n>0?1:0);j++)balls.push({at:[i+j/2+shift[l][0],n*Math.sqrt(2/3),-(j*h+shift[l][1])],r:.5,tone:tone[l as 'A']});});
 return {balls,key:[...new Set(order)].map(l=>({tone:tone[l as 'A'],label:zh?`位置 ${l} 的层`:`layer at position ${l}`})),text:zh?`${order.length} 个密排层，次序为 ${order}。每层都落在下一层的凹处。`:`${order.length} close-packed layers in the order ${order}. Each lies in the hollows of the one below.`};
}
