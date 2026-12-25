import type {Lang} from '../player/types';
/** The engines describe their steps in short English phrases. Here they become words for people, in both languages. */
const WORDS:Record<string,[string,string]>={
 alloc:['create','创建'],call:['call','调用'],return:['return','返回'],arg:['argument','参数'],force:['compute','计算'],hit:['reuse','复用'],bind:['name','命名'],set:['assign','赋值'],lookup:['look up','查找'],eval:['compute','计算'],gc:['clean-up','回收'],result:['result','结果'],
 live:['in use','在用'],escaped:['escaped','已逃逸'],marked:['marked','已标记'],unreachable:['unreachable','到不了'],freed:['freed','已释放'],leaked:['leaked','泄漏'],promoted:['promoted','晋升'],old:['old','老年代'],
 root:['variable','变量'],swept:['swept','已清除'],collected:['collected','已回收'],'survives → old':['kept → old','留下 → 老年代'],checked:['checked','查过'],'✓ found':['✓ found','✓ 找到'],extends:['extends','继承'],evaluated:['computed','计算次数'],'cache hits':['cache hits','缓存命中'],
 'collector checkpoint':['the garbage collector may run here','垃圾回收器可以在这里运行'],
};
const PHRASES:[RegExp,string][]=[[/^allocate (.+) (#\d+)$/s,'创建 $1 $2'],[/^(.+): reuse cached value$/s,'$1：直接用记住的值'],[/^(.+): evaluate (.+)$/s,'$1：计算 $2'],[/^call (.+)$/s,'调用 $1'],[/^(.+) returns (.+)$/s,'$1 返回 $2'],[/^(.+) = closure (#\d+)$/s,'$1 = 函数 $2'],[/^(.+): not found$/s,'$1：没有找到'],[/^result (.+)$/s,'结果 $1'],[/^mark (\d+)$/,'标记 $1'],[/^rc (\d+)$/,'计数 $1'],[/^(.+) \(stack\)$/s,'$1（栈）']];
export function word(lang:Lang,text:string):string{
 const w=Object.hasOwn(WORDS,text)?WORDS[text]:null;if(w)return w[lang==='zh-CN'?1:0];
 if(lang!=='zh-CN')return text;for(const [re,to] of PHRASES)if(re.test(text))return text.replace(re,to);return text;
}
