/* Contextual directions for the BioLab virtual interface only. No real lab recipes. */
window.ProGuide=(()=>{
 const quote=s=>'«'+s+'»';
 const name=(items,id)=>items[id]?.name||id;
 const location=(stations,items,id)=>stations.find(s=>s.id===items[id]?.station)?.name||'Лаборатория';
 const benchText=(a,type)=>a.benchInstruction||({
  mediumWeigh:'Выберите каждый из четырёх компонентов, поставьте пустую тару, нажмите TARE, добавьте учебные жетоны до контрольной отметки и запишите навеску.',
  phAdjust:'Нажмите CAL, затем MEASURE. Изменяйте условный сигнал кнопками + и − и подтвердите контрольное показание. Это упражнение измерения, не целевой pH среды.',
  model:a.model?.visual==='trace'?'Сопоставьте цвет каждого пронумерованного пика с основанием и отметьте неопределённый сигнал N.':'Выберите учебный предмет и переместите в подходящую область «'+(a.target||'рабочая область')+'». Проверяйте этикетку и назначение.',
  heat:'Подведите учебное стекло к подсвеченной области виртуальной спиртовки; завершите анимацию и уберите стекло.',
  rinse:'Переместите стекло на лоток модели промывки, чтобы увидеть очистку от избытка условного красителя.',
  tip:'Подведите виртуальную микропипетку к стойке наконечников и отпустите в выделенной зоне.',
  eject:'Подведите пипетку к учебному контейнеру и отпустите; анимация удалит виртуальный наконечник.',
  plate:'В крупном плане проведите учебным инструментом по карте лунок. Наблюдайте изменение условной модели соответствующего этапа.',
  aspirate:'На крупном плане перетащите крышку учебной пробирки. Переместите изображение микропипетки к выделенной области; удерживайте верхнюю кнопку на экране до заполнения индикатора и отпустите её.',
  dispense:'На крупном плане уберите крышку виртуальной ёмкости. Переместите изображение микропипетки к выделенной области. Удерживайте экранный поршень до заполнения шкалы, затем отпустите.',
  pour:'Снимите крышку учебного флакона «'+a.label+'». Подведите флакон к области «'+(a.target||'учебная ёмкость')+'»; удерживайте, пока не завершится визуализация обработки.',
  transfer:'На крупном плане захватите изображение учебного инструмента и двигайте его в пределах пунктирного контура, пока шкала не заполнится.',
  unload:'На крупном плане перетащите виртуальный предмет из камеры на выделенную подставку и отпустите.',
  load:'На крупном плане разместите виртуальный предмет в зоне «'+(a.target||'рабочая область прибора')+'» и отпустите.'
 })[type]||'Нажмите кнопку указанной игровой операции.';
 const outcome=(a,type)=>a.expected|| (a.result?'В панели появится учебный результат.':a.timer?'Дождитесь завершения модельного цикла.':a.give?'Предмет появится в руке.':a.consume?'Предмет исчезнет из руки: он загружен в модель прибора.':type?'Шкала заполнится и операция отметится как «Готово».':'Операция отметится как «Готово».');
 function checks(a,s,burner,caseId,held){
  const hood=a.device==='hood'&&!a.uv&&caseId==='plant'&&a.id!=='hoodReady';
  if(a.power||hood||a.fan||a.light){if(!s.on)return {key:'on',button:'Питание',text:'Включите питание виртуальной панели.'}}
  if(a.door==='open'||hood){if(!s.door)return {key:'door',button:'Открыть камеру',text:'Откройте игровую камеру кнопкой «Открыть камеру».'}}
  if(a.door==='closed'&&s.door)return {key:'door',button:'Закрыть камеру',text:'Закройте игровую камеру кнопкой «Закрыть камеру».'};
  if(a.uv&&s.fan)return {key:'fan',button:'Поток: вкл',text:'Отключите индикатор потока на виртуальной панели.'};
  const setting=ProPanels.requirements(a,s,held);if(setting)return setting;
  if((a.fan||hood)&&!s.fan)return {key:'fan',button:'Поток: выкл',text:'Нажмите «Поток: выкл», чтобы зажечь виртуальный индикатор потока.'};
  if((a.light||hood)&&!s.light)return {key:'light',button:'Свет: выкл',text:'Нажмите «Свет: выкл», чтобы включить подсветку игровой зоны.'};
  if(a.flame&&!s.flame)return {key:'flame',button:'Включить виртуальное пламя',text:'Включите только визуальный индикатор пламени на игровой панели.'};
  return null;
 }
 function describe({a,items,stations,held,state,caseId,isNear,inPanel,type}){
  if(!a)return {stage:'finish',title:'Все операции выполнены',text:'Нажмите «Сдать работу», затем ответьте на итоговый вопрос.',cta:'Сдать работу',result:'',target:null};
  let s=state(a.device),dev=name(items,a.device),zone=location(stations,items,a.device),item=a.hold&&name(items,a.hold),typeName=type?benchText(a,type):'';
  function approach(id,nearTitle,nearText,after){
   const n=name(items,id),loc=location(stations,items,id),near=isNear(id);
   return {stage:near?'interact':'navigate',target:id,title:near?nearTitle:'Подойдите: '+n,text:near?nearText:'Зона '+quote(loc)+'. Нажмите «Подойти», чтобы дойти до '+quote(n)+', или переместитесь туда вручную.',cta:near?'Взаимодействовать':'Подойти',result:after||'',detail:quote(dev)+' · '+zone};
  }
  if(s.pending)return {stage:'wait',target:null,title:a.id==='dried'?'Дождитесь высыхания мазка':'Дождитесь завершения цикла',text:a.id==='dried'?'Учебный индикатор влаги постепенно исчезает. Дождитесь отметки «Готово».':'Игровой цикл прибора '+quote(dev)+' ещё выполняется. Следующий этап откроется автоматически.',cta:'',result:a.expected,detail:quote(dev)+' · '+zone};
  if((a.hold&&held&&held!==a.hold)||(a.give&&held))return {stage:'return',target:null,title:'Освободите руку',text:'Сейчас в руке '+quote(name(items,held))+'. Нажмите Q или «Вернуть предмет». '+(item?'Затем возьмите '+quote(item)+'.':'Затем продолжите операцию у '+quote(dev)+'.'),cta:'Вернуть предмет (Q)',result:'',detail:'Следующий прибор: '+dev+' · '+zone};
  // Do not carry a real-world procedure into the guide: this is exclusively
  // a navigation and interface-state correction for the sandbox.
  if(a.device==='hood'&&!a.uv&&state('burner').flame){
   if(inPanel==='burner')return {stage:'control',target:'burner',key:'flame',title:'Погасите игровой индикатор',text:'Нажмите «Погасить виртуальное пламя». Затем закройте панель и продолжите работу у '+quote(dev)+'.',cta:'',result:'',detail:'Игровая блокировка'};
   return approach('burner','Откройте панель спиртовки','Нажмите E или кнопку «Управлять прибором». Погасите виртуальный индикатор пламени.','После этого продолжите работу у '+quote(dev)+'.');
  }
  if(a.hold&&held!==a.hold){
   const near=isNear(a.hold),loc=location(stations,items,a.hold);
   return {stage:near?'pickup':'navigate',target:a.hold,title:near?'Возьмите: '+item:'Найдите: '+item,text:near?'Нажмите E или «Взять» на объекте '+quote(item)+'.':'Предмет находится в зоне '+quote(loc)+'. Нажмите «Подойти» или пройдите к нему вручную.',cta:near?'Взять предмет (E)':'Подойти к предмету',result:a.hold===a.device?'Откройте панель предмета '+quote(dev)+'.':'Отнесите его к прибору '+quote(dev)+' (зона '+quote(zone)+').',detail:quote(dev)+' · '+zone};
  }
  const carrying=a.hold&&held===a.hold;
  if(inPanel!==a.device){
   const near=isNear(a.device)||held===a.device;
   return {stage:near?'interact':'navigate',target:a.device,title:near?'Откройте панель: '+dev:(carrying?'Отнесите предмет к прибору '+quote(dev):'Подойдите: '+dev),text:near?(a.device===held?'Нажмите «Открыть панель» — прибор уже в руке.':(carrying?'В руке '+quote(item)+'. Вы у нужного прибора. ':'')+'Нажмите E или «Открыть панель (E)», чтобы увидеть игровые органы управления.'):(carrying?'В руке '+quote(item)+'. ':'')+'Зона '+quote(zone)+'. Нажмите «Подойти к прибору» или идите вручную.',cta:near?'Открыть панель (E)':'Подойти к прибору',result:'В панели предстоит операция '+quote(a.label)+'.',detail:quote(dev)+' · '+zone};
  }
  let c=checks(a,s,state('burner'),caseId,held);
  if(c)return {stage:'control',target:a.device,key:c.key,title:c.button,text:c.text,cta:'',result:'После этого следуйте следующей подсказке.',detail:quote(dev)+' · '+zone};
  return {stage:'operate',target:a.device,title:'Выполните: '+a.label,text:'Нажмите '+quote(a.label)+'. '+typeName,cta:'',result:outcome(a,type),detail:quote(dev)+' · '+zone};
 }
 function plan(a,items,stations,type){
  let dev=name(items,a.device),zone=location(stations,items,a.device);
  return {title:a.label,where:quote(dev)+' · '+zone,what:(a.hold?(a.hold===a.device?'Возьмите '+quote(dev)+' и откройте панель предмета. ':'Если предмет ещё не в руке, возьмите '+quote(name(items,a.hold))+'. Перейдите с ним к прибору '+quote(dev)+'. '):a.give?'Освободите руку перед извлечением. ':'Подойдите к прибору '+quote(dev)+'. ')+(ProPanels.task(a)?'Настройки учебной модели: '+ProPanels.task(a)+'. ':'')+(a.tare?'Выполните тарирование кнопкой TARE. ':'')+(a.flame?'Включите виртуальный индикатор пламени. ':'')+'В панели следуйте указаниям на экране и выберите '+quote(a.label)+'. '+(type?benchText(a,type):''),result:outcome(a,type)};
 }
 return {describe,plan,benchText};
})();
