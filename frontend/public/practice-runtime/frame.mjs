// Runs with opaque origin (sandbox allow-scripts, WITHOUT allow-same-origin).
let connected=false;
addEventListener('message',event=>{
 if(connected||event.source!==parent||event.data?.kind!=='connect'||event.ports.length!==1)return;
 connected=true;const port=event.ports[0];
 const url=URL.createObjectURL(new Blob([`import(${JSON.stringify(new URL('./worker.mjs',import.meta.url).href)}).catch(e=>postMessage({kind:"result",status:"load_error",stdout:"",stderr:String(e.message).slice(0,512)}));`],{type:'text/javascript'}));
 const worker=new Worker(url,{type:'classic',credentials:'omit'});
 worker.onmessage=event=>port.postMessage(event.data);
 worker.onerror=event=>port.postMessage({kind:'result',status:'load_error',stdout:'',stderr:String(event.message||'Python worker failed to load.').slice(0,512)});
 let deadline;
 const stop=()=>{clearTimeout(deadline);worker.terminate();URL.revokeObjectURL(url);};
 addEventListener('pagehide',stop,{once:true});
 port.onmessage=event=>{if(event.data?.kind==='stop'){stop();return;}if(event.data?.kind==='run'){deadline=setTimeout(()=>{stop();port.postMessage({kind:'result',status:'timeout',stdout:'',stderr:''});},3000);worker.postMessage(event.data);}};port.start();
});
