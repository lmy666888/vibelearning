import {listTrace} from '../../../cs/algorithms/list';
import {treeNodes,treeTrace} from '../../../cs/algorithms/tree';
import type {TraversalOrder} from '../../../cs/core/contracts';
import type {ProblemId} from '../../../cs/judge/contracts';
import type {Localized} from '../../../platform/domain/contracts';
import {L} from '../make';

type Entry=number|null;
/** What differs between the Python problems: the empty start, and how numbers of your own are read and checked. */
export interface Task {starter:string;own:string;/** null when the text does not fit. */read:(text:string)=>Entry[]|null;right:(out:number[],input:readonly Entry[])=>boolean;help:Localized;bad:Localized;different:Localized}
/** Up to 64 whole numbers within ±999, the same limits as the judge. In a tree, “-” or null is a missing node. */
export function parseList(text:string,holes=false):Entry[]|null{const v=text.replace(/^\s*\[|\]\s*$/g,'').replaceAll('−','-').split(/[\s,，、]+/).filter(Boolean).map(w=>holes&&(w==='-'||/^null$/i.test(w))?null:Number(w));return v.length&&v.length<=64&&v.every(x=>x===null||Number.isInteger(x)&&Math.abs(x)<=999)?v:null;}
const same=(a:readonly Entry[],b:readonly Entry[])=>JSON.stringify(a)===JSON.stringify(b),sorted=(v:readonly Entry[])=>[...v as number[]].sort((a,b)=>a-b);
const HELP=L('Whole numbers with commas between them.','整数，用逗号隔开。');
const LIST:Task={own:'5, 2, 8, 1',read:t=>{const v=parseList(t);return v&&v.length<=12?v:null;},right:(out,input)=>same(out,listTrace({kind:'list',values:input}).result),help:HELP,bad:L('Use 1 to 12 whole numbers between −999 and 999.','请输入 1 到 12 个整数，范围 −999 到 999。'),different:L('It ran, but the order is not reversed yet','能运行，但顺序还没有反过来'),
 starter:`class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

def reverse(head):
    # turn every arrow round, then give back the new first box
    return head

def solve(values):
    head = None
    for v in reversed(values):
        head = Node(v, head)
    head = reverse(head)
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out
`};
const fits=(v:Entry[])=>{try{treeNodes(v);treeTrace({kind:'tree',values:v,order:'inorder'});return true;}catch{return false;}};
const TREE=(order:TraversalOrder):Task=>({own:'5, 3, 8, -, 4',read:t=>{const v=parseList(t,true);return v&&v.length<=15&&fits(v)?v:null;},right:(out,input)=>same(out,treeTrace({kind:'tree',values:input,order}).result),help:L('Row by row from the top. Write - where a node is missing.','从上往下一层一层写，没有节点的地方写 -。'),bad:L('Use up to 15 whole numbers, and - for a missing node. Nothing can hang below a missing node.','最多 15 项：整数，或用 - 表示没有节点。空位置下面不能再有节点。'),different:L('It ran, but the order is a different one','能运行，但顺序不对'),
 starter:`class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

def visit(node, out):
    # go left, go right, and append node.val to out at the right moment
    pass

def solve(values):
    nodes = [None if v is None else Node(v) for v in values]
    rest = iter(nodes[1:])
    for n in nodes:
        if n:
            n.left = next(rest, None)
            n.right = next(rest, None)
    out = []
    visit(nodes[0] if nodes else None, out)
    return out
`});
const TASKS:Record<ProblemId,Task>={
 'min-heap':{starter:'def solve(values):\n    # tidy the list here\n    return values\n',own:'5, 2, 8, 1',read:t=>parseList(t),right:(out,input)=>out.length===input.length&&same(sorted(out),sorted(input))&&out.every((v,i)=>!i||out[(i-1)>>1]<=v),help:HELP,bad:L('Use 1 to 64 whole numbers between −999 and 999.','请输入 1 到 64 个整数，范围 −999 到 999。'),different:L('It ran, but this is not a heap yet','能运行，但结果还不是堆')},
 'reverse-linked-list':LIST,'tree-preorder':TREE('preorder'),'tree-inorder':TREE('inorder'),'tree-postorder':TREE('postorder'),
};
export const task=(id:ProblemId)=>TASKS[id];
