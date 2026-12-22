// Detailed instrument/readout view, complementing the orbitable three-dimensional scene.
function extraScene(type,s,tag){
 backdrop();const m=s.model, pick=s.sample??m.measured;
 const title=(t,sub)=>{txt(t,500,38,24,'#e1f3e9',750,'center');txt(sub,500,70,15,'#a5c5bf',500,'center')};
 const panel=(x,y,w,h)=>rr(x,y,w,h,15,'#102d38ba','#87aca380',2);
 const screen=(x,y,w,h,t,sub)=>{rr(x,y,w,h,12,'#0a2029','#789e92',3);txt(t,x+w/2,y+h*.42,35,'#a6efc7',750,'center');if(sub)txt(sub,x+w/2,y+h*.78,14,'#8bb5b0',550,'center')};
 const sampleCard=(x,y,w,h,label,value,selected)=>{rr(x,y,w,h,14,selected?'#2b6658':'#183941',selected?'#a3e7c1':'#789e9259',selected?3:1);txt(label,x+w/2,y+30,19,'#d8eee4',650,'center');txt(value,x+w/2,y+h/2+12,31,'#b9efc9',750,'center')};
 const temp=m.temp??15,activity=t=>Math.max(0,Math.round(100*Math.exp(-Math.pow((t-40)/(t<40?25:14),2))));
 if(type==='enzyme'){
 title('Активность условного фермента','Синтетическая температурная кривая');panel(48,110,584,420);const X=101,Y=475,w=480,h=310;line(X,Y,X+w,Y,'#9ab8b2',2);line(X,Y,X,Y-h,'#9ab8b2',2);for(let i=0;i<=4;i++){let y=Y-i*h/4;line(X,y,X+w,y,'#94b4a328',1);txt(String(i*25),X-14,y,14,'#bdd6ce',550,'right')}for(let i=0;i<=4;i++)txt(String(i*20),X+i*w/4,Y+22,14,'#bdd6ce',550,'center');txt('Температура, °C',X+w/2,Y+42,14,'#acc8c2',600,'center');txt('Активность, %',X+5,141,14,'#c5e0d5',650);
 c.beginPath();for(let t=0;t<=80;t++){let x=X+t*w/80,y=Y-activity(t)*h/100;if(t===0)c.moveTo(x,y);else c.lineTo(x,y)}c.strokeStyle='#8ee1b8';c.lineWidth=4;c.stroke();let px=X+temp*w/80,py=Y-activity(temp)*h/100;line(px,py,px,Y,'#e9c66b',2);ell(px,py,9,9,'#f6d682','#fff2c5',2);
 panel(663,110,287,420);screen(690,145,233,110,temp+' °C','Температура');screen(690,277,233,110,activity(temp)+'%','Активность');txt('Максимум модели',806,450,17,'#b8d4cd',600,'center');txt('Не универсальный оптимум',806,480,15,'#88ada7',500,'center');tag('Температура',temp+' °C');tag('Активность',activity(temp)+'%');
 }
 if(type==='ph'){
 title('pH-метр','Выберите пробу для виртуального измерения');panel(70,105,860,430);
 for(let i=0;i<3;i++){let x=140+i*225;let label=['A','B','C'][i];tube(x,237,90,205,.62,['#61b4bb','#e4ad4f','#9574cc'][i],label);if(pick===i)ell(x+45,463,65,10,null,'#a7efd0',4)}
 rr(758,153,125,261,18,grad(758,153,883,414,[[0,'#dbe9e0'],[1,'#7ca39a']]),'#cde8d8',3);screen(771,176,99,86,pick===null||pick===undefined?'—':String([7,4,10][pick]),'pH');rr(805,271,32,126,10,'#edf3e9','#8fafa3');line(821,397,821,475,'#bfe6d7',5);txt('Датчик',821,498,14,'#b7d4cc',600,'center');tag('Проба',pick===null||pick===undefined?'—':['A','B','C'][pick]);tag('pH',pick===null||pick===undefined?'—':[7,4,10][pick]);tag('Модель','25 °C');
 }
 if(type==='spectro'){
 title('Спектрофотометр','Условные измерения поглощения');shadow(()=>rr(70,135,585,365,28,grad(70,135,655,500,[[0,'#edf4ec'],[.5,'#b2c6c0'],[1,'#6d8f87']]),'#cbded0',3));
 rr(105,177,310,166,17,'#20464c','#a9c6b9',3);screen(125,202,270,115,pick===null||pick===undefined?'—':pick===0?'0,00':pick===1?'0,60':'—','Оптическое поглощение A');rr(450,182,160,160,12,'#254b51','#d0e1d2',3);rr(477,203,107,105,10,'#0c2d35','#75978d');rr(512,217,36,74,4,pick===1?'#cf7844':'#d0ece28c','#b1d2c5',2);rr(110,390,500,62,10,'#cadaCF','#94b4a5');txt('BIO • SPECTRO',360,420,19,'#426d61',800,'center');
 for(let i=0;i<2;i++){let x=741+i*103;rr(x,210,60,190,5,'#dceee055','#afd0c8',2);rr(x+4,280,52,115,4,i?'#df8650':'#9ecfcb45');txt(i?'Образец':'Холостой',x+30,425,15,'#cce6da',650,'center')}
 tag('Поглощение',pick===0?'0,00':pick===1?'0,60':'—');tag('Эталон',m.measured===0||s.step>0?'учтён':'ожидание');
 }
 if(type==='reactor'){
 title('Биореактор','Демонстрационная модель мониторинга');panel(68,105,547,430);ell(332,482,159,18,'#061b2180');rr(198,170,268,292,59,grad(198,0,466,0,[[0,'#a4c8bf66'],[.5,'#dae8d741'],[1,'#a4c8bf88']]),'#bcdbd0',4);c.save();pathRound(201,173,262,286,56);c.clip();c.fillStyle=grad(201,0,463,0,[[0,'#669e8a'],[.5,'#c2d9a8'],[1,'#508779']]);c.fillRect(200,282,268,181);ell(332,282,132,18,'#c2dbac','#d4e6bc');c.restore();rr(174,143,316,48,22,'#ccdcd3','#789f93',3);rr(289,99,86,62,14,'#457b77','#b4d6c8',2);line(332,157,332,410,'#d5ebe0',14);rr(251,354,162,15,5,'#395b5e');rr(278,400,108,14,5,'#395b5e');line(450,198,450,295,'#87d8cb',4);line(578,126,450,198,'#87d8cb',4);
 panel(642,105,305,430);txt('Панель оператора',795,140,20,'#cfe2d9',700,'center');
 for(let [i,t] of ['Датчик A','Датчик B','Датчик C'].entries()){rr(668,174+i*93,253,74,10,'#0e2933','#6a8f85');txt(t,683,196+i*93,15,'#a8c7bc',600);txt(m.monitor?(i===2?'⚠ Требует проверки':'Норма'):'Ожидание',683,225+i*93,16,m.monitor&&i===2?'#f3c277':'#9aeac1',750)}txt('Все данные условные',795,492,14,'#a5c8bc',500,'center');tag('Мониторинг',m.monitor?'выполнен':'ожидание');tag('Состояние',m.monitor?'требует проверки':'модель готова');
 }
 if(type==='capsule'){
 title('Микроинкапсуляция','Сравнение условной сохранности');for(let i=0;i<2;i++){let x=88+i*445;panel(x,106,380,428);txt(i?'Капсулированные':'Свободные частицы',x+190,139,20,'#d2e9e0',650,'center');let percent=m.stress?[35,80][i]:100;let rng=seeded(44+i);for(let j=0;j<20;j++){let xx=x+46+(j%5)*71,yy=199+Math.floor(j/5)*62;const live=j<Math.round(percent/5);if(i)ell(xx,yy,22,22,live?'#6dc6ad38':'#6d777733',live?'#a1e8d2':'#7c9290',2);ell(xx,yy,8,8,live?'#a9e5b6':'#81908a');if(i&&live)ell(xx-5,yy-6,3,3,'#e9fff0')}txt(percent+'%',x+190,462,42,'#b2efc2',750,'center');txt('Сохранность (модель)',x+190,500,14,'#b8d2ca',500,'center')}tag('Свободные',m.stress?'35%':'100%');tag('Капсулированные',m.stress?'80%':'100%');
 }
 if(type==='quality'){
 title('Контроль качества','Спецификация: X = 90–110; Y не более 5 усл. ед.');let values=[[95,7],[102,3],[116,2]];for(let i=0;i<3;i++){let x=74+i*294;panel(x,125,264,370);rr(x+30,161,204,41,8,pick===i?'#3f8c71':'#234d51',pick===i?'#a6ebcd':'#6e9690');txt('Партия '+['A','B','C'][i],x+132,180,21,'#e1f2e9',650,'center');screen(x+23,221,218,93,'X = '+values[i][0],'условные единицы');screen(x+23,333,218,93,'Y = '+values[i][1],'условные единицы');txt(pick===i?'Выбрана':'Образец',x+132,461,15,'#accfc1',600,'center')}tag('X','90–110');tag('Y','≤ 5');tag('Партия',pick===null||pick===undefined?'—':['A','B','C'][pick]);
 }
 if(type==='cell'){
 title('Растительная клетка','Схематичная модель органелл');rr(120,103,760,421,51,'#5b9e6a','#b9e3ac',12);rr(143,126,714,375,44,'#bcdab0','#71a17a',4);rr(365,165,451,259,68,'#a4cce0','#e3f6e8',4);ell(283,310,99,90,'#8a71ad','#c9b7e6',5);ell(270,294,22,22,'#5d4b8c','#ab94ce',2);for(let i=0;i<6;i++){let x=207+(i%3)*273,y=i<3?183:451;ell(x,y,52,22,'#4e9555','#d2eac0',3);for(let j=0;j<5;j++)line(x-25+j*12,y-10,x-25+j*12,y+10,'#285f44',3)}let labs=[['Ядро',283,310],['Хлоропласт',207,183],['Вакуоль',588,294]];for(let [i,[t,x,y]] of labs.entries()){if(pick===i)ell(x,y,i===0?105:i===1?57:135,i===0?96:i===1?27:89,null,'#f5d880',4);rr(x-74,y-14,148,28,6,'#14383aa9');txt(t,x,y,15,'#edf7ee',700,'center')}tag('Модель','растительная клетка');tag('Объект',pick===null||pick===undefined?'—':labs[pick][0]);
 }
 if(type==='mitosis'){
 title(m.anaphase?'Анафаза':'Метафаза','Условная модель хромосом');ell(500,319,359,217,'#87abbf40','#aad6d6',5);ell(219,319,25,25,'#79c6be','#d8f0df',3);ell(781,319,25,25,'#79c6be','#d8f0df',3);for(let i=0;i<5;i++){let y=201+i*56;for(let pol of [219,781]){line(pol,319,m.anaphase?(pol===219?378:622):500,y,'#8fc2b869',1.5)}if(m.anaphase){for(let [x,d] of [[376,-1],[624,1]]){line(x,y,x+22*d,y-22,'#caa7ef',10);line(x,y,x+22*d,y+22,'#caa7ef',10)}}else{line(479,y-24,521,y+24,'#caa7ef',11);line(521,y-24,479,y+24,'#caa7ef',11)}}txt(m.anaphase?'Сестринские хроматиды расходятся':'Хромосомы расположены по экватору',500,580,19,'#d2e8df',600,'center');tag('Стадия',m.anaphase?'Анафаза':'Метафаза');
 }
 if(type==='osmosis'){
 title('Осмос','Модель животной клетки');const media=['Изотоническая','Гипотоническая','Гипертоническая'];let chosen=pick??0;for(let i=0;i<3;i++){let x=70+i*296;panel(x,126,266,365);txt(media[i],x+133,160,18,'#d0e8e1',700,'center');let rradius=[67,92,48][i];ell(x+133,306,rradius,rradius,i===1?'#a5d5e186':'#a5d5e154',i===chosen?'#f4d58a':'#9bd6ce',i===chosen?4:2);ell(x+133,306,rradius*.27,rradius*.27,'#8b7aab','#d0b9e2',2);for(let j=0;j<10;j++){let a=j*Math.PI/5,dist=rradius+27;let xx=x+133+Math.cos(a)*dist,yy=306+Math.sin(a)*dist;ell(xx,yy,3.5,3.5,'#7fcde8');if(i!==0){let k=i===1?-1:1;line(xx,yy,xx+Math.cos(a)*k*13,yy+Math.sin(a)*k*13,'#9ee9df',2)}}txt(['Объём стабильный','Объём растёт','Объём снижается'][i],x+133,456,15,'#bed6cf',600,'center')}tag('Среда',media[chosen]);tag('Объём',['стабильный','увеличился','уменьшился'][chosen]);
 }
}
