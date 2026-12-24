import {expect,test} from '@playwright/test';
import {inspect} from '../scripts/ux/checks.mjs';
/** The audit tool itself: each known defect is found, and a clean page reports nothing. */
const options={touch:true,phone:true,contrast:true,terms:[{id:'snapshot',pattern:'快照'}]};
const page0=(body:string)=>`<!doctype html><html lang="zh-CN" data-theme="dark"><meta name="viewport" content="width=device-width"><style>body{margin:0;background:#0b101a;color:#e7edf8;font:16px sans-serif}main{padding:16px}button,input{min-height:44px;min-width:44px;font-size:16px;border:1px solid #888}</style><body><main>${body}</main>`;
const cases:[string,string][]=[
 ['text-overlap','<div style="position:relative;height:40px"><span style="position:absolute;top:0">先验 0.2</span><span style="position:absolute;top:8px">概率条</span></div>'],
 ['text-graphic','<svg width="200" height="60"><line x1="0" y1="26" x2="200" y2="26" stroke="#fff" stroke-width="2"/><text x="40" y="32" fill="#fff" font-size="16">标签文字</text></svg>'],
 ['overflow-x','<div style="width:600px">宽</div>'],
 ['truncated','<div style="overflow:hidden;white-space:nowrap;width:80px">这一行文字被直接切断了没有提示</div>'],
 ['truncated','<div style="overflow-x:auto;white-space:nowrap;width:120px"><button>第一关</button><button>第二关的名字</button></div>'],
 ['small-text','<svg width="100" height="50" viewBox="0 0 400 200"><text x="20" y="100" fill="#fff" font-size="16">NAND</text></svg>'],
 ['small-target','<button style="min-height:0;height:24px">小按钮</button>'],
 ['covered','<p style="margin-top:0">被挡住的一段文字内容</p><button style="position:fixed;top:8px;left:8px;background:#333;color:#fff">助手</button>'],
 ['no-margin','<p style="margin:0 -16px">贴着屏幕边缘</p>'],
 ['unclear-input','<label>a <input value="0.2"></label>'],
 ['jargon','<h2>询问当前快照</h2>'],
 ['raw-value','<p>0.16000000000000003</p>'],
 ['raw-value','<pre>{\n "prior": 0.2\n}</pre>'],
 ['raw-value','<p>先想一想。。你会先检查什么？</p>'],
 ['contrast','<p style="color:#3a4256">看不清的文字</p>'],
 ['canvas-unchecked','<canvas width="50" height="50"></canvas>'],
];
test.use({viewport:{width:375,height:667}});
for(const [i,[type,body]] of cases.entries())test(`finds ${type} (${i+1})`,async({page})=>{await page.setContent(page0(body));expect((await page.evaluate(inspect,options)).map(x=>x.type)).toContain(type);});
test('a clean page has no findings',async({page})=>{
 await page.setContent(page0('<h1>贝叶斯更新</h1><p>先验概率是 0.2，后验概率是 0.667。</p><label>先验概率 P(A) <input value="0.2"></label><button>检查答案</button><svg width="200" height="80"><rect x="0" y="0" width="90" height="60" fill="#1c283a"/><text x="12" y="36" fill="#fff" font-size="16">节点</text><text x="100" y="75" fill="#fff" font-size="14">轴标题</text></svg>'));
 expect(await page.evaluate(inspect,options)).toEqual([]);
});
