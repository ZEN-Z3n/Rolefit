'use strict';
const Core=(()=>{
const templates=[
['Technical','Projects first','MIT undergraduate examples','Calibri','#154d55',false,true,true,24,'summary skills projects experience education certifications','Show tools and project work early for a technical internship.'],
['College','Education first','Harvard bullet format','Times New Roman','#202631',true,true,true,23,'education experience projects skills leadership','Put degree, relevant work and student leadership up front.'],
['Engineering','Classic serif','Jake’s Résumé on Overleaf','Cambria','#151e2b',true,true,false,26,'education experience projects skills','A centered name, thin rules and a compact engineering layout.'],
['Impact','Results first','Google résumé guidance','Arial','#203e74',false,true,false,24,'summary experience projects skills education','Lead with evidence of work. Keep roles in reverse date order.'],
['Clarity','Skills and roles','Microsoft Careers','Segoe UI','#192b45',false,false,true,23,'summary skills experience education projects','Use standard titles and skills. Keep work projects under the relevant role.'],
['Operations','Experience first','Amazon recruiter advice','Georgia','#4b3030',false,true,false,22,'experience projects skills education summary','Start with relevant outcomes and real measures of scale.'],
['Analyst','Security and data','Rolefit original','Trebuchet MS','#224571',false,true,true,23,'summary skills certifications projects experience education','Highlight analysis tools, certifications and hands-on evidence.'],
['Research','Academic','MIT research samples','Garamond','#423858',true,false,true,27,'education research publications projects experience skills','Emphasize research, publications and your own contributions.'],
['Portfolio','Work samples','Graduate project examples','Verdana','#884827',false,false,false,22,'projects skills experience education certifications','Show independent work and open-source contributions early.'],
['Essential','Minimal','Single-column baseline','Arial','#161b22',true,false,true,22,'','Keep the exact section order of your source with minimal decoration.']
].map(([title,tag,source,font,color,center,rule,upper,name,order,info],id)=>({id,title,tag,source,font,color,center,rule,upper,name,order:order.split(' '),info}));
const sample={
resume:"Riya Sen\nKolkata, India   |   riya.sen@example.com   |   +91 00000 00000\nlinkedin.com/in/riya-example   |   github.com/riya-example\n\nSUMMARY\nComputer science undergraduate with hands-on experience in log analysis, phishing investigations and Python automation through security labs and student projects.\n\nTECHNICAL SKILLS\nLanguages: Python, SQL, Bash\nSecurity: Wireshark, Splunk, Linux, SIEM, Git, TCP/IP\nPractices: Incident response, alert triage, technical documentation\n\nPROJECTS\nAuthentication log analyzer  |  Python, SQL  |  2026\n- I was responsible for reviewing 1,200 Linux authentication events in a lab to identify unusual sign-in activity.\n- Built a Python script to group repeated alerts by source and export a CSV report for review.\nPhishing investigation notebook  |  Wireshark  |  2025\n- Analyzed 35 simulated phishing emails and documented suspicious links, sender mismatches and attachment types.\n- Created a repeatable checklist for evaluating suspicious messages and reporting findings.\n\nEXPERIENCE\nSecurity Lab Volunteer  |  Campus Computing Club  |  Jan 2026 – May 2026\n- Assisted 18 students with packet analysis in Wireshark and basic incident response exercises.\n- Prepared weekly summaries of lab findings for the student security team.\n\nEDUCATION\nB.Sc. in Computer Science  |  Example College, Kolkata  |  2024 – 2027\nRelevant coursework: Computer Networks, Database Systems, Operating Systems\n\nCERTIFICATIONS\nSecurity Operations Fundamentals  |  Campus learning programme  |  2025",
job:"Security Analyst Intern\n\nReview security alerts and support incident response. Investigate phishing reports, analyze logs and document findings for the SOC team.\n\nRequired skills: Python, Linux, SIEM, log analysis and TCP/IP.\nPreferred: Wireshark, Splunk, SQL, threat hunting and Microsoft Sentinel."
};
const groups={
 summary:'summary|professional summary|profile|about|about me|career summary|career objective|objective|professional profile|overview|personal statement|executive summary',
 education:'education|educational background|educational qualifications|academic qualifications|academics|education and training|academic background|academic details',
 experience:'experience|experiences|work history|work experience|employment|employment history|relevant experience|professional experience|professional background|internships|internship|internship experience|industry experience|practical experience|technical experience|employment experience',
 skills:'skills|skills and abilities|technical skills|technologies|skills and tools|technical expertise|skills and technologies|key skills|skills and interests|core skills|core competencies|areas of expertise|tools and technologies|technical proficiencies|professional skills|competencies|skills and competencies|software skills|technical competencies|tech stack|technical toolkit',
 projects:'projects|project experience|academic projects|key projects|project work|personal projects|selected projects|relevant projects|technical projects|project portfolio|open source|open source projects|hands-on projects|projects and labs|notable projects|project highlights|security projects|labs|hands-on experience',
 certifications:'certification|certifications|certificates|training|licenses and certifications|courses and certifications|certifications and training|certifications and courses|courses|professional certifications',
 leadership:'leadership|responsibilities|positions of responsibility|volunteer experience|leadership experience|volunteering|community service|extracurricular activities|activities|leadership and activities|leadership and involvement',
 achievements:'honors|honours|honors and awards|awards and honors|awards|achievements|accomplishments|key achievements|awards and achievements',
 research:'research|research experience|research interests',publications:'publications|selected publications|papers',
 other:'languages|languages known|references|interests|hobbies|additional information|relevant coursework|coursework|personal details|contact|contact information|professional development|conferences|additional skills|interests and hobbies'
};
const sections=new Map(Object.entries(groups).flatMap(([k,v])=>v.split('|').map(x=>[x,k])));
const marker=/^(?:[-–—•●▪◦‣➢◆·*]\s*|\d+[.)]\s+)/;
const cleanLine=s=>s.trim().replace(/^#{1,5}\s*/,'').replace(/^\*\*(.*?)\*\*$/,'$1').replace(/[\t ]+/g,' ');
function category(s){
 const key=s.toLowerCase().replace(/[:：]$/,'').replace(/\s*&\s*/g,' and ').replace(/\s+/g,' ').trim();
 return sections.get(key)||'';
}
function parse(text){
 const result=[]; let group='intro',block=0;
 const lines=text.split(/\r?\n/);
 lines.forEach((s,i)=>{
  let val=cleanLine(s);
  if(!val)return;
  let cat=category(val),kind='body';
  const inline=val.match(/^([^:]{3,36}):\s*(.+)$/);
  if(inline&&category(inline[1])&&['education','skills','summary','certifications','projects','experience'].includes(category(inline[1]))){
   group=category(inline[1]);block++;
   result.push({text:inline[1],kind:'head',group,block,i});
   result.push({text:inline[2].trim(),kind:'body',group,block,i,prefix:inline[1]+': '});return;
  }
  if(!result.length&&!cat&&val.length<=110&&!val.includes('@'))kind='name';
  else if(cat||(/^[A-Z][A-Z &/]{3,37}$/.test(val)&&result.length>1&&!/^(?:[A-Z]{2,6})$/.test(val)&&!/[|@]/.test(val))||/^##\s/.test(s)){
   group=cat||'other';block++;kind='head';val=val.replace(/:$/,'');
  }else if(marker.test(val)){kind='bullet';val=val.replace(marker,'').trim();}
  else if(group==='intro'&&(val.length<=145||val.includes('@')))kind='contact';
  else if(['projects','experience','education','leadership','research'].includes(group)&&val.length<155&&
       (result.at(-1)?.kind==='head'||/[|]|(?:19|20)\d{2}/.test(val)||marker.test((lines[i+1]||'').trim()))&&!/[.!?]$/.test(val))kind='title';
  if(val)result.push({text:val,kind,group,block,i});
 });return result;
}
function orderRows(rows,t,keep=false){
 if(keep||!t.order[0])return rows.slice();
 const rank=r=>r.group==='intro'?-1:t.order.includes(r.group)?t.order.indexOf(r.group):99;
 return rows.slice().sort((a,b)=>rank(a)-rank(b));
}
const dictionary=("Python|JavaScript=JS|TypeScript|Node.js=NodeJS|React=React.js|Next.js|Angular|Vue.js|HTML|CSS|Java|C++|C#|.NET|Go=Golang|Rust|Kotlin|Swift|Django|Flask|FastAPI|Spring Boot|GraphQL|REST APIs=REST API=RESTful APIs|APIs=API|Git|GitHub|GitLab|Linux|Windows|Bash|PowerShell|Shell scripting|SQL|MySQL|PostgreSQL=Postgres|MongoDB|Redis|NoSQL|Excel|Microsoft Office=MS Office|Power BI|Tableau|Pandas|NumPy|Spark|Hadoop|Data analysis=Data analytics|Data visualization|ETL|Machine learning=ML|Artificial intelligence=AI|Data science|Deep learning|NLP=natural language processing|TensorFlow|PyTorch|LLMs=LLM=large language models|Generative AI=GenAI|RAG=retrieval augmented generation|Prompt engineering|LLM security|AI security|Agentic AI|AI governance|Model evaluation|Docker|Kubernetes=K8s|AWS=Amazon Web Services|Azure|GCP=Google Cloud Platform=Google Cloud|Terraform|CI/CD|Jenkins|DevOps|Cloud security|Cloud computing|Network security|Information security|Cybersecurity=cyber security|Security operations|SOC=Security Operations Center=Security Operations Centre|SIEM|Splunk|Microsoft Sentinel=Azure Sentinel=Sentinel|Microsoft Defender|Entra ID|Log analysis=analyze logs=analysing logs=analyzing logs|Incident response|Incident management|Alert triage|Threat detection|Threat hunting|Threat intelligence|Threat modeling=threat modelling|Risk management|Risk assessment|Phishing|TCP/IP|DNS|HTTP|HTTPS|Networking|Firewalls=firewall|Wireshark|IAM=identity and access management|Access control|Data protection|Encryption|OWASP|NIST|ISO 27001|GDPR|SOC 2|EDR|Vulnerability management|Application security|Web security|Digital forensics|Burp Suite|Nmap|Compliance|Auditing|Automation|Troubleshooting|Technical support|Technical documentation|Documentation|Communication|Teamwork|Collaboration|Problem solving=problem-solving|Leadership|Project management|Product management|Product design|Customer service|Customer support|Customer success|Agile|Scrum|Jira|Figma|UX|UI|User research|A/B testing|User testing|SEO|SEM|Content writing|Copywriting|Digital marketing|Social media|Google Analytics|Salesforce|CRM|Business development|Sales|Marketing|Budgeting|Forecasting|Financial analysis|Accounting|Bookkeeping|Payroll|Operations management|Supply chain|Recruitment|Training|Quality assurance|Quality control|Testing|Unit testing|Selenium|Data structures|Algorithms|Distributed systems|System design|Microservices|Software development|Software engineering|Computer science|Communication skills|Stakeholder management|Reporting|Statistics|Research|Business analysis|Business intelligence|Customer experience|Negotiation|AutoCAD|SolidWorks|MATLAB|SAP|Inventory management|Business strategy|Process improvement|Event management|Public speaking|Brand management|Video editing|Graphic design|Adobe Photoshop|Illustrator|Campaign management").split('|').map(s=>s.split('='));
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[–—]/g,'-').replace(/\s+/g,' ').trim();
const cache=new Map();
function has(s,k){
 k=norm(k);
 if(!k)return false;
 if(!cache.has(k)){
  if(cache.size>2500)cache.clear();
  cache.set(k,new RegExp('(?:^|[^a-z0-9+#])'+k.replace(/[.*+?^$()|[\]\\]/g,'\\$&')+'(?=$|[^a-z0-9+#])','i'));
 }
 return cache.get(k).test(s);
}
const contains=(s,term)=>term.keys.some(k=>has(s,k));
function discover(job){
 const j=norm(job), matches=[];
 if(!j)return [];
 const required=job.split('\n').filter(x=>/required|must have|essential|minimum|mandatory|basic qualifications/i.test(x)).join(' ').toLowerCase();
 for(const keys of dictionary){
  const hits=keys.filter(k=>has(j,k));if(!hits.length)continue;
  const name=hits[0];matches.push({name,keys,priority:hits.some(k=>has(required,k))?2:1});
 }
 const generic=matches.filter(t=>!matches.some(u=>u!==t&&u.name.length>t.name.length&&has(norm(u.name),t.name)&&!has(j.replaceAll(norm(u.name),''),t.name)));
 let extras=[];
 const ignore=/^(?:job|apply|role|join|team|seeking|required|preferred|qualifications|responsibilities|about|benefits|description|years?|company|we|our|location|work|intern|remote|full|equal|position|opportunity|candidates?|employees?|who|skills?|strong|you|this|have|basic|good|proficiency|must|experience|your|senior|junior|knowledge|familiarity|minimum|degree|bachelor|excellent|successful|ability|strong|including|using|will|ensure|responsible|able|available|working|support|experience|requirements|understanding|other|time|help|high|based|well|should|with|within|hours|part|level|etc|like|such|across|plus|over|into|that|also|from|their|them|than|more|both|skills|through|and|the|for|are|all|new|job|can|but|has|one|any|what|how|per|may|its|not|who|his|her|via|use|was|day|two|three|least|able|only|need|some|each|which|offer|would|those|they|where|looking|teams|people|business|build|take|ability|candidate|related|include|field|several|make|have|please|students?|ideal|best|hiring|salary|want|paid|great|week|similar|company|opportunities|graduate|interested|internship|professional|relevant|environment|skills|hands-on|learn|provide|manage|assist|develop|knowledge|education|perform|tasks|plan|above|communicate|requires|applicant|fluent|proficient|interpersonal|spoken|written|verbal|desired|self|every|without|status|gender|identity|race|color|disability|veteran|religion|orientation|applicants|employer|age|national|sex|origin|diversity|employment|inclusive|eeo)$/i;
 const count=new Map();
 for(const m of job.slice(0,15000).matchAll(/\b[A-Za-z][A-Za-z0-9+#.-]{2,}\b/g)){
  const s=m[0],k=norm(s); if(ignore.test(k)||k.length>32)continue;
  if(!count.has(k))count.set(k,{name:s,keys:[s],priority:1,n:0});
  count.get(k).n++;
 }
 for(const x of count.values()){
  if((x.n>=2||/^[A-Z0-9]{3,}$|[a-z][A-Z]/.test(x.name)||has(required,x.name))&&!generic.some(t=>t.keys.some(k=>has(norm(k),x.name))))extras.push(x);
 }
 if(!generic.length&&!extras.length)extras=[...count.values()].filter(x=>x.name.length>=4).slice(0,10);
 return generic.sort((a,b)=>b.priority-a.priority).concat(extras.sort((a,b)=>b.n-a.n).slice(0,7)).slice(0,34);
}
function custom(str,detected){
 if(str==null)return detected;
 const seen=new Set();
 return str.split(/[,\n]/).map(s=>s.trim()).filter(s=>s&&s.length<75&&!seen.has(norm(s))&&seen.add(norm(s))).slice(0,50)
 .map(name=>detected.find(x=>norm(x.name)===norm(name))||{name,keys:dictionary.find(a=>a.some(k=>norm(k)===norm(name)))||[name],priority:1});
}
const verb=/^(?:built|created|developed|integrated|secured|analy[sz]ed|led|designed|tested|implemented|reduced|improved|increased|wrote|automated|resolved|audited|coordinated|monitored|reviewed|investigated|documented|prepared|reported|delivered|managed|assisted|collaborated|helped|maintained|configured|processed|optim[iI][sz]ed|launched|conducted|trained|deployed|engineered|evaluated|supported|identified|described|published|streamlined|organized|organised|presented|examined|generated|tracked|updated|handled|earned|achieved|completed|ran|triaged|established|assessed|found|mapped|combined|migrated|designed|instructed|communicated|provided|grouped|verified|authored|validated|reconciled|facilitated|mentored|produced|researched|performed|planned|inspected|drafted|calculated|delivered|scaled|constructed|programmed|fixed|owned|operated|translated|proposed|partnered|informed|prioritized|visualized|analyze|lead|design|build|review|monitor|support|maintain|manage|develop|create|deliver)\b/i;
function audit(text,rows,terms){
 const body=norm(rows.filter(r=>!['name','contact','head'].includes(r.kind)).map(r=>r.text).join(' '));
 const context=norm(rows.filter(r=>['experience','projects','research','leadership','achievements'].includes(r.group)&&['bullet','body'].includes(r.kind)).map(r=>r.text).join(' '));
 const bullets=rows.filter(r=>r.kind==='bullet'&&r.text.length>10);
 const matched=terms.filter(k=>contains(body,k)),missing=terms.filter(k=>!matched.includes(k));
 const shown=matched.filter(k=>contains(context,k));
 const sum=a=>a.reduce((v,t)=>v+t.priority,0),total=sum(terms);
 const structure=[
  [rows[0]?.kind==='name'&&rows[0].text.split(' ').length>=2,'Put your full name on the first line.'],
  [/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i.test(text),'Add a working email address.'],
  [/(?:\+?\d[\s().-]*){10,15}\b|linkedin\.com\/in\/|github\.com\/|https?:\/\//i.test(text),'Include a phone number or a professional link.'],
  [rows.some(r=>r.group==='skills'&&r.kind!=='head'),'List technical skills under a Skills heading.'],
  [rows.some(r=>r.group==='education'&&r.kind!=='head'),'Include your education and degree.'],
  [context.length>=36,'Describe your work under Experience, Projects or Research.']
 ];
 const acts=bullets.filter(b=>verb.test(b.text)).length;
 const nums=bullets.filter(b=>/(?:^|\s|[₹$])(?:\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(?:%|x|\+|\b)/i.test(b.text.replace(/\b(?:19|20)\d{2}\b/g,''))).length;
 const concise=bullets.filter(b=>b.text.length>=32&&b.text.length<=215).length;
 const den=Math.max(3,bullets.length);
 const parts=[
  ['Job terms',total?Math.round(50*sum(matched)/total):0,50],
  ['Evidence in context',total?Math.round(20*sum(shown)/total):0,20],
  ['Structure & contact',3*structure.filter(x=>x[0]).length,18],
  ['Bullet quality',Math.round(5*acts/den+4*concise/den+3*Math.min(1,nums/2)),12]
 ];
 const fixes=structure.filter(x=>!x[0]).map(x=>x[1]);
 if(missing.length)fixes.push('Check '+missing.slice(0,4).map(x=>x.name).join(', ')+'. Add a term only if you can demonstrate it.');
 const absent=matched.filter(x=>!shown.includes(x));
 if(absent.length)fixes.push('Show where you used '+absent.slice(0,3).map(t=>t.name).join(', ')+' in a project or role.');
 if(acts<den)fixes.push('Start at least three bullets with specific action verbs.');
 if(nums<2)fixes.push('Add genuine scale or outcomes to two bullets if available. Never invent numbers.');
 if(concise<den)fixes.push('Use short, specific bullets with an action, method and result.');
 return {terms,matched,shown,missing,parts,fixes,score:total&&text.trim()?parts.reduce((n,p)=>n+p[1],0):null};
}
function polish(s){
 return s.replace(/^(?:I (?:was |am )?|Previously )?(?:responsible for )?(reviewing|building|developing|monitoring|creating|assisting|analyzing|analysing|testing|maintaining|leading|designing|writing|managing|preparing|tracking|documenting|implementing|organizing|working on|helping|processing|supporting|conducting|handling|researching|collaborating|delivering|identifying|investigating|performing)\b/i,
 (_,k)=>({reviewing:'Reviewed',building:'Built',developing:'Developed',monitoring:'Monitored',creating:'Created',assisting:'Assisted',analyzing:'Analyzed',analysing:'Analysed',testing:'Tested',maintaining:'Maintained',leading:'Led',designing:'Designed',writing:'Wrote',managing:'Managed',preparing:'Prepared',tracking:'Tracked',documenting:'Documented',implementing:'Implemented',organizing:'Organized','working on':'Worked on',helping:'Helped',processing:'Processed',supporting:'Supported',conducting:'Conducted',handling:'Handled',researching:'Researched',collaborating:'Collaborated',delivering:'Delivered',identifying:'Identified',investigating:'Investigated',performing:'Performed'})[k.toLowerCase()])
 .replace(/^I (?:have )?([a-z]+)\b/i,(m,k)=>verb.test(k)?k[0].toUpperCase()+k.slice(1):m)
 .replace(/\bin order to\b/gi,'to').replace(/\butili[sz]ed\b/g,'used').replace(/\bUtili[sz]ed\b/g,'Used')
 .replace(/\bwas able to\b/g,'could').replace(/\ba total of /gi,'').replace(/ {2,}/g,' ').trim();
}
// Discard only a suggestion whose entire change is losing '+' signs or
// dropping the subject of a second sentence. Never infer replacement counts.
function skipReason(old,proposed){
 const clean=v=>v.replace(/\s+/g,' ').trim();
 const a=clean(old),b=clean(proposed);
 if(a===b)return 'unchanged';
 if(a.includes('+')){
  const pattern=a.split(/(\d\+(?=\s|[.,;:)]|$))/).map((part,i)=>i%2?part[0]+'\\+?':part.replace(/[.*+?^$()|[\]\\]/g,'\\$&')).join('');
  if(new RegExp('^'+pattern+'$').test(b))return 'qualifier';
 }
 if(a.replace(/([.!?] )It ([a-z])/g,(_,start,c)=>start+c.toUpperCase())===b)return 'subject';
 return '';
}
function figures(v){
 const small='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
 const tokens=v.normalize('NFKC').toLowerCase().match(/(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:%\+?|\+%?|x\b)?|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\b/g)||[];
 return tokens.map(x=>small.includes(x)?String(small.indexOf(x)):x.replace(/,/g,''));
}
// Reordering a sentence can be safe. Flag figures attached to a different
// shared label, for example when precision and recall values trade places.
function swapped(old,proposed){
 const pair=s=>{
  const result=new Map();
  for(const [,num,word] of s.matchAll(/(\d+(?:\.\d+)?[%+]?)\s+([a-z]{3,})\b/g)){
   if(/^(?:and|for|the|with|from|out|per|more|less|over|under|using|across|into|through|than|via|over|between)$/.test(word))continue;
   if(!result.has(word))result.set(word,[]);
   result.get(word).push(num);
  }
  return result;
 };
 const a=pair(old),b=pair(proposed);
 for(const [word,ns] of a)if(b.has(word)&&ns.sort().join('|')!==b.get(word).sort().join('|'))return true;
 return false;
}
function figureDiff(old,proposed){
 const unmatched=figures(proposed),lost=[];
 for(const k of figures(old)){
  const index=unmatched.indexOf(k);
  if(index<0)lost.push(k);else unmatched.splice(index,1);
 }
 return lost.length||unmatched.length?'Original figures: '+(lost.join(', ')||'none')+'  ·  Suggested: '+(unmatched.join(', ')||'none')+'. Restore the original figures to unlock.':'';
}
function previewNote(base,next,count){
 if(next.score===null)return 'Add a job description and review detected terms to see your estimate.';
 if(!count)return 'Select an edit to see its effect on your estimate.';
 const delta=next.parts.flatMap(([name,v],i)=>{
  const d=v-base.parts[i][1];return d?[name+' '+(d>0?'+':'')+d]:[];
 });
 const head=delta.length?delta.join('  ·  ')+'.':'No point change in job terms, evidence, structure or bullet quality.';
 return head+' '+nextStep(next);
}
function nextStep(next){
 const absent=next.matched.filter(t=>!next.shown.includes(t));
 if(absent.length)return 'Show how you used '+absent.slice(0,2).map(t=>t.name).join(' or ')+' if you have a real example.';
 if(next.missing.length)return 'Review missing terms such as '+next.missing.slice(0,3).map(t=>t.name).join(', ')+'. Only add skills you can demonstrate.';
 return next.fixes[0]||'Check that the wording is accurate.';
}
function check(old,s){
 const a=norm(old),b=norm(s);
 if(!b||/[\n<>]|https?:|@|[\[\]{}]/i.test(s)||s.length>Math.max(180,old.length*1.65))return 'Unexpected content';
 if(figureDiff(a,b))return 'Changed numbers';
 if(swapped(a,b))return 'Check measurements';
 if(/\b(?:not|never|no|without|cannot|didn't|unable)\b/i.test(a)!==/\b(?:not|never|no|without|cannot|didn't|unable)\b/i.test(b))return 'Meaning changed';
 const add=dictionary.find(keys=>keys.some(k=>has(b,k))&&!keys.some(k=>has(a,k)));
 if(add)return 'New term • '+add[0];
 const removed=dictionary.find(keys=>keys.some(k=>has(a,k))&&!keys.some(k=>has(b,k)));
 if(removed)return 'Removed term • '+removed[0];
 const newLabel=s.match(/\b[A-Z][A-Z0-9]{1,8}\b/g)?.find(x=>!has(a,x));
 if(newLabel)return 'New label • '+newLabel;
 if(/\b(labs?|simulated|assisted|helped|practice|coursework|mock|student|classroom|volunteer|prototype|intern|academic|guided|tutorial|personal|training|part of|collaborated)\b/gi.test(a)){
  for(const m of a.matchAll(/\b(labs?|simulated|assisted|helped|practice|coursework|mock|student|classroom|volunteer|prototype|intern|academic|guided|tutorial|personal|training|part of|collaborated)\b/gi))if(!has(b,m[0]))return 'Scope changed';
 }
 return '';
}
function eligible(rows){
 return rows.filter(r=>(r.kind==='bullet'||(r.kind==='body'&&['summary','experience','projects','research','leadership'].includes(r.group)&&r.text.length>40)||(r.kind==='contact'&&r.text.length>90&&/[.!?]$/.test(r.text)))&&!['education','skills','certifications'].includes(r.group)&&r.text.length>=14&&r.text.length<=850&&!/@|https?:\/\/|www\.|linkedin\.com|github\.com|\+?\d(?:[- ]?\d){9,}/i.test(r.text));
}
return {templates,sample,parse,orderRows,discover,custom,audit,polish,check,skipReason,figureDiff,previewNote,nextStep,eligible,norm,has,contains,category,marker};
})();
if(typeof module!=='undefined')module.exports=Core;
