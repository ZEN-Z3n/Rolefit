'use strict';
const BrowserAI=(()=>{
 let worker=null,waiting=null,current='';
 const models=[
  ['0.6B','Light · about 0.5 GB to download · for a first try'],
  ['1.7B','Balanced · about 1.2 GB · for most laptops'],
  ['4B','Detailed editing · about 2.6 GB · needs more GPU memory'],
  ['8B','Largest model · about 5 GB · best on a high-memory GPU']
 ];
 function finish(error,value){
  const q=waiting;
  if(!q)return;
  waiting=null;clearTimeout(q.timer);
  if(error)q.reject(new Error(error));else q.resolve(value);
 }
 function cancel(message='Cancelled.'){
  if(worker)worker.terminate();
  worker=null;current='';finish(message);if(api.onReset)api.onReset();
 }
 function request(payload,progress){
  if(!worker||waiting)return Promise.reject(Error('Choose an available model and retry.'));
  return new Promise((resolve,reject)=>{
   const arm=()=>{clearTimeout(waiting.timer);waiting.timer=setTimeout(()=>cancel('No progress for five minutes. Check your connection or try a smaller model.'),300000)};
   waiting={resolve,reject,progress,arm};arm();
   try{worker.postMessage(payload)}catch{cancel('Could not start the model worker.')}
  });
 }
 async function load(id,progress){
  if(!models.some(pair=>pair[0]===id))throw Error('Unknown model.');
  if(worker&&current===id&&!waiting)return;
  cancel();
  const w=new Worker(new URL('./qwen-worker.js?v=2',document.baseURI),{type:'module'});
  worker=w;
  w.onmessage=({data})=>{
   if(w!==worker||!waiting)return;
   if(data.type==='progress'){waiting.arm();waiting.progress?.(data.text);return}
   if(data.type==='error'){cancel(data.message);return}
   if(data.type==='ready'){current=id;finish(null,true);return}
   if(data.type==='result')finish(null,{items:data.items});
  };
  w.onerror=e=>{e.preventDefault();if(w===worker)cancel('The on-device AI could not start. Try a compatible desktop browser or Quick polish.')};
  await request({type:'load',id},progress);
 }
 function rewrite(data){
  if(!current||data.model!==current)return Promise.reject(Error('Please choose the model again.'));
  // Never give the generator the job posting or a list of skills from other lines.
  // Use the spelling of the matching alias that is present in this statement.
  const focus=data.items.map(line=>{
   const source=Core.norm(line);
   return data.terms.map(t=>t.keys.find(k=>Core.has(source,k))).filter(Boolean).slice(0,6);
  });
  return request({type:'edit',focus,items:data.items,profiles:data.profiles,strict:data.preserve_figures===true},t=>{
   const el=document.getElementById('stageText');
   if(el)el.textContent=(data.batch||'')+t;
  });
 }
 const api={models,active:()=>!!worker,cancel,load,rewrite,onReset:null};
 return api;
})();
