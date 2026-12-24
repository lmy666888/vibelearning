import {useState} from 'react';
import {rank,svd,type Matrix} from '../../engines/linalg';
import {ParamSim} from '../primitives/ParamSim';
import {Field2D} from '../primitives/Field2D';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,ensureChoice} from './common';
import {Note,Pick,Table,closest,isZh,no,values} from './parts';

export const N=32;
/** Made-up pictures, brightness 0 to 1, rows from the bottom up. */
export const PICTURES:Record<'stripes'|'face'|'noise',Matrix>=(()=>{
 const make=(f:(x:number,y:number)=>number)=>Array.from({length:N},(_,r)=>Array.from({length:N},(_,c)=>f((c+.5)/N*2-1,(r+.5)/N*2-1)));let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 return {stripes:make((x,y)=>(Math.sin(9*x)>0?1:.45)*(Math.sin(12*y)>0?.95:.4)),face:make((x,y)=>{const r=Math.hypot(x,y);if(r>.92)return .1;if(Math.hypot(x-.34,y-.3)<.13||Math.hypot(x+.34,y-.3)<.13)return .05;return y<-.1&&Math.abs(Math.hypot(x,y+.05)-.5)<.08?.15:.9;}),noise:make(()=>rnd())};
})();
export const parts=(m:Matrix)=>svd(m);
/** Sum of the k strongest layers. */
export function keep(d:ReturnType<typeof svd>,k:number):Matrix{return Array.from({length:N},(_,r)=>Array.from({length:N},(_,c)=>{let v=0;for(let i=0;i<k;i++)v+=d.s[i]*d.u[r][i]*d.v[c][i];return v;}));}
/** Share of the squared brightness that the layers after the k-th carry. */
export const lost=(s:readonly number[],k:number)=>{const sq=(a:readonly number[])=>a.reduce((t,v)=>t+v*v,0);return sq(s.slice(k))/sq(s);};
const DONE=Object.fromEntries(Object.entries(PICTURES).map(([k,m])=>[k,parts(m)])) as Record<keyof typeof PICTURES,ReturnType<typeof svd>>;
export const stripesNeed=rank(PICTURES.stripes)*2*N,stretch=svd([[3,0],[4,5]]).s;
function Explore({lang}:StageProps){
 const zh=isZh(lang),[name,setName]=useState<keyof typeof PICTURES>('face'),[k,setK]=useState(3),d=DONE[name],m=keep(d,k),gone=lost(d.s,k);
 return <><Visual><ParamSim lang={lang} label={zh?'保留几层':'How many layers to keep'} onChange={(_,v)=>setK(v)} spec={{params:[{id:'k',label:zh?'层数':'Layers',min:1,max:N,step:1,value:k}],readouts:[{label:zh?'需要存储的数':'Numbers to store',value:k*(2*N+1)},{label:zh?'原图的数':'Numbers in the picture',value:N*N},{label:zh?'丢失的部分':'Part lost',value:100*gone,unit:'%'}],
   plot:{x:{label:zh?'第几层':'Layer',min:0,max:N+1},y:{label:zh?'奇异值':'Singular value',min:0,max:Math.ceil(d.s[0])},series:[{id:'s',label:zh?'每层的强度':'Strength of each layer',kind:'bars',points:d.s.map((v,i)=>[i+1,v<1e-9?0:v])}]}}}/><Field2D lang={lang} label={zh?`${k} 层相加的图`:`Picture from ${k} layers`} spec={{x:{label:zh?'列':'Column',min:0,max:N},y:{label:zh?'行':'Row',min:0,max:N},nx:N,ny:N,values:m.flat().map(v=>Math.max(0,Math.min(1,v))),quantity:{label:zh?'亮度':'Brightness'},scale:'light'}}/></Visual>
  <Controls label={zh?'图片':'Picture'}><Pick label={zh?'图片':'Picture'} value={name} options={[['face',zh?'笑脸':'face'],['stripes',zh?'格子布':'chequered cloth'],['noise',zh?'随机点':'random dots']]} onChange={setName}/><Note id="svd-note">{k*(2*N+1)<N*N?(zh?`存储量是原图的 ${(100*k*(2*N+1)/(N*N)).toFixed(0)}%。`:`Storage: ${(100*k*(2*N+1)/(N*N)).toFixed(0)} % of the original.`):(zh?'这比直接存原图还多。':'This needs more than the original.')}</Note></Controls></>;
}
function Compare({lang}:StageProps){const zh=isZh(lang);return <Visual><Table caption={zh?'只保留前几层时丢失的部分':'Part lost when only the first layers are kept'} head={[zh?'图片':'Picture',zh?'1 层':'1 layer',zh?'4 层':'4 layers',zh?'8 层':'8 layers']} rows={([['stripes',zh?'格子布':'chequered cloth'],['face',zh?'笑脸':'face'],['noise',zh?'随机点':'random dots']] as const).map(([k,n])=>[n,...[1,4,8].map(q=>`${(100*Math.abs(lost(DONE[k].s,q))).toFixed(1)}%`)])}/></Visual>;}
const ns=[64,512,1024],c1=values(ns),ss=[5,6.7,8],c2=values(ss);
export const lesson:LessonDef={id:'la-svd',title:L('A picture made of layers','一层层叠出的图片'),lead:L('Take a picture apart into simple layers and keep only the strong ones.','把一幅图拆成简单的层，只保留强的几层。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L('A chequered cloth is photographed with 32 × 32 = 1024 pixels. The brightness of each pixel is a number for its row multiplied by a number for its column.','一块格子布拍成 32 × 32 = 1024 像素的照片。每个像素的亮度，等于它所在行的一个数乘以所在列的一个数。'),
  question:{prompt:L('How many numbers are enough to rebuild the picture exactly?','要精确重建这幅图，多少个数就够了？'),choices:c1,answer:ensureChoice(closest(stripesNeed,ns),c1),correct:L('32 for the rows and 32 for the columns: 64. Such a picture has rank 1, however busy it looks.','行 32 个，列 32 个，共 64 个。不管看起来多花，这样的图秩都是 1。'),hint:L('Do two pixels in the same row tell you anything about each other?','同一行的两个像素之间有什么关系？'),
   wrong:{'512':no(['Much fewer will do.','远远用不了这么多。'],['Half of the pixels would still repeat the same pattern.','一半的像素仍在重复同一种图案。'],['Write down only the row numbers and the column numbers.','只写下各行的数和各列的数。']),'1024':no(['That is every single pixel.','那是逐个像素存储。'],['The pixels are not independent: all rows are multiples of one row.','像素之间并不独立：所有行都是同一行的倍数。'],['Write down only the row numbers and the column numbers.','只写下各行的数和各列的数。'])}}},
 {id:'explore',kind:'explore',title:L('Add layer after layer','一层层加上去'),Stage:Explore,body:L('How many layers does the face need until you recognise it, and until it looks clean? Compare with the cloth and with random dots.','笑脸要多少层才能认出来，多少层才显得干净？再和格子布、随机点比较。')},
 {id:'explain',kind:'explain',title:L('Singular values','奇异值'),Stage:Compare,body:L('The singular value decomposition writes any matrix as a sum of layers of the form “row numbers × column numbers”, sorted by strength. The strengths are the singular values.\n\nCutting the sum after k layers gives the closest possible matrix of rank k. It pays when the values fall quickly. In random dots no layer matters more than the next, so nothing can be saved.','奇异值分解把任何矩阵写成若干层之和，每层都是“行的数 × 列的数”，并按强度排序。这些强度就是奇异值。\n\n只取前 k 层，得到的是秩为 k 的矩阵中最接近原矩阵的一个。奇异值下降得快时才划算。随机点的每一层都差不多重要，所以什么也省不了。')},
 {id:'practice',kind:'practice',title:L('Variation: the longest arrow','变式：最长的箭头'),body:L('A matrix with the rows (3, 0) and (4, 5) turns the circle of all arrows of length 1 into an ellipse.','两行为 (3, 0) 和 (4, 5) 的矩阵，把所有长度为 1 的箭头组成的圆变成一个椭圆。'),
  question:{prompt:L('How long is the longest arrow afterwards?','变换后最长的箭头有多长？'),choices:c2,answer:ensureChoice(closest(stretch[0],ss),c2),correct:L('About 6.7. It is the largest singular value. The smallest is about 2.2, and their product is the determinant 15.','约 6.7，即最大的奇异值。最小的约为 2.2，两者的乘积是行列式 15。'),hint:L('(1, 0) becomes (3, 4), of length 5. Can an arrow in between do better?','(1, 0) 变成 (3, 4)，长度为 5。中间方向的箭头能更长吗？'),
   wrong:{'5':no(['That is where the two unit arrows end up.','那是两个单位箭头变换后的长度。'],['An arrow between them gains from both columns.','它们之间的箭头会同时得益于两列。'],['Try the arrow (0.7, 0.7).','试试箭头 (0.7, 0.7)。']),'8':no(['No arrow gets that long.','没有箭头能这么长。'],['The largest stretch is bounded by √(9 + 16 + 25) ≈ 7.1.','最大拉伸不超过 √(9 + 16 + 25) ≈ 7.1。'],['Try the arrow (0.7, 0.7).','试试箭头 (0.7, 0.7)。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Compare,body:L('Every matrix is a sum of simple layers; the singular values say how much each one matters. The same idea finds the main directions in data and removes noise.\n\nReal picture formats use other methods that suit the eye better.','每个矩阵都是若干简单层之和，奇异值说明每一层有多重要。同样的思路可以找出数据的主要方向，也能去除噪声。\n\n实际的图片格式使用更适合人眼的其他方法。')},
]};
