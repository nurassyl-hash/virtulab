// Tests application state transitions without a browser or real laboratory data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Stub {
 constructor(){this.children=[];this.hidden=false;this.disabled=false;this.value='';this.style={};this.parentElement={hidden:false};this.classList={add(){},remove(){},toggle(){}};}
 setAttribute(){} addEventListener(){} before(){} append(){} querySelector(){return new Stub()} querySelectorAll(){return []}
}
const nodes=new Map(),document={getElementById(id){if(!nodes.has(id))nodes.set(id,new Stub());return nodes.get(id)},createElement(){return new Stub()},addEventListener(){},querySelectorAll(){return []}};
document.getElementById('map').getContext=()=>({});
const window={addEventListener(){}},ctx=vm.createContext({window,document,localStorage:{getItem(){return '{}'},setItem(){}},WalkGraphics:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},Date,Math,console,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){}});
vm.runInContext(fs.readFileSync('dist/pro-data.js','utf8'),ctx);ctx.ProData=window.ProData;
vm.runInContext(fs.readFileSync('dist/pro-theory.js','utf8'),ctx);ctx.ProTheory=window.ProTheory;
vm.runInContext(fs.readFileSync('dist/pro-model.js','utf8'),ctx);ctx.ProModel=window.ProModel;
vm.runInContext(fs.readFileSync('dist/pro-bench.js','utf8'),ctx);ctx.ProBench=window.ProBench;
vm.runInContext(fs.readFileSync('dist/pro-panels.js','utf8'),ctx);ctx.ProPanels=window.ProPanels;
vm.runInContext(fs.readFileSync('dist/pro-guide.js','utf8'),ctx);ctx.ProGuide=window.ProGuide;
let src=fs.readFileSync('dist/pro.js','utf8');
src=src.replace("try{render=G.renderer(canvas,stations);","window.test={reset,state,pickup,returnHeld,perform,timerUpdate,toggle,items,flags:()=>({...flags}),held:()=>held,errors:()=>errors};return;try{render=G.renderer(canvas,stations);");
vm.runInContext(src,ctx);
const t=window.test;
for(const lab of window.ProData.cases){
 t.reset(lab);
 assert.equal(new Set(lab.steps.map(a=>a.id)).size,lab.steps.length,'duplicate steps');
 for(const a of lab.steps){
  assert(t.items[a.device],lab.id+': missing device '+a.device);
  assert((a.need||[]).every(id=>t.flags()[id]),lab.id+': prerequisite not fulfilled');
  if(a.hold&&t.held()?.id!==a.hold){if(t.held())t.returnHeld();assert(!t.items[a.hold].hidden,'required item unavailable');t.pickup(t.items[a.hold]);}
  if(a.give&&t.held())t.returnHeld();
  let s=t.state(a.device);
  if(a.power)s.on=true;
  if(a.door)s.door=a.door==='open';
  if(a.settings)Object.assign(s.params,a.settings);if(a.tare)s.tareFor=a.hold;
  if(a.fan)s.fan=true;
  if(a.light)s.light=true;
  if(a.flame)s.flame=true;
  if(a.device==='hood'&&!a.uv)t.state('burner').flame=false;
  t.perform(a);
  if(a.timer){assert(s.pending,lab.id+': timer not started');s.pending.end=Date.now()-1;t.timerUpdate();}
  assert(t.flags()[a.id],lab.id+': step failed '+a.id);
 }
 assert(t.flags().read,lab.id+': no result');assert.equal(t.errors(),0,lab.id+': unexpected error');
 console.log('PASS',lab.id,lab.steps.length,'operations');
}
let testLab=window.ProData.cases.find(x=>x.id==='autoclave');t.reset(testLab);t.pickup(t.items.mixBottle);
const load=testLab.steps[0],run=testLab.steps[1],unlock=testLab.steps[2];t.perform(load);assert(!t.flags().autoLoaded);t.state('autoclave').door=true;t.perform(load);assert(t.flags().autoLoaded);t.state('autoclave').on=true;t.state('autoclave').door=false;t.perform(run);assert(t.state('autoclave').pending);t.toggle('autoclave','door');assert(!t.state('autoclave').door);t.perform(unlock);assert(!t.flags().sterileReady);console.log('PASS model interlock and premature extraction rejection');
for(const lab of window.ProData.cases){
 assert(window.ProTheory.theory[lab.id],lab.id+': missing theory');
 assert(lab.start&&window.ProTheory.methods[lab.id]?.refs.length,lab.id+': missing starting materials or references');
 for(const op of lab.steps){
  assert(window.ProTheory.equipment[op.device],op.device+': missing equipment guidance');
  assert(op.desc&&op.expected,lab.id+'/'+op.id+': missing scientific purpose or outcome');
  if(!op.timer&&(op.consume||op.give))assert(window.ProBench.classify(op),op.id+': missing manual manipulation');
 }
}
assert.equal(window.ProBench.classify({id:'filled'}),'aspirate');
assert.equal(window.ProBench.classify({id:'read',result:'pipette'}),'dispense');
assert.equal(window.ProBench.classify({id:'hydrated'}),'pour');
assert.equal(window.ProBench.classify({id:'transferred'}),'transfer');
console.log('PASS theory and manual interaction coverage');

const Guide=window.ProGuide;
for (const lab of window.ProData.cases) {
 t.reset(lab);
 for (const a of lab.steps) {
  // Test in-game route guidance for every operation before opening its panel.
  if(a.device==='hood')t.state('burner').flame=false;
  let opt={a,items:t.items,stations:window.ProData.stations,held:null,state:t.state,caseId:lab.id,isNear:()=>false,type:window.ProBench.classify(a)};
  const g=Guide.describe(opt); assert(g.title&&g.text,lab.id+' missing guidance');
  if(a.hold){assert.equal(g.target,a.hold);assert(g.result.includes(t.items[a.device].name));}
  else assert.equal(g.target,a.device);
  if(a.hold){let carried=Guide.describe({...opt,held:a.hold});assert.equal(carried.target,a.device);assert(carried.text.includes(t.items[a.device].name)||carried.title.includes(t.items[a.device].name));}
  const ctrl=t.state(a.device);
  ctrl.on=true;ctrl.door=a.door==='open'||a.device==='hood'&&!a.uv;Object.assign(ctrl.params,a.settings||{});if(a.tare)ctrl.tareFor=a.hold;ctrl.fan=!!(a.fan||a.device==='hood'&&!a.uv);ctrl.light=!!(a.light||a.device==='hood'&&!a.uv);ctrl.flame=!!a.flame;
  if(a.device==='hood')t.state('burner').flame=false;
  const panel=Guide.describe({...opt,held:a.hold||null,inPanel:a.device,isNear:()=>true});
  assert.equal(panel.stage,'operate',lab.id+'/'+a.id+': '+panel.stage);
  assert(panel.title.includes(a.label));
  assert(Guide.plan(a,t.items,window.ProData.stations,opt.type).what.includes(a.label));
  ctrl.pending={};assert.equal(Guide.describe({...opt}).stage,'wait');ctrl.pending=null;
 }
 console.log('PASS live directions',lab.id);
}
let plant=window.ProData.cases.find(x=>x.id==='plant'),burn=plant.steps.find(x=>x.id==='hoodReady');
t.reset(plant);t.state('burner').flame=true;
assert.equal(Guide.describe({a:burn,items:t.items,stations:window.ProData.stations,held:null,state:t.state,caseId:plant.id,isNear:()=>false,type:'transfer'}).target,'burner');
console.log('PASS guide handles virtual flame interlock');

const Panels=window.ProPanels;
for(const d of window.ProData.devices.filter(d=>!d.portable||d.id==='pipette')){
 assert(Panels.defs[d.id],d.id+' missing panel');
 const p=Panels.initial(d.id);
 for(const f of Panels.fields(d.id)){
  assert(f.values.includes(p[f.key]),d.id+' invalid default');
  assert(f.help&&f.label,d.id+' missing control explanation');
 }
 assert(Panels.indicators(d.id,{on:true,params:p,pending:null},null).length,d.id+' no indicators');
}
for(const c of window.ProData.cases)for(const op of c.steps){
 for(const [key,value] of Object.entries(op.settings||{})){
  const field=Panels.spec(op.device,key);assert(field&&field.values.includes(value),op.id+' unreachable setting');
  let s={params:Panels.initial(op.device),tareFor:op.hold};
  s.params[key]=field.values.find(x=>x!==value);
  assert(Panels.requirements(op,s,op.hold),op.id+' wrong parameter accepted');
 }
}
const b={params:{unit:'г'},tareFor:'sample'};
assert.equal(Panels.massDisplay(b,'sample').net,'0.245');
b.params.unit='мг';assert.equal(Panels.massDisplay(b,'sample').net,'245');
const cf={params:{speed:2000,duration:7}};assert(Panels.indicators('centrifuge',cf,null).some(x=>x[1]==='358 ×g'));
console.log('PASS all dedicated panels, settings, mass units and RCF');

const gram=window.ProData.cases.find(x=>x.id==='gram');
assert.deepEqual(Array.from(gram.steps.slice(0,3),x=>x.id),['slidePrepared','dried','fixed']);
assert.equal(window.ProBench.classify(gram.steps[2]),'heat');
assert(gram.steps[1].timer);
assert.equal(gram.steps[2].device,'burner');
console.log('PASS distinct smear, drying and virtual fixation stages');

const Model=window.ProModel;
for (const lab of window.ProData.cases.filter(x=>['plant','sequencing'].includes(x.id))) {
 for(const a of lab.steps.filter(a=>a.gesture==='model')){
  assert(a.model&&a.materials,'interactive model missing metadata');
  if(a.model.visual==='trace'){
   const seq=a.model.sequence;
   assert(Model.traceScore(seq,[...seq]).every(Boolean));
   assert(!Model.traceScore(seq,[...'ACGTAGGC']).every(Boolean));
  } else {
   const cfg=a.model;
   cfg.items.forEach((it,i)=>{assert(cfg.targets[it[2]],a.id+' target absent');assert(Model.valid(cfg,i,it[2]));assert(!Model.valid(cfg,i,-1));});
  }
 }
}
for (const [id,required] of [['sequencing',['seqIdentity','seqExtract','seqQuality','seqReagents','seqAspirated','seqDispensed','seqFragments','seqCleanup','seqCassettePrep','seqScan','read']],['plant',['donorSelected','plantKit','explantPrepared','established','multiplyKit','mediumIIHydrate','multiplied','rootKit','mediumIIIHydrate','rootsGrown','acclimMoved','acclimObserved','read']]]) {
 const lab=window.ProData.cases.find(x=>x.id===id);
 assert(required.every(x=>lab.steps.some(a=>a.id===x)));
 t.reset(lab);let final=lab.steps.at(-1);t.state(final.device).on=true;t.perform(final);assert(!t.flags().read,'early result accepted');
}
console.log('PASS expanded model destinations, peak decoding, and final-result prerequisites');

const Medium=window.ProMedium;
assert(Medium.massValid({tray:true,tared:true,net:10}));
assert(!Medium.massValid({tray:true,tared:false,net:10}));
assert(!Medium.massValid({tray:true,tared:true,net:9}));
assert(Medium.phValid({calibrated:true,measured:true,value:70}));
assert(!Medium.phValid({calibrated:false,measured:true,value:70}));
assert(!Medium.phValid({calibrated:true,measured:false,value:70}));
for(const k of ['I','II','III']){
 for(const suffix of ['Weigh','Hydrate','Mix','PH','Load','Cycle','Unload','QC','Ready'])assert(plant.steps.some(a=>a.id==='medium'+k+suffix));
 assert(plant.steps.find(a=>a.id==='medium'+k+'Weigh').hold==='medium'+k);
}
console.log('PASS independent media and measurement checks');
const Staff=window.ProStaff,collisions=window.ProData.stations.map(s=>({x:s.x,z:s.z,w:4.13,d:1.54}));
const staff=Staff.create(window.ProData.stations,t.items);
t.reset(plant);staff.start(plant.steps,collisions);
assert(staff.view().active);assert.equal(staff.view().idx,0);staff.skip(1);assert.equal(staff.view().idx,1);
staff.pause();staff.tick(10);assert.equal(staff.view().idx,1);staff.pause();staff.replay();
for(let i=0;i<10000&&!staff.view().finished;i++) staff.tick(.15);
assert(staff.view().finished);assert.equal(Object.keys(t.flags()).length,0);staff.stop();assert(!staff.view().active);
console.log('PASS employee demonstration independent from student progress');
function exercisePanel(action,steps){
 let rendered='',buttons=[],done=0,mistakes=0;
 const mount={get innerHTML(){return rendered},set innerHTML(s){rendered=s;buttons=[...s.matchAll(/data-op="([^"]+)"\s*([^>]*)>/g)].map(m=>({dataset:{op:m[1]},disabled:m[2].includes('disabled')}))},querySelectorAll(){return buttons}};
 Medium.open(mount,{action,mode:'guide',onDone:()=>done++,onCancel(){},onMistake:()=>mistakes++});
 const click=op=>{let b=buttons.find(x=>x.dataset.op===op);assert(b&&!b.disabled,op);b.onclick()};
 steps(click,()=>rendered);
 assert.equal(done,1,action.id);assert.equal(mistakes,0,action.id);
}
for(const stage of ['I','II','III']){
 exercisePanel(plant.steps.find(a=>a.id==='medium'+stage+'Weigh'),click=>{for(let k=0;k<4;k++){click('tray');click('tare');for(let i=0;i<10;i++)click('plus');click('record')}});
 exercisePanel(plant.steps.find(a=>a.id==='medium'+stage+'PH'),click=>{click('cal');click('measure');let start=Medium.initialPH[stage];for(let i=0;i<Math.abs(70-start)/2;i++)click(start<70?'plus':'minus');click('record')});
}
console.log('PASS full interactive weighing and pH UI control sequences');
