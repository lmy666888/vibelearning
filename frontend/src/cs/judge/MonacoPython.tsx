import {t,l,useLocale,errorText} from '../../i18n/index';
import {useRef} from 'react';
import Editor,{loader,type OnMount} from '@monaco-editor/react';
import * as monaco from 'monaco-editor/editor/editor.api';
import 'monaco-editor/languages/definitions/python/register';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';
self.MonacoEnvironment={getWorker:()=>new EditorWorker()};
loader.config({monaco});
monaco.editor.defineTheme('vibelearning',{base:'vs-dark',inherit:true,rules:[],colors:{'editor.background':'#0b1421','editor.foreground':'#e6effa','editorLineNumber.foreground':'#8197b0','editor.lineHighlightBackground':'#152b3b','editor.selectionBackground':'#235354'}});
export default function MonacoPython({value,onChange,height,onRun,onSubmit,onReady}:{value:string;onChange:(v:string)=>void;height:number;onRun:()=>void;onSubmit:()=>void;onReady:()=>void}) {useLocale();
 const latest=useRef({onRun,onSubmit});latest.current={onRun,onSubmit};
 const mounted:OnMount=(editor,m)=>{editor.addCommand(m.KeyMod.CtrlCmd|m.KeyCode.Enter,()=>latest.current.onRun());editor.addCommand(m.KeyMod.CtrlCmd|m.KeyMod.Shift|m.KeyCode.Enter,()=>latest.current.onSubmit());onReady();};
 return <Editor height={height} language="python" theme="vibelearning" value={value} onChange={v=>onChange(v??'')} onMount={mounted} loading={<p>{t("judge:loading_local_python_editor")}</p>} options={{editContext:false,ariaLabel:'Python code editor',automaticLayout:true,minimap:{enabled:false},fontSize:14,lineNumbers:'on',tabSize:4,insertSpaces:true,autoIndent:'full',matchBrackets:'always',wordWrap:'on',scrollBeyondLastLine:false,padding:{top:12},accessibilitySupport:'on'}}/>;
}
