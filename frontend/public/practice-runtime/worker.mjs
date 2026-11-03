import {loadPyodide} from './v0.29.3/pyodide.mjs';
let used=false;
try {
 const pyodide=await loadPyodide({indexURL:new URL('./v0.29.3/',import.meta.url).href,fullStdLib:false});
 // Defense in depth, NOT a security boundary. CSP and opaque origin are independently tested.
 for(const key of ['Worker','SharedWorker','WebSocket','XMLHttpRequest','fetch','importScripts']){
  try{Object.defineProperty(globalThis,key,{value:undefined,writable:false,configurable:false});}catch{}
 }
 postMessage({kind:'ready',python:pyodide.runPython('import sys; sys.version.split()[0]')});
 onmessage=event=>{
  if(used||event.data?.kind!=='run')return;used=true;
  const {source,stdin}=event.data;
  if(typeof source!=='string'||new TextEncoder().encode(source).length>20000||typeof stdin!=='string'||new TextEncoder().encode(stdin).length>2048)return;
  pyodide.globals.set('_practice_source',source);pyodide.globals.set('_practice_stdin',stdin);
  try {
   const result=pyodide.runPython(`
import sys, io, json, traceback
class _PracticeOutput(io.StringIO):
    def __init__(self):
        super().__init__()
        self.count = 0
        self.exceeded = False
    def write(self, text):
        size = len(text.encode('utf-8'))
        if self.count + size > 4096:
            self.exceeded = True
            raise RuntimeError('Practice output limit exceeded')
        self.count += size
        return super().write(text)
_out, _err = _PracticeOutput(), _PracticeOutput()
sys.stdin = io.TextIOWrapper(io.BytesIO(_practice_stdin.encode('utf-8')))
sys.stdout, sys.stderr = _out, _err
_status = 'completed'
try:
    exec(compile(_practice_source, '<browser-practice>', 'exec'), {'__name__': '__main__'})
except SyntaxError:
    _status = 'syntax_error'
    try: traceback.print_exc(file=_err)
    except BaseException: pass
except BaseException:
    _status = 'runtime_error'
    try: traceback.print_exc(file=_err)
    except BaseException: pass
if _out.exceeded or _err.exceeded:
    _status = 'output_limit'
json.dumps({'kind': 'result', 'status': _status, 'stdout': _out.getvalue(), 'stderr': _err.getvalue()})
`);
   postMessage(JSON.parse(result));
  }catch{postMessage({kind:'result',status:'runtime_error',stdout:'',stderr:'Python runtime did not return a valid practice result.'});}
 };
}catch{postMessage({kind:'result',status:'load_error',stdout:'',stderr:'Local Python assets could not initialize.'});}
