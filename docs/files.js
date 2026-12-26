'use strict';
// Document bytes stay in this tab. Load PDF.js only when a PDF is selected.
const LocalFiles=(()=>{
 const NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const MIME='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
 const xml=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
 function clean(s){
  return s.replace(/ﬁ/g,'fi').replace(/ﬂ/g,'fl').replace(/\u00ad|\u200b/g,'').replace(/\r\n?/g,'\n').split('\n').map(l=>l.trim().replace(/\s+/g,' ').replace(/^(?:[•●▪◦➢\uf0b7\uf0a7]\s*|[-–—*]\s+)/,'- ')).filter(Boolean).join('\n');
 }
 async function pdf(file){
  const lib=await import('./vendor/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',document.baseURI).href;
  const task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useWasm:false,disableFontFace:true,useSystemFonts:true,verbosity:0});
  try{
   const book=await task.promise;
   if(book.numPages>15)throw Error('Choose a PDF with at most 15 pages.');
   let result='';
   for(let i=1;i<=book.numPages;i++){
    const page=await book.getPage(i);
    const {items}=await page.getTextContent();
    let y=null,right=null;
    for(const el of items){
     if(!('str' in el))continue;
     const x=el.transform[4],v=el.transform[5],h=el.height||10;
     if(y!==null&&Math.abs(v-y)>Math.max(2,h*0.45)){result+='\n';right=null;}
     if(right!==null&&x-right>Math.max(1,h*.11))result+=' ';
     result+=el.str;
     y=v;right=x+el.width;
     if(el.hasEOL){result+='\n';y=right=null;}
     if(result.length>300000)throw Error('Document text is too long. Paste a shorter résumé.');
    }
    result+='\n';page.cleanup();
   }
   return result;
  }finally{await task.destroy();}
 }
 async function word(file){
  const z=await JSZip.loadAsync(await file.arrayBuffer());
  const entry=z.file('word/document.xml');
  if(!entry||entry._data.uncompressedSize>8000000)throw Error('This Word file could not be read. Paste the résumé text.');
  const raw=await entry.async('string');
  if(raw.length>8000000||/<!DOCTYPE|<!ENTITY/i.test(raw))throw Error('Unsupported Word document. Paste the text instead.');
  const tree=new DOMParser().parseFromString(raw,'application/xml');
  if(tree.querySelector('parsererror'))throw Error('The Word document is damaged. Paste the text instead.');
  const lines=[];
  for(const p of tree.getElementsByTagNameNS(NS,'p')){
   let text='',list=false;
   for(const e of p.getElementsByTagNameNS(NS,'*')){
    if(e.localName==='t')text+=e.textContent;
    if(e.localName==='tab')text+=' ';
    if(['br','cr'].includes(e.localName))text+='\n';
    if(e.localName==='numPr'||(e.localName==='pStyle'&&/listbullet/i.test(e.getAttributeNS(NS,'val'))))list=true;
   }
   if(text.trim())lines.push((list&&!Core.marker.test(text.trim())?'- ':'')+text.trim());
  }
  return lines.join('\n');
 }
 async function read(kind,file){
  let raw;
  try{raw=kind==='pdf'?await pdf(file):kind==='docx'?await word(file):await file.text();}
  catch(e){
   if(/^(Choose a PDF|This Word|Unsupported Word|Document text|The Word)/.test(e.message))throw e;
   throw Error('Could not import this file. Try a text-based, unlocked document or paste the résumé.');
  }
  const text=clean(raw);
  if(!text||text.includes('\u0000'))throw Error('No readable text found. For a scan, extract the text with OCR first.');
  if(text.length>60000)throw Error('Document exceeds 60,000 characters. Paste a shorter version.');
  return {text,note:'Imported on this device. Check contact details, lists and line breaks in Editor.'};
 }
 async function docx({rows,format:f}){
  const body=[],font=xml(f.font),color=f.color.substring(1),packed=f.tight,margin=packed?720:920;
  for(const row of rows){
   const name=row.kind==='name',contact=row.kind==='contact',head=row.kind==='head',title=row.kind==='title',bullet=row.kind==='bullet';
   const label=(bullet?'•  ':'')+(head&&f.upper?row.text.toUpperCase():row.text);
   const size=Math.round(2*(name?f.name:head?f.size+1:contact?Math.max(9.5,f.size-1):f.size));
   const before=head?(packed?110:170):title?(packed?50:85):0;
   const border=head&&f.rule?'<w:pBdr><w:bottom w:val="single" w:sz="5" w:space="2" w:color="'+color+'"/></w:pBdr>':'';
   body.push('<w:p><w:pPr>'+(head||name||title?'<w:keepNext/>':'')+'<w:keepLines/>'+border+
    '<w:spacing w:before="'+before+'" w:after="'+(head?(packed?42:70):(packed?22:38))+'" w:line="'+(packed?249:270)+'" w:lineRule="auto"/>'+
    (bullet?'<w:ind w:left="265" w:hanging="265"/>':'')+'<w:jc w:val="'+((name||contact)&&f.center?'center':'left')+'"/></w:pPr>'+
    '<w:r><w:rPr><w:rFonts w:ascii="'+font+'" w:hAnsi="'+font+'" w:cs="'+font+'"/>'+(name||title||head?'<w:b/>':'')+
    '<w:color w:val="'+(head||name?color:'1C2933')+'"/><w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+xml(label)+'</w:t></w:r></w:p>');
  }
  const zip=new JSZip();
  zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  zip.file('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zip.file('word/document.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="'+NS+'"><w:body>'+body.join('')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="'+margin+'" w:bottom="'+margin+'" w:left="'+margin+'" w:right="'+margin+'" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>');
  return zip.generateAsync({type:'blob',mimeType:MIME,compression:'DEFLATE'});
 }
 return {read,docx};
})();
