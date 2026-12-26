// Verify prompt isolation without a GPU, network access or model downloads.
const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..','docs',name),'utf8');
const Core=require('../docs/core.js');
const calls=[];
const engine={chat:{completions:{create:async opts=>{
 calls.push(opts.messages);
 return {choices:[{message:{content:opts.messages[1].content},finish_reason:'stop'}]};
}}}};
class Worker {
 constructor(){
  this.self={postMessage:data=>this.onmessage({data})};
  vm.runInNewContext(read('qwen-worker.js')+'\nengine=testEngine;', {self:this.self,testEngine:engine});
 }
 postMessage(data){
  if(data.type==='load'){this.onmessage({data:{type:'ready'}});return;}
  assert.ok(!('job' in data));
  this.self.onmessage({data});
 }
 terminate(){}
}
const env={Worker,URL,setTimeout,clearTimeout,Core,document:{baseURI:'https://example.org/',getElementById:()=>null}};
const ai=vm.runInNewContext(read('models.js')+'\nBrowserAI;',env);
(async()=>{
 await ai.load('0.6B');
 const items=['Reviewed 20+ reports in Excel.','Created a Python script in a lab.'];
 const out=await ai.rewrite({items,model:'0.6B',terms:Core.discover('Required skills: Python, Excel and SQL.'),profiles:[false,false]});
 assert.deepEqual([...out.items],items);
 assert.equal(calls.length,2);
 assert.doesNotMatch(JSON.stringify(calls[0]),/Python|SQL|Required skills/);
 assert.doesNotMatch(JSON.stringify(calls[1]),/Excel|SQL|Required skills/);
 assert.match(calls[0][0].content,/Excel/);assert.match(calls[1][0].content,/Python/);
 ai.cancel();assert.equal(ai.active(),false);
 console.log('Line isolation and model lifecycle passed using an inference stub.');
})().catch(e=>{console.error(e);process.exit(1)});
