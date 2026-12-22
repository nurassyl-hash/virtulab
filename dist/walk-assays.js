/* Clinical and analytical instruments: purely synthetic learning datasets. */
window.WalkAssays=(()=>{
 const stations=[
  {id:'sequencing',name:'Секвенирование ДНК',title:'Чтение последовательности ДНК',icon:'⧬',color:'#4d80ae',x:-6.2,z:5.25,desc:'Считайте условную последовательность по синтетической электрофореграмме.'},
  {id:'elisa',name:'Иммуноферментный анализ',title:'ИФА — анализ микропланшета',icon:'▦',color:'#b67b54',x:0,z:5.25,desc:'Проверьте контроли и интерпретируйте оптические сигналы учебных лунок.'},
  {id:'chromatography',name:'Хроматография',title:'ВЭЖХ — анализ хроматограммы',icon:'∿',color:'#648c79',x:6.2,z:5.25,desc:'Сравните условные пики смеси с референсами и найдите основной компонент.'}
 ];
 const tasks={
  sequencing:[
   {goal:'dnaCassette',text:'Возьмите кассету с готовым виртуальным ДНК-образцом.',hint:'Кассета лежит слева от секвенатора; это синтетические данные.'},
   {goal:'sequencer',text:'Установите кассету в секвенатор.',hint:'Подойдите к секвенатору с кассетой в руке и нажмите E.'},
   {goal:'sequencer',text:'Запустите моделирование чтения, расшифруйте пики и отметьте неопределённое основание.',hint:'Слева направо читайте цветные пики; N обозначает неопределённое основание.'}
  ],
  elisa:[
   {goal:'elisaPlate',text:'Возьмите готовый учебный планшет с контрольными и тестовыми лунками.',hint:'Микропланшет находится слева от планшетного ридера.'},
   {goal:'plateReader',text:'Поместите микропланшет в ИФА-ридер.',hint:'Подойдите к ридеру с планшетом и нажмите E.'},
   {goal:'plateReader',text:'Считайте виртуальные сигналы лунок, проверьте контроли и найдите образец выше порога.',hint:'Сначала сравните оба контроля с допустимыми значениями. Затем сравните образцы с условным порогом.'}
  ],
  chromatography:[
   {goal:'chromVial',text:'Возьмите флакон с готовой виртуальной смесью.',hint:'Флакон находится слева от хроматографа.'},
   {goal:'hplc',text:'Поместите флакон в автоподатчик хроматографа.',hint:'Подойдите к ВЭЖХ-системе с флаконом в руке.'},
   {goal:'hplc',text:'Получите модель хроматограммы, определите компонент по времени удерживания и максимальной площади.',hint:'Сопоставьте время удерживания с таблицей; площадь пика отражает условный сигнал.'}
  ]
 };
 const models=[
  {id:'dnaCassette',station:'sequencing',name:'Кассета ДНК',icon:'▣',kind:'dnaCassette',portable:true,anchor:.15,dx:-1.23,dz:.31,info:'Готовый искусственный образец'},
  {id:'sequencer',station:'sequencing',name:'ДНК-секвенатор',icon:'⧬',kind:'sequencer',anchor:1.03,dx:.49,dz:-.04,info:'Модель секвенатора'},
  {id:'elisaPlate',station:'elisa',name:'Микропланшет ИФА',icon:'▦',kind:'microplate',portable:true,anchor:.12,dx:-1.26,dz:.32,info:'Готовые контрольные и тестовые лунки'},
  {id:'plateReader',station:'elisa',name:'Планшетный ридер',icon:'▦',kind:'plateReader',anchor:.76,dx:.41,dz:-.04,info:'Модель считывания оптического сигнала'},
  {id:'chromVial',station:'chromatography',name:'Флакон смеси',icon:'🧪',kind:'chromVial',portable:true,anchor:.46,dx:-1.39,dz:.33,info:'Синтетическая смесь'},
  {id:'hplc',station:'chromatography',name:'ВЭЖХ-хроматограф',icon:'∿',kind:'hplc',anchor:1.28,dx:.42,dz:-.03,info:'Модель хроматографической системы'}
 ];
 const CSS_COLORS={A:'#18a56e',T:'#d74863',G:'#29394d',C:'#387dd5',N:'#8a96a4'};
 const labels={sequencing:['Капиллярная электрофореграмма','ДНК-СЕКВЕНАТОР','Сформировать электрофореграмму'],elisa:['Планшетный ридер','ИФА · УЧЕБНАЯ МОДЕЛЬ','Считать оптические сигналы'],chromatography:['Хроматограмма','ВЭЖХ · УЧЕБНАЯ МОДЕЛЬ','Получить хроматограмму']};
 const instrument={sequencing:'sequencer',elisa:'plateReader',chromatography:'hplc'},sample={sequencing:'dnaCassette',elisa:'elisaPlate',chromatography:'chromVial'};
 function graph(canvas,kind){
  const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,L=48,R=17,T=24,B=37,x=u=>L+u*(W-L-R),y=u=>H-B-u*(H-T-B);
  ctx.fillStyle='#f9fdfb';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#dce8e1';ctx.lineWidth=1;
  for(let i=0;i<=4;i++){ctx.beginPath();ctx.moveTo(L,y(i/4));ctx.lineTo(W-R,y(i/4));ctx.stroke()}
  ctx.strokeStyle='#597a72';ctx.beginPath();ctx.moveTo(L,T);ctx.lineTo(L,y(0));ctx.lineTo(W-R,y(0));ctx.stroke();ctx.font='12px system-ui';ctx.textAlign='left';ctx.fillStyle='#496760';ctx.fillText('Сигнал, усл. ед.',L,14);
  const peak=(u,center,width,amp)=>amp*Math.exp(-Math.pow((u-center)/width,2)/2);
  if(kind==='sequencing'){
    let seq=['A','C','G','T','A','G','N','C'];
    for(let base of ['A','C','G','T']){
      ctx.strokeStyle=CSS_COLORS[base];ctx.lineWidth=2.8;ctx.beginPath();
      for(let px=0;px<=W-L-R;px++){let u=px/(W-L-R),v=.018;seq.forEach((b,i)=>{let p=(i+.5)/8;if(b===base)v+=peak(u,p,.019,.77+(i%3)*.055);if(b==='N'&&(base==='A'||base==='G'))v+=peak(u,p+(base==='A'?-.009:.009),.022,.45)});if(px===0)ctx.moveTo(L+px,y(v));else ctx.lineTo(L+px,y(v))}ctx.stroke()
    }
    ctx.textAlign='center';ctx.font='bold 13px system-ui';for(let i=0;i<8;i++){ctx.fillStyle='#4d6864';ctx.fillText(String(i+1),x((i+.5)/8),H-15)}ctx.font='12px system-ui';ctx.fillStyle='#4d6864';ctx.fillText('Позиция основания',W/2,H-2)
  }else{
    let peaks=[{rt:1.2,amp:.40,w:.036},{rt:2.8,amp:.87,w:.0420689655},{rt:4.4,amp:.32,w:.028125}];ctx.strokeStyle='#238b77';ctx.fillStyle='#86cbb54a';ctx.lineWidth=2.7;ctx.beginPath();ctx.moveTo(L,y(0));
    for(let px=0;px<=W-L-R;px++){let u=px/(W-L-R),v=.025;peaks.forEach(p=>v+=peak(u,p.rt/6,p.w,p.amp));ctx.lineTo(L+px,y(v))}ctx.lineTo(W-R,y(0));ctx.fill();ctx.stroke();
    ctx.font='bold 13px system-ui';ctx.textAlign='center';peaks.forEach(p=>{ctx.fillStyle='#21735f';ctx.fillText(p.rt.toFixed(1).replace('.',','),x(p.rt/6),y(Math.min(.99,p.amp+.09)))});
    ctx.font='12px system-ui';ctx.fillStyle='#4d6864';for(let i=0;i<=6;i++)ctx.fillText(i,x(i/6),H-17);ctx.fillText('Условное время удерживания',W/2,H-2)
  }
 }
 function quiz(api,text,options,answer,feedback,onCorrect){
  const box=document.createElement('section');box.className='assay-question';const title=document.createElement('p');title.textContent=text;box.append(title);
  options.forEach((value,i)=>{let b=api.actionButton(value,()=>{if(i!==answer){api.penalty();api.noteDialog(feedback);return}box.querySelectorAll('button').forEach(x=>x.disabled=true);b.classList.add('selected');api.noteDialog('Верно.');onCorrect()},'choice');box.append(b)});
  document.getElementById('modalContent').append(box);return box;
 }
 function showReport(id,api){
  const root=document.getElementById('modalContent');root.innerHTML='';
  if(id==='sequencing'){
   root.innerHTML='<p>Условные сигналы четырёх оснований. При двух почти равных перекрывающихся пиках ставьте N (неопределённое основание).</p><div class="trace-legend"><span style="color:#18a56e">● A</span><span style="color:#387dd5">● C</span><span style="color:#29394d">● G</span><span style="color:#d74863">● T</span></div><canvas class="assay-chart" id="assayChart" width="560" height="240" aria-label="Синтетическая электрофореграмма ДНК"></canvas><p id="traceText">Порядок пиков считывайте слева направо.</p>';
   graph(document.getElementById('assayChart'),id);
   quiz(api,'Какой результат соответствует электрофореграмме?', ['ACGTAGNC','ACGTAGGC','ACTGAGNC'],0,'Сравните порядок цветов, особенно перекрывающиеся пики позиции 7.',()=>{
      quiz(api,'Почему в позиции 7 использован символ N?', ['Это пятое химическое основание','Два сигнала не позволяют уверенно назначить основание','Это обязательный признак мутации'],1,'N означает, что основание нельзя уверенно определить по имеющимся данным.',()=>{api.closeModal();api.completeStep()});
   });
  }else if(id==='elisa'){
   let vals=[['К+','1,20','#c28837'],['К−','0,08','#eceddb'],['S1','0,73','#d4ab54'],['S2','0,16','#e9dfb7'],['К+','1,17','#c28837'],['К−','0,09','#eceddb'],['S1','0,69','#d4ab54'],['S2','0,18','#e9dfb7']];
   root.innerHTML='<p>Данные условного планшета (оптическая плотность, два повтора). Это учебная модель, не медицинский результат.</p><div class="assay-plate">'+vals.map(v=>'<div><span style="--well:'+v[2]+'">'+v[0]+'</span><b>'+v[1]+'</b></div>').join('')+'</div><div class="assay-rule"><b>Учебные критерии:</b> К+ ≥ 1,00; К− ≤ 0,10. Порог тестовых образцов: 0,50.</div>';
   quiz(api,'Валиден ли учебный анализ по контрольным лункам?', ['Да, оба контроля соответствуют критериям','Нет, положительный контроль слишком низкий','Нет, отрицательный контроль слишком высокий'],0,'Сопоставьте оба повторных измерения каждого контроля с критериями.',()=>{
      quiz(api,'В каком образце оба сигнала выше условного порога?', ['S1','S2','Оба'],0,'Сравните 0,73 и 0,69 для S1, а также 0,16 и 0,18 для S2 с порогом 0,50.',()=>{api.closeModal();api.completeStep()});
   });
  }else{
   root.innerHTML='<p>Синтетическая хроматограмма разделения трёх условных компонентов.</p><canvas class="assay-chart" id="assayChart" width="560" height="240" aria-label="Хроматограмма трёх компонентов"></canvas><div class="qualitytable assay-table"><div><b>Референс</b><b>Время</b><b>Площадь</b></div><div><b>A</b><span>1,2</span><span>24%</span></div><div><b>B</b><span>2,8</span><span>61%</span></div><div><b>C</b><span>4,4</span><span>15%</span></div></div>';
   graph(document.getElementById('assayChart'),id);
   quiz(api,'Какой компонент соответствует пику при условном времени 4,4?', ['A','B','C'],2,'Сравните время с референсной таблицей.',()=>{
      quiz(api,'Какой компонент имеет наибольшую долю площади сигнала?', ['A — 24%','B — 61%','C — 15%'],1,'Сравните площади. Без калибровки площадь сигнала не равна точной массовой доле.',()=>{api.closeModal();api.completeStep()});
   });
  }
 }
 function open(id,api){
  const [title,sub,label]=labels[id];api.showDialog(title,sub,'<p>Учебный образец установлен. Запустите виртуальное получение синтетических данных.</p><div class="readout">ГОТОВ<small>Виртуальный прибор</small></div>',[{label,primary:true,action:()=>{api.activate(instrument[id]);showReport(id,api)}}]);
 }
 return {stations,tasks,models,instrument,sample,open};
})();
