import {useState} from 'react';
import {apply,determinant,multiply,type Matrix} from '../../engines/linalg';
import {MatrixView} from '../primitives/MatrixView';
import {Plot2D} from '../primitives/Plot2D';
import type {LessonDef,StageProps} from '../player/types';
import {Controls,L,Visual,choice,ensureChoice} from './common';
import {Note,Pick,Table,closest,isZh,no,values} from './parts';

export const MOVES={turn:[[0,-1],[1,0]],wide:[[2,0],[0,1]],shear:[[1,1],[0,1]],mirror:[[-1,0],[0,1]]} satisfies Record<string,Matrix>;
export type Move=keyof typeof MOVES;
/** First a, then b, as one matrix. */
export const product=(a:Move,b:Move)=>multiply(MOVES[b],MOVES[a]);
export const same=(a:Matrix,b:Matrix)=>a.every((r,i)=>r.every((v,j)=>Math.abs(v-b[i][j])<1e-12));
const F:[number,number][]=[[0,0],[0,2],[1.2,2],[1.2,1.6],[.4,1.6],[.4,1.2],[1,1.2],[1,.8],[.4,.8],[.4,0],[0,0]];
export const shearArea=determinant([[1,1.5],[0,1]]);
const label=(zh:boolean):Record<Move,string>=>({turn:zh?'转 90°':'turn 90°',wide:zh?'加宽一倍':'double the width',shear:zh?'错切':'shear',mirror:zh?'左右翻转':'mirror left–right'});
function Explore({lang}:StageProps){
 const zh=isZh(lang),[a,setA]=useState<Move>('turn'),[b,setB]=useState<Move>('wide'),names=label(zh),M=product(a,b),N=product(b,a),opts=(Object.keys(MOVES) as Move[]).map(k=>[k,names[k]] as const),shape=(m:Matrix)=>F.map(p=>apply(m,p) as [number,number]);
 return <><Visual><Plot2D lang={lang} label={zh?'字母 F':'The letter F'} spec={{equal:true,x:{label:'x',min:-4.5,max:4.5},y:{label:'y',min:-3,max:4.5},series:[{id:'o',label:zh?'原图':'Before',kind:'line',points:F},{id:'ab',label:zh?'先 A 后 B':'A, then B',kind:'line',points:shape(M)},{id:'ba',label:zh?'先 B 后 A':'B, then A',kind:'line',points:shape(N)}]}}/><MatrixView lang={lang} label={zh?'先 A 后 B 的矩阵':'Matrix of A, then B'} spec={{name:'BA',matrix:M}}/><MatrixView lang={lang} label={zh?'先 B 后 A 的矩阵':'Matrix of B, then A'} spec={{name:'AB',matrix:N}}/></Visual>
  <Controls label={zh?'变换':'Moves'}><Pick label="A" value={a} options={opts} onChange={setA}/><Pick label="B" value={b} options={opts} onChange={setB}/><Note id="order-note">{same(M,N)?(zh?'两种顺序结果相同。':'Both orders give the same picture.'):(zh?'两种顺序结果不同。':'The two orders give different pictures.')} {zh?`面积乘以 ${Math.abs(determinant(M))}。`:`The area is multiplied by ${Math.abs(determinant(M))}.`}</Note></Controls></>;
}
function Columns({lang}:StageProps){const zh=isZh(lang),names=label(zh);return <Visual><Table caption={zh?'矩阵的两列就是两个单位箭头的去处':'The columns of a matrix are where the two unit arrows go'} head={[zh?'变换':'Move',zh?'(1, 0) 变成':'(1, 0) goes to',zh?'(0, 1) 变成':'(0, 1) goes to',zh?'行列式':'Determinant']} rows={(Object.keys(MOVES) as Move[]).map(k=>[names[k],`(${apply(MOVES[k],[1,0]).join(', ')})`,`(${apply(MOVES[k],[0,1]).join(', ')})`,determinant(MOVES[k])])}/></Visual>;}
const c1=[choice('same','The same picture','同一幅图'),choice('different','Two different pictures','两幅不同的图'),choice('smaller','The same shape, but one is smaller','形状相同，但其中一幅较小')],as=[1,1.5,2.5],c2=values(as);
export const lesson:LessonDef={id:'la-order',title:L('Turn first or stretch first?','先转还是先拉？'),lead:L('A matrix is a move of the plane. Do two moves in both orders and compare.','矩阵是对平面的一次变换。把两次变换按两种顺序各做一遍，比较结果。'),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L('You have a picture of the letter F. Once you turn it by 90° and then double its width. Once you double the width first and turn it afterwards.','有一幅字母 F 的图。一次先转 90°，再把宽度加倍；另一次先把宽度加倍，再转 90°。'),
  question:{prompt:L('What do you get?','得到什么？'),choices:c1,answer:ensureChoice(same(product('turn','wide'),product('wide','turn'))?'same':'different',c1),correct:L('Two different pictures. “Wider” acts on whatever is lying sideways at that moment: the height of the F in one case, its width in the other.','两幅不同的图。“加宽”作用于当时横着的那一边：一种情况下是 F 的高，另一种情况下是它的宽。'),hint:L('After the turn, which side of the F lies horizontally?','旋转之后，F 的哪一边是水平的？'),
   wrong:{same:no(['The order matters here.','这里顺序很重要。'],['For numbers 2 × 3 = 3 × 2, but moves of the plane are not numbers.','数满足 2 × 3 = 3 × 2，但平面变换不是数。'],['Compare the two outlines in the next step.','到下一步比较两个轮廓。']),smaller:no(['The areas are equal.','面积是相等的。'],['Both double the area once. The shapes differ.','两者都把面积加倍一次，不同的是形状。'],['Compare the two outlines in the next step.','到下一步比较两个轮廓。'])}}},
 {id:'explore',kind:'explore',title:L('Combine two moves','组合两次变换'),Stage:Explore,body:L('Compare the outlines and the two matrices. Then look for a pair of moves whose order does not matter.','比较轮廓和两个矩阵。再找出一对与顺序无关的变换。')},
 {id:'explain',kind:'explain',title:L('Reading a matrix','读懂矩阵'),Stage:Columns,body:L('The first column says where the arrow (1, 0) goes, the second where (0, 1) goes. Everything else follows, because the grid stays straight and evenly spaced.\n\nThe product `BA` means: first A, then B. The determinant is the factor by which areas grow; a minus sign says that the picture has been flipped over.','第一列说明箭头 (1, 0) 去了哪里，第二列说明 (0, 1) 去了哪里。其他一切由此决定，因为网格保持笔直且间隔均匀。\n\n乘积 `BA` 的意思是：先 A，后 B。行列式是面积放大的倍数；负号表示图形被翻了面。')},
 {id:'practice',kind:'practice',title:L('Variation: a leaning square','变式：倾斜的正方形'),body:L('The matrix with the rows (1, 1.5) and (0, 1) pushes every point sideways by 1.5 times its height. A square of area 1 becomes a strongly leaning parallelogram.','两行为 (1, 1.5) 和 (0, 1) 的矩阵，把每个点横向推移其高度的 1.5 倍。面积为 1 的正方形变成一个明显倾斜的平行四边形。'),
  question:{prompt:L('What is its area?','它的面积是多少？'),choices:c2,answer:ensureChoice(closest(shearArea,as),c2),correct:L('Still 1. Base and height have not changed. The determinant is 1 × 1 − 1.5 × 0 = 1.','仍是 1。底和高都没有变。行列式为 1 × 1 − 1.5 × 0 = 1。'),hint:L('Area of a parallelogram: base times height.','平行四边形的面积：底乘高。'),
   wrong:{'1.5':no(['That is how far the top moved.','那是顶边移动的距离。'],['Sliding a layer sideways does not change its size.','把一层横向滑动不会改变它的大小。'],['Think of a stack of cards that is pushed over.','想象一叠被推歪的纸牌。']),'2.5':no(['The sides became longer, the area did not.','边变长了，面积没有。'],['The height is still 1.','高仍然是 1。'],['Think of a stack of cards that is pushed over.','想象一叠被推歪的纸牌。'])}}},
 {id:'summary',kind:'summary',title:L('Summary','小结'),Stage:Columns,body:L('Matrix products describe moves done one after the other, so `AB` and `BA` usually differ. The determinant tells what happens to areas.\n\nAll moves here keep the origin fixed. A shift of the whole plane is not of this kind.','矩阵乘积描述先后进行的变换，所以 `AB` 和 `BA` 通常不同。行列式说明面积怎样变化。\n\n这里的变换都保持原点不动。整个平面的平移不属于这一类。')},
]};
