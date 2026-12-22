// Geometry regression checks only. These tests do not evaluate lab techniques.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const window={};const ctx=vm.createContext({window,console,performance});
const code=f=>fs.readFileSync('dist/'+f+'.js','utf8');
for(const file of ['walk-graphics','pro-data'])vm.runInContext(code(file),ctx);
vm.runInContext(code('pro').split('\n\n(()=>{')[0],ctx);
const {WalkGraphics:G,ProData:D,ProStaff}=window;
const dist=(p,q)=>Math.hypot(...G.sub(p,q)),valid=p=>Array.from(p).every(Number.isFinite);
const all=D.devices.map(o=>{const station=D.stations.find(s=>s.id===o.station);return {...o,x:station.x+o.dx,y:1.025,z:station.z+o.dz}});
const items=Object.fromEntries(all.map(o=>[o.id,o]));
const models=new Set();
function checkMesh(k,v=''){
 const id=k+'@'+v;
 if(models.has(id))return;
 models.add(id);
 const mesh=G.model(k,v).v;
 assert(mesh.length>0&&mesh.length%27===0&&valid(mesh),id+' must have finite vertices in complete triangles');
 for(let i=0;i<mesh.length;i+=9){
   if(mesh[i+6]<0)assert([mesh[i+7],mesh[i+8]].every(x=>x>=0&&x<=1),id+' atlas coordinates');
 }
}
for(const d of all)for(const v of ['','active','open'])checkMesh(d.kind,v);
const person={id:'staff',variant:'work',x:1,y:0,z:3,rot:Math.PI};
const profiles=new Set();let frames=0;
for(let c of D.cases)for(const a of c.steps){
 let prev;
 for(let n=0;n<=50;n++){
   const t=n/50,pose=G.choreography(a,t,items);
   profiles.add(pose.profile);frames++;
   for(const p of [pose.hand,pose.support,pose.device,pose.target])assert(valid(p),c.id+' '+a.id);
   if(prev)assert(dist(pose.hand,prev)<.125,c.id+' '+a.id+' sudden displacement');
   prev=pose.hand;
   if(pose.profile==='pipette'){
     const tip=pose.props.find(p=>p.kind==='doseBody'),piston=pose.props.find(p=>p.kind==='piston');
     assert(dist(tip.p,pose.hand)<1e-10);assert(Math.abs(piston.p[1]-tip.p[1]-(.078-.012*pose.press))<1e-9);
     assert(pose.press>=0&&pose.press<=1);
   }
   if(n%10)continue;
   let pieces=G.rig({...person,kind:n%20?'staff':'staff2'},pose,t*5);
   for(const o of pieces){checkMesh(o.kind,o.variant);assert(valid([o.x,o.y,o.z,...o.basis.flat()]),a.id+' '+o.kind)}
   for(const [name,count] of Object.entries({head:1,coat:1,palm:2,elbow:2,digit:28}))assert(pieces.filter(o=>o.kind===name).length>=count,name);
   if(pose.mode==='point'){
     let contact=pieces.some(o=>o.kind==='joint'&&dist([o.x,o.y,o.z],G.add([1,0,3],G.rotate(G.euler(Math.PI),pose.hand)))<1e-8);
     assert(contact,'index finger must follow the panel track')
   }
 }
}
for(const side of [-1,1])for(const goal of [[.25,1.15,.36],[.2,1.25,.58],[-.1,1.6,.9]]){
 const sh=[.18*side,1.36,.1],{elbow,wrist}=G.solveArm(sh,goal,side);
 assert(Math.abs(dist(elbow,sh)-.315)<1e-8);assert(Math.abs(dist(wrist,elbow)-.278)<1e-8);
}
assert.equal(profiles.size,7);
console.log('PASS',models.size,'mesh variants,',frames,'motion frames,',profiles.size,'gesture families');
let image,draws=0;
const context={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),putImageData(i){image=i;draws++}};
const canvas={clientWidth:324,clientHeight:206,getContext:k=>k==='2d'?context:null};
const r=G.renderer(canvas,D.stations),staff=ProStaff.create(D.stations,items);
assert(r.software);
for(const id of ['plant','pipette','centrifuge','gram','scope']){
 const c=D.cases.find(s=>s.id===id);staff.start(c.steps,r.collisions);
 const player={};
 for(const lens of ['portrait','hands']){
   staff.jump(.51);staff.setLens(lens);staff.camera(player);
   const s=staff.view();staff.tick(.1);assert.equal(staff.view().progress,.51);
   const list=[...staff.scene(all),...staff.objects()];
   r.draw(player,list);
   const colors=new Set(new Uint32Array(image.data.buffer));
   assert(colors.size>100,id+' '+lens+' view blocked');
   let blue=0;
   for(let n=0;n<image.data.length;n+=4)if(image.data[n+2]>image.data[n]+67&&image.data[n+1]>image.data[n]+37)blue++;
   assert(blue>45,id+' '+lens+' gloves hidden');
   const q=G.add([s.actor.x,0,s.actor.z],G.rotate(G.euler(Math.PI),s.pose.hand));
   assert(r.project(q)?.visible,id+' '+lens+' hand off-screen');
 }
 staff.stop();
}
assert.equal(draws,10);
console.log('PASS both camera angles on five benches without WebGL, seek and pause');
for(const [caseId,kind,count] of [['centrifuge','tube',2],['scope','slide',1]]){
 staff.start(D.cases.find(c=>c.id===caseId).steps,r.collisions);
 staff.jump(.7);staff.skip(1);staff.jump(.735);
 assert.equal(staff.view().pose.props.filter(o=>o.kind===kind).length,count,'prior object at '+caseId);
 staff.skip(-1);staff.jump(.61);
 assert.equal(staff.view().pose.props.filter(o=>o.kind===kind).length,1);
 staff.stop();
}
console.log('PASS persistence of placed objects and rewind');
