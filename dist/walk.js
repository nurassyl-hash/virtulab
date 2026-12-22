'use strict';
(() => {
 const $=id=>document.getElementById(id),G=WalkGraphics,canvas=$('world'),map=$('map'),mg=map.getContext('2d');
 const stations=[
  {id:'scope',name:'Микробиология',title:'Световая микроскопия',icon:'🔬',color:'#417d81',x:-6.2,z:-5.65,desc:'Возьмите готовый слайд и изучите форму клеток.'},
  {id:'pipette',name:'Молекулярная генетика',title:'Работа с дозатором',icon:'🧪',color:'#4c8eaa',x:0,z:-5.65,desc:'Перенесите условные 75 мкл окрашенной воды.'},
  {id:'spectro',name:'Биохимия',title:'Спектрофотометрия',icon:'◈',color:'#7e8a56',x:6.2,z:-5.65,desc:'Измерьте оптическое поглощение учебного раствора.'},
  {id:'quality',name:'Биотехнология',title:'Контроль качества партии',icon:'⚗',color:'#a88a51',x:-5.85,z:.10,desc:'Отберите партию по синтетическим критериям качества.'},
  {id:'cell',name:'Цитология',title:'Строение клетки',icon:'◎',color:'#8b78ad',x:5.85,z:.10,desc:'Изучите органеллы на модели растительной клетки.'},
  ...WalkAssays.stations
 ];
 const tasks={
 scope:[
  {goal:'slide',text:'Подойдите к столу микробиологии и возьмите готовый микропрепарат.',hint:'Подойдите ближе к столу. Нажмите на предмет «Микропрепарат» или клавишу E.'},
  {goal:'microscope',text:'Поместите микропрепарат на предметный столик микроскопа.',hint:'Держа микропрепарат, нажмите на микроскоп.'},
  {goal:'microscope',text:'Посмотрите в микроскоп, настройте резкость и определите форму клеток.',hint:'Используйте регулятор фокуса и осмотрите поле зрения.'}
 ],
 pipette:[
  {goal:'pipetteTool',text:'Возьмите виртуальный дозатор P200 с рабочего стола.',hint:'Дозатор находится слева от исходного раствора.'},
  {goal:'held',text:'Настройте объём дозатора на 75 мкл.',hint:'Нажмите «Настроить дозатор» в панели взаимодействия.'},
  {goal:'water',text:'Держа настроенный дозатор, наберите окрашенную воду из исходной пробирки.',hint:'Нажмите на бутылочку с водой. Это условная учебная модель.'},
  {goal:'tube',text:'Перенесите виртуальные 75 мкл воды в пустую пробирку B.',hint:'Подойдите к пробирке B и используйте дозатор.'}
 ],
 spectro:[
  {goal:'blank',text:'Возьмите холостую кювету для коррекции фонового сигнала.',hint:'Холостой образец светлый, без исследуемого окрашенного вещества.'},
  {goal:'spectrometer',text:'Установите холостую кювету и выполните виртуальное обнуление прибора.',hint:'Держа кювету, нажмите на спектрофотометр.'},
  {goal:'sample',text:'Возьмите окрашенный учебный образец.',hint:'Используйте кювету с окрашенным раствором.'},
  {goal:'spectrometer',text:'Установите окрашенную кювету и измерьте условное поглощение.',hint:'Нажмите на прибор с кюветой в руке.'},
  {goal:'spectrometer',text:'Интерпретируйте показание спектрофотометра.',hint:'Сравните поглощение с эталоном в линейном диапазоне.'}
 ],
 quality:[
  {goal:'analyzer',text:'Откройте спецификацию на панели анализатора качества.',hint:'Подойдите к прибору и прочитайте синтетические данные трёх партий.'},
  {goal:'qualityGroup',text:'Возьмите образец партии, соответствующей обоим критериям.',hint:'X должен быть от 90 до 110 условных единиц, Y — не более 5.'},
  {goal:'analyzer',text:'Проверьте выбранную партию на анализаторе.',hint:'Держа образец, нажмите на анализатор и проведите виртуальную проверку.'}
 ],
 cell:[
  {goal:'plantSlide',text:'Возьмите готовый учебный препарат растительной клетки.',hint:'Найдите предметное стекло рядом с цифровым микроскопом.'},
  {goal:'viewer',text:'Расположите готовый препарат на предметном столике.',hint:'Держа препарат, нажмите на цифровой микроскоп.'},
  {goal:'plantModel',text:'Откройте увеличенную модель клетки и найдите ядро и хлоропласт.',hint:'Фиолетовая округлая структура — ядро, зелёные органеллы — хлоропласты.'}
 ],
 ...WalkAssays.tasks
 };
 const pp=(station,dx,dz)=>{const st=stations.find(x=>x.id===station);return {x:st.x+dx,y:1.025,z:st.z+dz}};
 let objects=[
 {id:'slide',station:'scope',name:'Микропрепарат',icon:'▭',kind:'slide',portable:true,anchor:.09,...pp('scope',-1.15,.37),info:'Готовый учебный препарат'},
 {id:'microscope',station:'scope',name:'Микроскоп',icon:'🔬',kind:'microscope',anchor:1.19,...pp('scope',.40,-.04),info:'Предметный столик и объектив'},
 {id:'pipetteTool',station:'pipette',name:'Дозатор P200',icon:'🧪',kind:'pipette',portable:true,anchor:.82,...pp('pipette',-1.13,.23),info:'Учебный дозатор, 20–200 мкл'},
 {id:'water',station:'pipette',name:'Окрашенная вода',icon:'💧',kind:'bottle',anchor:.69,...pp('pipette',0,.12),info:'Безопасный учебный раствор'},
 {id:'tube',station:'pipette',name:'Пробирка B',icon:'🧪',kind:'tube',anchor:.56,...pp('pipette',1.18,.24),info:'Приёмная пробирка'},
 {id:'blank',station:'spectro',name:'Холостая кювета',icon:'▥',kind:'cuvette',portable:true,anchor:.43,...pp('spectro',-1.28,.36),info:'Оптический эталон'},
 {id:'sample',station:'spectro',name:'Окрашенная кювета',icon:'▥',kind:'cuvette',variant:'sample',portable:true,anchor:.43,...pp('spectro',-.60,.36),info:'Условный образец'},
 {id:'spectrometer',station:'spectro',name:'Спектрофотометр',icon:'▥',kind:'spectro',anchor:.77,...pp('spectro',.72,-.02),info:'Учебное оптическое измерение'},
 {id:'sampleA',station:'quality',name:'Партия A',icon:'🧪',kind:'sample',portable:true,variant:'A',anchor:.46,...pp('quality',-1.24,.28),info:'Условная партия A'},
 {id:'sampleB',station:'quality',name:'Партия B',icon:'🧪',kind:'sample',portable:true,variant:'B',anchor:.46,...pp('quality',-.70,.28),info:'Условная партия B'},
 {id:'sampleC',station:'quality',name:'Партия C',icon:'🧪',kind:'sample',portable:true,variant:'C',anchor:.46,...pp('quality',-.16,.28),info:'Условная партия C'},
 {id:'analyzer',station:'quality',name:'Анализатор качества',icon:'⚗',kind:'analyzer',anchor:.77,...pp('quality',1.02,-.02),info:'Синтетическая спецификация'},
 {id:'plantSlide',station:'cell',name:'Растительный препарат',icon:'▭',kind:'slide',variant:'plant',portable:true,anchor:.10,...pp('cell',-1.45,.34),info:'Готовый микропрепарат'},
 {id:'viewer',station:'cell',name:'Цифровой микроскоп',icon:'🔬',kind:'viewer',anchor:1.20,...pp('cell',-.50,-.02),info:'Увеличение клеточной модели'},
 {id:'plantModel',station:'cell',name:'Модель клетки',icon:'◎',kind:'cellModel',anchor:.49,...pp('cell',.96,.07),info:'Объёмная растительная клетка'},
 ...WalkAssays.models.map(o=>({...o,...pp(o.station,o.dx,o.dz)}))
 ];
 objects.forEach(o=>o.original={x:o.x,y:o.y,z:o.z,variant:o.variant||''});
 let saved;try{saved=JSON.parse(localStorage.getItem('biolab-walk-v1')||'{}')||{}}catch(e){saved={}}
 let results=Array.isArray(saved.results)?saved.results:[], active=stations.find(s=>s.id===saved.active)?.id||'scope',step=0,errors=0,hints=0,seenHints=new Set(),held=null,done=false;
 let volume=20,waterTaken=false,zeroed=false,measurement=false,installed=false,found=new Set(),toastTimer,modalType=null,focus=null,goal=null;
 let player={x:-6.05,y:1.65,z:-3.15,yaw:0,pitch:-.10},render,ready=false,keys=new Set(),autoPath=[],last=0,drag=null,frameNumber=0,lastLabel=0,labelMap=new Map();
 const st=()=>stations.find(s=>s.id===active),obj=id=>objects.find(o=>o.id===id),mission=()=>tasks[active];
 const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function persist(){try{localStorage.setItem('biolab-walk-v1',JSON.stringify({results,active,entered:true}))}catch(e){}}
 function toast(msg,error=false){$('toast').textContent=msg;$('toast').hidden=false;$('toast').style.background=error?'#fff0dd':'#e1f6e8';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2800)}
 function score(){return Math.max(0,100-errors*10-hints*5)}
 function returnHeld(silent=false){if(!held)return;Object.assign(held,held.original,{held:false,hidden:false});held=null;waterTaken=false;updateHUD();if(!silent)toast('Предмет возвращён на рабочий стол.')}
 function resetObjects(){held=null;objects.forEach(o=>Object.assign(o,o.original,{held:false,hidden:false}));volume=20;waterTaken=false;zeroed=false;measurement=false;installed=false;found=new Set()}
 function selectMission(id){if(!tasks[id])return;active=id;step=0;errors=0;hints=0;seenHints.clear();done=false;autoPath=[];resetObjects();persist();closeModal();updateHUD();toast(st().name+' · задание выбрано')}
 function completeStep(){if(done)return;step++;if(step>=mission().length){finish();return}updateHUD();toast('Этап выполнен. Продолжайте работу.')}
 function wrong(msg){errors++;toast(msg+' (−10 баллов)',true);updateHUD()}
 function finish(){done=true;returnHeld(true);let s=st(),record={id:active,title:s.title,score:score(),date:new Date().toLocaleString('ru-RU'),errors,hints};results.unshift(record);persist();try{let base=JSON.parse(localStorage.getItem('biolab-v1')||'{}')||{};base.records=Array.isArray(base.records)?base.records:[];base.records.unshift({id:s.id,name:s.title,module:s.name,score:record.score,date:record.date,mode:'study',errors,hints,note:'Работа выполнена в режиме от первого лица.'});localStorage.setItem('biolab-v1',JSON.stringify(base))}catch(e){}
 updateHUD();showDialog('Результат практикума','РАБОТА ЗАВЕРШЕНА','<div class="score">'+record.score+' / 100</div><p>Работа сохранена в лабораторном журнале. Ошибки: '+errors+' · Подсказки: '+hints+'.</p>',[
 {label:'Следующая рабочая зона',action:()=>{let next=stations[(stations.findIndex(x=>x.id===active)+1)%stations.length];selectMission(next.id)},primary:true},{label:'Продолжить свободный осмотр',action:closeModal}]);
 }
 function goalIds(){if(done)return [];let id=mission()[step].goal;if(id==='qualityGroup')return ['sampleA','sampleB','sampleC'];if(id==='held')return [];return [id]}
 function reach(o){return Math.hypot(o.x-player.x,o.z-player.z)}
 function currentGoal(){let ids=goalIds();if(!ids.length)return null;return ids.map(obj).filter(Boolean).sort((a,b)=>reach(a)-reach(b))[0]||null}
 function updateHUD(){goal=currentGoal();const ss=st();$('missionTitle').textContent=ss.title;$('stepNum').textContent=done?'✓':step+1;$('objective').textContent=done?'Работа завершена. Выберите другую зону или осмотрите лабораторию.':mission()[step].text;$('missionBar').style.width=(done?100:step/mission().length*100)+'%';$('progressTop').textContent=new Set(results.map(r=>r.id)).size+'/'+stations.length;$('heldIcon').textContent=held?held.icon:'✋';$('heldName').textContent=held?held.name:'Пусто';$('heldDetail').textContent=held?(held.kind==='pipette'?volume+' мкл'+(waterTaken?' · жидкость набрана':''):held.info):'Возьмите предмет';$('returnBtn').disabled=!held;$('hintBtn').disabled=done;$('goBtn').disabled=done||!goal;$('goBtn').textContent=autoPath.length?'Остановить':'Подойти';$('hintBtn').title='Подсказка: −5 баллов';}
 function attach(o){if(held){toast('Сначала верните '+held.name+'.',true);return false}held=o;o.held=true;toast('В руке: '+o.name);updateHUD();return true}
 function ensureHeld(id,msg){if(!held||held.id!==id){wrong(msg);return false}return true}
 function installSlide(o){held.held=false;held.hidden=true;held=null;o.variant='loaded';installed=true;completeStep()}
 function interact(o){
  if(!o)return;if(o.station!==active){showDialog(o.name,'ДРУГАЯ РАБОЧАЯ ЗОНА','<p>'+esc(o.info)+'. Чтобы выполнить действия, выберите практикум в этой зоне.</p>',[{label:'Начать работу: '+stations.find(s=>s.id===o.station).title,primary:true,action:()=>selectMission(o.station)}]);return}
  if(reach(o)>2.55){toast('Подойдите ближе к объекту.');return}
  autoPath=[];updateHUD();
  if(done){if(o.portable)attach(o);else showDialog(o.name,'СВОБОДНЫЙ ОСМОТР','<p>'+esc(o.info)+'. Эта работа завершена.</p>',[{label:'Повторить работу',action:()=>selectMission(active),primary:true}]);return}
  const target=mission()[step].goal;
  if(o.portable){
   if(held===o){toast('Этот предмет уже в руке.');return}
   if(!attach(o))return;
   if(target===o.id||target==='qualityGroup'&&o.station==='quality'){completeStep();return}
   toast('Вы взяли '+o.name+'. Проверьте текущий этап.');return
  }
  if(active==='scope'&&o.id==='microscope'){
   if(step===1&&ensureHeld('slide','Сначала возьмите готовый микропрепарат.'))installSlide(o);
   else if(step===2&&installed)observeScope();else if(step===0)toast('Сначала возьмите микропрепарат.');return
  }
  if(active==='pipette'){
   if(o.id==='water'&&step===2){if(ensureHeld('pipetteTool','Возьмите дозатор.')&&volume===75){waterTaken=true;held.variant='filled';completeStep()}else if(volume!==75)wrong('Установите правильный объём.');return}
   if(o.id==='tube'&&step===3){if(!held||held.id!=='pipetteTool'||!waterTaken){wrong('Сначала наберите окрашенную воду.');return}o.variant='filled';held.variant='';waterTaken=false;completeStep();return}
  }
  if(active==='spectro'&&o.id==='spectrometer'){
   if(step===1){if(ensureHeld('blank','Для обнуления нужна холостая кювета.'))measureDialog(false);return}
   if(step===3){if(ensureHeld('sample','Вставьте окрашенную кювету.')&&zeroed)measureDialog(true);return}
   if(step===4&&measurement){spectroConclusion();return}
  }
  if(active==='quality'&&o.id==='analyzer'){
   if(step===0||step===1){qualityReport();return}
   if(step===2){if(!held||!['sampleA','sampleB','sampleC'].includes(held.id)){wrong('Возьмите один из образцов партии.');return}qualityCheck();return}
  }
  if(active==='cell'){
   if(o.id==='viewer'&&step===1){if(ensureHeld('plantSlide','Сначала возьмите растительный препарат.'))installSlide(o);return}
   if(o.id==='plantModel'&&step===2&&installed){cellDialog();return}
  }
  if(WalkAssays.instrument[active]===o.id){
   if(step===1){if(ensureHeld(WalkAssays.sample[active],'Сначала возьмите готовый учебный образец.'))installSlide(o);return}
   if(step===2&&installed){WalkAssays.open(active,{showDialog,closeModal,completeStep,actionButton,noteDialog,penalty:()=>{errors++;updateHUD()},activate:id=>{obj(id).variant='active'}});return}
  }
  toast('Проверьте текущий этап в панели задания.');
 }
 function useHeld(){if(active==='pipette'&&step===1&&held?.kind==='pipette'){configurePipette();return}if(held)toast('Подойдите к оборудованию, которое нужно использовать.');else toast('Наведите взгляд на предмет.')}
 function interactFocus(){if(modalType||!ready)return;if(!done&&mission()[step].goal==='held'){useHeld();return}let f=focus;if(!f||reach(f)>2.55){let target=currentGoal();if(target&&reach(target)<=2.55)f=target;else if(held){useHeld();return}else{toast('Подойдите к цели или выберите предмет.');return}}interact(f)}
 // Dialog helpers and instrument-specific controls.
 function closeModal(){modalType=null;$('modal').hidden=true;keys.clear()}
 function actionButton(label,action,klass){let b=document.createElement('button');b.textContent=label;b.className=klass;b.onclick=action;return b}
 function showDialog(title,sub,content,actions=[]){if(document.pointerLockElement===canvas)document.exitPointerLock();keys.clear();autoPath=[];modalType=title;$('modalEyebrow').textContent=sub;$('modalTitle').textContent=title;$('modalContent').innerHTML=content;for(let a of actions)$('modalContent').append(actionButton(a.label,a.action,a.primary?'primary':'secondary'));$('modal').hidden=false}
 function noteDialog(text){let p=$('modalContent').querySelector('.feedback');if(!p){p=document.createElement('p');p.className='feedback';$('modalContent').append(p)}p.textContent=text}
 function observeScope(){let f=25,focused=false;showDialog('Оптическое поле','МИКРОСКОП','<p>Измените фокус, пока контуры клеток не станут чёткими.</p><canvas class="screen" id="scopeField" width="500" height="250"></canvas><label for="scopeFocus">Фокус <b id="focusValue">25%</b></label><input type="range" id="scopeFocus" min="0" max="100" value="25"><div class="range-label"><span>0%</span><span>100%</span></div><div id="morphButtons"></div>');
 const cv=$('scopeField'),c=cv.getContext('2d');function draw(){c.fillStyle='#17363d';c.fillRect(0,0,500,250);c.save();c.beginPath();c.arc(250,125,116,0,Math.PI*2);c.clip();let grad=c.createRadialGradient(250,125,0,250,125,130);grad.addColorStop(0,'#f2f1db');grad.addColorStop(1,'#bccebd');c.fillStyle=grad;c.fillRect(130,0,240,250);c.filter='blur('+Math.min(7,Math.abs(68-f)/8)+'px)';let seed=41;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}for(let i=0;i<55;i++){let ang=rand()*6.28,r=Math.sqrt(rand())*108,x=250+Math.cos(ang)*r,y=125+Math.sin(ang)*r;c.save();c.translate(x,y);c.rotate(rand()*6.28);c.fillStyle='#846d9ddc';c.beginPath();c.roundRect(-9,-3.3,18,6.6,3.3);c.fill();c.restore()}c.filter='none';c.restore();c.beginPath();c.arc(250,125,116,0,Math.PI*2);c.strokeStyle='#73978b';c.lineWidth=3;c.stroke();focused=Math.abs(68-f)<=8;}
 $('scopeFocus').oninput=e=>{f=+e.target.value;$('focusValue').textContent=f+'%';draw()};draw();for(let [i,t] of ['Кокки (шаровидные)','Бациллы (палочковидные)','Спириллы (извитые)'].entries())$('morphButtons').append(actionButton(t,()=>{if(!focused){noteDialog('Сначала настройте чёткое поле зрения.');return}if(i!==1){errors++;noteDialog('Неверная форма. Рассмотрите чёткие контуры клеток.');return}closeModal();completeStep()},'choice'))}
 function configurePipette(){showDialog('Регулятор дозатора','ВИРТУАЛЬНЫЙ P200','<p>Установите объём учебного переноса: 75 мкл.</p><div class="readout"><span id="volumeVal">'+volume+'</span><small>мкл · диапазон 20–200</small></div><label for="volumeRange">Объём</label><input id="volumeRange" type="range" min="20" max="200" step="1" value="'+volume+'"><div class="range-label"><span>20</span><span>200</span></div>',[{label:'Зафиксировать объём',primary:true,action:()=>{if(volume!==75){errors++;noteDialog('Установите ровно 75 мкл.');updateHUD();return}closeModal();updateHUD();completeStep()}}]);$('volumeRange').oninput=e=>{volume=+e.target.value;$('volumeVal').textContent=volume;updateHUD()}}
 function measureDialog(isSample){showDialog(isSample?'Оптическое измерение':'Коррекция фона','СПЕКТРОФОТОМЕТР','<p>Кювета установлена. Выполните виртуальное '+(isSample?'измерение.':'обнуление.')+'</p><div class="readout"><span id="reading">—</span><small>Условное поглощение A</small></div>',[{label:isSample?'Измерить':'Установить ноль',primary:true,action:()=>{
  if(isSample){measurement=true;$('reading').textContent='0,60'}else{zeroed=true;$('reading').textContent='0,00'}obj('spectrometer').variant='active';const p=$('modalContent').querySelector('.primary');p.textContent='Извлечь кювету и продолжить';p.onclick=()=>{returnHeld(true);closeModal();completeStep()};}}]);obj('spectrometer').variant='loaded'}
 function spectroConclusion(){showDialog('Интерпретация сигнала','СПЕКТРОФОТОМЕТР','<div class="readout">0,60<small>Поглощение A</small></div><p>Эталонный раствор имеет A = 0,30 при одинаковой длине кюветы. Как соотносится концентрация эталона и образца в линейной модели?</p>');for(let [i,t] of ['Эталон в 2 раза концентрированнее','Концентрация эталона в 2 раза ниже','Концентрации одинаковы'].entries())$('modalContent').append(actionButton(t,()=>{if(i!==1){errors++;noteDialog('В линейной модели поглощение пропорционально концентрации.');return}closeModal();completeStep()},'choice'))}
 function qualityReport(){showDialog('Спецификация партии','КОНТРОЛЬ КАЧЕСТВА','<p>Допуски учебной модели: X = 90–110 усл. ед.; Y не более 5 усл. ед. Сравните все критерии.</p><div class="qualitytable"><div><b>Партия</b><b>X</b><b>Y</b></div><div><b>A</b><span>95</span><span>7</span></div><div><b>B</b><span>102</span><span>3</span></div><div><b>C</b><span>116</span><span>2</span></div></div>',[{label:'Перейти к выбору образца',primary:true,action:()=>{closeModal();if(step===0)completeStep()}}])}
 function qualityCheck(){let sample=held.id,good=sample==='sampleB',val={sampleA:[95,7],sampleB:[102,3],sampleC:[116,2]}[sample];showDialog('Проверка образца '+held.name,'АНАЛИЗАТОР','<div class="readout">X = '+val[0]+' · Y = '+val[1]+'<small>Учебные показатели, условные единицы</small></div><p>'+(good?'Оба показателя в пределах спецификации.':'Один из показателей за пределами спецификации.')+'</p>',[{label:good?'Подтвердить соответствие':'Вернуть и выбрать другой образец',primary:true,action:()=>{returnHeld(true);closeModal();if(good)completeStep();else{errors++;step=1;updateHUD();toast('Партия не прошла контроль. Выберите другую.',true)}}}])}
 function cellDialog(){found=new Set();showDialog('Растительная клетка','ЦИФРОВОЙ МИКРОСКОП','<p id="cellask">Найдите ядро на модели или выберите его из списка.</p><canvas class="screen" id="cellField" width="500" height="280"></canvas><div id="cellChoices"></div>');
  let cv=$('cellField'),c=cv.getContext('2d');function ellipse(x,y,rx,ry,color,stroke){c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.284);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.stroke()}}
  function draw(){c.fillStyle='#16363e';c.fillRect(0,0,500,280);c.beginPath();c.roundRect(39,27,422,228,35);c.fillStyle='#6b9f70';c.fill();c.strokeStyle='#b9dab1';c.lineWidth=7;c.stroke();c.beginPath();c.roundRect(51,39,398,204,29);c.fillStyle='#b8d5a8';c.fill();ellipse(288,140,139,78,'#a5ccdf','#d8ecde');ellipse(139,150,53,53,'#9473b7',found.has(0)?'#f6d882':'#cbb6df');ellipse(133,139,14,14,'#68508d');for(let i=0;i<5;i++){let x=96+i*76,y=i%2?215:66;ellipse(x,y,27,13,'#4b965c',found.has(1)?'#f6d882':'#cae7b9');for(let j=0;j<4;j++){c.strokeStyle='#286543';c.lineWidth=2;c.beginPath();c.moveTo(x-15+j*10,y-7);c.lineTo(x-15+j*10,y+7);c.stroke()}}}
  function choose(i){let expected=found.size===0?0:1;if(i!==expected){errors++;noteDialog('Выберите органеллу, указанную в задании.');return}found.add(i);draw();if(found.size===2){closeModal();completeStep()}else{$('cellask').textContent='Теперь найдите хлоропласт — органеллу фотосинтеза.';let f=$('modalContent').querySelector('.feedback');if(f)f.remove()}}
  cv.onclick=e=>{let b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*500/b.width,y=(e.clientY-b.top)*280/b.height;if(Math.hypot(x-139,y-150)<57)choose(0);else if([66,215].some(v=>Math.abs(v-y)<23))choose(1);else choose(2)};['Ядро','Хлоропласт','Вакуоль'].forEach((t,i)=>$('cellChoices').append(actionButton(t,()=>choose(i),'choice')));draw()
 }
 function showMissionList(){showDialog('Рабочие зоны','ВЫБОР ПРАКТИКУМА','<p>Выберите задание, затем пройдите к нужному столу. Карта и указатель покажут направление.</p>');for(let s of stations){let r=results.find(r=>r.id===s.id),b=document.createElement('button');b.className='mission-row';b.innerHTML='<span>'+s.icon+'</span><span><b>'+esc(s.name)+'</b><small>'+esc(s.title)+'</small></span><strong>'+(r?'✓ '+r.score+'/100':s.id===active?'Активно':'')+'</strong>';b.onclick=()=>selectMission(s.id);$('modalContent').append(b)}}
 function showResults(){showDialog('Лабораторный журнал','РЕЗУЛЬТАТЫ 3D-РАБОТ','<p>Завершено '+new Set(results.map(r=>r.id)).size+' из '+stations.length+' практических работ в режиме от первого лица. Результаты сохраняются в этом браузере и в общем журнале BioLab.</p>');if(!results.length){$('modalContent').insertAdjacentHTML('beforeend','<p>Пока нет завершённых работ.</p>');return}for(let r of results){let x=document.createElement('div');x.className='mission-row';x.innerHTML='<span>✓</span><span><b>'+esc(r.title)+'</b><small>'+esc(r.date)+'</small></span><strong>'+r.score+'/100</strong>';$('modalContent').append(x)}}
 function showHelp(){showDialog('Управление лабораторией','ОТ ПЕРВОГО ЛИЦА','<div class="keys"><div><b>W A S D</b><span>Ходить, также экранные кнопки</span></div><div><b>Мышь / свайп</b><span>Перетаскивайте сцену, чтобы повернуть взгляд</span></div><div><b>E / нажать</b><span>Взять или использовать предмет вблизи</span></div><div><b>Q</b><span>Вернуть предмет на стол</span></div></div><p>Кнопка «Подойти» помогает найти нужный прибор, но вы можете самостоятельно пройти к любой рабочей зоне. В мобильном браузере используйте стрелки и свайпы.</p>',[{label:'Продолжить',primary:true,action:closeModal}])}
 // Camera, movement, collision and route assistance.
 function blocked(x,z){if(Math.abs(x)>9.60||Math.abs(z)>7.60)return true;return render.collisions.some(b=>Math.abs(x-b.x)<b.w/2+.27&&Math.abs(z-b.z)<b.d/2+.27)}
 function move(dx,dz){let x=player.x+dx,z=player.z+dz;if(!blocked(x,player.z))player.x=x;if(!blocked(player.x,z))player.z=z}
 function aim(p){player.yaw=Math.atan2(p.x-player.x,-(p.z-player.z));player.pitch=Math.max(-.45,Math.min(.45,Math.atan2((p.y+(p.anchor||0)*.55)-player.y,Math.max(.2,reach(p)))))}
 function routeTo(o){if(!o)return;if(autoPath.length){autoPath=[];updateHUD();return}let dest={x:o.x,z:stations.find(s=>s.id===o.station).z+1.7};if(reach(o)<=2.55){aim(o);toast('Объект в пределах досягаемости.');return}let spacing=.45,sx=Math.round((player.x+9.45)/spacing),sz=Math.round((player.z+7.65)/spacing),gx=Math.round((dest.x+9.45)/spacing),gz=Math.round((dest.z+7.65)/spacing),start=sx+','+sz,finish=gx+','+gz;let q=[[sx,sz]],parents=new Map([[start,null]]),head=0;
 while(head<q.length&&head<2500){let [a,b]=q[head++],key=a+','+b;if(key===finish)break;for(let [da,db] of [[1,0],[-1,0],[0,1],[0,-1]]){let nx=a+da,nz=b+db,k=nx+','+nz;if(parents.has(k)||blocked(nx*spacing-9.45,nz*spacing-7.65))continue;parents.set(k,key);q.push([nx,nz])}}
 if(!parents.has(finish)){toast('Маршрут недоступен. Пройдите к столу самостоятельно.');return}let path=[],k=finish;while(k&&k!==start){let a=k.split(',').map(Number);path.push({x:a[0]*spacing-9.45,z:a[1]*spacing-7.65});k=parents.get(k)}autoPath=path.reverse();if(autoPath.length>0){toast('Двигаемся к '+o.name+'. Можно остановить кнопками движения.');updateHUD()}}
 function tick(now){if(!ready)return;let elapsed=Math.min(.7,(now-last)/1000||.016),dt=Math.min(.12,elapsed);last=now;let paused=modalType||!$('startScreen').hidden;
 if(!paused){
  let f=(keys.has('forward')?1:0)-(keys.has('back')?1:0),side=(keys.has('right')?1:0)-(keys.has('left')?1:0);if(f||side){autoPath=[];let len=Math.hypot(f,side),speed=3.0*(keys.has('shift')?1.5:1)*dt;move((Math.sin(player.yaw)*f+Math.cos(player.yaw)*side)*speed/len,(-Math.cos(player.yaw)*f+Math.sin(player.yaw)*side)*speed/len)}
  if(keys.has('turnLeft'))player.yaw-=dt*1.9;if(keys.has('turnRight'))player.yaw+=dt*1.9;
  if(autoPath.length){let budget=elapsed*3.8,guard=0;while(autoPath.length&&budget>.005&&guard++<18){let p=autoPath[0],dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz);if(d<.045){autoPath.shift();continue}player.yaw=Math.atan2(dx,-dz);let dist=Math.min(d,budget),ox=player.x,oz=player.z;move(dx/d*dist,dz/d*dist);let moved=Math.hypot(player.x-ox,player.z-oz);if(moved<.001){autoPath=[];toast('Маршрут перекрыт. Подойдите самостоятельно.');break}budget-=moved}if(!autoPath.length){if(goal)aim(goal);updateHUD();toast('Вы у рабочего стола.')}}
  player.y=1.65+(f||side||autoPath.length?Math.sin(now*.012)*.018:0);
 }
 render.draw(player,objects,held);if(now-lastLabel>65){updateLabels();drawMap();lastLabel=now}requestAnimationFrame(tick)}
 function updateLabels(){let w=canvas.clientWidth,h=canvas.clientHeight,visible=new Set(),entries=[],goals=goalIds(),cX=w/2,cY=h/2;
  // Workstation signs remain visible at a distance; object labels appear close up.
  for(let s of stations){const p=render.project([s.x,2.58,s.z-.56]);if(p&&p.visible&&p.z<20)entries.push({id:'st:'+s.id,station:s,p,name:s.name,active:!done&&s.id===active,distance:Math.hypot(s.x-player.x,s.z-player.z)})}
  let best=null,bestScore=Infinity;for(let o of objects){if(o.held||o.hidden)continue;let distance=reach(o),p=render.project([o.x,o.y+o.anchor,o.z]);if(!p||!p.visible||distance>5.4)continue;let isGoal=goals.includes(o.id);entries.push({id:o.id,o,p,name:o.name,active:isGoal,distance});let aimPoint=render.project([o.x,o.y+o.anchor*.5,o.z]);if(aimPoint&&aimPoint.visible){let s=Math.hypot(aimPoint.x-cX,aimPoint.y-cY)+(distance>2.55?120:0);if(s<bestScore&&s<165){bestScore=s;best=o}}}
  focus=best;let target=currentGoal();if((!focus||reach(focus)>2.55)&&target&&reach(target)<=2.55)focus=target;
  entries.sort((a,b)=>a.p.z-b.p.z);let occupied=[];for(let ent of entries){let {id,p}=ent,x=p.x,y=p.y;let b=labelMap.get(id);if(!b){b=document.createElement('button');b.className='worldLabel';b.dataset.target=id;b.onclick=()=>{if(ent.station){selectMission(ent.station.id)}else{let item=obj(id);if(item)interact(item)}};$('labels').append(b);labelMap.set(id,b)}b.textContent=ent.name+(ent.active?' • цель':'');b.className='worldLabel'+(ent.station?' station':'')+(ent.active?' target':'');let labelW=b.offsetWidth||100,labelH=b.offsetHeight||24;
  // Keep near labels separate. Do not hide target labels due to overlap.
  for(let j=0;j<5&&occupied.some(t=>x-labelW/2<t.x+t.w&&x+labelW/2>t.x&&y-labelH<t.y+t.h&&y>t.y);j++)y-=labelH+4;
  if(y<10||x<0||x>w){b.hidden=true;continue}b.hidden=false;b.style.left=x+'px';b.style.top=y+'px';b.style.opacity=ent.distance>2.55&&!ent.station&& !ent.active?'.74':'1';visible.add(id);occupied.push({x:x-labelW/2,y:y-labelH,w:labelW,h:labelH})}
  for(let [id,b]of labelMap)if(!visible.has(id))b.hidden=true;
  const heldGoal=!done&&mission()[step].goal==='held';let candidate=focus&&reach(focus)<=2.55;
  $('interactBtn').disabled=!heldGoal&&!candidate;$('interactBtn').lastElementChild.textContent=heldGoal?'Настроить дозатор':candidate?(focus.portable?'Взять':'Использовать'):'Взаимодействовать';
  if(focus){$('focusinfo').hidden=false;$('focusName').textContent=focus.name;$('focusDesc').textContent=reach(focus)<=2.55?(focus.portable?'E · взять / нажмите на предмет':'E · использовать'):'Подойдите ближе · '+reach(focus).toFixed(1)+' м'}else $('focusinfo').hidden=true;
  if(target){$('distanceText').textContent='До цели '+Math.max(.1,reach(target)).toFixed(1)+' м';let angle=Math.atan2(target.x-player.x,-(target.z-player.z))-player.yaw;$('compassArrow').style.transform='rotate('+(angle*180/Math.PI)+'deg)';$('compassArrow').textContent='▲';$('compassText').textContent=st().name+' · '+reach(target).toFixed(1)+' м'}else{$('distanceText').textContent=done?'Готово':'Предмет в руке';$('compassText').textContent=done?'Свободный осмотр':'Текущий предмет';$('compassArrow').textContent='◆';$('compassArrow').style.transform='none'}
 }
 function drawMap(){let W=map.width,H=map.height,scale=9.4,px=x=>W/2+x*scale,pz=z=>H/2+z*scale;mg.fillStyle='#0e2932';mg.fillRect(0,0,W,H);mg.fillStyle='#254950';mg.strokeStyle='#789e96';mg.lineWidth=1.2;mg.fillRect(px(-10),pz(-8),20*scale,16*scale);mg.strokeRect(px(-10),pz(-8),20*scale,16*scale);for(let s of stations){mg.fillStyle=s.id===active&&!done?'#a2e2c3':'#527c79';mg.fillRect(px(s.x-2.05),pz(s.z-.74),4.1*scale,1.48*scale);mg.font='700 12px system-ui';mg.fillStyle=s.id===active?'#c9f5d8':'#bedbd0';mg.textAlign='center';mg.fillText(String(stations.indexOf(s)+1),px(s.x),pz(s.z-1.12))}let t=currentGoal();if(t){mg.strokeStyle='#abe6c8';mg.setLineDash([3,4]);mg.beginPath();mg.moveTo(px(player.x),pz(player.z));mg.lineTo(px(t.x),pz(t.z));mg.stroke();mg.setLineDash([]);mg.fillStyle='#b4f5c7';mg.beginPath();mg.arc(px(t.x),pz(t.z),4,0,6.28);mg.fill()}mg.save();mg.translate(px(player.x),pz(player.z));mg.rotate(player.yaw);mg.fillStyle='#fff6da';mg.beginPath();mg.moveTo(0,-7);mg.lineTo(-4,4);mg.lineTo(4,4);mg.closePath();mg.fill();mg.restore();}
 // UI controls.
 const go=document.createElement('button');go.id='goBtn';go.textContent='Подойти';$('hintBtn').before(go);
 go.onclick=()=>routeTo(currentGoal());$('chooseMission').onclick=showMissionList;$('resultsBtn').onclick=showResults;$('helpBtn').onclick=showHelp;$('closeModal').onclick=closeModal;$('hintBtn').onclick=()=>{if(done)return;if(!seenHints.has(step)){seenHints.add(step);hints++;updateHUD()}toast(mission()[step].hint)};$('returnBtn').onclick=()=>{if(held){let id=held.id;returnHeld();if(active==='pipette'&&step>0&&step<mission().length&&id==='pipetteTool'){step=0;updateHUD()}else if(active==='scope'&&step===1&&id==='slide'){step=0;updateHUD()}else if(active==='cell'&&step===1&&id==='plantSlide'){step=0;updateHUD()}else if(active==='spectro'&&step===1&&id==='blank'){step=0;updateHUD()}else if(active==='spectro'&&step===3&&id==='sample'){step=2;updateHUD()}else if(active==='quality'&&step===2){step=1;updateHUD()}else if(WalkAssays.sample[active]===id&&step===1){step=0;updateHUD()}}}
 $('interactBtn').onclick=interactFocus;$('mapToggle').onclick=()=>{const h=$('mapToggle').parentElement.parentElement;let c=h.classList.toggle('collapsed');$('mapToggle').textContent=c?'+':'−'};$('turnLeft').onclick=()=>{autoPath=[];player.yaw-=.35};$('turnRight').onclick=()=>{autoPath=[];player.yaw+=.35};
 $('lockBtn').onclick=()=>{if(document.pointerLockElement===canvas){document.exitPointerLock();return}try{const p=canvas.requestPointerLock();if(p?.catch)p.catch(()=>toast('Перетаскивайте сцену, чтобы осмотреться.'))}catch(e){toast('Перетаскивайте сцену, чтобы осмотреться.')}};
 document.addEventListener('pointerlockchange',()=>{$('lockBtn').textContent=document.pointerLockElement===canvas?'Отпустить мышь (Esc)':'Обзор мышью'});
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!modalType){player.yaw+=e.movementX*.0026;player.pitch=G.clamp(player.pitch-e.movementY*.0026,-1.2,1.2);autoPath=[]}});
 const codes={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',KeyD:'right',ArrowLeft:'turnLeft',ArrowRight:'turnRight',ShiftLeft:'shift',ShiftRight:'shift'};
 document.addEventListener('keydown',e=>{if(e.code==='Escape'){if(modalType)closeModal();keys.clear();return}if(modalType||!$('startScreen').hidden||e.target.tagName==='INPUT')return;if(codes[e.code]){e.preventDefault();keys.add(codes[e.code]);autoPath=[]}if(e.code==='KeyE'&&!e.repeat){e.preventDefault();interactFocus()}if(e.code==='KeyQ'&&!e.repeat){e.preventDefault();$('returnBtn').click()}});
 document.addEventListener('keyup',e=>{if(codes[e.code])keys.delete(codes[e.code])});window.addEventListener('blur',()=>keys.clear());
 document.querySelectorAll('[data-move]').forEach(b=>{let d=b.dataset.move;b.onpointerdown=e=>{e.preventDefault();if(modalType)return;b.setPointerCapture(e.pointerId);keys.add(d);autoPath=[];b.classList.add('active')};const stop=()=>{keys.delete(d);b.classList.remove('active')};b.onpointerup=stop;b.onpointercancel=stop;b.onlostpointercapture=stop});
 canvas.addEventListener('pointerdown',e=>{if(document.pointerLockElement===canvas)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw:player.yaw,pitch:player.pitch,moved:false,id:e.pointerId}});
 canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;if(drag.moved){autoPath=[];player.yaw=drag.yaw-dx*.006;player.pitch=G.clamp(drag.pitch+dy*.005,-1.2,1.2)}});
 canvas.addEventListener('pointerup',e=>{if(document.pointerLockElement===canvas){interactFocus();return}if(!drag)return;let moved=drag.moved;drag=null;if(moved)return;let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let candidates=objects.filter(o=>!o.hidden&&!o.held&&reach(o)<2.55).flatMap(o=>{let p=render.project([o.x,o.y+o.anchor*.52,o.z]);return p&&p.visible?[{o,d:Math.hypot(p.x-x,p.y-y)}]:[]}).sort((a,b)=>a.d-b.d);if(candidates[0]&&candidates[0].d<80)interact(candidates[0].o);else if(focus&&reach(focus)<=2.55)interactFocus()});
 canvas.addEventListener('pointercancel',()=>drag=null);
 map.onclick=e=>{let b=map.getBoundingClientRect(),x=(e.clientX-b.left)*map.width/b.width,z=(e.clientY-b.top)*map.height/b.height;let s=stations.map(s=>({s,d:Math.hypot(x-(map.width/2+s.x*9.4),z-(map.height/2+s.z*9.4))})).sort((a,b)=>a.d-b.d)[0];if(s.d<26)selectMission(s.s.id)};
 $('startBtn').onclick=()=>{$('startScreen').hidden=true;persist();updateHUD();canvas.focus();toast('Вы в лаборатории. Следуйте заданию или выберите рабочую зону.');};
 try{render=G.renderer(canvas,stations);ready=true;updateHUD();if(!saved.entered)$('startScreen').hidden=false;else $('startScreen').hidden=true;requestAnimationFrame(tick)}catch(e){console.error('BioLab renderer',e);$('noGL').hidden=false}
})();
