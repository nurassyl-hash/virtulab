/* Original perspective-rendered three-dimensional lab bench. Geometry lives in
   world coordinates; the camera can orbit and zoom without external assets. */
const Lab3D=(()=>{
 const W=1000,H=620,canvas=document.getElementById('lab3d'),g=canvas.getContext('2d');
 let az=.53,el=.63,dist=13.0,faces=[],marks=[],hit=[],ctx=null,model=null,selected='',drag=null,frame=0,animStart=0,animT=1,lastSignature='';
 const V=(x,y,z)=>[x,y,z],sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),norm=a=>mul(a,1/(len(a)||1)),avg=a=>a.reduce((p,v)=>add(p,mul(v,1/a.length)),[0,0,0]);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const C={steel:'#b9cbcc',white:'#edf3e9',mint:'#74bdac',navy:'#213e48',dark:'#193039',teal:'#34887e',violet:'#9d7ec9',blue:'#82bdcc',gold:'#e7c47c',green:'#68ac72',glass:'#8abbb9'};
 const look=[0,.90,0],light=norm([-4,8,5]);let eye,right,up,forward;
 // A software depth buffer gives correct per-pixel visibility as the camera orbits.
 const rasterCanvas=document.createElement('canvas');rasterCanvas.width=W;rasterCanvas.height=H;
 const rasterCtx=rasterCanvas.getContext('2d');const image=rasterCtx.createImageData(W,H),pixels=new Uint32Array(image.data.buffer),depthBuffer=new Float32Array(W*H);
 function color(c,intensity){let v=c.replace('#','');if(v.length===3)v=v.split('').map(x=>x+x).join('');let n=parseInt(v,16),r=(n>>16)&255,gg=(n>>8)&255,b=n&255;let q=x=>clamp(Math.round(x*intensity),0,255);return (0xff000000|(q(b)<<16)|(q(gg)<<8)|q(r))>>>0}
 function triangle(a,b,c,rgba){
   let x0=a[0],y0=a[1],x1=b[0],y1=b[1],x2=c[0],y2=c[1],area=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);if(Math.abs(area)<.001)return;
   let loX=Math.max(0,Math.floor(Math.min(x0,x1,x2))),hiX=Math.min(W-1,Math.ceil(Math.max(x0,x1,x2))),loY=Math.max(0,Math.floor(Math.min(y0,y1,y2))),hiY=Math.min(H-1,Math.ceil(Math.max(y0,y1,y2)));
   if(loX>hiX||loY>hiY)return;
   let iz0=1/a[2],iz1=1/b[2],iz2=1/c[2],inv=1/area;
   let dax=(y1-y2)*inv,day=(x2-x1)*inv,dbx=(y2-y0)*inv,dby=(x0-x2)*inv;
   let aa=((x2-x1)*(loY+.5-y1)-(y2-y1)*(loX+.5-x1))*inv,bb=((x0-x2)*(loY+.5-y2)-(y0-y2)*(loX+.5-x2))*inv;
   for(let y=loY;y<=hiY;y++){let u=aa,v=bb,idx=y*W+loX;for(let x=loX;x<=hiX;x++,idx++,u+=dax,v+=dbx){let w=1-u-v;if(u>=-.0001&&v>=-.0001&&w>=-.0001){let z=u*iz0+v*iz1+w*iz2;if(z>depthBuffer[idx]){depthBuffer[idx]=z;pixels[idx]=rgba}}}aa+=day;bb+=dby}
 }
 function rasterize(){pixels.fill(0);depthBuffer.fill(0);for(let f of faces){if(dot(f.n,sub(eye,f.mid))<-.001)continue;let pp=f.v.map(proj);if(pp.some(x=>!x))continue;let rgba=color(f.c,.57+.51*Math.max(0,dot(f.n,light))+.08*Math.max(0,dot(f.n,[0,0,1])));for(let i=1;i<pp.length-1;i++)triangle(pp[0],pp[i],pp[i+1],rgba)}rasterCtx.putImageData(image,0,0);g.drawImage(rasterCanvas,0,0)}
 function proj(p){let d=sub(p,eye),z=dot(d,forward),f=820;if(z<=.1)return null;return [W/2+dot(d,right)*f/z,H/2-dot(d,up)*f/z,z,f/z]}
 function poly(v,col,center,edge=false){let n=norm(cross(sub(v[1],v[0]),sub(v[2],v[0]))),mid=avg(v);if(center&&dot(n,sub(mid,center))<0)n=mul(n,-1);faces.push({v,c:col,n,mid,edge})}
 function box(x,y,z,w,h,d,col,rot=0){let pts=[];for(let a of [-1,1])for(let b of [-1,1])for(let cc of [-1,1]){let xx=a*w/2,zz=cc*d/2;pts.push([x+xx*Math.cos(rot)+zz*Math.sin(rot),y+b*h/2,z-xx*Math.sin(rot)+zz*Math.cos(rot)])}
 const ids=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];for(let f of ids)poly(f.map(i=>pts[i]),col,[x,y,z],true)}
 function cylinder(a,b,r,col,segments=18,r2=r){const axis=norm(sub(b,a));let u=norm(cross(axis,Math.abs(axis[1])>.92?[1,0,0]:[0,1,0])),v=cross(axis,u),rings=[[],[]],mid=mul(add(a,b),.5);for(let i=0;i<segments;i++){let angle=i*Math.PI*2/segments,dir=add(mul(u,Math.cos(angle)),mul(v,Math.sin(angle)));rings[0].push(add(a,mul(dir,r)));rings[1].push(add(b,mul(dir,r2)))}
 for(let i=0;i<segments;i++){let j=(i+1)%segments;poly([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],col,mid)}
 poly(rings[0],col,mid);poly([...rings[1]].reverse(),col,mid)}
 const cyl=(x,y,z,r,h,col,segments=20,r2=r)=>cylinder([x,y-h/2,z],[x,y+h/2,z],r,col,segments,r2);
 function sphere(x,y,z,rx,ry,rz,col,detail=12){let pts=[],rows=8;for(let k=0;k<=rows;k++){let th=Math.PI*k/rows;let ring=[];for(let i=0;i<detail;i++){let p=i*Math.PI*2/detail;ring.push([x+rx*Math.sin(th)*Math.cos(p),y+ry*Math.cos(th),z+rz*Math.sin(th)*Math.sin(p)])}pts.push(ring)}for(let k=0;k<rows;k++)for(let i=0;i<detail;i++){let j=(i+1)%detail;let f=k===0?[pts[k][i],pts[k+1][j],pts[k+1][i]]:k===rows-1?[pts[k][i],pts[k][j],pts[k+1][i]]:[pts[k][i],pts[k][j],pts[k+1][j],pts[k+1][i]];poly(f,col,[x,y,z])}}
 function rod(a,b,r,col){cylinder(a,b,r,col,10)}
 function mark(pos,label,action=null,rad=25,kind='label'){marks.push({pos,label,action,rad,kind})}
 function read(pos,label){mark(pos,label,null,0,'read')}
 function outlineRing(x,y,z,r,col){for(let i=0;i<32;i++){let a=i*Math.PI/16,b=(i+1)*Math.PI/16;rod([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],.035,col)}}
 function bench(){box(0,-.36,0,9.8,.72,5.35,'#33575b');box(0,.10,0,10.1,.20,5.62,'#d5e2d9');box(0,-.56,0,9.8,.18,5.4,'#192f38');for(let x of [-3.48,0,3.48]){box(x,-.35,2.69,3.15,.48,.085,'#759b97');box(x,-.28,2.77,.62,.07,.09,'#cedcd4')}box(0,-.77,0,10.25,.16,5.75,'#496f71');}
 function display(x,y,z,w,h,caption,value){box(x,y,z,w,h,.12,C.dark);box(x,y,z+.071,w*.91,h*.79,.02,'#29545c');read([x,y+.02,z+.15],caption?caption+' • '+value:value)}
 function tube3(x,z,col,level=.65,y=.22){cyl(x,y+.11,z,.29,.21,'#b0c4bd',20);let fill=1.30*level;if(fill>0)cyl(x,y+.06+fill/2,z,.27,fill,col,20);const empty=1.38-fill;if(empty>0)cyl(x,y+.06+fill+empty/2,z,.27,empty,'#b5d0ca',20);cyl(x,y+1.43,z,.32,.12,'#d9e9df',20);cyl(x,y+1.50,z,.255,.05,'#344f57',20);if(level>0)cyl(x,y+.83*level+.03,z,.252,.035,col,20);}
 function vial(x,z,col,y=.22){cyl(x,y+.38,z,.24,.7,col,14);cyl(x,y+.77,z,.25,.12,C.white,14);for(let i=0;i<3;i++)box(x+.245,y+.28+i*.16,z,.025,.032,.18,'#e7eee1')}
 function dish(x,z,r,col,y=.22){cyl(x,y+.07,z,r+.09,.14,'#bed4c7',36);cyl(x,y+.15,z,r,.09,col,36);outlineRing(x,y+.24,z,r+.035,'#d7eee0')}
 function scope(s,gram){
 const x=-2.65,z=.2;box(x,.35,z,2.30,.32,1.58,C.white);box(x,.59,z,.85,.28,.74,C.dark);
 rod([x-.55,.62,z],[x-.66,2.08,z],.23,C.white);rod([x-.66,2.08,z],[x+.45,2.62,z],.29,C.white);box(x+.25,2.59,z,.77,.52,.65,C.white);
 cylinder([x+.13,2.81,z],[x-.26,3.34,z],.23,C.navy,18);cylinder([x-.26,3.34,z],[x-.36,3.48,z],.3,C.dark,18);
 cyl(x+.45,2.15,z,.45,.16,C.dark);for(let i=0;i<3;i++){let xx=x+.45+Math.cos(i*2.094)*.29,zz=z+Math.sin(i*2.094)*.28;cyl(xx,1.87,zz,.11,.52,C.steel,12);cyl(xx,1.75,zz,.118,.075,[C.gold,C.teal,C.blue][i],12)}
 box(x+.35,1.33,z,1.64,.12,1.32,C.navy);box(x+.34,1.41,z,.94,.035,.48,'#c6ece2');cylinder([x-.91,1.28,z],[x-1.12,1.28,z],.26,C.dark,20);cylinder([x-1.12,1.28,z],[x-1.18,1.28,z],.19,C.steel,20);
 mark([x+.45,2.32,z],'Микроскоп',()=>inspect('Микроскоп • шторка, объектив и предметный столик'));
 mark([x-1.15,1.3,z],'Регулятор фокуса',()=>inspect('Настройте фокус ползунком в протоколе'));
 let xx=2.25,zz=.1;dish(xx,zz,1.65,'#d6d5b3');let random=rng(gram?(s.step===0?99:115):56),blur=!gram&&Math.abs(s.focus-68)>8;
 for(let i=0;i<40;i++){let a=random()*6.28,r=Math.sqrt(random())*1.42,px=xx+r*Math.cos(a),pz=zz+r*Math.sin(a),col=gram?s.step===0?'#7357a1':'#c1779b':blur?'#a79eb5':'#79628c';if(gram&&s.step===0){for(let j=0;j<3;j++)sphere(px+(j-1)*.075,.44,pz+Math.sin(j)*.05,.055,.046,.055,col,7)}else{let v=random()*6.28;rod([px-Math.cos(v)*.095,.42,pz-Math.sin(v)*.095],[px+Math.cos(v)*.095,.42,pz+Math.sin(v)*.095],blur?.045:.055,col)}}
 mark([xx,.59,zz-1.1],gram?'Препарат '+(s.step===0?'A':'B'):'Поле зрения • '+s.objective+'×',()=>inspect('Для точной морфологии переключитесь на 2D. Фокус: '+s.focus+'%'));
 }
 function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
 function count(s){
 let x=0,z=0;dish(x,z,2.13,'#d8b779');box(-3.3,.28,-1.15,.83,.12,1.6,C.navy);box(-3.3,.49,-1.2,.72,.37,1.46,C.white);read([-3.3,.76,-1.2],'Отмечено: '+s.selected.size);
 for(let i=0;i<colonies.length;i++){let o=colonies[i],px=(o.x-500)/98,pz=(o.y-300)/98,r=o.r/99;let col=s.selected.has(i)?'#55bb8d':i%4===0?'#dbe3ae':'#f6e7b9';sphere(px,.43,pz,r,.06+r*.19,r,col,8);if(s.selected.has(i))outlineRing(px,.45,pz,r+.04,'#27845d');mark([px,.48,pz],s.selected.has(i)?String([...s.selected].indexOf(i)+1):'',()=>toggleColony(i),Math.max(23,r*95),'spot')}
 mark([0,.43,-2.16],'Чашка Петри • A-01',()=>inspect('Нажмите на отдельные колонии для подсчёта'))
 }
 function pipette(s){let x=-2.75,z=.1;box(x,.31,z,1.45,.22,1.45,C.navy);cyl(x,1.83,z,.36,2.55,C.white,18,.32);cyl(x,3.21,z,.25,.32,C.teal,18);box(x,2.45,z+.335,.52,.55,.09,C.dark);read([x,2.45,z+.44],s.volume+' мкл');cyl(x,.61,z,.15,.35,C.steel,16);cyl(x,.32,z,.075,.5,'#c3e1d7',14,.14);if(s.transfer===1)cyl(x,.33,z,.052,.25,C.blue,12);mark([x,3.46,z],'Дозатор P200',()=>inspect('Объём '+s.volume+' мкл. Управление дозатором — в протоколе'));
 tube3(.1,0,'#47a9c1',s.transfer>=1?.47:.74);tube3(2.65,0,s.transfer===2?'#47a9c1':'#bfd5c9',s.transfer===2?.2:0);
 mark([.1,1.95,0],'Исходный раствор',()=>{if(current.id==='pipette'&&state.step===2&&!state.answered&&state.transfer===0){state.transfer=1;renderTask();renderScene()}else inspect('Пробирка с условной окрашенной водой')});
 mark([2.65,1.95,0],'Пробирка B',()=>{if(current.id==='pipette'&&state.step===2&&!state.answered){if(state.transfer===1){state.transfer=2;validate(true)}else validate(false,'Сначала наберите жидкость.')}else inspect('Приёмная пробирка')});
 }
 function dna3(x,y,z,k=1){for(let i=0;i<8;i++){let xx=x+(i-3.5)*.15*k,q=Math.sin(i*.92)*.14*k;let a=[xx,y+q,z+.08*k],b=[xx,y-q,z-.08*k];sphere(...a,.055*k,.055*k,.055*k,C.mint,7);sphere(...b,.055*k,.055*k,.055*k,C.blue,7);rod(a,b,.022*k,'#b5d6ce');if(i){let px=x+(i-4.5)*.15*k,pq=Math.sin((i-1)*.92)*.14*k;rod([px,y+pq,z+.08*k],a,.025*k,C.mint);rod([px,y-pq,z-.08*k],b,.025*k,C.blue)}}}
 function pcr(s){let x=-2.25,z=0;box(x,.53,z,3.1,.65,2.8,C.white);box(x,.92,z,2.75,.16,2.42,C.dark);for(let i=0;i<6;i++)for(let j=0;j<4;j++){let xx=x+(i-2.5)*.4,zz=z+(j-1.5)*.45;cyl(xx,1.04,zz,.14,.07,(j===0&&i<s.copies)?C.mint:C.navy,14)}
 box(x,1.7,z-1.15,2.76,1.54,.19,C.white);display(x,1.77,z-1.01,2.39,.90,'Цикл '+s.cycles+'/3','Копии '+s.copies);mark([x,2.65,z-1.14],'Термоциклер',()=>{if(current.id==='pcr'&&state.step===2&&state.cycles<3&&!state.answered){state.cycles++;state.copies=2**state.cycles;renderTask();renderScene()}else inspect('Учебная модель ПЦР: '+s.copies+' копий')});
 box(2.15,.30,0,3.3,.18,3.1,'#41686a');for(let i=0;i<s.copies;i++){let row=Math.floor(i/2),col=i%2;dna3(2.15+(s.copies===1?0:(col-.5)*1.53),.63, s.copies===1?0:(row-(Math.ceil(s.copies/2)-1)/2)*.67,.9)}read([2.15,1.13,-1.6],'Условные копии: '+s.copies);
 }
 function gel(s){box(0,.35,0,6.4,.3,4.45,C.steel);box(0,.59,0,6.12,.22,4.18,C.dark);box(0,.73,0,5.73,.04,3.78,'#254d65');box(0,.79,-1.79,5.55,.06,.16,'#294050');box(0,.79,1.79,5.55,.06,.16,'#c26052');read([0,.92,-2.05],'− Катод');read([0,.92,2.05],'+ Анод');for(let i=0;i<4;i++){let x=(i-1.5)*1.32;box(x,.8,-1.47,.91,.035,.20,'#122c39');if(s.lane===i)box(x,.78,.05,1.18,.035,3.35,'#3d7775');for(let z of i===0?[-.72,.18,1.13]:i===1?[.18]:i===2?[1.13]:[])box(x,.84,z,.98,.07,.12,'#c6f6dc');mark([x,.94,-1.42],['M','A','B','N'][i],()=>{if(state.step===1)selectLane(i);else inspect('Дорожка '+['M','A','B','N'][i])},37);mark([x,.86,.30],'',()=>selectLane(i),46,'spot')}read([-3.05,1.02,-.72],'1000');read([-3.05,1.02,.18],'500');read([-3.05,1.02,1.13],'200');
 }
 function enzyme(s){let t=s.model.temp??15,a=Math.round(100*Math.exp(-Math.pow((t-40)/(t<40?25:14),2)));box(-2.4,.45,0,2.9,.48,2.1,C.steel);box(-2.4,.81,0,2.55,.18,1.74,C.navy);for(let i=0;i<5;i++)vial(-3.4+i*.5,-.2,['#81b5be','#a7d3ad','#e3c67f','#e1a171','#b78373'][i],.87);mark([-2.4,1.94,-.3],'Образцы фермента',()=>inspect('Учебные образцы • меняйте температуру в протоколе'));
 box(1.9,1.62,-.55,3.1,2.82,.23,C.dark);box(1.9,1.62,-.41,2.83,2.46,.06,'#315c63');for(let i=0;i<9;i++){let v=Math.exp(-Math.pow((i*10-40)/(i*10<40?25:14),2));box(.76+i*.285,.51+v*.97,-.32,.17,v*1.94,.08,i===Math.round(t/10)?C.gold:C.mint)}read([1.9,3.17,-.55],'Температура '+t+' °C');read([1.9,1.0,.2],'Активность '+a+'%');mark([1.9,3.42,-.55],'Анализатор',()=>inspect('Активность '+a+'% при '+t+' °C'));
 }
 function ph(s){let pick=s.sample??s.model.measured;for(let i=0;i<3;i++){let x=-3.35+i*1.63;tube3(x,0,['#70c4bd','#dbb066','#9b86be'][i],.65);if(pick===i)outlineRing(x,.28,0,.43,C.gold);mark([x,1.97,0],'Образец '+['A','B','C'][i],()=>selectSample(i))}box(2.95,.67,-.2,1.68,.9,1.45,C.white);display(2.95,1.2,.2,1.55,.65,'pH',pick==null?'—':[7,4,10][pick]);rod([2.93,1.58,-.35],[2.93,2.50,-.35],.1,C.steel);rod([2.93,2.50,-.35],[2.15,2.50,-.35],.08,C.steel);rod([2.15,2.50,-.35],[2.15,.8,-.35],.06,C.mint);mark([2.95,2.75,-.35],'pH-метр',()=>inspect('Измеряем pH условного раствора'));
 }
 function spectro(s){let pick=s.sample??s.model.measured;box(-1.75,.71,0,4.25,1.02,2.5,C.white);box(-1.75,1.25,0,4.1,.12,2.35,C.steel);box(-.52,1.35,-.2,1.3,.1,1.4,C.dark);box(-.52,1.73,-.85,1.32,.70,.1,C.white);display(-2.8,1.61,.72,1.96,.78,'A',pick==null?'—':pick===0?'0,00':pick===1?'0,60':'—');mark([-1.75,2.12,0],'Спектрофотометр',()=>inspect('Поглощение — условное значение'));for(let i=0;i<2;i++){let x=1.5+i*1.48;box(x,.89,0,.43,1.28,.43,i?'#df9466':'#c5dcd6');box(x,.35,0,.46,.08,.46,C.steel);if(pick===i)outlineRing(x,.26,0,.46,C.gold);mark([x,1.72,0],i?'Образец':'Холостая кювета',()=>selectSample(i))}
 }
 function reactor(s){let x=-1.25,z=.0;for(let xx of [x-.69,x+.69])for(let zz of [-.65,.65])rod([xx,.23,zz],[xx,.80,zz],.09,C.steel);cyl(x,.84,z,1.22,.19,'#8eb8ae',28);cyl(x,1.06,z,1.12,.44,'#9fc8a0',28);
 // Cut-away vessel wall, intentionally open at the front to expose the impeller.
 for(let j=0;j<20;j++){let a=Math.PI+j*Math.PI/20,b=Math.PI+(j+1)*Math.PI/20;const p=[x+1.20*Math.cos(a),.86,z+1.20*Math.sin(a)],q=[x+1.20*Math.cos(b),.86,z+1.20*Math.sin(b)],u=[p[0],2.58,p[2]],v=[q[0],2.58,q[2]];poly([p,q,v,u],'#9bbfb8',[x,1.7,z]);poly([u,v,q,p],'#b4d4c9',null)}
 cyl(x,2.64,z,1.3,.20,C.steel,28);cyl(x,3.04,z,.45,.65,C.teal,20);cyl(x,3.42,z,.25,.11,C.dark,20);rod([x,2.64,z],[x,1.05,z],.08,C.steel);for(let t of [1.20,1.62])box(x,t,z,1.45,.09,.14,C.navy,s.model.monitor?.2+animT*Math.PI*3:.2);rod([x+.9,2.72,z],[x+1.75,3.25,z],.075,C.steel);rod([x+1.75,3.25,z],[x+1.75,1.5,z],.075,C.steel);outlineRing(x,2.62,z,1.28,'#dcece0');mark([x,1.68,z+.75],'Мешалка',()=>inspect('Демонстрационное сечение с мешалкой'));outlineRing(x,.77,z,1.20,'#dcece0');mark([x,3.66,z],'Биореактор • сечение',()=>inspect('Реактор: модель мешалки и датчиков'));
 box(2.58,1.12,-.12,2.50,1.74,1.77,C.white);display(2.58,1.42,.82,2.17,.8,'Мониторинг',s.model.monitor?'Проверка C':'Готов');for(let i=0;i<3;i++)sphere(2.1+i*.48,.77,.82,.12,.12,.12,s.model.monitor&&i===2?C.gold:C.mint,10);mark([2.58,2.2,.3],'Панель управления',()=>{if(current.steps[state.step].kind==='modelAction')runModel('monitor');else inspect('Виртуальные датчики')})
 }
 function capsule(s){for(let i=0;i<2;i++){let x=-2.2+i*4.4;dish(x,0,1.69,i?'#99c9b7':'#aabdac');let pct=s.model.stress?[35,80][i]:100;for(let j=0;j<20;j++){let xx=x+((j%5)-2)*.52,zz=(Math.floor(j/5)-1.5)*.58;let good=j<Math.round(pct/5);if(i)sphere(xx,.46,zz,.2,.16,.2,good?'#82ccaf':'#80938c',10);sphere(xx,.59,zz,.095,.07,.095,good?'#d4f1cc':'#9aaba2',8)}mark([x,.85,-1.67],(i?'Капсулированные':'Свободные')+' • '+pct+'%',()=>{if(current.steps[state.step].kind==='modelAction')runModel('stress');else inspect('Сохранность модели: '+pct+'%')})}}
 function quality(s){let pick=s.sample??s.model.measured,vals=[[95,7],[102,3],[116,2]];for(let i=0;i<3;i++){let x=(i-1)*3;box(x,.35,0,2.6,.24,1.95,pick===i?C.gold:C.steel);for(let j=0;j<3;j++)vial(x+(j-1)*.65,.36,['#adcfaa','#85b3bf','#e4c28d'][i]);box(x,1.67,-.83,2.42,1.35,.18,C.dark);display(x,1.67,-.71,2.12,.83,'X '+vals[i][0],'Y '+vals[i][1]);mark([x,2.48,-.7],'Партия '+['A','B','C'][i],()=>selectSample(i))}}
 function cell(s){let pick=s.sample??s.model.measured;box(0,.37,0,7.7,.30,4.45,'#75a878');box(0,.58,0,7.38,.17,4.15,'#b8d7a0');for(let x of [-3.76,3.76])box(x,.76,0,.16,.40,4.37,'#5c9865');for(let z of [-2.12,2.12])box(0,.76,z,7.7,.40,.16,'#5c9865');sphere(-2.10,1.10,.1,.91,.60,.91,'#9475b8',18);sphere(-2.19,1.55,.2,.28,.25,.28,'#5b4788',12);sphere(1.20,.98,.12,2.00,.43,1.45,'#91c8d8',18);for(let i=0;i<5;i++){let x=-2.85+i*1.4,z=i%2?1.55:-1.52;sphere(x,.90,z,.47,.22,.29,'#459861',12);for(let j=0;j<3;j++)box(x-.21+j*.20,1.07,z,.06,.035,.33,'#b8d99f')}if(pick===0)outlineRing(-2.1,.57,.1,1.02,C.gold);if(pick===1)outlineRing(-2.85,.72,-1.52,.58,C.gold);if(pick===2)outlineRing(1.2,.58,.12,1.95,C.gold);mark([-2.1,1.82,.1],'Ядро',()=>selectSample(0));mark([-2.85,1.34,-1.52],'Хлоропласт',()=>selectSample(1));mark([1.2,1.62,.12],'Вакуоль',()=>selectSample(2));mark([3.76,1.11,1.28],'Клеточная стенка',()=>inspect('Клеточная стенка окружает мембрану'))}
 function mitosis(s){dish(0,0,2.37,'#8fbbc3');let ana=s.model.anaphase;for(let pole of [-1.86,1.86])sphere(pole,.57,0,.16,.14,.16,C.mint,12);for(let i=0;i<5;i++){let z=(i-2)*.59;for(let x of [-1.86,1.86])rod([x,.45,0],[ana?Math.sign(x)*.82*animT:0,.45,z],.019,'#b1e0d5');if(ana){for(let x of [-.82*animT,.82*animT]){rod([x,.57,z],[x+Math.sign(x)*.25,.57,z-.22],.07,C.violet);rod([x,.57,z],[x+Math.sign(x)*.25,.57,z+.22],.07,C.violet)}}else{rod([-.21,.55,z-.21],[.21,.55,z+.21],.09,C.violet);rod([-.21,.55,z+.21],[.21,.55,z-.21],.09,C.violet)}}mark([0,.79,-2.34],ana?'Анафаза':'Метафаза',()=>{if(current.steps[state.step].kind==='modelAction')runModel('anaphase');else inspect('Модель хромосом')})}
 function osmosis(s){let pick=s.sample??s.model.measured??0;for(let i=0;i<3;i++){let x=(i-1)*2.91;dish(x,0,1.31,'#6d9ea5');let r=[.71,1.01,.50][i];sphere(x,r+.40,0,r,r*.75,r,i===1?'#aecedc':'#99bfcc',18);sphere(x,r+.40+r*.5,0,r*.27,r*.2,r*.27,C.violet,10);if(pick===i)outlineRing(x,.45,0,1.35,C.gold);mark([x,2.20,0],['Изотоническая','Гипотоническая','Гипертоническая'][i],()=>selectSample(i));for(let j=0;j<8;j++){let a=j*Math.PI/4;let xx=x+Math.cos(a)*1.1,zz=Math.sin(a)*1.1;sphere(xx,.48,zz,.04,.04,.04,'#d8e9f4',7)}}}
 const builders={scope:s=>scope(s,false),gram:s=>scope(s,true),colonies:count,pipette,pcr,gel,enzyme,ph,spectro,reactor,capsule,quality,cell,mitosis,osmosis};
 function inspect(message){selected=message;document.getElementById('modelPick').textContent=message}
 function rounded(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
 function draw(){
 if(!ctx||!model)return;animT=animStart?clamp((performance.now()-animStart)/1300,0,1):1;let cam=mul([Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],dist);eye=add(look,cam);forward=norm(sub(look,eye));right=norm(cross(forward,[0,1,0]));up=norm(cross(right,forward));
 faces=[];marks=[];hit=[];bench();builders[ctx.type]?.(model);
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#17343e');bg.addColorStop(.55,'#294c55');bg.addColorStop(1,'#132c36');g.fillStyle=bg;g.fillRect(0,0,W,H);const halo=g.createRadialGradient(490,255,30,490,255,600);halo.addColorStop(0,'#6d969840');halo.addColorStop(1,'#0b202b00');g.fillStyle=halo;g.fillRect(0,0,W,H);
 // Project the ground grid. The bench geometry occludes it naturally.
 g.strokeStyle='#b2d1cb15';g.lineWidth=1;for(let x=-7;x<=7;x++){let p=proj([x,-.89,-6]),q=proj([x,-.89,6]);if(p&&q){g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}}for(let z=-6;z<=6;z++){let p=proj([-7,-.89,z]),q=proj([7,-.89,z]);if(p&&q){g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()}}
 rasterize();
 // Readouts and selectable labels are projected with the equipment.
 let lay=[];for(let m of marks){let p=proj(m.pos);if(!p||p[0]<0||p[0]>W||p[1]<0||p[1]>H)continue;let [x,y,z]=p;let r=m.rad; if(m.action)hit.push({...m,x,y,z,r});
 if(m.kind==='spot'){if(m.label){g.fillStyle='#163a31';g.beginPath();g.arc(x,y,9,0,Math.PI*2);g.fill();g.fillStyle='#dcffdd';g.font='bold 11px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(m.label,x,y)}continue}
 g.font=(m.kind==='read'?'650 15px':'650 16px')+' system-ui';let tw=g.measureText(m.label).width+20;let lx=clamp(x-tw/2,6,W-6-tw),ly=y-(m.kind==='read'?12:30),hh=m.kind==='read'?26:29;
 // Avoid labels sitting directly on other labels when orbiting.
 for(let j=0;j<6&&lay.some(b=>lx<b.x+b.w+4&&lx+tw>b.x-4&&ly<b.y+b.h+3&&ly+hh>b.y-3);j++)ly-=hh+4;
 ly=clamp(ly,45,H-80);lay.push({x:lx,y:ly,w:tw,h:hh});if(m.action){g.strokeStyle='#c1e9d7a0';g.lineWidth=1.4;g.beginPath();g.moveTo(x,y+2);g.lineTo(clamp(x,lx+3,lx+tw-3),ly+hh);g.stroke();g.beginPath();g.arc(x,y,3.5,0,6.28);g.fillStyle='#d3f3dc';g.fill();hit.push({...m,x:lx+tw/2,y:ly+hh/2,r:0,rect:[lx,ly,tw,hh],z})}
 rounded(lx,ly,tw,hh,6);g.fillStyle=m.kind==='read'?'#162e38f0':'#12343bee';g.fill();g.strokeStyle=m.kind==='read'?'#6c98967a':'#96d5b69c';g.lineWidth=1;g.stroke();g.fillStyle=m.kind==='read'?'#b3efc9':'#edf7ed';g.textAlign='center';g.textBaseline='middle';g.fillText(m.label,lx+tw/2,ly+hh/2)
 }
 if(animStart&&animT<1&&!document.getElementById('lab3dWrap').hidden)schedule();else animStart=0;
 }
 function schedule(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;draw()})}
 function render(e,s){let key=e.id+':'+!!s.model.monitor+':'+!!s.model.anaphase;if(key!==lastSignature&&((e.id==='reactor'&&s.model.monitor)||(e.id==='mitosis'&&s.model.anaphase)))animStart=performance.now();lastSignature=key;ctx=e;model=s;draw()}
 function reset(){az=.53;el=.63;dist=13.0;selected='';animStart=0;lastSignature='';document.getElementById('modelPick').textContent='';}
 function cam(fn){fn();schedule()}
 const elset=d=>el=clamp(el+d,.12,1.35),dset=d=>dist=clamp(dist+d,7.8,17.5);
 document.getElementById('camLeft').onclick=()=>cam(()=>az-=.30);document.getElementById('camRight').onclick=()=>cam(()=>az+=.30);document.getElementById('camUp').onclick=()=>cam(()=>elset(.23));document.getElementById('camDown').onclick=()=>cam(()=>elset(-.23));document.getElementById('camPlus').onclick=()=>cam(()=>dset(-1));document.getElementById('camMinus').onclick=()=>cam(()=>dset(1));document.getElementById('camReset').onclick=()=>{reset();schedule()};
 function coords(evt){let r=canvas.getBoundingClientRect();return [(evt.clientX-r.left)*W/r.width,(evt.clientY-r.top)*H/r.height]}
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,az,el,id:e.pointerId,moved:false}});
 canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;if(drag.moved){az=drag.az-dx*.008;el=clamp(drag.el+dy*.007,.12,1.35);schedule()}});
 canvas.addEventListener('pointerup',e=>{if(!drag)return;let moved=drag.moved;drag=null;if(moved)return;let [x,y]=coords(e),rect=hit.filter(a=>a.rect&&x>=a.rect[0]&&x<=a.rect[0]+a.rect[2]&&y>=a.rect[1]&&y<=a.rect[1]+a.rect[3]).sort((a,b)=>a.z-b.z)[0];let pt=hit.filter(a=>!a.rect&&Math.hypot(a.x-x,a.y-y)<a.r).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];let p=rect||pt;if(p?.action){p.action();if(p.label)inspect(p.label)}else inspect('Перетащите сцену для обзора оборудования')});
 canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('wheel',e=>{e.preventDefault();dset(e.deltaY*.008);schedule()},{passive:false});
 canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')az-=.2;if(e.key==='ArrowRight')az+=.2;if(e.key==='ArrowUp')elset(.2);if(e.key==='ArrowDown')elset(-.2);if(e.key==='+')dset(-.7);if(e.key==='-')dset(.7);if(e.key==='Home')reset();schedule()});
 return {render,reset};
})();
