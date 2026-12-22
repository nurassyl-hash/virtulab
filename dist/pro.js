'use strict';
/* Independent metrology challenges. Values are inert game tokens, not media recipes. */
window.ProMedium=(()=>{
 const roles=['Минеральная и витаминная основа','Источник углерода','Физическая матрица','Регулятор стадии'];
 const massTarget=10,initialPH={I:62,II:76,III:64};
 const massValid=s=>s.tray&&s.tared&&s.net===massTarget;
 const phValid=s=>s.calibrated&&s.measured&&s.value===70;
 function open(mount,{action:a,mode,onDone,onCancel,onMistake}){
  const ph=a.gesture==='phAdjust',stage=a.mediumStage,guide=mode==='guide',completed=new Set();
  let ix=0,s={tray:false,tared:false,net:0,calibrated:false,measured:false,value:initialPH[stage]||62},message='';
  const btn=(key,label,disabled=false)=>'<button type="button" class="secondary" data-op="'+key+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
  function render(){
   mount.innerHTML='<div class="bench-head"><div><b>'+a.label+'</b><span>'+a.desc+'</span></div>'+btn('cancel','Назад')+'</div>'+
   '<div class="medium-lab"><div class="medium-caption">ПАРТИЯ '+stage+' · '+(ph?'УЧЕБНЫЙ pH-МЕТР':'УЧЕБНЫЕ ЭЛЕКТРОННЫЕ ВЕСЫ')+'</div>'+
   (ph?'<div class="medium-hardware"><div class="medium-meter"><small>pH / SIM</small><output>'+(!s.measured?'— —':(s.value/10).toFixed(2))+'</output><small>'+ (s.calibrated?'CAL OK':'CAL REQUIRED')+'</small></div><div class="medium-vessel"><i></i><span>Электрод</span></div></div><p>Контрольная отметка pH 7,00 относится только к модели измерения, а не к составу среды.</p><div class="medium-buttons">'+btn('cal','CAL · Калибровать')+btn('measure','MEASURE · Измерить',!s.calibrated)+btn('minus','− Сигнал',!s.measured)+btn('plus','+ Сигнал',!s.measured)+btn('record','Подтвердить контроль',!s.measured)+'</div><small>CAL — проверка прибора по виртуальному эталону. MEASURE — показание. ± — изменение условного сигнала, без химических реагентов.</small>':
    '<div class="medium-components">'+roles.map((r,j)=>btn('select'+j,(completed.has(j)?'✓ ':ix===j?'● ':'')+r,completed.has(j))).join('')+'</div><div class="medium-hardware"><div class="medium-scale"><div class="scale-pan '+(s.tray?'with-tray':'')+'">'+(s.tray?s.net?'● ● ●':'Пустая тара':'Платформа')+'</div><div class="medium-meter"><small>'+(s.tared?'NET · ТАРА ВЫЧТЕНА':'GROSS')+'</small><output>'+((s.tray?(!s.tared?3:0):0)+s.net).toFixed(1)+'</output><small>ед. модели</small></div></div><div class="medium-jar"><span>'+roles[ix]+'</span></div></div><p>Контроль каждой отдельной учебной навески: 10 жетонов модели. Это не масса в граммах и не рецептура.</p><div class="medium-buttons">'+btn('tray','Поставить пустую тару',s.tray)+btn('tare','TARE · Обнулить',!s.tray||s.net!==0)+btn('minus','− Жетон',!s.tared||!s.net)+btn('plus','+ Жетон',!s.tared)+btn('record','Записать навеску',!s.tared)+'</div><small>Выберите компонент → установите тару → TARE → добавьте жетоны → запишите отдельное измерение.</small><progress max="4" value="'+completed.size+'"></progress><b>Записано '+completed.size+' из 4</b>')+
   '<div class="medium-message" role="status">'+message+'</div></div>';
   mount.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>act(b.dataset.op));
  }
  function act(op){
   if(op==='cancel'){onCancel();return}
   message='';
   if(op.startsWith('select')){ix=Number(op.slice(6));s={...s,tray:false,tared:false,net:0}}
   if(op==='tray')s.tray=true;
   if(op==='tare'&&s.tray&&!s.net)s.tared=true;
   if(op==='cal'){s.calibrated=true;s.measured=false;message='Виртуальный эталон распознан. Перейдите к измерению.'}
   if(op==='measure'&&s.calibrated)s.measured=true;
   if(op==='plus'){if(ph&&s.measured)s.value=Math.min(140,s.value+2);else if(s.tared)s.net=Math.min(20,s.net+1)}
   if(op==='minus'){if(ph&&s.measured)s.value=Math.max(0,s.value-2);else if(s.tared)s.net=Math.max(0,s.net-1)}
   if(op==='record'){
    if(ph?phValid(s):massValid(s)){
     if(ph){onDone();return}
     completed.add(ix);if(completed.size===4){onDone();return}
     ix=roles.findIndex((_,j)=>!completed.has(j));s={...s,tray:false,tared:false,net:0};message='Измерение сохранено. Подготовьте отдельную тару для следующего компонента.';
    }else{onMistake();message=guide?'Показание не совпадает с контрольной отметкой. Скорректируйте значение.':'Контроль не пройден. Проверьте измерение.'}
   }
   render();
  }
  render();return ()=>{};
 }
 return {open,massValid,phValid,roles,massTarget,initialPH};
})();

/* Autonomous educational demonstrations; never touch student inventory or flags. */
window.ProStaff=(()=>{
 const actors=()=>[
  {id:'staff-a',name:'Айгерим · лаборант',kind:'staff',variant:'idle',x:-5.04,y:0,z:-4.12,rot:-.62,anchor:1.85},
  {id:'staff-b',name:'Данияр · специалист',kind:'staff2',variant:'idle',x:6.84,y:0,z:1.75,rot:-.57,anchor:1.85}
 ];
 const blocked=(x,z,collisions)=>Math.abs(x)>9.6||Math.abs(z)>7.6||collisions.some(b=>Math.abs(x-b.x)<b.w/2+.27&&Math.abs(z-b.z)<b.d/2+.27);
 function path(from,to,collisions){
  const d=.4,ox=9.6,oz=7.6,grid=p=>[Math.round((p.x+ox)/d),Math.round((p.z+oz)/d)],loc=([i,j])=>({x:i*d-ox,z:j*d-oz}),key=p=>p.join(',');
  let s=grid(from),g=grid(to),q=[s],parent=new Map([[key(s),null]]),finish=null;
  for(let h=0;h<q.length&&h<2200;h++){
   let t=q[h];if(key(t)===key(g)){finish=t;break}
   for(let [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){let n=[t[0]+di,t[1]+dj],p=loc(n);if(parent.has(key(n))||blocked(p.x,p.z,collisions))continue;parent.set(key(n),t);q.push(n)}
  }
  if(!finish)return [];
  let result=[];for(let t=finish;parent.get(key(t));t=parent.get(key(t)))result.push(loc(t));
  if(!blocked(to.x,to.z,collisions))result.unshift(to);return result.reverse();
 }
 function create(stations,items){
  let people=actors(),steps=[],idx=0,active=false,paused=false,finished=false,phase='idle',part=0,actor=people[0],route=[],action=null,device=null,collisions=[],follow=true,display=0;
  function enter(i){
   people.forEach(p=>p.variant='idle');idx=Math.max(0,Math.min(steps.length-1,i));action=steps[idx];device=items[action.device];
   const station=stations.find(s=>s.id===device.station);actor=people[['sterile','plant','analysis','immune','dna'].includes(station.id)?1:0];
   let target={x:device.x,z:station.z+1.064};route=Math.hypot(actor.x-target.x,actor.z-target.z)<.025?[]:path(actor,target,collisions);
   if(!route.length){Object.assign(actor,target);actor.rot=Math.PI}
   phase=route.length?'walk':'work';part=0;finished=false;display=0;pose=null;
  }
  function start(list,c){steps=list.slice();collisions=c;people=actors();active=true;paused=false;follow=true;lens='portrait';speed=1;clock=0;enter(0)}
  function stop(){active=false;people=actors();phase='idle';pose=null}
  function tick(dt){
   if(!active||paused||finished)return;dt*=speed;clock+=dt;
   if(phase==='walk'){
    let budget=dt*1.86;
    while(route.length&&budget>0){let p=route[0],dx=p.x-actor.x,dz=p.z-actor.z,d=Math.hypot(dx,dz);if(d<.02){route.shift();continue}actor.rot=Math.atan2(dx,dz);let u=Math.min(d,budget);actor.x+=u*dx/d;actor.z+=u*dz/d;budget-=u;if(u===d)route.shift()}
    part+=dt;actor.variant='walk';
    if(!route.length){actor.x=device.x;actor.z=stations.find(s=>s.id===device.station).z+1.064;phase='work';actor.rot=Math.PI;actor.variant='work';part=0;compute()}
   }else{
    actor.rot=Math.PI;part+=dt;
    let cycle=duration();display=Math.min(1,part/cycle);actor.variant='work';compute();
    if(part>=cycle){actor.variant='idle';if(idx===steps.length-1){finished=true;phase='finish';display=1}else enter(idx+1)}
   }
  }
  let lens='portrait',speed=1,clock=0,pose=null;
  function compute(){
    pose=active&&phase!=='walk'&&typeof window.WalkGraphics?.choreography==='function'?window.WalkGraphics.choreography(action,display,items):null;
    if(!pose)return;
    const previous=steps.slice(0,idx).filter(step=>step.device===action.device&&step.gesture==='load');
    for(const earlier of previous){
      if(action.device==='microscope'||action.device==='centrifuge'&&action.door==='open'&&action.give!==earlier.hold){
        const stored=window.WalkGraphics.choreography(earlier,1,items);
        pose.props.push(...stored.props);
      }
    }
  }
  function camera(player){
   if(!active||!follow)return;
   const work=phase!=='walk'&&pose;
   player.studio=true;
   let eye,target;
   if(work){
     let tall=['autoclave','incubator','hood','sequencer','hplc','centrifuge'].includes(action.device);
     const edge=actor.x>7.38?-1:1;
     if(lens==='hands'){
       const q=pose.target,isPanel=pose.profile==='control';
       const side=isPanel?(q[0]>0?1:-1):1;
       target=[.72*q[0]+.28*pose.hand[0],Math.max(1.129,.66*q[1]+.34*pose.hand[1]),q[2]*.76+.24*pose.hand[2]];
       if(pose.profile==='weigh'||pose.profile==='tool')target[1]-=.064;
       if(pose.profile==='carry'||isPanel){
         target=q.map((v,i)=>.23*v+.77*pose.hand[i]);
         target[1]=Math.max(1.098,target[1]-(isPanel?0:.018));
         target[2]=Math.max(.345,target[2]);
       }
       if(pose.profile==='pipette')target[1]+= .04;
       if(pose.profile==='tool')target[0]=.38*q[0]+.62*pose.hand[0];
       eye=[target[0]*.58+.435*side,1.50+Math.max(0,target[1]-1.215),isPanel?.126:.218];
       if(action.device==='hood'||action.device==='incubator')eye=[.383*side,1.46+Math.max(0,target[1]-1.18),.153];
     }else if(lens==='wide'){
       eye=[-1.23*edge,1.94,-.86];target=[0,1.10,.28]
     }else{
       let carry=pose.profile==='carry',panel=pose.profile==='control';
       let widen=tall||carry||action.device==='mixer';
       eye=[-(widen?.944:.746)*edge,1.646,tall?.53:.852];
       target=[-.018+.12*pose.hand[0],(carry?1.317:1.365)+.28*(pose.hand[1]-1.28),.262+.27*(pose.hand[2]-.42)];
       if(action.device==='hood'&&panel){eye=[-1.12,1.94,.34];target=[-.102,1.56,.319]}
       if(action.device==='centrifuge'&&carry){eye=[-1.024,1.844,.63];target=[-.033,1.332,.36]}
     }
     const world=p=>[actor.x-p[0],p[1],actor.z-p[2]];
     eye=world(eye);target=world(target)
   }else{
     let sign=actor.x>6.65?-1:1;
     eye=[actor.x+1.55*sign,2.29,Math.min(7.62,actor.z+1.32)];target=[actor.x,1.13,actor.z]
   }
   const [dx,dy,dz]=target.map((v,i)=>v-eye[i]);player.x=eye[0];player.y=eye[1];player.z=eye[2];
   player.yaw=Math.atan2(dx,-dz);player.pitch=Math.atan2(dy,Math.hypot(dx,dz))
  }
  const idleParts=new WeakMap();
  function objects(){
    if(!window.WalkGraphics?.rig)return people;
    return people.flatMap(p=>{
      if(active&&p===actor)return window.WalkGraphics.rig(p,pose,clock);
      const key=[p.x,p.z,p.rot].join('/');
      let cache=idleParts.get(p);
      if(cache?.key!==key){cache={key,parts:window.WalkGraphics.rig(p,null,0)};idleParts.set(p,cache)}
      return cache.parts
    })
  }
  function scene(original){
    if(!active||!pose)return original;
    const result=original.filter(o=>o.id!==device.id&&o.id!==action.hold&&o.id!==action.give&&
     (o.station!==device.station||Math.abs(o.x-actor.x)>1.46&&!['spinA','spinB','slide'].includes(o.id)));
    if(device.id!=='pipette'&&!(pose.profile==='pipette'&&device.kind==='workbench')){
      let [x,y,z]=pose.device;
      result.push({...device,hidden:false,held:false,scale:pose.scale,x:actor.x-x,y,z:actor.z-z,
        variant:action.door==='open'?'open':pose.profile==='control'&&display<.35?'':pose.profile==='weigh'&&display<.56?'':'active'})
    }
    return result
  }
  function jump(f){
    if(!active)return;
    const station=stations.find(s=>s.id===device.station);
    actor.x=device.x;actor.z=station.z+1.064;actor.rot=Math.PI;actor.variant='work';
    phase='work';route=[];finished=false;display=Math.min(.999,Math.max(0,f));part=display*duration();clock=part;paused=true;compute()
  }
  function duration(){return action.gesture==='mediumWeigh'?9:action.gesture==='phAdjust'?7:action.timer?5:action.gesture==='model'?6:5.4}
  function view(){return {active,paused,finished,phase,idx,total:steps.length,action,device,actor,progress:display,follow,lens,speed,pose}}
  return {start,stop,tick,camera,objects,scene,view,jump,people:()=>people,skip:n=>{if(active){enter(idx+n);if(paused)jump(0)}},pause:()=>{if(finished){enter(0);paused=false}else paused=!paused},setLens:l=>{lens=l;follow=l!=='free'},setSpeed:n=>speed=Number(n),toggleFollow:()=>follow=!follow,replay:()=>{if(active){enter(0);paused=false}}};

 }
 return {create,path,blocked};
})();


(()=>{
 const $=id=>document.getElementById(id),G=WalkGraphics,D=ProData,T=ProTheory,B=ProBench,H=ProGuide,P=ProPanels,canvas=$('world'),map=$('map'),mg=map.getContext('2d');
 const stations=D.stations,objects=D.devices.map(o=>{let s=stations.find(s=>s.id===o.station);return {...o,x:s.x+o.dx,y:1.025,z:s.z+o.dz,variant:o.variant||'',hidden:false,held:false}}),items=Object.fromEntries(objects.map(o=>[o.id,o]));
 const original=objects.map(o=>({...o}));
 const deviceNames={balance:'Электронные весы',phMeter:'pH-метр',mixer:'Магнитная мешалка',stain:'Бокс окраски',microscope:'Микроскоп',autoclave:'Автоклав',burner:'Спиртовка',hood:'Ламинарный бокс',incubator:'Камера культивирования',cycler:'Термостенд',sequencer:'Секвенатор',reader:'ИФА-ридер',spectro:'Спектрофотометр',hplc:'ВЭЖХ',analyzer:'Анализатор',pipette:'Микропипетка',centrifuge:'Центрифуга'};
 const doorDevices=['autoclave','hood','incubator','reader','sequencer','centrifuge','cycler'],noPower=['burner','pipette','stain','transferBench','assayBench','dnaBench','plantBench'];
 const modes={guide:'С подсказками',standard:'Без подсказок',exam:'Самостоятельно'};
 const phase=(id,s,now=Date.now())=>{let f=(now-s.pending.start)/(s.pending.end-s.pending.start);return id==='autoclave'?(f<.25?'Подготовка':f<.75?'Условная обработка':'Охлаждение модели'):id==='centrifuge'?(f<.2?'Разгон модели':f<.78?'Разделение частиц':'Остановка ротора'):id==='stain'?'Высыхание учебного мазка':id==='hood'?'Имитация УФ':id==='incubator'?'Ускоренное наблюдение':id==='cycler'?'Формирование условных фрагментов':'Получение данных'};
 let saved={};try{saved=JSON.parse(localStorage.getItem('biolab-pro-v1')||'{}')||{}}catch{}
 let records=Array.isArray(saved.records)?saved.records:[],mode=modes[saved.mode]?saved.mode:'guide',active=D.cases.find(c=>c.id===saved.active)||D.cases[0];
 let safetyPassed=!!saved.safetyPassed,methodReady=true,flags={},controls={},held=null,errors=0,hints=0,logs=[],feedback='',done=false,answer=null,modal='',panelId='',timerLast=0,routeGoal=null,focus=null,ready=false,render,keys=new Set(),autoPath=[],last=0,lastLabels=0,drag=null,labels=new Map(),toastTimer;
 let player={x:-6.30,y:1.63,z:-2.72,yaw:.23,pitch:-.12,studio:false};
 const staff=window.ProStaff.create(stations,items);let observerPlayer=null,observerStarted=0,obsKey='';
 const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const state=id=>controls[id]??(controls[id]={on:false,door:false,params:P.initial(id),tareFor:null,fan:false,light:false,flame:false,pending:null,readout:'',result:null});
 const unfinished=()=>active.steps.filter(a=>!flags[a.id]);
 const next=()=>unfinished()[0]||null;
 const reach=o=>Math.hypot(o.x-player.x,o.z-player.z);
 const persist=()=>{try{localStorage.setItem('biolab-pro-v1',JSON.stringify({records,mode,active:active.id,entered:true,safetyPassed}))}catch{}};
 const want=()=>mode==='guide'&&!done?next():null;
 const category=id=>stations.find(s=>s.id===items[id]?.station)?.name||'';
 function guideState(panel=modal==='device'?panelId:null){
  if(mode!=='guide'||done)return null;let a=next();
  return H.describe({a,items,stations,held:held?.id||null,state,caseId:active.id,inPanel:panel,isNear:id=>!!items[id]&&(items[id].held||reach(items[id])<=2.65),type:a?B.classify(a):null});
 }
 let previousGuide='';
 function syncGuideHUD(){
  if(mode!=='guide'||done)return;
  let g=guideState(null),o=g?.target?items[g.target]:null,signature=JSON.stringify([g,autoPath.length>0,!!safetyPassed,!!methodReady]);
  if(!g)return;
  let go=$('goBtn');go.hidden=!g.cta||g.stage==='finish';go.disabled=false;go.textContent=autoPath.length&&g.stage==='navigate'?'Остановить':g.cta||'Подойти';
  $('distanceText').textContent=o&&!o.held?'До цели: '+reach(o).toFixed(1)+' м':g.stage==='return'?'Предмет в руке':g.stage==='wait'?'Цикл выполняется':g.stage==='finish'?'Готово':'У цели';
  if(signature===previousGuide)return;previousGuide=signature;
  $('objective').textContent=g.title;
  $('brief').innerHTML='<div class="guide-detail">'+esc(g.text)+'</div>'+(g.result?'<div class="guide-next"><b>'+ (g.stage==='pickup'||g.stage==='navigate'?'Далее:':'Ожидаемый итог:')+'</b> '+esc(g.result)+'</div>':'')+(g.detail?'<div class="guide-location">'+esc(g.detail)+'</div>':'');
 }
 function followGuide(){
  if(!methodReady){showSafetyOrTheory();return}
  const g=guideState(null);if(!g)return;
  if(g.stage==='return'){returnHeld();return}
  if(g.stage==='finish'){submit();return}
  if(!g.target)return;
  const o=items[g.target];
  if(g.stage==='navigate'){route(o);return}
  if(g.stage==='pickup'){interact(o);return}
  if(g.stage==='interact'){if(o.held&&o.id==='pipette')openDevice(o.id);else interact(o)}
 }

 function toast(t,error=false){$('toast').textContent=t;$('toast').hidden=false;$('toast').style.background=error?'#fff0dd':'#e1f6e8';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
 function log(text,kind='ok'){logs.push({text,kind,time:new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})});if(logs.length>160)logs.shift()}
 function reset(c=active){active=c;methodReady=true;flags={};controls={};held=null;errors=0;hints=0;logs=[];done=false;answer=null;feedback='';autoPath=[];routeGoal=null;objects.forEach((o,i)=>Object.assign(o,original[i],{variant:'',held:false,hidden:false}));closeModal();persist();updateHUD();toast('Практикум выбран: '+c.name)}
 function fail(msg,hard=false){errors++;log(msg,'error');feedback=hard||mode==='guide'?msg:'Операция не выполнена. Проверьте состояние прибора и образца.';refreshPanel();if(!modal)toast(feedback,true);updateHUD();return false}
 function notify(text){feedback=text;log(text);refreshPanel();updateHUD()}
 function pickup(o){if(held){if(held===o&&o.id==='pipette'){if(methodReady)openDevice('pipette');return}toast('Сначала верните '+held.name+'.',true);return}if(o.hidden){toast('Объект уже загружен.');return}o.held=true;held=o;log('Взято: '+o.name);updateHUD();toast('В руке: '+o.name+(mode==='guide'&&next()?.hold===o.id?' · Далее: '+items[next().device].name+' ('+category(next().device)+')':''));if(ready&&o.id==='pipette'&&mode==='guide'&&active.id==='pipette'&&methodReady)openDevice('pipette')}
 function returnHeld(){if(staff.view().active)return;if(!held)return;held.held=false;held.hidden=false;held.variant=held.variant|| (state(held.id).result?'active':'');log('Возвращено: '+held.name);held=null;updateHUD();toast('Предмет возвращён')}
 function consume(){if(!held)return;held.held=false;held.hidden=true;held=null}
 function give(id){if(held)return fail('Освободите руку перед извлечением.',true);let o=items[id];o.hidden=false;pickup(o);return true}
 function visual(id){let s=state(id),o=items[id];if(!o)return;
   if(id==='hood')o.variant=s.pending?.uv?'uv':s.door&&s.fan?'active':s.door?'open':'';
   else if(id==='burner')o.variant=s.flame?'active':'';
   else if(s.door&&doorDevices.includes(id))o.variant='open';
   else if(s.pending||s.result||s.on)o.variant='active';
   else if(s.readout)o.variant='loaded';else o.variant='';
 }
 function completeAction(a){flags[a.id]=true;let s=state(a.device);s.readout='Готово';if(a.id==='seqCassettePrep')items.cassette.variant='loaded';if(a.result){s.result=a.result;s.measurement={...s.params};}if(a.give){give(a.give);if(a.id==='spinUnload')items[a.give].variant='filled';}if(a.id==='filled')items.pipette.variant='filled';if(a.id==='dispensed'){items.tube.variant='filled';items.pipette.variant=''}if(a.id==='fixed'){s.flame=false;items.slide.variant='loaded'}if(a.result==='pipette'){items.tube.variant='filled';items.pipette.variant=''}if(a.consume)consume();visual(a.device);notify('Выполнено: '+a.label)}
 function perform(a,manual=false){
   if(manual&&(!methodReady)){showSafetyOrTheory();return}
   if(done){toast('Работа уже сдана. Выберите новый практикум.');return}
   if(flags[a.id]){if(a.result){state(a.device).result=a.result;refreshPanel()}return}
   let s=state(a.device);
   if(s.pending)return fail('Прибор занят: дождитесь завершения модельного цикла.',true);
   if(a.power&&!s.on)return fail('Прибор выключен.',true);
   if(a.door==='open'&&!s.door)return fail('Камера закрыта.',true);
   if(a.door==='closed'&&s.door)return fail('Модельная блокировка: камера открыта.',true);
   const required=P.requirements(a,s,held?.id||null);if(required)return fail(mode==='guide'?required.text:'Настройки прибора не соответствуют условию учебной задачи.');
   if(a.hold&&held?.id!==a.hold)return fail('Не выбран подходящий учебный предмет.');
   if(a.give&&held)return fail('Перед извлечением освободите руку.',true);
   if((a.need||[]).some(id=>!flags[id]))return fail('Исходный материал или предыдущий контроль не готов.');
   if(a.uv&&s.fan)return fail('УФ-имитация недоступна в рабочем режиме.',true);
   if(a.fan&&!s.fan||a.light&&!s.light)return fail('В модели рабочая зона не активирована.',true);
   if(a.flame&&!s.flame)return fail('Виртуальный индикатор нагрева выключен.');
   if(a.device==='hood'&&!a.uv&&active.id==='plant'&&a.id!=='hoodReady'&&(!s.on||!s.door||!s.fan||!s.light))return fail('Рабочая зона модели не активна.',true);
   if(a.device==='hood'&&!a.uv&&state('burner').flame)return fail('Виртуальный источник нагрева всё ещё включён; переход к асептической сцене заблокирован.',true);
   if(manual&&B.classify(a)){openBench(a);return}
   if(a.timer){s.pending={action:a,start:Date.now(),end:Date.now()+(s.params.duration||a.timer)*1000,uv:!!a.uv};s.readout='Цикл выполняется';visual(a.device);notify('Запущен игровой цикл. Можно закрыть панель и продолжить работу.');return}
   completeAction(a)
 }
 function timerUpdate(){let now=Date.now();for(let [id,s] of Object.entries(controls)){if(!s.pending)continue;if(now>=s.pending.end){let a=s.pending.action;s.pending=null;completeAction(a);toast('Готово: '+items[id].name);visual(id)}}
  let list=Object.entries(controls).filter(([,s])=>s.pending);$('cycles').innerHTML=list.map(([id,s])=>'<div class="cycle-status">'+esc(items[id].name)+' · '+esc(phase(id,s,now))+' · '+Math.max(0,Math.ceil((s.pending.end-now)/1000))+' с (игра)<progress max="100" value="'+(100*(now-s.pending.start)/(s.pending.end-s.pending.start))+'"></progress></div>').join('');
  if(modal==='device'&&state(panelId).pending){let s=state(panelId);let e=$('cycleReadout');if(e)e.textContent=phase(panelId,s,now)+' · '+Math.max(0,Math.ceil((s.pending.end-now)/1000))+' с (игра)';let p=$('cycleProgress');if(p)p.value=Math.min(100,100*(now-s.pending.start)/(s.pending.end-s.pending.start))}
 }
 function updateHUD(){
  previousGuide='';let n=want(),complete=active.steps.filter(a=>flags[a.id]).length,total=active.steps.length;$('missionTitle').textContent=active.name;$('modeSelect').value=mode;$('progressTop').textContent=new Set(records.map(x=>x.id)).size+'/'+D.cases.length;
  $('stepNum').textContent=mode==='exam'?'•':done?'✓':mode==='guide'?Math.min(complete+1,total)+'/'+total:'✓';$('missionBar').style.width=mode==='exam'?'0%':100*complete/total+'%';$('missionBar').parentElement.hidden=mode==='exam';
  $('objective').textContent=done?'Практикум сдан. Выберите следующий.':mode==='guide'?(n?n.desc:'Все действия выполнены. Сдайте работу.'):active.goal;
  let target=guideState(null)?.target;let guide=target?items[target]:null;
  if(guide?.hidden)guide=items[n.device];if(guide?.held)guide=items[n.device];
  $('distanceText').textContent=mode==='guide'&&guide&&!guide.held?'До цели '+reach(guide).toFixed(1)+' м':mode==='exam'?'Самостоятельный режим':modes[mode];
  $('goBtn').hidden=mode!=='guide'||done||!guide;$('goBtn').disabled=!!guide?.held;$('goBtn').textContent=autoPath.length?'Остановить':'Подойти';$('hintBtn').hidden=mode!=='guide'||done;$('submitBtn').disabled=done;$('heldIcon').textContent=held?(held.id==='pipette'?'🧪':'▣'):'✋';$('heldName').textContent=held?.name||'Пусто';$('heldDetail').textContent=held?held.info||'Учебный предмет':'Возьмите предмет';$('returnBtn').disabled=!held;
  $('heldControls').hidden=held?.id!=='pipette';$('planBtn').hidden=mode!=='guide';
  let b=$('brief');let settings=active.steps.filter(a=>P.task(a)).map(a=>items[a.device].name+' — '+P.task(a));let modelTarget=settings.length?'<div class="case-param">Условия учебной модели: '+esc([...new Set(settings)].join(' · '))+'.</div>':'';b.innerHTML=mode==='standard'?'<ul>'+active.steps.map(a=>'<li class="'+(flags[a.id]?'checked':'')+'">'+(flags[a.id]?'✓ ':'○ ')+esc(a.label)+'</li>').join('')+'</ul>'+modelTarget:mode==='guide'&&n?'<span>'+esc(category(n.device))+' · '+esc(items[n.device].name)+'</span>'+modelTarget:modelTarget;
  if(mode==='guide'&&!done)syncGuideHUD();
 }
 function closeModal(){B.stop();modal='';panelId='';$('modal').hidden=true;$('modal').querySelector('.dialog').classList.remove('instrument');keys.clear()}
 function dialog(title,eyebrow,html,type='generic'){B.stop();if(document.pointerLockElement===canvas)document.exitPointerLock();keys.clear();autoPath=[];modal=type;$('modalEyebrow').textContent=eyebrow;$('modalTitle').textContent=title;$('modalContent').innerHTML=html;$('modal').hidden=false;$('modal').querySelector('.dialog').classList.toggle('instrument',type==='device')}
 function button(label,fn,klass='primary'){let b=document.createElement('button');b.textContent=label;b.className=klass;b.onclick=fn;return b}
 function openDevice(id){if(staff.view().active)return;if(!methodReady){showSafetyOrTheory();return}if(!items[id])return;if(items[id].portable&&held?.id!==id)return;panelId=id;feedback='';dialog(items[id].name,'ПАНЕЛЬ УПРАВЛЕНИЯ','', 'device');panelId=id;refreshPanel()}
 function toggle(id,key){let s=state(id);
  if(s.pending){fail('Устройство заблокировано на время игрового цикла.',true);return}
  if(key==='door'&&s.pending){fail('Камера заблокирована.',true);return}
  s[key]=!s[key];if(key==='on'&&!s.on){s.fan=false;s.light=false}
  if((key==='fan'||key==='light')&&s[key]&&!s.on){s[key]=false;fail('Сначала включите виртуальную панель.',true);return}
  if(key==='door'&&id==='hood'&&!s.door){s.fan=false}
  visual(id);notify(({on:'Питание',door:'Дверца / экран',fan:'Поток',light:'Подсветка',flame:'Виртуальное пламя'})[key]+': '+(s[key]?'ВКЛ / открыто':'ВЫКЛ / закрыто'))
 }
 function refreshPanel(){
  if(modal!=='device'||!panelId)return;
  let id=panelId,s=state(id),o=items[id],acts=active.steps.filter(a=>a.device===id),selected=want(),isDoor=doorDevices.includes(id),isHood=id==='hood',isBurner=id==='burner',def=P.defs[id];
  let gd=guideState(),powerLabel=noPower.includes(id)?'МЕХАНИКА / SIM':s.on?'POWER ON':'POWER OFF',read=s.pending?'ЦИКЛ ИДЁТ':s.result?'ДАННЫЕ ГОТОВЫ':s.readout||((s.on||noPower.includes(id))?'ГОТОВ':'ОЖИДАНИЕ');
  const lcd=()=>P.indicators(id,s,held?.id||null).map(([k,v])=>'<div><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('');
  $('modalContent').innerHTML='<div class="instrumentShell real-panel"><div class="instrumentBrand"><b>'+esc(def.series)+'</b><span>BIOLAB · SIM</span></div><div class="instrumentTop"><div class="deviceScreen"><small>'+esc(powerLabel)+'</small><strong>'+esc(read)+'</strong><div id="instrumentLCD" class="instrumentLCD">'+lcd()+'</div>'+(isDoor?'<div class="line">Камера: '+(s.door?'открыта':'закрыта')+'</div>':'')+(s.pending?'<div class="line" id="cycleReadout">'+esc(phase(id,s))+' · '+Math.max(0,Math.ceil((s.pending.end-Date.now())/1000))+' с (симуляция)</div><progress id="cycleProgress" max="100" value="0"></progress>':'')+'</div><div class="powerRack" id="powerRack"></div></div><div id="paramRack" class="paramRack"></div><div id="controlButtons" class="realButtons"></div><div class="panel-note">'+esc(def.note)+'</div></div><div class="mode-note">Показания и уставки относятся к учебной модели. Это не руководство по реальной эксплуатации.</div>';
  const knowledge=document.createElement('div');knowledge.innerHTML=photoCard(id,mode!=='exam');if(knowledge.firstElementChild)$('modalContent').prepend(knowledge.firstElementChild);
  if(id==='centrifuge'){let r=document.createElement('div');r.className='spin-window';r.innerHTML='<div class="spin-rotor '+(s.pending?'rotating':'')+(flags.spinLoadA?' loadedA':'')+(flags.spinLoadB?' loadedB':'')+'"><i></i><i></i></div>';if(s.pending)r.firstElementChild.style.animationDuration=Math.max(.13,1.8-s.params.speed/2500)+'s';$('modalContent').append(r);}
  const ctl=$('controlButtons'),rack=$('powerRack'),params=$('paramRack');
  const control=(container,label,key,fn,klass='',tip=P.controlTips[key])=>{
   let card=document.createElement('div');card.className='instrumentKey';
   let b=button(label,fn,'panelbtn '+klass);b.dataset.guideControl=key;b.title=tip||label;b.setAttribute('aria-label',label);b.disabled=!!s.pending&&key!=='stop';
   card.append(b);if(tip){let h=document.createElement('small');h.textContent=tip;card.append(h)}container.append(card);return b;
  };
  const p=(container,label,key,klass='')=>control(container,label,key,()=>toggle(id,key),klass);
  if(!noPower.includes(id))p(rack,(s.on?'● ':'○ ')+'Питание','on',s.on?'on':'');
  if(isDoor)p(ctl,s.door?'Закрыть камеру':'Открыть камеру','door',s.door?'on':'');
  if(isHood){p(ctl,s.fan?'Поток: вкл':'Поток: выкл','fan',s.fan?'on':'');p(ctl,s.light?'Свет: вкл':'Свет: выкл','light',s.light?'on':'')}
  if(isBurner)p(ctl,s.flame?'Погасить виртуальное пламя':'Включить виртуальное пламя','flame',s.flame?'warn':'');
  if(id==='balance'){
   control(ctl,'ZERO · Обнуление','zero',()=>{if(!s.on)return fail('Включите весы.');if(held)return fail('Верните учебный предмет, чтобы обнулить пустую модель весов.');s.tareFor=null;notify('Нулевая отметка модели сброшена.')});
   control(ctl,'TARE · Тарирование','tare',()=>{if(!s.on)return fail('Включите весы.');if(!held)return fail('Возьмите учебную ёмкость.');s.tareFor=held.id;notify('Условная масса ёмкости вычтена.')},s.tareFor===held?.id&&held?'on':'');
  }
  if(id==='pipette')control(ctl,'Вернуть в стойку','return',()=>{returnHeld();closeModal()});
  if(s.pending)control(ctl,'STOP · Отмена симуляции','stop',()=>{s.pending=null;s.readout='Цикл отменён';visual(id);notify('Учебный цикл отменён, операция не засчитана.')},'warn');
  for(const field of P.fields(id)){
   const box=document.createElement('section');box.className='parameter';box.dataset.guideControl='param:'+field.key;
   let top=document.createElement('div');top.className='parameterHead';let label=document.createElement('b');label.textContent=field.label;let val=document.createElement('output');val.textContent=P.format(field,s.params[field.key]);top.append(label,val);box.append(top);
   let input;
   const set=(index,render=true)=>{if(s.pending||(id==='pipette'&&flags.filled&&!flags.read))return;index=G.clamp(index,0,field.values.length-1);let v=field.values[index];s.params[field.key]=v;val.textContent=P.format(field,v);if(input)input.value=input.tagName==='SELECT'?String(index):index;let el=$('instrumentLCD');if(el)el.innerHTML=lcd();visual(id);if(render)refreshPanel()};
   if(field.rotary){
    const row=document.createElement('div');row.className='rotaryRow';
    let minus=button('−',()=>set(field.values.indexOf(s.params[field.key])-1),'panelbtn adj'),plus=button('+',()=>set(field.values.indexOf(s.params[field.key])+1),'panelbtn adj');
    minus.setAttribute('aria-label','Уменьшить: '+field.label);plus.setAttribute('aria-label','Увеличить: '+field.label);minus.title='Уменьшает '+field.label;plus.title='Увеличивает '+field.label;minus.disabled=!!s.pending||(id==='pipette'&&flags.filled&&!flags.read);plus.disabled=minus.disabled;
    let dial=document.createElement('button');dial.className='knob realknob';dial.setAttribute('aria-label','Повернуть: '+field.label);dial.title=field.help;dial.disabled=!!s.pending||(id==='pipette'&&flags.filled&&!flags.read);
    const rotate=()=>dial.style.transform='rotate('+(-135+270*field.values.indexOf(s.params[field.key])/(field.values.length-1))+'deg)';rotate();
    let dragStart=null;dial.onpointerdown=e=>{if(s.pending)return;dial.setPointerCapture(e.pointerId);dragStart={x:e.clientX,y:e.clientY,i:field.values.indexOf(s.params[field.key]),moved:false}};dial.onpointermove=e=>{if(!dragStart)return;let delta=(e.clientX-dragStart.x)-(e.clientY-dragStart.y);if(Math.abs(delta)>5){dragStart.moved=true;set(dragStart.i+Math.round(delta/11),false);rotate()}};dial.onpointerup=()=>{if(dragStart&&!dragStart.moved)set(field.values.indexOf(s.params[field.key])+1,false);dragStart=null;refreshPanel()};dial.onpointercancel=()=>{dragStart=null;refreshPanel()};dial.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key)){e.preventDefault();set(field.values.indexOf(s.params[field.key])+(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1))}};
    row.append(minus,dial,plus);box.append(row);
   } else{
    input=document.createElement('select');input.setAttribute('aria-label',field.label);input.title=field.help;input.disabled=!!s.pending;input.innerHTML=field.values.map((v,i)=>'<option value="'+i+'" '+(v===s.params[field.key]?'selected':'')+'>'+esc(P.format(field,v))+'</option>').join('');input.onchange=()=>set(Number(input.value));box.append(input);
   }
   let help=document.createElement('small');help.textContent=field.help;box.append(help);params.append(box);
  }
  if(!params.children.length)params.hidden=true;if(!ctl.children.length)ctl.hidden=true;if(!rack.children.length)rack.hidden=true;
  if(gd){
   let card=document.createElement('div');card.className='panel-guide';card.innerHTML='<strong>'+esc(gd.title)+'</strong><p>'+esc(gd.text)+'</p>'+(selected?'<div class="step-science"><b>Зачем:</b> '+esc(selected.desc)+'<br><b>Результат этапа:</b> '+esc(selected.expected)+(selected.materials?'<br><b>Материалы:</b> '+esc(selected.materials):'')+'</div>':'')+(gd.result&&gd.stage!=='operate'?'<small>'+esc(gd.result)+'</small>':'');
   if(gd.stage==='navigate'||gd.stage==='pickup'||gd.stage==='return'||(gd.stage==='interact'&&gd.target!==id)||gd.stage==='finish'){card.append(button(gd.stage==='finish'?'Перейти к итоговому отчёту':gd.stage==='return'?'Закрыть панель и освободить руку':'Закрыть панель и продолжить',()=>{closeModal();followGuide()},'primary'))}
   $('modalContent').prepend(card);
   if(gd.stage==='control'&&gd.target===id)for(let el of $('modalContent').querySelectorAll('[data-guide-control]'))el.classList.toggle('guide-control',el.dataset.guideControl===gd.key);
  }
  if(s.result)renderResult(s.result);
  let actionList=document.createElement('div');actionList.className='actionList';$('modalContent').append(actionList);
  if(acts.length)for(let a of acts){
   let b=button(a.label,()=>perform(a,true),'');b.classList.toggle('done',!!flags[a.id]);b.classList.toggle('suggest',mode==='guide'&&gd?.stage==='operate'&&selected?.id===a.id&&!flags[a.id]);b.title=a.desc;
   b.append(Object.assign(document.createElement('span'),{textContent:flags[a.id]?'Готово':a.id==='dried'?'ОЖИДАНИЕ':a.timer?'START / ПУСК':B.classify(a)?'Ручная манипуляция':'READ / ПОДТВЕРДИТЬ'}));b.disabled=done||!!s.pending||(mode==='guide'&&!flags[a.id]&&!(gd?.stage==='operate'&&selected?.id===a.id));actionList.append(b);
   let explain=document.createElement('small');explain.className='operation-help';explain.textContent=a.desc+' Итог: '+a.expected;actionList.append(explain);
  }else{let p=document.createElement('p');p.textContent='Доступны органы управления. Вы можете осмотреть прибор.';actionList.append(p)}
  if(feedback){let f=document.createElement('div');f.className='assay-rule';f.style.marginTop='10px';f.textContent=feedback;$('modalContent').append(f)}
 }
 function renderResult(kind){
  let deviceState=state(panelId),params=deviceState.params;let div=document.createElement('div');div.className='result-data';let html='';
  if(kind==='sequence'&&params.format==='Последовательность'&&flags.read)html='<b>Синтетическая последовательность</b><div class="readout">ACGTAGNC</div><p>N — неопределённое основание.</p>';
  else if(kind==='centrifuge')html='<b>Условная фракционированная взвесь</b><canvas id="resultChart" width="560" height="260" aria-label="Осадок и надосадочная жидкость"></canvas><p>Синяя жидкость над осадком; тёмная фракция в нижней части пробирки.</p>';
  else if(kind==='sequence')html='<b>Электрофореграмма учебного образца</b><div class="trace-legend"><span style="color:#18a56e">● A</span><span style="color:#387dd5">● C</span><span style="color:#29394d">● G</span><span style="color:#d74863">● T</span></div><canvas id="resultChart" width="560" height="220" aria-label="Электрофореграмма"></canvas>';
  else if(kind==='chrom')html='<b>Хроматограмма</b>'+(params.view==='Площади пиков'?'':'<canvas id="resultChart" width="560" height="220" aria-label="Хроматограмма"></canvas>')+'<div class="qualitytable"><div><b>Компонент</b><b>Время</b><b>Площадь</b></div><div><b>A</b><span>1,2</span><span>24%</span></div><div><b>B</b><span>2,8</span><span>61%</span></div><div><b>C</b><span>4,4</span><span>15%</span></div></div>';
  else if(kind==='elisa'&&params.view==='Таблица')html='<b>Учебные сигналы A</b><div class="qualitytable"><div><b>Лунка</b><b>Повтор 1</b><b>Повтор 2</b></div><div><b>К+</b><span>1,20</span><span>1,17</span></div><div><b>К−</b><span>0,08</span><span>0,09</span></div><div><b>S1</b><span>0,73</span><span>0,69</span></div><div><b>S2</b><span>0,16</span><span>0,18</span></div></div>';
  else if(kind==='elisa')html='<b>Сигналы планшета (условные)</b><div class="result-grid">'+[['К+','1,20','#c88c3e'],['К−','0,08','#eeefda'],['S1','0,73','#d7ad54'],['S2','0,16','#e3dfb6'],['К+','1,17','#c88c3e'],['К−','0,09','#eeefda'],['S1','0,69','#d7ad54'],['S2','0,18','#e3dfb6']].map(x=>'<div class="result-well"><i style="--well:'+x[2]+'"></i>'+x[0]+'<br><b>'+x[1]+'</b></div>').join('')+'</div>К+ ≥ 1,00; К− ≤ 0,10; условный порог 0,50.';
  else if(['gram','scope','cell','transfer','plant','plantIntro','plantMultiply','plantRoot','seqFragments'].includes(kind))html='<b>'+({gram:'Виртуальное поле окраски',scope:'Поле зрения',cell:'Растительная клетка',transfer:'Учебная поверхность',plant:'Отчёт по стадиям',plantIntro:'Стадия I · введение',plantMultiply:'Стадия II · размножение',plantRoot:'Стадия III · укоренение',seqFragments:'Модель разноразмерных фрагментов'})[kind]+'</b><canvas id="resultChart" width="560" height="260" aria-label="Условное изображение результата"></canvas>';
  else if(kind==='quality')html='<b>Показатели партии (условные)</b><div class="qualitytable"><div><b>Партия</b><b>X</b><b>Y</b></div><div><b>A</b><span>95</span><span>7</span></div><div><b>B</b><span>102</span><span>3</span></div><div><b>C</b><span>116</span><span>2</span></div></div>';
  else html='<div class="readout">'+({spectro:params.readMode==='%T'?'T = 25,1 %':'A = 0,60',pipette:'75 мкл',autoclave:'Цикл пройден',medium:'Однородная модель'})[kind]+'</div><p>'+({spectro:params.readMode==='%T'?'Эталон T = 50,1%; T = 100 × 10⁻ᴬ.':'Эталон A = 0,30; линейная модель.',pipette:'Учебная модель переноса окрашенной воды: заданный объём достигнут.',autoclave:'Синтетический отчёт завершён: запись времени/температуры/давления — модель; химический индикатор — модель воздействия; биологический контроль в симуляторе не проводится. Один индикатор не подтверждает стерильность.',medium:'Внешний вид: однородная модель; журнал обработки: завершён; биологические контрольные испытания не проводятся. Пригодность реальной среды не подтверждена.'})[kind]+'</p>';
  if(kind==='gram')html+='<div class="control-colors"><span><i style="background:#7853ad"></i>К+ фиолетовый</span><span><i style="background:#dc86a1"></i>К− розовый</span></div><p>Сравните неизвестное поле с синтетическими контролями.</p>';if(kind==='plant')html+='<div class="study-row"><b>Стадии микроклонального размножения</b><p>Все стадии пройдены интерактивно. На схеме показаны введение, размножение, укоренение и адаптация; выбран здоровый учебный макет. Это не отчёт о росте живой ткани.</p></div>';if(['spectro','elisa'].includes(kind)&&deviceState.measurement)html+='<p>Синтетическое измерение сохранено при λ = '+esc(deviceState.measurement.wavelength)+' нм.</p>';if(kind==='quality'&&params.view==='Проверка критериев')html+='<p>Диапазон X: 90–110; Y ≤ 5. Сопоставьте каждую строку с критериями.</p>';if(['plantIntro','plantMultiply','plantRoot'].includes(kind)&&params.view==='Контроль загрязнения')html+='<p>Режим контроля: видимых посторонних отметок в синтетических сосудах нет.</p>';if(kind==='transfer'&&params.view==='Контроль загрязнения')html+='<p>Контроль: сравните видимые учебные отметки с ожидаемым рисунком.</p>';div.innerHTML=html;$('modalContent').append(div);let cv=$('resultChart');if(cv){drawResult(cv,kind);if(['scope','gram','cell'].includes(kind)){cv.style.filter='brightness('+Math.max(.1,params.brightness/60)+') blur('+Math.abs(params.focus)/10+'px)';if(params.objective!==10){cv.style.objectFit='cover';cv.style.objectPosition='center';cv.style.clipPath='inset(0 round 6px)';if(params.objective===40){cv.style.width='100%';cv.style.height='260px';cv.style.objectFit='cover';} }}}
 }
 function drawResult(cv,kind){let c=cv.getContext('2d'),w=cv.width,h=cv.height;c.fillStyle='#f8fdfa';c.fillRect(0,0,w,h);
  if(kind==='centrifuge'){let x=w/2;c.save();c.fillStyle='#e6efef';c.fillRect(0,0,w,h);let g=c.createLinearGradient(x-44,0,x+44,0);g.addColorStop(0,'#a1c1cf');g.addColorStop(.4,'#efffff');g.addColorStop(1,'#91b3c1');c.fillStyle=g;c.beginPath();c.roundRect(x-40,30,80,195,[7,7,35,35]);c.fill();c.strokeStyle='#809da9';c.stroke();c.save();c.clip();c.fillStyle='#78c5dd';c.fillRect(x-36,82,72,143);c.fillStyle='#33475e';c.fillRect(x-36,194,72,35);c.restore();c.fillStyle='#243d4b';c.font='16px system-ui';c.fillText('Надосадочная',x+55,110);c.fillText('жидкость',x+55,130);c.fillText('Осадок',x+55,207);c.restore();return}
  if(kind==='sequence'||kind==='chrom'){let L=45,R=15,T=20,B=28,x=u=>L+u*(w-L-R),y=u=>h-B-u*(h-T-B);c.strokeStyle='#dce7df';for(let i=0;i<=4;i++){c.beginPath();c.moveTo(L,y(i/4));c.lineTo(w-R,y(i/4));c.stroke()}c.strokeStyle='#527c72';c.beginPath();c.moveTo(L,T);c.lineTo(L,y(0));c.lineTo(w-R,y(0));c.stroke();const g=(u,m,s,a)=>a*Math.exp(-.5*Math.pow((u-m)/s,2));let seq=['A','C','G','T','A','G','N','C'],colors={A:'#18a56e',C:'#387dd5',G:'#29394d',T:'#d74863'};c.lineWidth=2.4;
   for(let base of kind==='sequence'?['A','C','G','T']:['peak']){c.strokeStyle=colors[base]||'#278d77';c.beginPath();for(let i=0;i<=w-L-R;i++){let u=i/(w-L-R),v=.02;if(kind==='sequence')seq.forEach((b,j)=>{let m=(j+.5)/8;if(b===base)v+=g(u,m,.019,.8);if(b==='N'&&(base==='A'||base==='G'))v+=g(u,m+(base==='A'?-.009:.009),.024,.44)});else for(let [m,s,a] of [[.2,.036,.4],[2.8/6,.042069,.87],[4.4/6,.028125,.32]])v+=g(u,m,s,a);if(i===0)c.moveTo(L+i,y(v));else c.lineTo(L+i,y(v))}c.stroke()}
   c.fillStyle='#476c63';c.textAlign='center';c.font='13px system-ui';if(kind==='sequence')for(let i=0;i<8;i++)c.fillText(i+1,x((i+.5)/8),h-8);else for(let i=0;i<=6;i++)c.fillText(i,x(i/6),h-8);return
  }
  if(kind==='seqFragments'){c.fillStyle='#edf4f5';c.fillRect(0,0,w,h);let colors=['#18a56e','#387dd5','#29394d','#d74863'];c.fillStyle='#28535d';c.font='14px system-ui';c.fillText('Различающиеся условные длины и конечные метки',20,24);for(let i=0;i<6;i++){let yy=51+i*34,nn=3+i*2;c.strokeStyle='#719baa';c.lineWidth=5;c.beginPath();c.moveTo(35,yy);c.lineTo(35+nn*30,yy);c.stroke();for(let j=0;j<nn;j++){c.beginPath();c.arc(35+j*30,yy,4,0,7);c.fillStyle='#b1d1da';c.fill()}c.fillStyle=colors[i%4];c.beginPath();c.arc(35+nn*30,yy,8,0,7);c.fill()}return}
  if(['plant','plantIntro','plantMultiply','plantRoot'].includes(kind)){
   c.fillStyle='#e6f1e7';c.fillRect(0,0,w,h);let phases=kind==='plant'?[0,1,2,3]:kind==='plantIntro'?[0]:kind==='plantMultiply'?[1]:[2];
   function pot(x,phase,scale){c.save();c.translate(x,0);c.scale(scale,scale);let base=phase===3?205:208;c.fillStyle=phase===3?'#a97e5e':'#c8e0d1';c.strokeStyle='#7eaaa0';if(phase===3){c.beginPath();c.moveTo(-45,169);c.lineTo(45,169);c.lineTo(31,221);c.lineTo(-31,221);c.closePath();c.fill();c.stroke();c.fillStyle='#69543d';c.fillRect(-43,169,86,11);base=178}else{c.fillRect(-48,30,96,190);c.strokeRect(-48,30,96,190);c.fillStyle='#b7c88f';c.fillRect(-46,188,92,31);c.fillStyle='#789b91';c.fillRect(-52,23,104,16);base=193}
    let n=phase===1?4:1;
    for(let j=0;j<n;j++){let xx=n===1?0:-29+j*19,top=phase===0?119:phase===1?77+j%2*14:61;c.strokeStyle='#43895b';c.lineWidth=4;c.beginPath();c.moveTo(xx,base);c.quadraticCurveTo(xx-6,base-40,xx,top);c.stroke();for(let m=0;m<(phase===0?2:4);m++){let yy=top+15+m*20;if(yy>base-8)break;c.fillStyle='#72aa62';c.beginPath();c.ellipse(xx+(m%2?10:-10),yy,15,7,m%2?-0.6:.6,0,7);c.fill()}}
    if(phase===2){c.strokeStyle='#99774f';c.lineWidth=2;for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(0,base-7);c.quadraticCurveTo(j*7,base+7,j*12,base+24);c.stroke()}}
    c.restore()
   }
   for(let i=0;i<phases.length;i++){let p=phases[i],x=(i+.5)*w/phases.length;pot(x,p,phases.length===4?.96:1);c.textAlign='center';c.fillStyle='#254f3d';c.font='bold 13px system-ui';c.fillText(['I · Введение','II · Размножение','III · Корни','IV · Адаптация'][p],x,h-12)}
   return
  }
  if(kind==='cell'){c.fillStyle='#d9e8b3';c.fillRect(20,20,w-40,h-40);c.strokeStyle='#67985c';c.lineWidth=12;c.strokeRect(20,20,w-40,h-40);c.fillStyle='#a992c4';c.beginPath();c.ellipse(159,125,62,48,0,0,7);c.fill();c.fillStyle='#89c2d7';c.beginPath();c.ellipse(340,132,120,65,0,0,7);c.fill();for(let j=0;j<7;j++){c.fillStyle='#4f9b62';c.beginPath();c.ellipse(70+j*66,45+(j%2)*156,20,12,-.3,0,7);c.fill()}return}
  c.save();c.translate(w/2,h/2);c.beginPath();c.arc(0,0,122,0,Math.PI*2);c.clip();c.fillStyle=kind==='transfer'?'#e7daba':'#efe7e1';c.fillRect(-w/2,-h/2,w,h);
  for(let i=0;i<38;i++){let x=((i*74+13)%209)-105,y=((i*53+57)%219)-110;c.save();c.translate(x,y);c.rotate((i*1.3)%6.28);c.fillStyle=kind==='gram'?'#7853ad':kind==='transfer'?'#c68d55':'#527b8e';c.beginPath();c.ellipse(0,0,kind==='transfer'?4:12*((state('microscope').params.objective||10)/(kind==='gram'?100:10)),kind==='transfer'?4:4*((state('microscope').params.objective||10)/(kind==='gram'?100:10)),0,0,7);c.fill();c.restore()}c.restore();c.strokeStyle='#426b68';c.lineWidth=2;c.beginPath();c.arc(w/2,h/2,122,0,7);c.stroke()
 }

 function photoCard(id,showControls=true){let n=B.photo[id],e=T.equipment[id];if(!e)return '';let atlas=n>=6?' atlas2':'',v=n%6,bg=v%3*50+'% '+(v>=3?'100%':'0%');return '<div class="photo-panel">'+(n!==undefined?'<div class="instrument-photo'+atlas+'" style="background-position:'+bg+'" role="img" aria-label="Фотореалистичная иллюстрация прибора"></div>':'<div class="deviceInfo"><b>'+esc(items[id]?.name||id)+'</b></div>')+'<div><strong>'+esc(deviceNames[id]||items[id]?.name||id)+'</strong><p>'+esc(e[0])+'</p>'+(showControls?'<p>'+esc(e[1])+'</p>':'')+'</div></div>'}
 function showSafetyOrTheory(){showTheory(false)}
 function showSafety(revisit=false){dialog('Инструктаж по технике безопасности','УЧЕБНЫЙ РАЗДЕЛ','<p>Правила безопасности и необязательная проверка знаний. Доступ в симулятор не зависит от результата теста.</p><div class="study-list">'+T.safety.map(([h,p])=>'<div class="study-row"><b>'+esc(h)+'</b><p>'+esc(p)+'</p></div>').join('')+'</div><a class="study-source" href="'+T.sources.safety[1]+'" target="_blank" rel="noopener">'+T.sources.safety[0]+'</a><div class="study-callout">Симулятор не заменяет инструктаж в вашем учреждении. Реальные реактивы, живые культуры, тепло, УФ и давление здесь не используются.</div><div class="study-quiz">'+T.quiz.map((q,i)=>'<fieldset><legend>'+esc(q.q)+'</legend>'+q.options.map((o,j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'"> '+esc(o)+'</label>').join('')+'</fieldset>').join('')+'</div><div id="safetyStatus" role="status"></div>','safety');
 let b=button('Проверить ответы',()=>{let answers=T.quiz.map((q,i)=>$('modalContent').querySelector('input[name="q'+i+'"]:checked')?.value),correct=answers.filter((v,i)=>v!==undefined&&Number(v)===T.quiz[i].answer).length;if(correct!==T.quiz.length){$('safetyStatus').textContent='Верно: '+correct+' из '+T.quiz.length+'. Повторите правила и проверьте ответы.';return}safetyPassed=true;persist();$('safetyStatus').textContent='Все ответы верны. Инструктаж пройден.';b.textContent='Пройдено ✓';b.disabled=true});$('modalContent').append(b)}
 function showTheory(required=false){let d=T.theory[active.id];if(!d)return;let ids=[...new Set(active.steps.map(a=>a.device))];let source=T.sources[d[3]],method=T.methods[active.id];dialog(active.name,'ПЕРЕД ЭКСПЕРИМЕНТОМ · ТЕОРИЯ И ПРИБОРЫ','<div class="study-row"><b>Исходные материалы</b><p>'+esc(active.start)+'</p></div><div class="study-row"><b>'+esc(d[0])+'</b><p>'+esc(d[1])+'</p></div><div class="study-row"><b>Что наблюдаем в этом практикуме</b><p>'+esc(d[2])+'</p></div><h3>Основание методики</h3><p>'+esc(method.scope)+'</p>'+method.refs.map(ref=>'<a class="study-source" href="'+esc(ref[1])+'" target="_blank" rel="noopener">'+esc(ref[0])+'</a>').join('')+'<h3>Оборудование</h3>'+ids.map(id=>'<details class="study-equip"><summary>'+esc(deviceNames[id]||items[id].name)+'</summary>'+photoCard(id)+'</details>').join('')+'<div class="study-callout">Все показания, циклы и вещества — учебные, без реальных режимов и рабочих протоколов. Для реальных приборов необходим инструктаж изготовителя и учреждения.</div>','theory');
 $('modalContent').append(button(required?'Понял принцип и управление — начать':'Вернуться в лабораторию',()=>{methodReady=true;closeModal();updateHUD();canvas.focus()}),button('Повторить инструктаж',()=>showSafety(true),'secondary'))}
 function openBench(a){let id=a.device,kind=a.hold?items[a.hold]?.kind:a.give?items[a.give]?.kind:'tube';dialog('Рабочий стол · '+items[id].name,'РУЧНАЯ МАНИПУЛЯЦИЯ','', 'bench');panelId=id;B.open($('modalContent'),{action:a,kind,held:a.hold?items[a.hold]?.name:a.give?items[a.give]?.name:null,device:items[id].name,mode,flags:{...flags},onDone:()=>{B.stop();openDevice(id);perform(a,false)},onCancel:()=>openDevice(id),onMistake:()=>{errors++;log('Ошибка при размещении или расшифровке учебного материала','error')}})}

 function showCases(){if(staff.view().active)exitObserver();dialog('Выберите практикум','ПРАКТИЧЕСКИЕ РАБОТЫ','<p>'+D.cases.length+' сценариев с подготовкой и управлением приборами. Режим обучения можно выбрать сверху.</p>');for(let c of D.cases){let b=button(c.name,()=>{reset(c);showTrainingChoice()},'mission-row');b.innerHTML='<span>'+c.icon+'</span><span><b>'+esc(c.name)+'</b><small>'+esc(c.area)+'</small></span><strong>'+(records.some(r=>r.id===c.id)?'✓':c===active?'Активно':'')+'</strong>';$('modalContent').append(b)}}

 function showTrainingChoice(){
  dialog(active.name,'ВЫБЕРИТЕ ФОРМАТ РАБОТЫ','<p>'+esc(active.goal)+'</p><div class="study-callout">Training Mode: наблюдайте, как виртуальный сотрудник выполняет каждый этап, затем повторите опыт самостоятельно.</div>');
  $('modalContent').append(button('Training Mode · сначала посмотреть',startObserver),button('Сразу выполнить самостоятельно',()=>{mode='exam';persist();closeModal();updateHUD()},'secondary'),button('Теория метода',()=>showTheory(false),'secondary'));
 }
 function startObserver(){
  if(!ready||staff.view().active)return;
  closeModal();observerPlayer={...player};observerStarted=Date.now();autoPath=[];routeGoal=null;keys.clear();staff.start(active.steps,render.collisions);obsKey='';$('obsSpeed').value='1';$('obsLens').value='portrait';
  $('game').classList.add('observing');$('observerHud').hidden=false;$('modeSelect').value='training';$('obsTitle').textContent=active.name;
  $('obsPracticeMode').value='exam';updateObserver();toast('Демонстрация не меняет ваш лабораторный журнал.');
 }
 function exitObserver(){
  if(!staff.view().active)return;staff.stop();for(let s of Object.values(controls))if(s.pending){let wait=Date.now()-observerStarted;s.pending.start+=wait;s.pending.end+=wait}if(observerPlayer)Object.assign(player,observerPlayer);player.studio=false;observerPlayer=null;
  $('game').classList.remove('observing','tracking');$('observerHud').hidden=true;keys.clear();updateHUD();
 }
 function updateObserver(){
  let v=staff.view();if(!v.active)return;const a=v.action,pr=Math.round(100*v.progress);
  $('obsProgress').value=v.finished?100:100*(v.idx+v.progress)/v.total;
  $('obsSeek').value=pr;
  $('obsDetail').textContent=v.phase==='walk'?'Переход к рабочему месту':v.finished?'Показ завершён':v.pose?.caption||'';
  $('game').classList.toggle('tracking',v.follow);
  let sig=[v.idx,v.phase,v.paused,v.finished,v.follow,v.pose?.caption].join(':');if(sig===obsKey)return;obsKey=sig;
  $('obsStaff').textContent=v.actor.name+' · '+(v.finished?'Демонстрация закончена':v.phase==='walk'?'Переходит к прибору':v.paused?'Пауза':'Выполняет операцию');
  $('obsCount').textContent='Этап '+(v.idx+1)+' из '+v.total;
  $('obsAction').textContent=a.label;$('obsInstrument').textContent=items[a.device].name+' · '+category(a.device);
  $('obsPurpose').textContent=a.desc;
  let motion=v.phase==='walk'?'Сотрудник идёт к рабочему месту.':v.finished?'Все этапы демонстрации просмотрены.':v.pose?({pipette:'Следите за большим пальцем и движением поршня.',control:v.pose.mode==='dial'?'Смотрите, как кисть поворачивается вместе с ручкой.':'Обратите внимание на точку касания кнопки.',tool:'На крупном плане видны пальцы и рабочий конец инструмента.',carry:'Следите за захватом предмета и моментом, когда пальцы его отпускают.',pour:'Смотрите, как меняется наклон флакона.',weigh:'На крупном плане видны шпатель и чаша весов.',meter:'На крупном плане видны положение датчика и ёмкость.'})[v.pose.profile]:a.label+'.';
  const settings=P.task(a);if(settings&&v.phase==='work')motion+=' Уставки симулятора — '+settings+'.';
  if(v.paused)motion='Пауза · '+motion;
  $('obsMotion').textContent=motion;$('obsResult').textContent='Ожидаемый итог: '+a.expected;
  $('obsPause').textContent=v.finished?'Повторить':v.paused?'▶ Продолжить':'Ⅱ Пауза';$('obsPrev').disabled=v.idx===0;$('obsNext').disabled=v.idx===v.total-1;
  $('obsPractice').textContent=v.finished?'Повторить опыт самостоятельно':'Начать свою работу с нуля';
 }
 $('observeBtn').onclick=startObserver;$('obsExit').onclick=exitObserver;$('obsPrev').onclick=()=>{staff.skip(-1);updateObserver()};$('obsNext').onclick=()=>{staff.skip(1);updateObserver()};$('obsPause').onclick=()=>{staff.pause();updateObserver()};$('obsReplay').onclick=()=>{staff.replay();updateObserver()};$('obsLens').onchange=e=>{staff.setLens(e.target.value);keys.clear();if(!staff.view().follow){player.studio=false;let p=staff.view().actor;Object.assign(player,{x:p.x,z:Math.min(7.55,p.z+.87),y:1.65,yaw:0,pitch:-.16})}updateObserver()};
 $('obsSpeed').onchange=e=>staff.setSpeed(e.target.value);
 $('obsSeek').oninput=e=>{staff.jump(Number(e.target.value)/100);updateObserver()};
 $('obsPractice').onclick=()=>{let target=$('obsPracticeMode').value;exitObserver();mode=target;reset(active);toast('Теперь выполните эксперимент самостоятельно. Успехов!')};

 function showDevices(){dialog('Приборы и материалы','ПЛАН ЛАБОРАТОРИИ','<p>Выберите объект, чтобы подойти к нему. Объекты можно также найти вручную.</p>');for(let s of stations){let h=document.createElement('h3');h.textContent=s.name;h.style.margin='14px 0 4px';$('modalContent').append(h);for(let o of objects.filter(o=>o.station===s.id&&!o.hidden)){let b=button(o.name,()=>{closeModal();if(o.held&&o.id==='pipette')openDevice(o.id);else route(o)},'mission-row');b.innerHTML='<span>'+(o.portable?'▣':'◈')+'</span><span><b>'+esc(o.name)+'</b><small>'+ (o.held?'В руке':reach(o).toFixed(1)+' м')+'</small></span><strong>Подойти</strong>';$('modalContent').append(b)}}}
 function showPlan(){
  if(mode!=='guide'){toast('Подробный план доступен в режиме с подсказками.');return}
  if(!methodReady){showSafetyOrTheory();return}
  const n=next();dialog('Пошаговый план','ИНСТРУКЦИЯ ПО СИМУЛЯТОРУ','<p>'+esc(active.start)+'</p><p>Этапы сопоставлены с опубликованными источниками. Длительность и материалы в игре синтетические.</p><div class="plan-list">'+active.steps.map((a,i)=>{let p=H.plan(a,items,stations,B.classify(a));return '<details class="plan-step '+(flags[a.id]?'plan-done':a===n?'plan-current':'')+'" '+(a===n?'open':'')+'><summary><span>'+ (flags[a.id]?'✓':i+1)+'</span><b>'+esc(p.title)+'</b></summary><div><p><b>Где:</b> '+esc(p.where)+'</p><p><b>Зачем:</b> '+esc(a.desc)+'</p><p><b>Материалы:</b> '+esc(a.materials||[items[a.hold]?.name,items[a.device]?.name].filter(Boolean).join(', '))+'</p><p><b>Что сделать:</b> '+esc(p.what)+'</p><p><b>Итог:</b> '+esc(p.result)+'</p></div></details>'}).join('')+'</div><h3>Источники методики</h3>'+T.methods[active.id].refs.map(ref=>'<a class="study-source" href="'+esc(ref[1])+'" target="_blank" rel="noopener">'+esc(ref[0])+'</a>').join(''));
  $('modalContent').append(button('Продолжить практикум',closeModal));
 }
 function showRecords(){if(staff.view().active)exitObserver();dialog('Лабораторный журнал','РЕЗУЛЬТАТЫ PRO','<p>Выполнено '+new Set(records.map(r=>r.id)).size+' из '+D.cases.length+'. Записи хранятся в браузере.</p>');for(let r of records){let a=document.createElement('div');a.className='mission-row';a.innerHTML='<span>✓</span><span><b>'+esc(r.name)+'</b><small>'+esc(r.date)+' · '+esc(modes[r.mode]||r.mode)+'</small></span><strong>'+r.score+'/100</strong>';$('modalContent').append(a)}if(records.length)$('modalContent').append(button('Скачать журнал',()=>{let blob=new Blob(['\ufeff'+records.map(r=>r.name+' | '+r.date+' | '+modes[r.mode]+' | '+r.score+'/100 | '+r.completed+'/'+r.total).join('\n')],{type:'text/plain;charset=utf-8'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='BioLab_Pro_Журнал.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}))}
 function showHelp(){if(staff.view().active)exitObserver();dialog('Меню лаборатории','BIOLAB PRO','<div class="keys"><div><b>W A S D</b><span>Перемещение</span></div><div><b>Мышь / свайп</b><span>Поворот камеры</span></div><div><b>E / нажать</b><span>Предмет, панель прибора</span></div><div><b>Q</b><span>Вернуть предмет</span></div></div><p>С подсказками: инструкция меняется после каждого действия. Кнопка под подсказкой ведёт к предмету, позволяет взять его или открыть панель; «Пошаговый план» показывает весь сценарий. Без подсказок: только перечень задач. Самостоятельно: цель и итоговая проверка, без показа последовательности.</p><p>Модельные циклы выполняются в фоне и не отражают реальные параметры приборов. УФ и нагрев — визуальные симуляции.</p>');$('modalContent').append(button('Техника безопасности и тест',()=>showSafety(true),'secondary'),button('Теория выбранного метода',()=>showTheory(false),'secondary'),button('Training Mode · наблюдать',startObserver),button('Продолжить',closeModal))}
 function submit(){if(staff.view().active)return;if(!methodReady){showSafetyOrTheory();return}if(done)return;if(Object.values(controls).some(s=>s.pending)){toast('Дождитесь завершения активных игровых циклов.',true);return}answer=null;let hasRead=!!flags.read,remaining=unfinished();dialog('Итоговый отчёт','СДАЧА РАБОТЫ','<p>'+esc(active.goal)+'</p>'+(hasRead?'<p><b>'+esc(active.question.text)+'</b></p>':'<p>Результат прибора ещё не получен. Можно сдать неполную работу или продолжить.</p>'));
   if(hasRead){let q=active.question,opts=q.options.map((t,i)=>({t,i}));let shift=(D.cases.indexOf(active)+1)%opts.length;opts=opts.slice(shift).concat(opts.slice(0,shift));for(let x of opts){let b=button(x.t,()=>{answer=x.i;for(let el of $('modalContent').querySelectorAll('.choice'))el.classList.remove('selected');b.classList.add('selected');$('confirmSubmit').disabled=false},'choice');$('modalContent').append(b)}}
   let b=button('Подтвердить сдачу',finish);b.id='confirmSubmit';b.disabled=hasRead&&answer===null;$('modalContent').append(b,button('Продолжить работу',closeModal,'secondary'))
 }
 function finish(){let complete=active.steps.filter(a=>flags[a.id]).length,total=active.steps.length,correct=answer===active.question.answer&&!!flags.read;
  let score=Math.max(0,Math.round(80*complete/total+(correct?20:0)-Math.min(30,errors*3+hints*3)));const r={id:active.id,name:active.name,date:new Date().toLocaleString('ru-RU'),mode,score,completed:complete,total,errors,hints};records.unshift(r);done=true;if(held){held.held=false;held.hidden=false;held=null}persist();updateHUD();
  dialog('Результат практикума','ИТОГОВЫЙ ОТЧЁТ','<div class="score">'+score+' / 100</div><p>Выполнено '+complete+' из '+total+' операций. Интерпретация: '+(correct?'верная':'не подтверждена')+'. Ошибок: '+errors+' · подсказок: '+hints+'.</p><div class="reportList">'+active.steps.map(a=>'<div class="'+(flags[a.id]?'':'miss')+'"><span>'+(flags[a.id]?'✓':'—')+'</span>'+esc(a.label)+'</div>').join('')+'</div><p>Запись сохранена в журнале BioLab Pro.</p>');
  $('modalContent').append(button('Выбрать следующий практикум',showCases),button('Свободный осмотр',closeModal,'secondary'))
 }
 function interact(o){if(staff.view().active)return;if(!methodReady){showSafetyOrTheory();return}if(!o)return;if(reach(o)>2.65&&!o.held){toast('Подойдите ближе к объекту.');return}autoPath=[];routeGoal=null;if(o.portable)pickup(o);else openDevice(o.id);updateHUD()}
 function interactFocus(){if(staff.view().active)return;if(modal||!ready)return;let g=guideState(null);if(g&&['pickup','interact'].includes(g.stage)){followGuide();return}if(focus&&reach(focus)<2.65)interact(focus);else if(held?.id==='pipette')openDevice('pipette');else toast('Наведите взгляд на объект и подойдите ближе.')}
 function blocked(x,z){if(Math.abs(x)>9.60||Math.abs(z)>7.60)return true;return render.collisions.some(b=>Math.abs(x-b.x)<b.w/2+.27&&Math.abs(z-b.z)<b.d/2+.27)}
 function move(dx,dz){let x=player.x+dx,z=player.z+dz;if(!blocked(x,player.z))player.x=x;if(!blocked(player.x,z))player.z=z}
 function aim(o){let d=reach(o);player.yaw=Math.atan2(o.x-player.x,-(o.z-player.z));player.pitch=G.clamp(Math.atan2(o.y+o.anchor*.56-player.y,Math.max(.2,d)),-.5,.5)}
 function route(o){if(staff.view().active)return;if(!methodReady){showSafetyOrTheory();return}if(!o||!ready)return;if(o.held){if(o.id==='pipette')openDevice('pipette');return}if(autoPath.length&&routeGoal===o){autoPath=[];routeGoal=null;updateHUD();return}if(reach(o)<=2.55){aim(o);routeGoal=o;toast('Объект в пределах досягаемости');return}
  let dest={x:o.x,z:stations.find(s=>s.id===o.station).z+1.7},sp=.45,ox=9.45,oz=7.65,sx=Math.round((player.x+ox)/sp),sz=Math.round((player.z+oz)/sp),gx=Math.round((dest.x+ox)/sp),gz=Math.round((dest.z+oz)/sp),start=sx+','+sz,finish=gx+','+gz,q=[[sx,sz]],parents=new Map([[start,null]]),head=0;
  while(head<q.length&&head<2500){let [a,b]=q[head++],k=a+','+b;if(k===finish)break;for(let [da,db] of [[1,0],[-1,0],[0,1],[0,-1]]){let nx=a+da,nz=b+db,nk=nx+','+nz;if(parents.has(nk)||blocked(nx*sp-ox,nz*sp-oz))continue;parents.set(nk,k);q.push([nx,nz])}}
  if(!parents.has(finish)){toast('Пройдите к объекту вручную.');return}
  let path=[],k=finish;while(k&&k!==start){let [a,b]=k.split(',').map(Number);path.push({x:a*sp-ox,z:b*sp-oz});k=parents.get(k)}autoPath=path.reverse();routeGoal=o;updateHUD();toast('Идём к объекту: '+o.name)
 }
 function tick(now){if(!ready)return;let elapsed=Math.min(.7,(now-last)/1000||.016),dt=Math.min(.12,elapsed);last=now;let paused=modal||!$('startScreen').hidden;
   if(!paused&&!(staff.view().active&&staff.view().follow)){let f=(keys.has('forward')?1:0)-(keys.has('back')?1:0),side=(keys.has('right')?1:0)-(keys.has('left')?1:0);if(f||side){autoPath=[];routeGoal=null;let len=Math.hypot(f,side),speed=3*(keys.has('shift')?1.5:1)*dt;move((Math.sin(player.yaw)*f+Math.cos(player.yaw)*side)*speed/len,(-Math.cos(player.yaw)*f+Math.sin(player.yaw)*side)*speed/len)}
   if(keys.has('turnLeft'))player.yaw-=dt*1.9;if(keys.has('turnRight'))player.yaw+=dt*1.9;
   if(autoPath.length){let budget=elapsed*3.8,guard=0;while(autoPath.length&&budget>.005&&guard++<18){let p=autoPath[0],dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz);if(d<.045){autoPath.shift();continue}player.yaw=Math.atan2(dx,-dz);let dist=Math.min(d,budget),ox=player.x,oz=player.z;move(dx/d*dist,dz/d*dist);let m=Math.hypot(player.x-ox,player.z-oz);if(m<.001){autoPath=[];break}budget-=m}if(!autoPath.length){if(routeGoal)aim(routeGoal);updateHUD();toast('Вы у рабочего стола.')}}
   player.y=1.65+(f||side||autoPath.length?Math.sin(now*.012)*.018:0)}
   if(!staff.view().active&&now-timerLast>150){timerUpdate();timerLast=now}
   if(staff.view().active){staff.tick(Math.min(.16,elapsed));staff.camera(player);updateObserver()}
   let scene=staff.view().active?staff.scene(original):objects;
   render.draw(player,[...scene,...staff.objects()],staff.view().active?null:held);if(now-lastLabels>100){updateLabels();drawMap();if(!staff.view().active&&!modal&&mode==='guide')syncGuideHUD();lastLabels=now}requestAnimationFrame(tick)
 }
 function guideObject(){const g=guideState(null);return g?.target?items[g.target]:null}
 function updateLabels(){if(staff.view().active){for(let b of labels.values())b.hidden=true;return}let w=canvas.clientWidth,h=canvas.clientHeight,visible=new Set(),entries=[],target=guideObject(),best=null,bestScore=Infinity;
  for(let s of stations){let p=render.project([s.x,2.58,s.z-.56]);if(p?.visible&&p.z<20)entries.push({key:'st:'+s.id,p,name:s.name,station:s,distance:Math.hypot(s.x-player.x,s.z-player.z),highlight:target?.station===s.id})}
  for(let o of objects){if(o.hidden||o.held)continue;let dis=reach(o),p=render.project([o.x,o.y+o.anchor*(o.scale||1),o.z]);if(!p?.visible||dis>5.5)continue;entries.push({key:o.id,p,name:o.name,o,distance:dis,highlight:target===o});let p2=render.project([o.x,o.y+o.anchor*.55,o.z]);if(p2?.visible&&dis<2.65){let d=Math.hypot(p2.x-w/2,p2.y-h/2);if(d<bestScore&&d<190){best=o;bestScore=d}}}
  if(mode==='guide'&&target&&!target.hidden&&(target.held||reach(target)<2.65))best=target;else if(routeGoal&&!routeGoal.hidden&&!routeGoal.held&&reach(routeGoal)<2.65)best=routeGoal;focus=best;
  for(let a of staff.people()){let p=render.project([a.x,a.y+a.anchor,a.z]);if(p?.visible&&reach(a)<7)entries.push({key:a.id,p,name:a.name,distance:reach(a),staff:true})}
  entries.sort((a,b)=>a.p.z-b.p.z);let occupied=[];for(let e of entries){let b=labels.get(e.key);if(!b){b=document.createElement('button');b.onclick=()=>{if(e.staff){startObserver();return}if(e.station){let near=objects.filter(o=>o.station===e.station.id&&!o.hidden&&!o.held).sort((a,b)=>reach(a)-reach(b))[0];if(near)route(near)}else interact(e.o)};$('labels').append(b);labels.set(e.key,b)}b.className='worldLabel'+(e.station?' station':'')+(e.highlight?' target':'');b.textContent=e.name+(e.highlight?' • цель':'');b.hidden=false;let x=e.p.x,y=e.p.y,bw=b.offsetWidth||100,bh=b.offsetHeight||30;for(let j=0;j<5&&occupied.some(t=>x-bw/2<t.x+t.w&&x+bw/2>t.x&&y-bh<t.y+t.h&&y>t.y);j++)y-=bh+4;if(y<10||x<0||x>w){b.hidden=true;continue}b.style.left=x+'px';b.style.top=y+'px';b.style.opacity=e.distance>2.65&&!e.station&&!e.highlight?'.75':'1';visible.add(e.key);occupied.push({x:x-bw/2,y:y-bh,w:bw,h:bh})}
  for(let [key,b] of labels)if(!visible.has(key))b.hidden=true;
  $('interactBtn').disabled=!focus&&held?.id!=='pipette';$('interactBtn').lastElementChild.textContent=focus?(focus.portable&&!focus.held?'Взять':'Управлять прибором'):(held?.id==='pipette'?'Настроить дозатор':'Взаимодействовать');
  $('focusinfo').hidden=!focus;if(focus){$('focusName').textContent=focus.name;$('focusDesc').textContent=focus.portable&&!focus.held?'E · взять предмет':'E · панель прибора'}
  let obj=mode==='guide'?(target||routeGoal):(routeGoal||target);if(obj&&!obj.held&&!obj.hidden){let d=reach(obj);$('compassArrow').textContent='▲';$('compassArrow').style.transform='rotate('+((Math.atan2(obj.x-player.x,-(obj.z-player.z))-player.yaw)*180/Math.PI)+'deg)';$('compassText').textContent=obj.name+' · '+d.toFixed(1)+' м';if(mode==='guide'&&!done)syncGuideHUD()}else{$('compassArrow').textContent='◆';$('compassArrow').style.transform='none';$('compassText').textContent=mode==='exam'?'Самостоятельная работа':'Свободный осмотр'}
 }
 function drawMap(){let W=map.width,H=map.height,scale=9.4,px=x=>W/2+x*scale,pz=z=>H/2+z*scale;mg.fillStyle='#0e2932';mg.fillRect(0,0,W,H);mg.fillStyle='#254950';mg.strokeStyle='#789e96';mg.fillRect(px(-10),pz(-8),20*scale,16*scale);mg.strokeRect(px(-10),pz(-8),20*scale,16*scale);let t=staff.view().active?staff.view().device:mode==='guide'?(guideObject()||routeGoal):routeGoal;for(let s of stations){mg.fillStyle=t?.station===s.id?'#a2e2c3':'#527c79';mg.fillRect(px(s.x-2.05),pz(s.z-.74),4.1*scale,1.48*scale);mg.fillStyle='#c9e4d6';mg.font='700 12px system-ui';mg.textAlign='center';mg.fillText(stations.indexOf(s)+1,px(s.x),pz(s.z-1.12))}if(t&&!t.held){mg.strokeStyle='#abe6c8';mg.setLineDash([3,4]);mg.beginPath();mg.moveTo(px(player.x),pz(player.z));mg.lineTo(px(t.x),pz(t.z));mg.stroke();mg.setLineDash([])}mg.save();mg.translate(px(player.x),pz(player.z));mg.rotate(player.yaw);mg.fillStyle='#fff6da';mg.beginPath();mg.moveTo(0,-7);mg.lineTo(-4,4);mg.lineTo(4,4);mg.closePath();mg.fill();mg.restore()}
 const heldControls=document.createElement('button');heldControls.id='heldControls';heldControls.className='smallbtn';heldControls.textContent='⚙';heldControls.title='Настроить предмет';heldControls.setAttribute('aria-label','Настроить дозатор');$('returnBtn').before(heldControls);heldControls.onclick=()=>openDevice('pipette');
 $('chooseMission').onclick=showCases;$('resultsBtn').onclick=showRecords;$('helpBtn').onclick=showHelp;$('devicesBtn').onclick=showDevices;$('submitBtn').onclick=submit;$('closeModal').onclick=()=>{if(modal==='bench'){openDevice(panelId||active.steps.find(a=>!flags[a.id])?.device||'balance')}else closeModal()};$('theoryBtn').onclick=()=>showSafetyOrTheory();$('returnBtn').onclick=returnHeld;$('interactBtn').onclick=interactFocus;
 $('goBtn').onclick=followGuide;$('planBtn').onclick=showPlan;$('hintBtn').onclick=()=>{let g=guideState();if(!g)return;hints++;toast(g.text)};
 $('modeSelect').onchange=e=>{if(e.target.value==='training'){startObserver();return}if(staff.view().active)exitObserver();mode=e.target.value;routeGoal=null;autoPath=[];persist();updateHUD();toast('Режим: '+modes[mode])};
 $('mapToggle').onclick=()=>{let h=$('mapToggle').parentElement.parentElement,b=h.classList.toggle('collapsed');$('mapToggle').textContent=b?'+':'−'};
 $('turnLeft').onclick=()=>{autoPath=[];routeGoal=null;player.yaw-=.35};$('turnRight').onclick=()=>{autoPath=[];routeGoal=null;player.yaw+=.35};
 $('lockBtn').onclick=()=>{if(document.pointerLockElement===canvas){document.exitPointerLock();return}try{canvas.requestPointerLock()?.catch(()=>toast('Перетаскивайте сцену для обзора'))}catch{toast('Перетаскивайте сцену для обзора')}};
 document.addEventListener('pointerlockchange',()=>$('lockBtn').textContent=document.pointerLockElement===canvas?'Отпустить мышь (Esc)':'Обзор мышью');
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!modal){player.yaw+=e.movementX*.0026;player.pitch=G.clamp(player.pitch-e.movementY*.0026,-1.2,1.2);autoPath=[];routeGoal=null}});
 const codes={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',KeyD:'right',ArrowLeft:'turnLeft',ArrowRight:'turnRight',ShiftLeft:'shift',ShiftRight:'shift'};
 document.addEventListener('keydown',e=>{if(e.code==='Escape'){if(modal)$('closeModal').onclick();keys.clear();return}if(modal||!$('startScreen').hidden||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(codes[e.code]){e.preventDefault();keys.add(codes[e.code]);autoPath=[];routeGoal=null}if(e.code==='KeyE'&&!e.repeat){e.preventDefault();interactFocus()}if(e.code==='KeyQ'&&!e.repeat){e.preventDefault();returnHeld()}});
 document.addEventListener('keyup',e=>{if(codes[e.code])keys.delete(codes[e.code])});window.addEventListener('blur',()=>keys.clear());
 document.querySelectorAll('[data-move]').forEach(b=>{let d=b.dataset.move;b.onpointerdown=e=>{e.preventDefault();if(modal)return;b.setPointerCapture(e.pointerId);keys.add(d);autoPath=[];routeGoal=null;b.classList.add('active')};const stop=()=>{keys.delete(d);b.classList.remove('active')};b.onpointerup=stop;b.onpointercancel=stop;b.onlostpointercapture=stop});
 canvas.addEventListener('pointerdown',e=>{if(document.pointerLockElement===canvas)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw:player.yaw,pitch:player.pitch,moved:false,id:e.pointerId}});
 canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;if(drag.moved){autoPath=[];routeGoal=null;player.yaw=drag.yaw-dx*.006;player.pitch=G.clamp(drag.pitch+dy*.005,-1.2,1.2)}});
 canvas.addEventListener('pointerup',e=>{if(document.pointerLockElement===canvas){interactFocus();return}if(!drag)return;let moved=drag.moved;drag=null;if(moved)return;let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let candidates=objects.filter(o=>!o.hidden&&!o.held&&reach(o)<2.65).flatMap(o=>{let p=render.project([o.x,o.y+o.anchor*.5,o.z]);return p?.visible?[{o,d:Math.hypot(p.x-x,p.y-y)}]:[]}).sort((a,b)=>a.d-b.d);if(candidates[0]?.d<100)interact(candidates[0].o);else interactFocus()});
 canvas.addEventListener('pointercancel',()=>drag=null);
 map.onclick=e=>{let r=map.getBoundingClientRect(),x=(e.clientX-r.left)*map.width/r.width,z=(e.clientY-r.top)*map.height/r.height;let s=stations.map(s=>({s,d:Math.hypot(x-(map.width/2+s.x*9.4),z-(map.height/2+s.z*9.4))})).sort((a,b)=>a.d-b.d)[0];if(s.d<25){let nearest=objects.filter(o=>o.station===s.s.id&&!o.hidden&&!o.held).sort((a,b)=>reach(a)-reach(b))[0];if(nearest)route(nearest)}};
 $('startBtn').onclick=()=>{$('startScreen').hidden=true;persist();updateHUD()};
 try{render=G.renderer(canvas,stations);ready=true;$('startScreen').hidden=true;updateHUD();requestAnimationFrame(tick)}catch(e){console.error('BioLab Pro renderer',e);$('noGL').hidden=false}
})();
