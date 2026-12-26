'use strict';
const $=id=>document.getElementById(id), all=selector=>Array.from(document.querySelectorAll(selector)), on=(id,fun)=>$(id).onclick=fun;
const symbols={
 layers:'M12 3 2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 folder:'M3 19V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M3 10h18',
 down:'m6 9 6 6 6-6',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4.5 2.6q-1.5.9-1.5 2.4 M12 17h.01',
 save:'M4 3h13l4 4v13H3V3z M8 3v6h8V3 M7 20v-7h10v7',
 download:'M12 3v12 M7 10l5 5 5-5 M3 15v5h18v-5',upload:'M12 16V3 M7 8l5-5 5 5 M3 15v5h18v-5',
 arrow:'M4 12h16m-6-6 6 6-6 6',plus:'M5 12h14 M12 5v14',minus:'M5 12h14',
 clipboard:'M9 5H5v16h14V5h-4 M9 3h6v4H9z M9 12h6 M9 16h4',
 spark:'M9 3l2.15 6.85L18 12l-6.85 2.15L9 21l-2.15-6.85L0 12l6.85-2.15z M19 2v6m-3-3h6m-3 11v4m-2-2h4',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3',
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7z M13 14h4v6h-4z',
 expand:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',x:'M5 5l14 14M5 19 19 5',undo:'M4 4v6h6 M4 10a9 9 0 1 1 2 8',
 lines:'M4 6h16M4 12h16M4 18h11',eye:'M2 12Q12 -4 22 12Q12 28 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 file:'M5 3h9l5 5v13H5z M14 3v6h5 M9 13h6 M9 17h6',check:'M4 12l5 5L20 6',cpu:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
 refresh:'M20 4v6h-6m6 0a8 8 0 1 0 0 6',print:'M7 9V3h10v6 M7 17H3V9h18v8h-4 M7 14h10v7H7z',
 trash:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7m4-7v7'
};
const icon=n=>'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[n]+'"/></svg>';
all('i[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modal=$('modal'), token=document.querySelector('meta[name=session]').content;
let tab='inputs', demo=true, template=0, tight=false, fontSize=11, preserve=false, override=null, zoom=null, pages=0, a, rows=[], sourceRows=[], ordered=[], model='', models=[], modelStatus='', pending=false, history=[], lastJob=null, detected=[], timer, toastTimer, running=false, requestId=0;
const src=()=>$('resume').value, text=()=>$('draft').value, job=()=>$('job').value, theme=()=>Core.templates[template], fmt=()=>({...theme(),size:fontSize,tight});
function toast(s,ms=4100){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,ms)}
function dismiss(){if(running)requestId++;modal.close()}
on('close',dismiss);modal.addEventListener('cancel',()=>{if(running)requestId++});
modal.addEventListener('click',e=>{if(e.target===modal&& !running){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}});
function popup(title,body,foot='',size=''){
 $('mtitle').textContent=title;$('mbody').innerHTML=body;$('mfoot').innerHTML=foot;modal.className=size;$('mbody').scrollTop=0;
 if(!modal.open)modal.showModal();
}
function ask(title,body,action,fn){
 popup(title,'<p>'+esc(body)+'</p>','<button id="no" class="outline">Cancel</button><button id="yes" class="solid">'+esc(action)+'</button>');
 on('no',dismiss);on('yes',()=>{dismiss();fn()});
}
async function api(path,data={},binary=false){
 const response=await fetch('/'+path,{method:'POST',headers:{'X-Rolefit':token,'Content-Type':data instanceof Blob?'application/octet-stream':'application/json'},body:data instanceof Blob?data:JSON.stringify(data)});
 if(!response.ok)throw Error((await response.json()).error||'Operation failed.');
 return binary?response.blob():response.json();
}
function view(name){
 tab=name;['inputs','editor','analysis'].forEach(k=>$(k).hidden=k!==name);
 all('[data-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tab===name));$('fields').scrollTop=0;
}
all('[data-tab]').forEach(b=>b.onclick=()=>{render();view(b.dataset.tab)});
function widen(value){
 document.body.classList.toggle('wide',value);
 $('mobile').innerHTML=icon(value?'lines':'eye')+(value?'Editor':'Preview');
 requestAnimationFrame(resize);
}
on('home',()=>widen(false));['mobile','full'].forEach(id=>on(id,()=>widen(!document.body.classList.contains('wide'))));
function calcZoom(){
 const w=$('canvas').clientWidth, room=w-(w<550?32:w<800?48:76);
 return zoom??Math.max(.25,Math.min(1,room/794,.91+(window.innerHeight-870)*.00027));
}
function resize(){
 if(!$('canvas').clientWidth)return;
 const z=calcZoom();
 $('stage').style.width=794*z+'px';$('stage').style.height=(pages*(1122.53+25)-25)*z+'px';
 $('pages').style.transform='scale('+z+')';$('fit').textContent=Math.round(z*100)+'%';
}
on('minus',()=>{zoom=Math.max(.25,calcZoom()-.1);resize()});on('plus',()=>{zoom=Math.min(1.55,calcZoom()+.1);resize()});on('fit',()=>{zoom=null;resize()});
window.addEventListener('resize',resize);
window.addEventListener('beforeprint',render);
function unparse(list){return list.map(r=>(r.kind==='head'?'\n':r.kind==='bullet'?'- ':'')+r.text).join('\n').trim()}
function renderPages(){
 const f=fmt(), root=$('pages'), hidden=!$('right').offsetWidth;
 if(hidden){$('right').style.cssText='display:flex;position:absolute;visibility:hidden;left:-2000px;width:900px'}
 root.replaceChildren();pages=0;let sheet,bottom;
 function newPage(){
  sheet=document.createElement('article');sheet.className='sheet'+(f.center?' center':'')+(f.rule?' rule':'')+(f.upper?' upper':'')+(tight?' tight':'');
  sheet.style.fontFamily='"'+f.font+'", Arial, sans-serif';sheet.style.fontSize=fontSize+'pt';sheet.style.setProperty('--accent',f.color);sheet.style.setProperty('--name',f.name+'pt');
  root.append(sheet);pages++;bottom=sheet.clientHeight-parseFloat(getComputedStyle(sheet).paddingBottom)-2;
 }
 newPage();
 const overflow=el=>el.offsetTop+el.offsetHeight>bottom;
 for(let i=0;i<ordered.length;i++){
  const row=ordered[i],el=document.createElement('div');el.className=row.kind;el.textContent=(row.kind==='bullet'?'•  ':'')+row.text;sheet.append(el);
  if(overflow(el)&&sheet.children.length>1){
   let p=el.previousElementSibling, carry=[];
   while(p&&['head','title'].includes(p.className)&&carry.length<2){carry.unshift(p);p=p.previousElementSibling}
   if(!p)carry=[];
   newPage();sheet.append(...carry,el);
  }
  if(overflow(el)){
   let rest=el.textContent;
   while(overflow(el)&&rest.length){
    let lo=0,hi=rest.length;
    while(lo+1<hi){
     const n=Math.floor((lo+hi)/2);el.textContent=rest.slice(0,n);if(overflow(el))hi=n;else lo=n;
    }
    const gap=rest.lastIndexOf(' ',lo);if(gap>lo*.75)lo=gap;
    if(lo<1){if(sheet.children.length===1)break;newPage();sheet.append(el);el.textContent=rest;continue}
    el.textContent=rest.slice(0,lo);rest=rest.slice(lo).trimStart();
    if(!rest)break;
    const fixed=el.cloneNode(true);el.replaceWith(fixed);newPage();el.className='body';el.textContent=rest;sheet.append(el);
   }
  }
 }
 if(!ordered.length)sheet.innerHTML='<div class="blank">'+icon('file')+'<b>Your résumé will appear here</b><p>Import a file or paste your text to begin.</p></div>';
 if(hidden)$('right').removeAttribute('style');
 $('pageCount').textContent=pages+' page'+(pages===1?'':'s');$('tname').textContent=f.title;resize();
}
function showScore(){
 let score=a.score, dash=score===null?'–':score;
 $('scorecard').innerHTML='<div class="meter"><svg viewBox="0 0 80 80"><circle r="35" cx="40" cy="40" fill="none" stroke="#d2e7de" stroke-width="6"/><circle r="35" cx="40" cy="40" fill="none" stroke="#218569" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="'+(score||0)+' 100"/></svg><span>'+dash+'<small>/ 100</small></span></div><div class="scoretext"><b>ATS estimate</b><p>'+(score===null?'Add a résumé and job terms':a.matched.length+' of '+a.terms.length+' job terms matched')+'</p><button id="details" class="link">View breakdown '+icon('arrow')+'</button></div><div class="target">'+(score>=95?'Target met':'Goal 95+')+'</div>';
 on('details',()=>view('analysis'));
 $('termCount').textContent=a.terms.length+' job terms detected';
 const chips=(terms,missing)=>terms.map(k=>'<span class="chip '+(missing?'warn':'')+'">'+esc(k.name)+(k.priority===2?' ×2':'')+'</span>').join('');
 const baseline=Core.audit(src(),sourceRows,a.terms).score;
 $('analysis').innerHTML='<div class="lab"><h3>Match breakdown</h3><button id="method" class="link edge">How it works</button></div><p>Local estimate only. Employer rankings and interview decisions vary.</p>'+
 (score===null?'<div class="callout">Enter a job description, then review the detected terms.</div>':(text()!==src()?'<div class="callout">Original '+(baseline??'–')+' → Current '+score+' / 100</div>':'')+'<div class="measure">'+a.parts.map(([k,v,n])=>'<div><div class="row"><span>'+k+'</span><strong>'+v+' / '+n+'</strong></div><div class="track"><div style="width:'+100*v/n+'%"></div></div></div>').join('')+'</div>')+
 (score===null?'':'<button id="evidence" class="outline">'+icon('layers')+' Compare job evidence '+icon('arrow')+'</button>')+'<div class="lab"><h3>Missing terms ('+a.missing.length+')</h3><button id="adjust" class="link edge">Edit terms</button></div><div class="chipset">'+(chips(a.missing,true)||'<p>No missing terms detected.</p>')+'</div>'+
 '<h3>Matched terms ('+a.matched.length+')</h3><div class="chipset">'+chips(a.matched,false)+'</div>'+
 '<h3>Next steps</h3><ul>'+[...(pages>1?['Check page '+pages+'. Try Compact spacing in Layout if you want a shorter document.']:[]),...a.fixes,'Verify job titles, dates, contact links and each claim before export.'].map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>';
 on('adjust',editTerms);on('method',method);if($('evidence'))on('evidence',evidence);
}
function method(){
 popup('How the estimate works','<p>This English-language checklist is computed here on your device. It cannot predict how an employer will rank an application. 95 is a personal goal.</p>'+
 '<div class="block"><b>50 · Job terms</b><p>Weighted share of detected terms found outside the name, headings and contact lines. A term on a line with “required”, “must have”, “essential”, “minimum” or “mandatory” gets twice the weight. Repeating it earns nothing extra.</p></div>'+
 '<div class="block"><b>20 · Evidence in context</b><p>Weighted share of the same terms in descriptions under Experience, Projects, Research, Leadership or Achievements. Mentions alone cannot prove proficiency.</p></div>'+
 '<div class="block"><b>18 · Structure and contact</b><p>Three points each for a name, email, phone or link, education, skills and a work or project description.</p></div>'+
 '<div class="block"><b>12 · Bullet quality</b><p>Up to five for recognized action verbs and four for 32–215 character bullets, each measured over at least three bullets. Up to three for two bullets with numbers. Check that numbers represent real scope or results.</p></div><p>Term extraction uses a vocabulary and text patterns. Review unusual abbreviations, eligibility, degree requirements and years of experience yourself.</p>');
}
function editTerms(){
 popup('Review job terms','<p>Use commas to separate skills from the job description. Remove company names or unrelated words. Editing this list changes the estimate without editing your résumé.</p><textarea rows="6" id="terms">'+esc(a.terms.map(x=>x.name).join(', '))+'</textarea><p>Up to 50 terms. Editing the job description restores automatic detection.</p>','<button class="link" id="automatic">Reset to detected</button><button class="solid" id="setterms">Update terms</button>');
 on('automatic',()=>{override=null;dismiss();render()});on('setterms',()=>{override=$('terms').value.trim()||null;dismiss();render()});
}
function render(){
 clearTimeout(timer);sourceRows=Core.parse(src());rows=Core.parse(text());
 if(job()!==lastJob){lastJob=job();detected=Core.discover(lastJob)}
 a=Core.audit(text(),rows,Core.custom(override,detected));ordered=Core.orderRows(rows,theme(),preserve);renderPages();showScore();
 $('wordcount').textContent=(src().trim()?src().trim().split(/\s+/).length:0)+' words';
 $('badge').hidden=!demo;$('undo').disabled=!history.length;$('revert').disabled=text()===src();
 $('startHint').innerHTML=demo?'<button id="fresh" class="link">Clear example</button> to start with your own details.':!text()&&!job()?'<button id="example" class="link">Load a security internship example</button>':text()!==src()&&src()?'<span>Editor has changes. Replacing the input resets the draft.</span>':'';
 if($('fresh'))on('fresh',()=>{const custom=job()!==Core.sample.job?job():'';load({job:custom})});if($('example'))on('example',()=>load({...Core.sample,demo:true}));
}
function updateDraft(next){lastEdit=0;
 if(next!==text()){history.push(text());history=history.slice(-25);$('draft').value=next}
 render();
}
function load(data){
 $('resume').value=String(data.resume??'').slice(0,60000);unmodified=src();$('draft').value=String(data.draft??src()).slice(0,60000);$('job').value=String(data.job??'').slice(0,40000);
 demo=!!data.demo;history=[];override=typeof data.override==='string'?data.override:null;template=Number.isInteger(data.template)&&Core.templates[data.template]?data.template:0;
 tight=!!data.tight;preserve=!!data.preserve;fontSize=[10,10.5,11,11.5,12].includes(data.size)?data.size:11;zoom=null;
 view('inputs');render();$('canvas').scrollTop=0;
}
function replaceSource(value){
 if(text()!==src())history.push(text());else history=[];
 $('resume').value=value;unmodified=src();$('draft').value=value;demo=false;render();
}
$('resume').addEventListener('beforeinput',e=>{
 if(src()!==text()&&text().trim()&&!confirm('Replace your edited draft with the changed source? Undo in Editor can restore it.'))e.preventDefault();
});
$('resume').oninput=()=>{if(demo&&job()===Core.sample.job&&!src().includes('riya.sen@example.com')){$('job').value='';override=null}if(text()!==unmodified)history.push(text());$('draft').value=src();unmodified=src();demo=false;schedule()};
let unmodified=Core.sample.resume;
function schedule(){clearTimeout(timer);timer=setTimeout(render,160)}
$('job').oninput=()=>{override=null;schedule()};
let lastEdit=0;
$('draft').addEventListener('beforeinput',()=>{if(Date.now()-lastEdit>900){history.push(text());history=history.slice(-25)}lastEdit=Date.now()});
$('draft').oninput=()=>{if(demo&&!text().includes('riya.sen@example.com')&&job()===Core.sample.job)$('job').value='';demo=false;schedule()};
on('undo',()=>{if(history.length){$('draft').value=history.pop();render()}});
on('revert',()=>ask('Restore original?','This replaces the editor text with your input résumé.','Restore',()=>updateDraft(src())));
on('reset',()=>{if((demo&&text()===Core.sample.resume&&job()===Core.sample.job)||(!text()&&!job()))load({});else ask('New résumé?','Save a draft first if you want to return to this revision.','Start fresh',()=>load({}))});
on('clearJD',()=>{$('job').value='';override=null;render()});
on('paste',async()=>{try{const t=await navigator.clipboard.readText();if(!t)throw Error();$('job').value=t.slice(0,40000);override=null;render()}catch{$('job').focus();$('job').select();toast('Press Ctrl + V to paste the job description.')}});
on('import',()=>$('file').click());$('file').onchange=()=>{readFile($('file').files[0]);$('file').value=''};
for(const action of ['dragover','drop','dragleave'])$('drop').addEventListener(action,e=>{e.preventDefault();$('drop').classList.toggle('dropzone',action==='dragover');if(action==='drop')readFile(e.dataTransfer.files[0])});
async function readFile(f){
 if(!f)return;
 if(f.size>10485760)return toast('File too large. Maximum size is 10 MB.');
 const kind=f.name.split('.').pop().toLowerCase();
 if(!['txt','md','docx','pdf'].includes(kind))return toast('Choose a PDF, DOCX, TXT or MD file.');
 if(text().trim()&&text()!==Core.sample.resume&&!confirm('Replace the current résumé with this file? Save a draft first to keep a copy.'))return;
 try{
  toast('Reading the document on this device…',15000);const data=await api('read/'+kind,f);
  if(job()===Core.sample.job){$('job').value='';override=null}
  replaceSource(data.text);view('inputs');toast(data.note||'File imported.',6000);
 }catch(e){toast(e.message,7000)}
}
on('repair',()=>{
 let merged=[];
 for(const line of text().split('\n')){
  const prev=merged.at(-1)||'';
  if(Core.marker.test(prev.trim())&&line.trim()&&!Core.marker.test(line.trim())&&!Core.category(line.trim())&&!/[.!?:]$/.test(prev.trim())&&!/[|@]|20\d{2}/.test(line)&&!/^[A-Z][A-Z ]+$/.test(line.trim()))merged[merged.length-1]=prev.trimEnd()+' '+line.trim();
  else merged.push(line);
 }
 if(merged.join('\n')===text())return toast('No wrapped bullets found.');
 updateDraft(merged.join('\n'));toast('Review the joined lines. Undo restores the previous version.');
});
on('compare',()=>popup('Original and current résumé','<div class="split"><section><h3>Original input</h3><div class="textout">'+esc(src())+'</div></section><section><h3>Current export order</h3><div class="textout">'+esc(unparse(ordered))+'</div></section></div>','','large'));

function gallery(){
 render();
 const tiles=Core.templates.map(t=>{
  const headings=Core.orderRows(rows,t).filter(r=>r.kind==='head').map(r=>r.text);
  const name=rows.find(r=>r.kind==='name')?.text||'Alex Sharma';
  const sample=(headings.length>=2?headings:t.order[0]?t.order:['summary','experience','education']).slice(0,3);
  return '<button class="tile '+(template===t.id?'chosen':'')+'" data-template="'+t.id+'"><div class="thumb" style="font-family:'+t.font+', serif;color:'+t.color+'"><b style="text-align:'+(t.center?'center':'left')+'">'+esc(name.slice(0,23))+'</b><em style="width:75%;'+(t.center?'margin:5px auto;':'')+'"></em>'+
  sample.map(h=>'<strong style="'+(t.rule?'border-bottom:1px solid currentColor;':'')+'">'+esc(t.upper?h.toUpperCase():h[0].toUpperCase()+h.slice(1).toLowerCase())+'</strong><em></em><em style="width:78%"></em>').join('')+'</div><div class="row"><strong>'+t.title+'</strong>'+(template===t.id?icon('check'):'')+'</div><small>'+t.tag+'</small><p>'+esc(t.info)+'</p></button>';
 }).join('');
 popup('Choose a template','<p>10 single-column styles. Choosing one reorders whole sections and keeps your entries intact. Use Layout to keep the original order.</p><div class="gallery">'+tiles+'</div>','<button class="link" id="research">Sources and design notes '+icon('arrow')+'</button>','large');
 all('[data-template]').forEach(b=>b.onclick=()=>{template=+b.dataset.template;preserve=false;dismiss();render();$('canvas').scrollTop=0;if(window.innerWidth<=800)widen(true);toast(theme().title+' applied. Review the section order before export.')});
 on('research',sources);
}
on('template',gallery);on('templates',gallery);
function sources(){
 popup('Template sources','<p>These original styles adapt public guidance. Company advice and individual success stories do not establish that a layout caused a job offer.</p>'+
 Core.templates.map(t=>'<div class="block"><strong>'+t.title+' · '+esc(t.source)+'</strong><p>'+esc(t.info)+'</p></div>').join('')+
 '<p>See SOURCES.md in the app folder for full references and individual Google and Microsoft candidate examples.</p>','<button class="outline" id="back">Back to templates</button>');
 on('back',gallery);
}
on('layout',()=>{
 popup('Page layout','<p>Every layout uses A4 pages with selectable text. No content is removed to fit a page.</p><label for="sz">Body type size</label><select id="sz">'+[10,10.5,11,11.5,12].map(n=>'<option value="'+n+'" '+(n===fontSize?'selected':'')+'>'+n+' pt</option>').join('')+'</select><label><input type="checkbox" id="tight" '+(tight?'checked':'')+'>Compact spacing</label><label><input type="checkbox" id="preserve" '+(preserve?'checked':'')+'>Keep the order from my editor</label><div class="callout" id="layoutInfo"></div>',
 '<button id="shrink" class="outline">Try one page</button><button class="solid" id="done">Done</button>');
 function layoutInfo(){$('layoutInfo').textContent=theme().title+' · '+fontSize+' pt · '+pages+' page'+(pages===1?'':'s')+(pages>1?'  ·  Review longer entries for repetition.':'')}
 layoutInfo();
 for(const id of ['sz','tight','preserve'])$(id).onchange=()=>{tight=$('tight').checked;preserve=$('preserve').checked;fontSize=+$('sz').value;render();layoutInfo()};
 on('shrink',()=>{if(pages>1){tight=true;render();while(pages>1&&fontSize>10){fontSize-=.5;render()}}$('sz').value=fontSize;$('tight').checked=tight;layoutInfo()});on('done',dismiss);
});
function labelModel(s){if(s==='qwen3:8b')return 'Qwen3 8B';return s.replace('granite3.1-moe:3b','Granite 3B').replace('qwen3:','Qwen3 ').replace('mistral:','Mistral ').replace(/(\d)b$/,'$1B')}
let modelTimer;
async function refresh(force=false){
 clearTimeout(modelTimer);
 try{
  const d=await api(force?'refresh':'models');models=d.models;modelStatus=d.status;pending=d.loading;
  if(!models.includes(model))model=models.includes('qwen3:8b')?'qwen3:8b':models[0]||'';
 }catch{modelStatus='Local service unavailable. Reopen START.cmd.';models=[];pending=false;model=''}
 $('modelLabel').textContent=pending?'Checking AI':model?labelModel(model):'AI setup';$('model').classList.toggle('offline',!model);
 if(modal.open&&$('modelOptions'))modelMenu();
 if(pending)modelTimer=setTimeout(()=>refresh(),1300);
}
const choice=(id,symbol,title,note)=>'<button class="choice" id="'+id+'">'+icon(symbol)+'<span>'+esc(title)+'<p>'+esc(note)+'</p></span>'+icon('arrow')+'</button>';
function modelMenu(){
 popup('Local AI','<div id="modelOptions" class="callout">'+esc(pending?'Starting the local service…':model?model+' · Cloud access disabled':modelStatus)+'</div>'+
 models.map((m,i)=>choice('choose'+i,'cpu',labelModel(m),m+(m===model?' · Selected':''))).join('')+
 '<p>Rolefit starts a local Ollama process. Only installed text models are listed. No API key is needed.</p><div class="block">'+(pending?'<b>Checking local models</b>':models.includes('qwen3:8b')?'<b>Qwen3 8B is installed</b><p>Ready for offline use. Rolefit chooses Qwen3 8B on startup. You can select another installed model above.</p>':'<b>Qwen3 8B is unavailable</b><p>Check Ollama and refresh the model list. On a new PC, use REPAIR-QWEN.cmd once with internet access to download the model.</p>')+'</div><p>Quick polish works without a model. It applies writing rules and prioritizes existing skills.</p>',
 '<button class="outline" id="refresh">'+icon('refresh')+' Refresh models</button><button class="solid" id="mDone">Done</button>');
 models.forEach((m,i)=>{if(m===model)$('choose'+i).classList.add('selected');on('choose'+i,()=>{model=m;$('modelLabel').textContent=labelModel(model);dismiss()})});
 on('refresh',()=>{pending=true;modelMenu();refresh(true)});on('mDone',dismiss);
}
on('model',modelMenu);
function skillChanges(){
 const changes=[];
 for(const r of rows){
  if(r.group!=='skills'||r.kind!=='body'||!r.text.includes(','))continue;
  const split=r.text.indexOf(':');const prefix=split<0?'':r.text.slice(0,split+1)+' ';
  const vals=r.text.slice(split+1).split(',').map(x=>x.trim());
  if(vals.some(x=>x.length>48||!x||/[\(\)]/.test(x)))continue;
  const rating=s=>a.terms.filter(k=>Core.contains(Core.norm(s),k)).reduce((n,k)=>n+k.priority,0);
  const sorted=vals.slice().sort((x,y)=>rating(y)-rating(x));
  if(vals.join()!==sorted.join())changes.push({r,after:prefix+sorted.join(', '),label:'Prioritize existing skills'});
 }
 return changes;
}
function review(changes,mode,note='',localModel=''){
 if(!changes.length){
  const canCompare=a.score!==null;
  const next=canCompare?'<div class="callout"><strong>Estimate unchanged · '+a.score+'</strong><br>'+a.matched.length+' of '+a.terms.length+' terms matched · '+a.shown.length+' shown in context</div><p>'+esc(Core.nextStep(a))+'</p>':'<p>Add a job description to compare skills and project examples.</p>';
  popup('Review complete','<p>'+esc(mode)+' found no further edits to suggest. Your draft is unchanged.</p>'+next+(note?'<p class="sub">'+esc(note)+'</p>':''),
   '<button class="outline" id="goto">View analysis</button>'+(canCompare?'<button class="solid" id="compareGaps">Compare job evidence</button>':''));
  on('goto',()=>{dismiss();view('analysis')});
  if(canCompare)on('compareGaps',evidence);
  return;
 }
 const flags=changes.map(({r,after})=>Core.check(r.text,after));
 popup('Review '+changes.length+' suggested edit'+(changes.length===1?'':'s'),
  '<div class="callout">'+esc(mode)+' · Check meaning, dates, tools and results. Correct flagged suggestions before selecting them.</div>'+
  (note?'<div class="callout caution">'+esc(note)+'</div>':'')+
  '<div class="row"><button class="link" id="allEdits">Select unflagged</button><button class="link" id="noneEdits">Clear selection</button><span id="picked" class="sub edge"></span></div>'+
  changes.map(({r,after,label},i)=>'<div class="change"><label><input type="checkbox" id="c'+i+'">'+esc(label)+'<span class="chip warn" id="w'+i+'" '+(!flags[i]?'hidden':'')+'>'+esc(flags[i])+'</span></label><div class="before"><strong>Original</strong> · '+esc(r.text)+'</div><div id="fig'+i+'" class="figureNote" hidden></div><textarea aria-describedby="fig'+i+'" aria-label="Proposed edit '+(i+1)+'" rows="'+Math.min(6,Math.max(2,Math.ceil(after.length/73)))+'" id="e'+i+'">'+esc(after)+'</textarea></div>').join(''),
  '<div class="reviewFeedback" role="status"><strong id="reviewScore"></strong><div id="scoreNote" class="sub"></div></div><button class="outline" id="reject">Discard</button><button class="solid" id="apply">Apply edits</button>','medium');
 function preview(){
  let lines=text().split('\n'),count=0,locked=0;
  changes.forEach(({r},i)=>{
   const v=$('e'+i).value.trim(), box=$('c'+i);
   const warn=v===r.text?'No change':Core.check(r.text,v);
   if(warn)locked++;
   const hint=$('fig'+i);
   hint.textContent=warn==='Changed numbers'?Core.figureDiff(r.text,v):warn==='Check measurements'?'Check which result each figure describes. Keep the original numbers with their measures.':'';
   hint.hidden=!hint.textContent;
   const retry=$('retry'+i);
   if(retry){
    retry.hidden=hint.hidden||v!==changes[i].after;
    retry.disabled=running;
   }
   $('w'+i).hidden=!warn;$('w'+i).textContent=warn;box.disabled=!!warn;if(warn)box.checked=false;
   if(box.checked){lines[r.i]=(r.kind==='bullet'?'- ':(r.prefix||''))+v;count++}
  });
  const next=lines.join('\n');const result=count?Core.audit(next,Core.parse(next),a.terms):a;
  $('picked').textContent=count+' selected · '+locked+' locked';
  $('reviewScore').textContent=result.score===null?'Local estimate unavailable':!count?'Current estimate '+a.score:result.score===a.score?'Estimate unchanged · '+a.score:'Estimate '+a.score+' → '+result.score;
  $('scoreNote').textContent=Core.previewNote(a,result,count);
  $('apply').disabled=count===0||next.length>60000;$('apply').textContent='Apply '+count+' edit'+(count===1?'':'s');
  return next;
 }
 changes.forEach((change,i)=>{
  const field=$('e'+i);
  // Size the editor for the text as it wraps at this screen width.
  const fit=()=>{field.style.height='auto';field.style.height=Math.min(260,field.scrollHeight+4)+'px'};
  $('c'+i).onchange=preview;
  const status=document.createElement('div');
  status.className='sub';status.setAttribute('role','status');
  field.oninput=()=>{status.textContent='';fit();preview()};
  if(localModel){
   const retry=document.createElement('button');
   retry.id='retry'+i;retry.className='link';retry.textContent='Retry this line with original numbers';
   field.after(retry,status);
   retry.onclick=async()=>{
    if(running||field.value.trim()!==change.after)return;
    const run=++requestId;
    running=true;field.readOnly=true;
    status.textContent='Rewriting only the original line on this device…';
    preview();
    try{
     const out=await api('rewrite',{model:localModel,job:job().slice(0,2400),focus:a.matched.map(t=>t.name).join(', '),items:[change.r.text],preserve_figures:true});
     if(run!==requestId||!field.isConnected||!modal.open)return;
     const updated=out.items[0].trim().replace(/^[-•*]\s+/,'');
     const warning=Core.check(change.r.text,updated);
     if(warning||Core.skipReason(change.r.text,updated)){
      status.textContent='No distinct rewrite passed the checks. Edit the suggestion yourself or leave it unchecked to keep the original.';
     }else{
      field.value=updated;change.after=updated;fit();
      status.textContent='New suggestion ready. Verify the meaning and select it if accurate.';
     }
    }catch{
     if(field.isConnected)status.textContent='Retry unavailable. Your previous suggestion is still here.';
    }finally{
     running=false;field.readOnly=false;
     if(run===requestId&&field.isConnected&&modal.open)preview();
    }
   };
  }
  fit();
 });
 on('allEdits',()=>{changes.forEach((_,i)=>$('c'+i).checked=true);preview()});on('noneEdits',()=>{changes.forEach((_,i)=>$('c'+i).checked=false);preview()});
 on('reject',dismiss);on('apply',()=>{const next=preview();if($('apply').disabled)return;dismiss();updateDraft(next);view('editor');toast('Edits applied. The original input is unchanged.')});
 preview();
}
function quick(){
 render();if(!text().trim())return toast('Paste a résumé first.');
 const changes=skillChanges();
 for(const r of Core.eligible(rows)){
  let after=Core.polish(r.text);if(after!==r.text)changes.push({r,after,label:'Clearer wording'});
 }
 review(changes,'Quick polish · rule-based');
}
on('quick',quick);
async function tailor(){
 render();
 if(running)return toast('The previous local batch is finishing. Please wait.');
 if(!text().trim()||!job().trim()){view('inputs');(text().trim()?$('job'):$('resume')).focus();return toast('Add your résumé and a job description first.')}
 if(!model||pending)return modelMenu();
 const eligible=Core.eligible(rows);
 if(!eligible.length)return popup('Add statements to tailor','<p>In Editor, put a dash before each project or work bullet. You can also add a paragraph under Summary. Names, dates in headings, education and contact lines are excluded from rewriting.</p>','<button class="solid" id="goEdit">Open editor</button>'),on('goEdit',()=>{dismiss();view('editor')});
 let batches=[],b=[],len=0;
 for(const r of eligible){
  if(b.length>=5||len+r.text.length>1850){batches.push(b);b=[];len=0}
  b.push(r);len+=r.text.length;
 }
 if(b.length)batches.push(b);
 let held=0,minor=0,changes=skillChanges(),error='',run=++requestId;running=true;
 const cur=model;
 popup('Tailoring on this device','<div class="row">'+icon('cpu')+'<b>'+esc(labelModel(cur))+'</b></div><div class="loader"></div><p id="stageText"></p><p>Your original stays unchanged. The first run may take a few minutes while the model loads. You can review every edit before applying it.</p>','<button class="outline" id="cancelAI">Cancel</button>');
 on('cancelAI',dismiss);
 const focus=a.matched.map(x=>x.name).join(', ');
 try{
  for(let i=0;i<batches.length;i++){
   if(run!==requestId)return;
   $('stageText').textContent='Rewriting batch '+(i+1)+' of '+batches.length+' · '+eligible.length+' statements';
   const batch=batches[i],data=await api('rewrite',{model:cur,job:job().slice(0,2400),focus,items:batch.map(r=>r.text)});
   if(run!==requestId)return;
   batch.forEach((r,j)=>{
    const after=data.items[j].trim().replace(/^[-•*]\s+/,'');
    const reason=Core.skipReason(r.text,after);
    if(reason==='qualifier')held++;
    if(reason==='subject')minor++;
    if(after&&!reason)changes.push({r,after,label:r.group[0].toUpperCase()+r.group.slice(1)+' · line '+(r.i+1)});
   });
  }
 }catch(e){error=e.message}
 finally{running=false}
 if(run!==requestId)return;
 if(error&&!changes.length){
  popup('Local rewrite unavailable','<p>'+esc(error)+'</p><p>Your input is intact. Retry in Local AI or use rule-based polish.</p>','<button id="useQuick" class="solid">Quick polish</button>');on('useQuick',()=>{dismiss();quick()});return;
 }
 const note=[error?'Only partial suggestions are available. '+error:'',job().length>2400?'The model used the first 2,400 job characters and matched terms. The score uses the full description.':'',held?'Kept the original on '+held+' line'+(held===1?'':'s')+' where the only change was dropping a + sign.':'',minor?'Skipped '+minor+' edit'+(minor===1?'':'s')+' that only removed a sentence subject.':''].filter(Boolean).join(' ');
 review(changes,error?'Partial review':labelModel(cur),note,cur);
}
on('tailor',tailor);

function snapshot(){return {version:1,resume:src(),draft:text(),job:job(),template,size:fontSize,tight,preserve,override,demo}}
function download(content,name,type='text/plain;charset=utf-8'){
 const u=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}));
 const l=document.createElement('a');l.href=u;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),12000);
}
const fileTitle=()=>((ordered.find(r=>r.kind==='name')?.text||'My').replace(/[^\p{L}\p{N}]+/gu,'_').slice(0,55)||'My')+'_Resume';
const storeKey='rolefit.drafts.v1';
function saved(){
 try{const list=JSON.parse(localStorage.getItem(storeKey)||'[]');return Array.isArray(list)?list:[]}catch{return []}
}
function save(){
 render();if(!text()&&!job())return toast('Add a résumé or job description first.');
 popup('Save a draft','<label for="dname">Draft name</label><input id="dname" maxlength="80" value="'+esc((job().trim().split('\n')[0]||fileTitle()).slice(0,68))+'"><p>Save the input, job description, edits and layout in this browser on this device. Saved drafts are unencrypted. Use a JSON file for a portable backup.</p>',
 '<button class="outline" id="backup">Download JSON</button><button class="solid" id="store">Save in browser</button>');
 on('backup',()=>{download(JSON.stringify(snapshot(),null,2),fileTitle()+'.rolefit.json','application/json');dismiss()});
 on('store',()=>{
  try{
   const data=saved();data.unshift({title:$('dname').value.trim()||'Untitled',time:new Date().toLocaleString(),...snapshot()});localStorage.setItem(storeKey,JSON.stringify(data));dismiss();toast('Saved to My drafts.');
  }catch{popup('Browser storage unavailable','<p>Save your draft as a JSON file instead.</p>','<button class="solid" id="rescue">Download JSON</button>');on('rescue',()=>{download(JSON.stringify(snapshot()),fileTitle()+'.rolefit.json','application/json');dismiss()})}
 });
}
on('save',save);
function drafts(){
 const list=saved();
 popup('My drafts',(list.length?list.map((d,i)=>'<div class="block"><div class="row"><div style="flex:1;overflow-wrap:anywhere;min-width:0"><h3>'+esc(d.title)+'</h3><p class="sub">'+esc(d.time)+' · '+esc(Core.templates[d.template]?.title)+'</p></div><button class="outline" id="open'+i+'">Open</button><button class="icon danger" aria-label="Delete draft" id="del'+i+'">'+icon('trash')+'</button></div></div>').join(''):'<p>No saved drafts in this browser. Use Save to keep a revision or open a Rolefit JSON file.</p>')+
 '<input hidden type="file" accept=".json" id="jsonfile"><p class="sub">Drafts are available only in this browser profile and at this local address. Closing without saving discards unsaved changes.</p>',
 '<button id="restore" class="outline">'+icon('upload')+' Open JSON</button><button class="solid" id="saveNow">Save current</button>');
 const choose=d=>ask('Open this draft?','This replaces the current workspace. Save any changes you want to keep first.','Open',()=>{load(d);widen(false)});
 list.forEach((d,i)=>{
  on('open'+i,()=>choose(d));on('del'+i,()=>ask('Delete draft?',String(d.title)+' will be removed from this browser.','Delete',()=>{list.splice(i,1);localStorage.setItem(storeKey,JSON.stringify(list));drafts()}));
 });
 on('saveNow',save);on('restore',()=>$('jsonfile').click());
 $('jsonfile').onchange=async e=>{
  try{const f=e.target.files[0];if(!f)return;if(f.size>1500000)throw Error();const d=JSON.parse(await f.text());
  if(d.version!==1||!['resume','job','draft'].every(k=>typeof d[k]==='string'))throw Error();
  choose(d)}catch{popup('Invalid draft','<p>Open a JSON file saved from Rolefit.</p>')}
 };
}
on('drafts',drafts);
function exportMenu(){
 render();if(!text().trim())return toast('Add a résumé before exporting.');
 const sample=/example\.com|example college|riya-example|00000 00000/i.test(text());
 popup('Export résumé','<div class="row"><b>'+esc(theme().title)+'</b> · A4 · '+pages+' page'+(pages===1?'':'s')+' · '+fontSize+' pt</div>'+
 (sample?'<div class="callout caution">This résumé contains example details. Replace them before applying.</div>':'')+
 choice('pdf','print','Save as PDF','Choose “Save as PDF” in the print dialog. Set A4, scale 100%, no margins and no headers or footers.')+
 choice('word','file','Word document · DOCX','Download an editable document. Line and page breaks can differ in Word.')+
 choice('plain','lines','Plain text · TXT','Check how the content reads without any design.')+
 '<p>Only résumé content is exported. The job description, analysis and score stay out of the document.</p>');
 on('pdf',()=>{dismiss();const prev=document.title;document.title=fileTitle();window.print();document.title=prev});
 on('word',async()=>{const b=$('word');b.disabled=true;try{const data=await api('docx',{rows:ordered,format:fmt()},true);download(data,fileTitle()+'.docx');dismiss()}catch(e){dismiss();toast(e.message)}});
 on('plain',()=>{download(unparse(ordered).replace(/\n/g,'\r\n'),fileTitle()+'.txt');dismiss()});
}
on('export',exportMenu);
function help(){
 popup('Using Rolefit','<ol><li>Click New or Clear example. Import your résumé or paste it in Inputs. Check contact details and fix any broken PDF lines in Editor.</li><li>Paste the job description. Review detected terms under Analysis. Exclude company names or unrelated text. Compare job evidence links a job term to your résumé and lets you add real examples.</li><li>Choose a template. Keep the newest role first within each section. Use Layout for compact spacing or original section order.</li><li>Tailor with AI edits summaries and work or project bullets in batches. Quick polish uses local rules. Check each suggestion for accuracy. Select the ones you want to apply.</li><li>Save a draft and export. Inspect the final PDF or DOCX before submitting it.</li></ol>'+
 '<div class="callout">Nothing is saved automatically by Rolefit. Save in this browser or download a JSON draft before closing. A local model may still run until its current batch finishes if you cancel.</div>'+
 '<div class="row"><button class="link" id="scoring">Score method</button><button class="link" id="refs">Template sources</button><button class="link" id="modelsHelp">Local AI</button></div>'+
 '<p>Rolefit 1.2 · Qwen3 8B Edition · English résumé editor. Text-based PDF and DOCX supported. Scanned images need OCR before import.</p>',
 '<button class="danger" id="exit">Exit studio</button><button class="solid" id="hDone">Done</button>');
 on('scoring',method);on('refs',sources);on('modelsHelp',modelMenu);on('hDone',dismiss);
 on('exit',()=>ask('Exit Rolefit?','This will stop the studio and its local model process. Save any changes first.','Exit',async()=>{await api('exit');document.body.innerHTML='<div style="text-align:center;padding:15vh 20px"><h2>Rolefit is closed.</h2><p>You can close this tab. Use START.cmd to reopen.</p></div>'}));
}
on('help',help);
window.addEventListener('keydown',e=>{if(modal.open)return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save()}if(e.key==='Escape')widen(false)});
load({...Core.sample,demo:true});refresh();

function evidence(){
 if(!a.terms.length){dismiss();view('inputs');$('job').focus();return toast('Paste a job description to compare requirements.')}
 const terms=[...a.missing,...a.matched.filter(k=>!a.shown.includes(k)),...a.shown];
 const anchors=rows.filter((r,i)=>['projects','experience','leadership','research','achievements'].includes(r.group)&&(r.kind==='title'||(r.kind==='head'&&rows[i+1]?.kind!=='title')));
 const names=anchors.map(r=>r.text+' · line '+(r.i+1));
 const card=(k,i)=>{
  const shown=a.shown.includes(k),found=a.matched.includes(k);
  return '<button data-evidence="'+i+'" class="termBtn '+(shown?'found':found?'partial':'gap')+'">'+esc(k.name)+'<span>'+(shown?'In context':found?'Mention only':'Missing')+'</span></button>';
 };
 popup('Job evidence','<p>Compare each job term with your actual work. Add a truthful example where it belongs, or leave a gap if you lack that experience.</p>'+
 '<div class="proof"><div class="picker">'+terms.map(card).join('')+'</div><div id="proofdetail"></div></div>',
 '<button class="outline" id="proofdone">Done</button><button class="solid" id="insert" disabled>Add to editor</button>','large');
 on('proofdone',dismiss);
 function choose(i){
  const k=terms[i];all('[data-evidence]').forEach((el,j)=>el.classList.toggle('active',i===j));
  const matches=s=>Core.contains(Core.norm(s),k);
  const jd=job().split(/[\n]+|(?<=[.!?])\s+/g).find(matches);
  const hits=rows.filter(r=>!['name','contact','head'].includes(r.kind)&&matches(r.text));
  const loc=hits.filter(r=>['projects','experience','research','leadership','achievements'].includes(r.group)&&['body','bullet'].includes(r.kind));
  $('proofdetail').innerHTML='<h2>'+esc(k.name)+'</h2><div class="block"><b>In the job description</b><p>'+esc((jd||'Manually selected term.').slice(0,460))+'</p></div><div class="block"><b>In your résumé</b>'+
   (hits.length?[...new Set([...loc,...hits])].slice(0,3).map(r=>'<p>Line '+(r.i+1)+' · '+esc(r.text.slice(0,300))+'</p>').join(''):'<p>No matching statement yet.</p>')+'</div>'+
   (anchors.length?'<label for="at">Add a bullet under</label><select id="at">'+names.map((n,j)=>'<option value="'+j+'">'+esc(n)+'</option>').join('')+'</select><label for="fact">What did you do with '+esc(k.name)+'?</label><textarea rows="3" id="fact" maxlength="560" placeholder="Describe the task, how you did it and the actual outcome. Preserve lab or coursework context."></textarea><label><input type="checkbox" id="truefact">I can explain and verify this example.</label>':'<div class="callout">Add an Experience or Projects section in Editor and put its title on a separate line first.</div>');
  $('insert').disabled=true;
  if(!anchors.length)return;
  const verify=()=>{$('insert').disabled=!$('truefact').checked||$('fact').value.trim().length<15};
  $('truefact').onchange=verify;$('fact').oninput=()=>{$('truefact').checked=false;verify()};
  $('insert').onclick=()=>{
   const anchor=anchors[+$('at').value],lines=text().split('\n');
   let last=anchor;
   for(const r of rows.slice(rows.indexOf(anchor)+1)){
    if(r.kind==='head'||r.kind==='title'||r.block!==anchor.block)break;
    last=r;
   }
   lines.splice(last.i+1,0,'- '+$('fact').value.replace(/\s+/g,' ').trim().replace(Core.marker,''));
   const next=lines.join('\n');if(next.length>60000){$('insert').textContent='Text too long';return}
   dismiss();updateDraft(next);view('analysis');toast('Example added. Check the updated estimate and preview.');
  };
 }
 all('[data-evidence]').forEach((b,i)=>b.onclick=()=>{
  if($('fact')?.value.trim()&&!confirm('Discard the example you have not added yet?'))return;
  choose(i);
 });choose(0);
}
