/* Original, manufacturer-neutral panels for a simulated laboratory.
 * Numerical examples belong to synthetic instrument demonstrations, not SOPs. */
window.ProPanels=(()=>{
 const range=(min,max,step)=>Array.from({length:Math.round((max-min)/step)+1},(_,i)=>Math.round((min+i*step)*1000)/1000);
 const f=(key,label,unit,values,initial,help,rotary=false)=>({key,label,unit,values,initial,help,rotary});
 const wavelength=(initial=500)=>f('wavelength','Длина волны','нм',range(400,700,10),initial,'λ: выбирает длину волны света для оптической модели. Не является настройкой реального анализа.',true);
 const seconds=(initial=7)=>f('duration','Время симуляции','с', [4,5,6,7,8,10,15],initial,'TIME: задаёт длительность ускоренной анимации в секундах, а не время реальной процедуры.');
 const profile=(key,label,values,help)=>f(key,label,'',values,values[0],help);
 const defs={
  dnaBench:{series:'DNA / PREPARATION',fields:[],note:'Ручная станция: маркировка, условная подготовка пробы и набора, сортировка меток. Переместите объекты в подходящие области.'},
  plantBench:{series:'PLANT / PREPARATION',fields:[],note:'Ручная станция выбора условного растительного материала и адаптации. Реальные культуры отсутствуют.'},
  phMeter:{series:'pH / ELECTRODE',fields:[],note:'CAL — калибровка виртуального измерителя; MEASURE — считывание показания; ± — изменение синтетического сигнала. Реальных целевых pH и реагентов нет.'},
  balance:{series:'BALANCE / MASS',fields:[f('unit','Единицы','',['г','мг'],'г','UNIT: переключает единицы измерения массы.')],commands:['zero','tare'],note:'Модель электронных весов: GROSS — масса с тарой, NET — после вычитания тары.'},
  mixer:{series:'STIRRER / DRIVE',fields:[f('speed','Скорость мешалки','об/мин',range(0,1000,100),0,'RPM: меняет скорость вращения учебной мешалки с инертной жидкостью.',true)],note:'HEAT не используется в этом опыте: нагрев выключен; температура отображается как комнатная.'},
  transferBench:{series:'TRANSFER / DEMO',fields:[],note:'Ручная станция для инертных меток; живой пересев не выполняется.'},
  assayBench:{series:'PLATE / DEMO',fields:[],note:'Ручная станция для модели связывания и сигнала; реальных иммунореагентов нет.'},
  stain:{series:'SLIDE / STAIN',fields:[],note:'Ручная рабочая станция, а не электронный прибор. Кнопки ниже открывают крупный план действий с виртуальным стеклом.'},
  microscope:{series:'OPTICS / FOCUS',fields:[f('objective','Объектив','×',[4,10,40,100],4,'OBJECTIVE: выбирает увеличение объектива; окуляр модели 10×.'),f('focus','Смещение фокуса','мкм',range(-20,20,5),-20,'FOCUS: смещает виртуальную фокальную плоскость; 0 мкм соответствует резкому синтетическому изображению.',true),f('brightness','Освещение','%',range(0,100,10),60,'LIGHT: изменяет яркость подсветки поля зрения.',true)],note:'Увеличение = объектив × окуляр. Фокус и яркость действуют на виртуальное изображение.'},
  autoclave:{series:'STEAM / CHAMBER',fields:[seconds(8)],note:'Температура (°C), избыточное давление (кПа) и блокировка показаны как индикаторы. Рабочие параметры стерилизации скрыты: используется только учебный цикл, без реального нагрева или давления.'},
  burner:{series:'FLAME / DEMO',fields:[],note:'Ручной тепловой источник. Переключатель имитирует световой индикатор; реальное воспламенение и нагрев не моделируются.'},
  hood:{series:'AIR / WORKSPACE',fields:[seconds(6)],note:'AIRFLOW — модель потока, LIGHT — свет, UV — закрытый виртуальный цикл. Время относится только к анимации; интенсивность УФ и реальные режимы не задаются.'},
  incubator:{series:'CHAMBER / OBSERVATION',fields:[seconds(8),profile('view','Режим наблюдения',['Общий вид','Контроль загрязнения'],'VIEW: переключает режим отображения синтетического результата; не изменяет условия роста.')],note:'Условное наблюдение, без рабочих режимов культивирования; °C и влажность являются индикаторами, а не реальными уставками.'},
  pipette:{series:'VOLUME / PIPETTE',fields:[f('volume','Объём','мкл',range(20,200,5),20,'VOLUME: вращайте дозатор или нажимайте +/−; меняется выбранный объём инертной окрашенной воды.',true)],note:'Виртуальная регулируемая микропипетка 20–200 мкл. Кнопка поршня находится на крупном плане.'},
  cycler:{series:'THERMAL / DEMO',fields:[seconds(5),profile('display','Экран',['Температура','Состояние кассеты'],'DISPLAY: переключает вид контрольных показаний.')],note:'Показывает состояние учебного термостенда и комнатную температуру; реальной температурной программы нет.'},
  sequencer:{series:'SEQUENCE / TRACE',fields:[seconds(5),profile('format','Вид данных',['Электрофореграмма','Последовательность'],'VIEW: переключает представление синтетических данных.')],note:'RUN: регистрирует условную электрофореграмму. Реальные реактивы и режимы секвенирования не используются.'},
  reader:{series:'PLATE / ABSORBANCE',fields:[wavelength(500),seconds(4),profile('view','Вид результата',['Лунки','Таблица'],'VIEW: меняет вид результата учебного планшета.')],note:'Выберите длину волны виртуального светового канала; показания оптической плотности A безразмерны.'},
  spectro:{series:'SPECTRUM / OPTICAL',fields:[wavelength(500),profile('readMode','Режим',['A','%T'],'MODE: A — оптическая плотность, %T — пропускание света.')],note:'ZERO/коррекция фона выполняется отдельной кнопкой операции с учебным эталоном.'},
  hplc:{series:'LC / CHROMATOGRAM',fields:[seconds(5),profile('view','Вид данных',['Хроматограмма','Площади пиков'],'VIEW: переключает представление записанных синтетических данных.')],note:'Давление (МПа), поток (мл/мин) и время удерживания (мин) — индикаторы. Реальной подачи растворителя нет; условия разделения не программируются.'},
  analyzer:{series:'ANALYZER / QC',fields:[profile('view','Режим отчёта',['Результаты','Проверка критериев'],'VIEW: переключает форму представления результата, не изменяя исходные данные.')],note:'READ: регистрирует условные аналитические сигналы и формирует учебный отчёт.'},
  centrifuge:{series:'ROTOR / RCF',fields:[f('speed','Скорость ротора','об/мин',range(0,4000,500),0,'RPM: задаёт скорость модели ротора с инертными частицами; RCF рассчитывается для виртуального радиуса 8 см.',true),seconds(7)],note:'RCF (×g) — относительное центробежное ускорение, зависит от скорости и радиуса. Время — длительность игровой анимации.'}
 };
 const controlTips={
  on:'POWER: включает или выключает электронную панель.',
  door:'OPEN/CLOSE: меняет положение крышки или экрана. Во время виртуального цикла заблокировано.',
  fan:'AIRFLOW: переключает индикатор вентилятора виртуального бокса.',
  light:'LIGHT: включает или выключает освещение рабочей зоны.',
  flame:'FLAME: переключает только визуальный индикатор пламени.',
  zero:'ZERO: обнуляет показание пустой модели и сбрасывает тару.',
  tare:'TARE: модель использует пустую эталонную ёмкость для тарирования, затем показывает массу учебного содержимого.',
  stop:'STOP: прерывает только виртуальную анимацию; незавершённый этап не засчитывается.',
  return:'Возвращает виртуальную микропипетку на стойку.'
 };
 const fields=id=>defs[id]?.fields||[];
 const initial=id=>Object.fromEntries(fields(id).map(p=>[p.key,p.initial]));
 const spec=(id,key)=>fields(id).find(p=>p.key===key);
 const format=(p,v)=>String(v)+(p?.unit?' '+p.unit:'');
 const requirements=(a,s,held)=>{
  if(a.tare&&s.tareFor!==held)return {key:'tare',button:'TARE · Тарирование',text:'Нажмите «TARE · Тарирование»: модель автоматически использует пустую эталонную ёмкость и показывает массу без тары.'};
  for(const [key,v] of Object.entries(a.settings||{})){
   const p=spec(a.device,key);if(s.params[key]!==v)return {key:'param:'+key,button:'Настройте: '+p.label,text:'Установите «'+p.label+'» на '+format(p,v)+'. '+(p.rotary?'Поверните ручку или используйте кнопки «+» и «−».':'Используйте переключатель значения.')};
  }
  return null;
 };
 const task=(a)=>Object.entries(a.settings||{}).map(([key,v])=>spec(a.device,key).label+': '+format(spec(a.device,key),v)).join('; ');
 const mass=held=>({sample:[2.345,2.100],mixBottle:[18.642,18.000],spinA:[5.430,5.000],spinB:[5.430,5.000]})[held]||[0,0];
 const massDisplay=(s,held)=>{const [gross,container]=mass(held),mult=s.params.unit==='мг'?1000:1,net=Math.max(0,gross-(s.tareFor===held&&held?container:0));return {gross:(gross*mult).toFixed(mult===1?3:0),net:(net*mult).toFixed(mult===1?3:0),unit:s.params.unit,tarred:!!held&&s.tareFor===held}};
 function indicators(id,s,held){
  let p=s.params, active=s.pending, powered=s.on;
  switch(id){
   case 'phMeter':return [['pH',powered?'ОТКРОЙТЕ ИЗМЕРЕНИЕ':'—'],['CAL','SIM'],['TEMP','22,0 °C']];
   case 'balance':{let m=massDisplay(s,held);return [['NET',powered?m.net+' '+m.unit:'—'],['GROSS',powered?m.gross+' '+m.unit:'—'],['TARE',m.tarred?'АКТИВНА':'НЕТ']]}
   case 'mixer':return [['RPM SET',p.speed+' об/мин'],['RPM ACT',s.pending?p.speed+' об/мин':'0 об/мин'],['HEAT','ВЫКЛ'],['TEMP','22,0 °C']];
   case 'microscope':return [['ОБЪЕКТИВ',p.objective+'×'],['УВЕЛИЧЕНИЕ',p.objective*10+'×'],['ФОКУС',p.focus+' мкм'],['LIGHT',powered?p.brightness+'%':'ВЫКЛ']];
   case 'pipette':return [['VOLUME',p.volume+' мкл']];
   case 'centrifuge':return [['RPM SET',p.speed+' об/мин'],['RCF SET',Math.round(1.118e-5*8*p.speed*p.speed)+' ×g'],['TIME SIM',p.duration+' с'],['ROTOR',active?'ВРАЩЕНИЕ (SIM)':'СТОП']];
   case 'autoclave':return [['TEMP',active?'SIM':'22,0 °C'],['PRESSURE',active?'SIM':'0 кПа (изб.)'],['TIME SIM',p.duration+' с'],['LOCK',active?'ЗАБЛОКИРОВАНО':'СВОБОДНО']];
   case 'hood':return [['AIRFLOW',s.fan?'ВКЛ':'ВЫКЛ'],['LIGHT',s.light?'ВКЛ':'ВЫКЛ'],['UV',active?.uv?'SIM ВКЛ':'ВЫКЛ'],['TIME SIM',p.duration+' с']];
   case 'incubator':return [['TEMP','22,0 °C (фон)'],['RH','— %'],['TIME SIM',p.duration+' с'],['VIEW',p.view]];
   case 'cycler':return p.display==='Температура'?[['BLOCK TEMP','22,0 °C (фон)'],['PROGRAM','ДЕМО']]:[['СОСУД',held==='dnaSample'?'В РУКЕ':s.readout||'НЕТ']];
   case 'sequencer':return [['RUN',active?'СЧИТЫВАНИЕ':'ОЖИДАНИЕ'],['TIME SIM',p.duration+' с'],['VIEW',p.format]];
   case 'reader':return [['λ',p.wavelength+' нм'],['MODE','A'],['TIME SIM',p.duration+' с']];
   case 'spectro':return [['λ',p.wavelength+' нм'],['MODE',p.readMode],['СИГНАЛ',s.result?(p.readMode==='A'?'0,600 A':'25,1 %T'):'—']];
   case 'hplc':return [['FLOW','0,00 мл/мин (нет подачи)'],['PRESSURE','0,00 МПа'],['TIME SIM',p.duration+' с']];
   case 'analyzer':return [['VIEW',p.view],['REPORT',s.result?'ГОТОВ':'—']];
   case 'burner':return [['FLAME',s.flame?'SIM ВКЛ':'ВЫКЛ']];
   case 'dnaBench':return [['ПРОБА','S-01 · SIM']];
   case 'plantBench':return [['МАТЕРИАЛ','P-01 · SIM']];
   case 'transferBench':return [['СТОЛ','УЧЕБНЫЕ МЕТКИ']];
   case 'assayBench':return [['ПЛАНШЕТ','СИНТЕТИЧЕСКИЙ']];
   case 'stain':return [['СТЕКЛО',held==='slide'?'В РУКЕ':'—']];
   default:return [];
  }
 }
 return {defs,fields,initial,spec,format,requirements,task,massDisplay,indicators,controlTips};
})();
