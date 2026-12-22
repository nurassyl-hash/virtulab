/* BioLab first-person renderer — original procedural geometry and WebGL lighting. */
window.WalkGraphics=(()=>{
 const V=(x,y,z)=>[x,y,z], add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const C={white:'#eef4ec',cream:'#d3e0d8',steel:'#a8c4c6',deep:'#244b51',navy:'#173942',teal:'#3d8e7e',mint:'#91cdb4',gold:'#d7ac61',blue:'#59b1cf',glass:'#b7d8d5',wall:'#d8e9e2',floor:'#9cadab',wood:'#aec8bd',violet:'#a18ac9',green:'#78aa70'};
 function rgb(s){if(Array.isArray(s))return s;let n=parseInt(s.replace('#',''),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
 class Mesh{
  constructor(){this.v=[]}
  tri(a,b,c,col,center){let n=norm(cross(sub(b,a),sub(c,a)));if(center&&dot(n,sub(mul(add(add(a,b),c),1/3),center))<0)n=mul(n,-1);let co=rgb(col);for(let p of [a,b,c])this.v.push(...p,...n,...co)}
  quad(a,b,c,d,col,center){this.tri(a,b,c,col,center);this.tri(a,c,d,col,center)}
  box(x,y,z,w,h,d,col,rot=0){if(this.detail&&Math.min(w,h,d)>.20&&Math.max(w,h,d)>.37){this.bevel(x,y,z,w,h,d,col,rot);return}let p=[];for(let a of [-1,1])for(let b of [-1,1])for(let cc of [-1,1]){let xx=a*w/2,zz=cc*d/2;p.push([x+xx*Math.cos(rot)+zz*Math.sin(rot),y+b*h/2,z-xx*Math.sin(rot)+zz*Math.cos(rot)])}let center=[x,y,z];for(let f of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])this.quad(...f.map(i=>p[i]),col,center)}
  bevel(x,y,z,w,h,d,col,rot=0){let r=Math.min(.022,w*.08,h*.09,d*.08),center=[x,y,z];let ring=(yy,inset)=>{let a=w/2-inset,b=d/2-inset,k=Math.min(r,a*.5,b*.5);return [[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]].map(([xx,zz])=>[x+xx*Math.cos(rot)+zz*Math.sin(rot),y+yy,z-xx*Math.sin(rot)+zz*Math.cos(rot)])};let rings=[ring(-h/2,r),ring(-h/2+r,0),ring(h/2-r,0),ring(h/2,r)];for(let j=0;j<3;j++)for(let i=0;i<8;i++){let k=(i+1)%8;this.quad(rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i],col,center)}for(let side of [0,3])for(let i=0;i<8;i++)this.tri([x,y+(side===0?-h/2:h/2),z],rings[side][i],rings[side][(i+1)%8],col,center)}
  cylinder(a,b,r,col,n=20,r2=r){let axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.92?[1,0,0]:[0,1,0])),v=cross(axis,u),r0=[],r1=[],mid=mul(add(a,b),.5);for(let i=0;i<n;i++){let t=i*Math.PI*2/n;let d=add(mul(u,Math.cos(t)),mul(v,Math.sin(t)));r0.push(add(a,mul(d,r)));r1.push(add(b,mul(d,r2)))}for(let i=0;i<n;i++){let j=(i+1)%n;this.quad(r0[i],r0[j],r1[j],r1[i],col,mid);this.tri(a,r0[j],r0[i],col,mid);this.tri(b,r1[i],r1[j],col,mid)}}
  cyl(x,y,z,r,h,col,n=20,r2=r){this.cylinder([x,y-h/2,z],[x,y+h/2,z],r,col,n,r2)}
  rod(a,b,r,col){this.cylinder(a,b,r,col,12)}
  sphere(x,y,z,rx,ry,rz,col,cols=16,rows=10){let rings=[];for(let k=0;k<=rows;k++){let t=k*Math.PI/rows,ring=[];for(let i=0;i<cols;i++){let a=i*2*Math.PI/cols;ring.push([x+rx*Math.sin(t)*Math.cos(a),y+ry*Math.cos(t),z+rz*Math.sin(t)*Math.sin(a)])}rings.push(ring)}for(let k=0;k<rows;k++)for(let i=0;i<cols;i++){let j=(i+1)%cols;this.quad(rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i],col,[x,y,z])}}
  ring(x,y,z,r,col,thick=.014,n=24){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;this.rod([x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],thick,col)}}
 }
 function makeRoom(stations){let m=new Mesh(),collisions=[];
  // Segmented porcelain floor tiles, walls, windows and ceiling panels.
  for(let x=-10;x<10;x++)for(let z=-8;z<8;z++){let colors=['#b9c9c1','#b2c2bb','#bbc9c4','#b7c9c4'];m.box(x+.5,-.055,z+.5,.986,.09,.986,colors[((x+z*3)%4+4)%4])}
  m.box(0,-.115,0,20.2,.08,16.2,'#829a95');
  m.box(0,1.8,-8.07,20.2,3.6,.18,C.wall);m.box(0,1.8,8.07,20.2,3.6,.18,'#d3e3dc');m.box(-10.07,1.8,0,.18,3.6,16.2,'#d0dfd8');m.box(10.07,1.8,0,.18,3.6,16.2,'#d9e7df');
  m.box(0,3.65,0,20.3,.12,16.3,'#f4f6ee');
  for(let x of [-6.5,0,6.5])for(let z of [-5.2,0,5.2]){m.box(x,3.51,z,3.8,.08,.65,'#a7bfb7');m.box(x,3.452,z,3.63,.035,.50,'#fffef3')}
  // Window frames and blue glass facing the far side of the room.
  for(let x of [-6.2,0,6.2]){m.box(x,2.20,-7.94,4.73,1.8,.09,'#73978e');m.box(x,2.20,-7.87,4.48,1.57,.06,'#78b0c5');m.box(x,2.90,-7.82,4.41,.11,.04,'#a8ced5');m.box(x,1.60,-7.82,4.41,.08,.04,'#688fa1');for(let i of [-1.5,0,1.5])m.box(x+i,2.20,-7.78,.055,1.57,.08,'#d8e9e0');m.box(x,2.19,-7.77,4.49,.055,.07,'#d8e9e0');m.box(x,1.30,-7.75,4.85,.10,.40,'#eef2e9')}
  // Wall rail, door, electrical boxes and storage cabinetry.
  for(let z of [-8,8])m.box(0,.12,z+(z<0?.13:-.13),20,.24,.09,'#698f85');for(let x of [-10,10])m.box(x+(x<0?.13:-.13),.12,0,.09,.24,16,'#698f85');
  m.box(9.9,1.2,4.5,.16,2.42,2.1,'#547d78');m.box(9.78,1.2,4.5,.06,2.19,1.9,'#b4d1c7');m.box(9.72,1.1,3.70,.10,.09,.27,C.deep);m.box(9.83,2.69,4.5,.13,.30,1.95,'#4e8f78');
  for(let z of [-3.0,.0]){m.box(-9.35,1.29,z,1.16,2.52,2.56,'#adc7bd');m.box(-8.73,1.29,z,.09,2.33,2.40,'#e7eee7');for(let k of [-.6,.6]){m.box(-8.67,1.9,z+k,.045,.82,1.04,'#9fc0b7');m.box(-8.61,1.26,z+k,.05,.10,.28,'#567d78')}collisions.push({x:-9.35,z,w:1.19,d:2.60})}
  // Side wash bench and sink.
  m.box(9.21,.46,-1.35,1.23,.85,3.4,'#b0c7be');m.box(9.18,.94,-1.35,1.48,.14,3.57,'#e8f0e7');m.box(9.08,1.03,-1.55,.75,.035,1.08,'#7d9c9b');m.box(9.08,1.052,-1.55,.60,.022,.92,'#3b6065');m.rod([9.55,1.03,-1.55],[9.55,1.44,-1.55],.035,C.steel);m.rod([9.55,1.44,-1.55],[9.12,1.44,-1.55],.035,C.steel);m.rod([9.12,1.44,-1.55],[9.12,1.32,-1.55],.03,C.steel);collisions.push({x:9.18,z:-1.35,w:1.48,d:3.57});
  // Dedicated stations, drawer fronts, recessed kickplates, under-counter cabinets.
  for(let st of stations){let {x,z}=st,w=4.05,d=1.48,accent=st.color;m.box(x,-.013,z,w+.15,.015,d+.18,'#7d9690');m.box(x,.47,z,w-.13,.84,d-.12,'#b0c8bd');m.box(x,.12,z,w-.30,.21,d-.25,'#386367');m.box(x,.89,z,w,.18,d,'#f1f6eb');m.box(x,.97,z,w+.06,.08,d+.06,'#b7d0c5');m.box(x,.79,z+.75,w,.09,.045,accent);for(let j=0;j<3;j++){let xx=x+(j-1)*1.28;m.box(xx,.53,z+.70,1.18,.50,.06,'#d9e6dc');m.box(xx,.24,z+.70,1.18,.08,.06,'#cbded3');m.box(xx,.66,z+.749,.32,.045,.055,'#5c8380')}m.box(x,1.06,z-.68,w-.1,.16,.09,'#a7c4b8');
   // Raised workstation sign with color coding; HTML labels project onto it.
   m.rod([x-.92,1.03,z-.56],[x-.92,2.38,z-.56],.026,'#99b4b2');m.rod([x+.92,1.03,z-.56],[x+.92,2.38,z-.56],.026,'#99b4b2');m.box(x,2.40,z-.56,2.96,.33,.10,accent);m.box(x,2.23,z-.56,2.96,.045,.11,'#b6d3c7');
   // Test tube rack / neutral accessories at rear edge, no procedural parameters.
   m.box(x-1.63,1.04,z-.36,.53,.14,.42,C.deep);for(let j=0;j<3;j++){let xx=x-1.79+j*.16;m.cyl(xx,1.23,z-.36,.052,.30,['#b6d2c5','#9bb9c7','#c4d9c8'][j],12);m.cyl(xx,1.40,z-.36,.065,.045,C.white,12)}
   let rowZ=z+.43;m.box(x+1.56,1.025,rowZ,.60,.06,.38,'#c3dad3');m.box(x+1.56,1.067,rowZ,.50,.035,.28,'#e3eee5');
   collisions.push({x,z,w:w+.08,d:d+.06});
  }
  // Central aisle markings subtly guide navigation without obstructing movement.
  for(let z=-4;z<=5;z+=1.4){m.box(0,.007,z,.055,.012,.65,'#e6eee3');}
  // Two wall-mounted dispensers and emergency signs as color-coded shapes.
  m.box(-9.84,1.55,5.6,.16,.37,.27,'#e7f0e9');m.box(-9.75,1.5,5.6,.05,.14,.16,C.teal);
  return {mesh:m,collisions};
 }
 function model(kind,variant=''){let m=new Mesh();m.detail=true;
  if(anatomy(m,kind,variant)||instrument(m,kind,variant))return m;
  if(kind==='phMeter'){
   m.box(0,.12,0,.50,.24,.43,C.white);m.box(0,.25,.09,.43,.06,.28,C.deep);m.box(-.04,.286,.09,.30,.019,.16,'#9dd7bd');m.box(.16,.28,.13,.06,.032,.07,C.teal);m.rod([.29,.02,-.10],[.29,.62,-.10],.015,C.steel);m.rod([.29,.52,-.10],[.09,.52,-.10],.014,C.steel);m.rod([.09,.52,-.10],[.09,.23,-.10],.025,'#4e6978');m.cyl(.09,.13,-.10,.085,.23,'#a1cbcf',16);
  }else if(kind==='viewer'){
   let col=kind==='viewer'?'#dce9d9':C.white; m.box(0,.075,0,.78,.15,.62,col);m.box(0,.16,0,.50,.07,.37,C.navy);
   m.rod([-.21,.15,0],[-.22,.66,0],.10,col);m.rod([-.22,.66,0],[.15,.86,0],.11,col);m.box(.10,.83,0,.33,.20,.29,col);m.cylinder([.04,.93,0],[-.13,1.13,0],.085,C.deep);m.cylinder([-.13,1.13,0],[-.18,1.18,0],.115,C.navy);m.cyl(.18,.67,0,.145,.065,C.deep);for(let j=0;j<3;j++){let a=j*2*Math.PI/3,x=.18+.10*Math.cos(a),z=.10*Math.sin(a);m.cyl(x,.56,z,.043,.18,C.steel,12);m.cyl(x,.52,z,.046,.03,[C.gold,C.teal,C.blue][j],12)}m.box(.13,.43,0,.52,.055,.43,C.deep);m.box(.14,.465,0,.23,.02,.12,variant==='loaded'?'#dbcba0':'#9abfba');m.cyl(.14,.21,0,.10,.053,variant==='active'?'#f9eab3':'#748b88',22);m.box(.11,.16,.27,.14,.035,.025,'#a3bdb6');m.cylinder([-.29,.40,0],[-.35,.40,0],.10,C.navy,20);m.cylinder([-.35,.40,0],[-.38,.40,0],.065,C.steel,32);m.cylinder([-.36,.40,.02],[-.39,.40,.02],.078,'#263743',32);m.cylinder([.0,.92,.12],[-.17,1.13,.12],.067,'#293a45',30);m.cylinder([-.17,1.13,.12],[-.205,1.195,.12],.09,'#1b2732',32);m.cylinder([-.205,1.195,.12],[-.211,1.207,.12],.059,'#66879e',28);m.box(.145,.472,.125,.11,.012,.022,'#d0e5e6');m.rod([-.1,.469,.16],[.13,.469,.16],.012,'#a2b4be');for(let i=0;i<10;i++)m.box(-.33,.34+i*.013,.080,.025,.005,.030,'#70828c')
  }else if(kind==='slide'){
   m.box(0,.018,0,.31,.035,.15,'#bfdcd8');m.box(.04,.04,0,.11,.009,.10,variant==='plant'?'#90b988':'#dcaec8');m.box(-.113,.04,0,.075,.014,.14,'#f2ebe0')
  }else if(kind==='spectro'||kind==='analyzer'){
   const w=kind==='spectro'?.93:.84;m.box(0,.17,0,w,.34,.66,C.white);m.box(0,.36,0,w-.04,.08,.60,C.steel);m.box(-.15,.37,.24,.47,.13,.12,C.deep);m.box(-.15,.39,.31,.38,.08,.024,variant==='active'?C.mint:'#508078');m.box(.28,.425,-.05,.34,.06,.36,C.navy);m.box(.28,.53,-.20,.34,.25,.06,C.white);m.box(.28,.46,-.05,.13,.13,.13,variant==='loaded'?'#d7bd80':C.deep);for(let j=0;j<3;j++)m.sphere(-.30+j*.14,.32,.34,.027,.027,.022,j===2?C.gold:C.mint,10,6)
  }else if(kind==='cuvette'){
   m.box(0,.17,0,.13,.34,.13,'#cae1db');m.box(0,.10,.002,.108,.18,.142,variant==='sample'?'#d6a458':'#a6d4cc');m.box(0,.345,0,.142,.022,.142,C.white);m.box(0,.361,0,.105,.014,.105,C.deep)
  }else if(kind==='sample'){
   const col=variant==='A'?'#c7af79':variant==='B'?'#8cb6a1':'#a5a3ce';m.cyl(0,.16,0,.11,.30,col,20);m.cyl(0,.33,0,.12,.065,C.white,20);m.box(0,.15,.112,.17,.10,.012,'#eff3e6');
  }else if(kind==='cellModel'){
   m.box(0,.034,0,1.12,.068,.78,'#669e73');m.box(0,.095,0,1.06,.08,.72,'#c2d6a7');m.box(-.52,.15,0,.035,.17,.77,'#79b281');m.box(.52,.15,0,.035,.17,.77,'#79b281');m.box(0,.15,-.36,1.09,.17,.035,'#79b281');m.box(0,.15,.36,1.09,.17,.035,'#79b281');m.sphere(-.28,.23,.01,.18,.15,.16,C.violet,16,10);m.sphere(-.29,.35,.03,.053,.045,.055,'#7560a0');m.sphere(.19,.18,0,.29,.08,.23,'#90c5d9');for(let i=0;i<4;i++){let x=-.37+i*.23,z=i%2?.26:-.25;m.sphere(x,.18,z,.095,.06,.061,'#4f9e64',12,8)}
  }else if(kind==='dnaCassette'){
   m.box(0,.045,0,.34,.09,.24,'#dce9ea');m.box(0,.095,0,.31,.018,.21,'#6c9ec2');m.box(.027,.10,.03,.13,.014,.07,'#dbece5');m.box(-.11,.10,.0,.035,.014,.19,'#316978');
   for(let i=0;i<4;i++)m.box(.12,.08,-.075+i*.05,.025,.025,.029,C.steel);
  }else if(kind==='sequencer'){
   m.box(0,.08,0,1.40,.16,.82,C.navy);m.box(0,.54,0,1.33,.82,.80,'#e1eae6');m.box(0,.97,0,1.37,.12,.83,C.steel);
   m.box(-.33,.56,.415,.60,.63,.052,'#8cb1c2');m.box(-.33,.55,.45,.46,.45,.06,'#486d83');m.box(-.29,.55,.487,.40,.065,.035,C.navy);
   if(variant){m.box(-.29,.60,.49,.23,.045,.16,'#739fc5')}
   m.box(.37,.70,.423,.46,.33,.07,C.deep);m.box(.37,.70,.466,.39,.26,.025,variant==='active'?'#91cda9':'#548599');
   for(let j=0;j<5;j++){let col=['#25a576','#d65472','#527bdf','#98bc9f','#cbb353'][j];m.box(.22+j*.065,.64+(j%3)*.024,.487,.038,.07+(j%3)*.014,.018,col)}
   m.sphere(.43,.42,.45,.028,.028,.025,variant?'#8fdb9a':'#d6b567',10,6);m.box(.31,.28,.44,.40,.035,.045,C.steel);
  }else if(kind==='microplate'){
   m.box(0,.032,0,.44,.064,.31,'#d5e6df');m.box(0,.069,0,.41,.029,.28,'#8baea6');
   for(let r=0;r<8;r++)for(let c=0;c<12;c++){let xx=(c-5.5)*.031,zz=(r-3.5)*.031;let col=r<2&&c<4?['#c48f42','#e2e8cc','#cdb16b','#e3dcb7'][c]:'#e9efe5';m.cyl(xx,.086,zz,.011,.010,col,8);}
  }else if(kind==='plateReader'){
   m.box(0,.065,0,1.20,.13,.76,C.navy);m.box(0,.34,0,1.19,.43,.76,C.white);m.box(0,.58,0,1.17,.14,.74,C.steel);
   m.box(-.12,.31,.40,.66,.15,.058,'#315961');m.box(-.12,.28,.46,.57,.045,.15,C.deep);if(variant)m.box(-.12,.31,.45,.43,.055,.29,'#c0dcd1');m.box(-.12,.37,.45,.38,.03,.026,'#8cabaa');
   m.box(.34,.54,.38,.34,.19,.07,C.deep);m.box(.34,.54,.426,.28,.14,.024,variant==='active'?'#e6c789':'#6ca59b');for(let j=0;j<3;j++)m.sphere(.22+j*.11,.33,.428,.026,.025,.020,j===0?C.gold:C.mint,10,6);
  }else if(kind==='hplc'){
   m.box(0,.055,0,1.64,.11,.78,C.deep);
   for(let j=0;j<3;j++){let y=.24+j*.31;m.box(-.32,y,0,.87,.27,.72,'#e3ece5');m.box(-.32,y+.02,.37,.80,.21,.028,'#c2d7cf');m.box(-.54,y+.01,.393,.31,.10,.025,C.deep);m.box(-.54,y+.01,.411,.25,.06,.015,variant==='active'?'#9edaad':'#527c77');m.sphere(-.16,y,.41,.028,.028,.023,variant?C.mint:C.gold,10,6);m.box(-.10,y-.05,.41,.15,.04,.02,C.steel)}
   m.box(-.32,1.02,-.13,.84,.06,.41,'#8baea9');
   for(let j=0;j<3;j++){let x=-.59+j*.27;m.cyl(x,1.17,-.13,.095,.25,['#b9d8d2','#d4d9c5','#c0d5dd'][j],12);m.cyl(x,1.31,-.13,.065,.05,C.deep,12);m.rod([x,1.33,-.13],[x,1.43,-.17],.013,C.steel);m.rod([x,1.43,-.17],[-.33,1.10,-.35],.013,C.steel)}
   m.box(.49,.23,0,.62,.33,.66,C.white);m.box(.49,.433,.04,.60,.12,.58,C.navy);m.box(.49,.50,.04,.46,.034,.44,'#c2d7cd');
   for(let j=0;j<4;j++)m.cyl(.35+j*.085,.535,.04,.025,.055,'#b4c9ce',10);if(variant)m.cyl(.50,.60,.10,.041,.16,'#b6d3ad',12);
   m.box(.48,.90,-.10,.67,.43,.12,C.deep);m.box(.48,.90,-.025,.60,.35,.024,variant==='active'?'#b6e0cb':'#729c9a');m.box(.48,.64,-.10,.10,.17,.10,C.deep);
   if(variant==='active')for(let j=0;j<3;j++)m.box(.27+j*.19,.81+(j===1?.07:0),-.007,.045,j===1?.20:.11,.016,'#29866c');
  }else if(kind==='workbench'){
   m.bevel(0,.04,0,.74,.062,.437,'#628597');m.bevel(0,.079,0,.743,.055,.435,'#c0d0da');
   m.box(0,.111,0,.699,.016,.394,'#466679');m.box(0,.123,0,.687,.012,.382,'#e8f1f1');
   m.cyl(0,.14,.05,.122,.022,'#92b2be',30);m.cyl(0,.153,.05,.116,.008,'#dbe9e7',32);m.ring(0,.163,.05,.117,'#a8c7ce',.004,26);
   for(let i=0;i<12;i++)m.box(-.292+i*.024,.134,-.137,.002,.008,i%3?.019:.036,'#66879b');
   for(let j of [-1,1]){m.box(j*.367,.095,0,.024,.046,.224,'#315373');m.box(j*.367,.12,0,.018,.007,.108,'#609eac')}
   for(let i=0;i<3;i++)m.box(.193+i*.043,.054,.22,.026,.013,.006,i?'#457085':'#59daba');
   m.box(-.24,.055,.22,.109,.035,.006,'#326083');m.box(-.24,.055,.225,.071,.007,.004,ceramic);
  }else if(kind==='stainKit'){
   m.box(0,.055,0,.73,.11,.52,C.steel);m.box(0,.127,0,.65,.045,.45,'#536e74');for(let i=0;i<3;i++){let x=-.22+i*.22;m.cyl(x,.27,-.11,.073,.22,['#655c9e','#9db3b2','#d686a2'][i],12);m.cyl(x,.40,-.11,.069,.055,C.white,12);m.cyl(x,.44,-.11,.035,.05,C.deep,12)}
   m.box(0,.155,.12,.37,.018,.16,'#d5e3dd');m.box(.04,.167,.12,.15,.012,.09,variant==='active'?'#9273b6':'#b0d5d0');
  }else if(kind==='autoclave'){
   m.box(0,.08,0,1.23,.16,.92,C.navy);m.box(0,.59,0,1.17,.87,.90,'#d5e1df');m.box(0,1.06,0,1.15,.09,.89,C.steel);
   m.cylinder([-.14,.60,.46],[-.14,.60,.515],.36,'#849fa3',28);m.cylinder([-.14,.60,.52],[-.14,.60,.56],.31,'#435e67',28);
   if(variant==='open'){m.cylinder([-.14,.60,.568],[-.14,.60,.59],.27,'#1f3e48',28);for(let i=0;i<4;i++)m.box(-.14,.42+i*.095,.568,.34,.017,.027,'#b9cbca');m.box(-.53,.60,.78,.065,.69,.46,'#72959b',-.12)}else{m.cylinder([-.14,.60,.57],[-.14,.60,.62],.28,'#b0c3c4',28);m.cylinder([-.14,.60,.62],[-.14,.60,.655],.07,'#436770',18);m.rod([-.33,.60,.66],[.05,.60,.66],.027,C.deep);m.rod([-.14,.41,.66],[-.14,.79,.66],.027,C.deep)}
   m.box(.41,.74,.47,.26,.20,.068,C.deep);m.box(.41,.75,.51,.21,.13,.021,variant==='active'?'#93d8bc':'#6d9b94');
   for(let j=0;j<3;j++)m.sphere(.34+j*.07,.54,.51,.024,.024,.016,j===1?C.gold:C.mint,10,6);
   m.box(.41,.38,.47,.19,.12,.03,'#a5bfbf');m.box(-.14,.17,.48,.62,.06,.04,'#627e83');
  }else if(kind==='burner'){
   m.cyl(0,.11,0,.145,.17,'#b4d4d1',24,.10);m.cyl(0,.215,0,.065,.064,'#dbe3d8',18);m.cyl(0,.265,0,.035,.07,'#7d9695',16);m.cyl(0,.32,0,.018,.06,'#5a4c44',12);
   if(variant==='active'){m.sphere(0,.42,0,.045,.105,.045,'#efc56b',12,8);m.sphere(0,.39,0,.018,.06,.018,'#75b4f7',10,6)}
  }else if(kind==='loopTool'){
   m.cyl(0,.28,0,.028,.45,'#526f74',12);m.cyl(0,.54,0,.009,.15,C.steel,12);m.ring(0,.64,0,.045,'#92adb1',.007,12)
  }else if(kind==='laminar'){
   m.box(0,.06,0,1.69,.12,.85,'#718b91');m.box(0,.15,0,1.60,.06,.78,'#b7caca');m.box(0,.76,-.37,1.66,1.18,.12,'#dbe9e7');
   m.box(-.81,.76,0,.10,1.18,.83,'#c9d9d8');m.box(.81,.76,0,.10,1.18,.83,'#c9d9d8');m.box(0,1.34,0,1.74,.26,.90,'#d3e2df');m.box(0,1.20,-.08,1.51,.035,.59,variant==='uv'?'#bd9ce7':(variant==='active'?'#fffbea':'#9caeac'));
   m.box(0,1.15,.42,1.62,.08,.055,'#91b2b6');m.box(-.76,.74,.44,.06,.70,.05,'#9fbfc2');m.box(.76,.74,.44,.06,.70,.05,'#9fbfc2');
   if(variant!=='open'&&variant!=='active'){m.box(0,.40,.45,1.56,.06,.045,'#6f969d');m.box(0,.73,.46,.90,.025,.028,'#c0e1dc');}
   m.box(0,.18,.29,1.38,.03,.16,'#8daaae');for(let i=0;i<9;i++)m.box(-.61+i*.15,.201,.30,.065,.011,.11,C.deep);
   m.box(.46,1.34,.473,.51,.15,.035,C.deep);m.box(.34,1.34,.498,.17,.085,.015,variant==='uv'?'#b49ce4':(variant==='active'?'#91dab8':'#698b84'));
   for(let i=0;i<3;i++)m.sphere(.48+i*.08,1.34,.50,.026,.025,.015,i===1?C.gold:C.mint,10,6);
   m.box(-.34,.19,-.16,.40,.034,.24,'#e0e8e5');m.box(.38,.19,-.13,.25,.05,.18,'#9dbdb7');
  }else if(kind==='petri'){
   m.cyl(0,.046,0,.17,.092,'#b7d4d1',24);m.cyl(0,.09,0,.157,.015,variant?'#d4b685':'#ead9ab',24);m.ring(0,.109,0,.163,'#e7eee5',.012,24)
  }else if(kind==='plantJar'){
   m.cyl(0,.23,0,.12,.43,'#c2ded3',20);m.cyl(0,.08,0,.115,.12,'#b9bd83',20);m.cyl(0,.47,0,.13,.07,C.white,20);m.box(0,.20,.123,.18,.08,.012,'#e9efe1');
   m.rod([0,.12,.13],[0,.32,.13],.019,'#599468');m.sphere(-.048,.27,.14,.065,.028,.035,'#75ad72',10,6);m.sphere(.05,.31,.14,.065,.028,.035,'#7cb478',10,6);
  }else if(kind==='growthChamber'){
   m.box(0,.09,0,1.38,.18,.78,C.navy);m.box(0,.68,0,1.34,1.04,.78,'#e0e9e3');m.box(0,1.23,0,1.35,.10,.80,C.steel);m.box(-.12,.70,.405,.96,.87,.06,'#90b7b4');
   m.box(-.12,.70,.45,.81,.73,.04,'#375e5c');for(let k=0;k<3;k++){let y=.36+k*.22;m.box(-.12,y,.488,.77,.026,.043,'#d5e9dd');for(let j=0;j<3;j++){let x=-.37+j*.24;m.box(x,y+.065,.49,.12,.12,.035,'#b9d9c8');if(variant)m.box(x,y+.09,.515,.055,.075,.016,'#82ab6c')}}
   m.box(.54,.90,.42,.20,.20,.055,C.deep);m.box(.54,.91,.457,.15,.13,.015,variant==='active'?'#bae8ac':'#648f88');m.rod([.34,.53,.45],[.34,.82,.45],.026,'#c4d6d4');
  }else if(kind==='cycler'){
   m.box(0,.07,0,.86,.14,.62,C.navy);m.box(0,.31,0,.85,.36,.61,C.white);m.box(0,.52,-.10,.81,.10,.39,C.steel);m.box(0,.58,-.13,.67,.05,.31,'#5c8b91');m.box(0,.29,.33,.51,.14,.055,C.deep);m.box(0,.29,.365,.43,.09,.02,variant?'#9bd8bd':'#759c93');
   if(variant==='open'){
    m.bevel(0,.84,-.244,.809,.49,.084,ceramic);m.box(0,.843,-.194,.699,.357,.023,metallic);
    m.box(0,.611,-.036,.614,.022,.346,'#b9cbd4');
    for(let j=0;j<6;j++)for(let i=0;i<4;i++)m.cyl((j-2.5)*.09,.625,-.036+(i-1.5)*.078,.029,.009,'#334b62',12)
   }else{m.bevel(0,.602,-.056,.827,.153,.475,ceramic);m.box(0,.604,.192,.36,.052,.037,graphite)}
  }else if(kind==='glove'){
   m.sphere(.055,-.055,.035,.067,.099,.059,gloveBlue,18,10);
   m.cylinder([.086,-.215,.060],[.074,-.077,.040],.068,gloveBlue,18,.049);
   for(let i=0;i<4;i++){
     let a=[.055,-.075+i*.033,-.003],b=[-.014,-.072+i*.033,-.047],c=[-.070,-.062+i*.033,-.006];
     m.cylinder(a,b,.0195,gloveBlue,12,.017);m.sphere(...b,.017,.018,.018,gloveBlue,12,8);m.cylinder(b,c,.017,gloveBlue,12,.014);m.sphere(...c,.015,.015,.015,gloveBlue,12,8)
   }
   m.cylinder([.073,-.036,.072],[-.031,.032,.073],.028,gloveBlue,16,.022);m.sphere(-.031,.032,.073,.024,.022,.023,gloveBlue,16,10)
  }
  fittingsDetail(m,kind,variant);
  return m
 }
 // Separate articulated meshes share geometry. Each ring stores the actual
 // 3D cross section of the garment, glove or head and photographic UV landmarks.
 const pi=Math.PI, TAU=pi*2, sat=x=>clamp(x,0,1), mix=(a,b,f)=>a+(b-a)*f;
 const interpolate=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 const smooth=(t,a=0,b=1)=>{let u=sat((t-a)/(b-a));return u*u*(3-2*u)};
 function surface(m,rows,count,position,material){
   const q=rows.map((r,j)=>Array.from({length:count},(_,i)=>position(r,i*TAU/count,j)));
   const normals=q.map((ring,j)=>ring.map((p,i)=>{
     const tangent=sub(ring[(i+1)%count],ring[(i+count-1)%count]);
     const axis=sub(q[Math.min(j+1,q.length-1)][i],q[Math.max(0,j-1)][i]);
     return norm(cross(tangent,axis))
   }));
   for(let j=0;j<rows.length-1;j++)for(let i=0;i<count;i++){
     let k=(i+1)%count,mid=(i+.5)*TAU/count;
     for(const [l,h] of [[j,i],[j,k],[j+1,k],[j,i],[j+1,k],[j+1,i]]){
       let p=q[l][h],n=normals[l][h],col=typeof material==='function'?material(rows[l],p,h*TAU/count,mid,l):rgb(material);
       m.v.push(...p,...n,...col)
     }
   }
 }
 function loft(m,rows,col,n=20,wrinkles=0){
   surface(m,rows,n,([y,x,z,offset=0],a,j)=>{
     const k=1+wrinkles*(Math.cos(7*a+.7*j)+.5*Math.sin(a*11-j*.8));
     return [x*k*Math.sin(a),y,z*k*Math.cos(a)+offset]
   },col)
 }
 const metallic='#b3c0c8',graphite='#223646',indigo='#1f5676',aqua='#149a99',ceramic='#edf1f4',rubber='#3d4751',gloveBlue='#4187c6';
 function anatomy(m,kind,variant){
  const female=variant==='f',delta=female?0:.5;
  if(kind==='head'){
    // vertical coordinate on the atlas, half-width, back and front distances, front/profile pixel extents
    let rows=[[607,6,46,66,15,384,418],[593,30,15,83,61,374,448],[563,49,-8,102,98,347,488],[526,59,-29,113,131,308,521],[480,65,-52,120,147,164,540],[435,72,-81,125,158,108,558],[388,76,-97,118,160,69,543],[350,78,-102,112,166,55,522],[324,79,-104,106,170,46,514],[300,79,-105,101,170,44,507],[280,80,-106,101,171,41,506],[245,82,-107,104,177,38,506],[202,86,-105,102,185,45,502],[165,88,-102,98,184,57,489],[129,85,-96,90,169,78,474],[94,76,-86,79,148,108,439],[60,59,-69,63,116,140,403],[30,42,-51,43,78,181,361],[11,22,-28,21,40,225,325],[6,1,-4,-2,2,264,272]];
    const unit=.000995; // geometry units are millimetres
    surface(m,rows,48,([v,w,back,front],a)=>{
      const t=Math.cos(a),d=Math.sin(a),cheek=(front+back)*.5;
      let z=cheek+(t>0?Math.pow(t,.72):t)*(front-back)*.5;
      if(t>0&&v>250&&v<360)z+=Math.exp(-d*d*25)*(v>290?10:5);
      if(t>0&&v>340)z-=Math.abs(d)*7;
      return [d*w*unit,(302-v)*.00043,z*unit]
    },([v,w,back,front,fw,sideL,sideR],p,a,mid)=>{
      let u,y=v,fr=Math.cos(mid)>.21;
      if(fr){
       u=(female?318:320)+Math.sin(a)*fw*1.015;
       if(!female)y-=6*Math.sin(pi*v/605);
       if(v<275)y-=Math.pow(Math.abs(Math.sin(a)),6)*12*Math.sin(pi*v/275);
      }else{
       let t=sat((p[2]/unit-back)/(front-back));
       u=627+mix(sideL+4,sideR-6,t);
       if(v>450&&Math.cos(mid)<-.35){u=Math.max(787,u);y=Math.min(579,y)}
       if(!female)y-=7*Math.sin(pi*v/610);
      }
      return [-1,u/1254,delta+y/1254]
    });
    // Fine clear safety eyewear frame. Keep the central optical area transparent.
    for(const s of [-1,1]){
      let rim=(t)=>[s*(.036+.034*Math.cos(t)),.003+.019*Math.sin(t),.115-.018*Math.cos(t)];
      for(let i=0;i<16;i++)m.cylinder(rim(i*TAU/16),rim((i+1)*TAU/16),.0015,i<8?'#3e5967':'#c7e1ee',6);
      m.cylinder([s*.070,.01,.098],[s*.084,.008,.013],.0024,'#4d6c7c',6);
    }
    m.rod([-.008,.010,.130],[.008,.010,.130],.0019,'#4e7283');
  }else if(kind==='coat'){
    const data=[[.626,.221,.151,613,137],[.636,.224,.152,606,137],[.70,.222,.15,550,135],[.86,.217,.15,420,119],[.955,.204,.137,340,104],[1.07,female?.166:.188,.114,256,female?83:105],[1.18,.177,.125,190,95],[1.245,.191,.139,149,99],[1.31,.201,.134,112,112],[1.372,.202,.113,70,129],[1.402,.176,.104,50,94],[1.429,.125,.09,33,53],[1.453,.077,.066,15,31],[1.460,.072,.065,8,29]];
    surface(m,data,36,([y,x,z],a,j)=>{let f=.004*Math.cos(9*a+1.1*j)+.002*Math.sin(13*a-1.7*j);
      return [(x+f)*Math.sin(a)*(female?.96:1.04),y,(z+f)*Math.cos(a)+.014*Math.sin((y-.62)*4)]
    },([y,x,z,v,w],p,a,mid)=>[-2,((Math.cos(mid)>0?314:940)+w*Math.sin(a))/1254,delta+v/1254]);
    surface(m,[[1.428,.064,0],[1.464,.057,.009],[1.492,.055,.022],[1.535,.055,.032],[1.563,.052,.039]],24,
      ([y,w,z],a)=>[w*Math.sin(a),y,z+w*.99*Math.cos(a)],
      ([y,w,z],p,a)=>[-1,(627+226+Math.cos(a)*89)/1254,delta+(599-(y-1.428)*670)/1254]);
    loft(m,[[1.429,.08,.075],[1.46,.079,.069],[1.478,.065,.063],[1.478,.056,.055]],'#e1e6eb',24);
  }else if(kind==='sleeve'||kind==='lowerSleeve'){
    const high=kind==='sleeve';
    let rows=high?[[0,.028],[.03,.055],[.12,.071],[.26,.07],[.48,.063],[.70,.061],[.82,.063],[.91,.059],[1,.056]]:[[0,.056],[.09,.06],[.17,.055],[.23,.058],[.41,.054],[.63,.048],[.76,.052],[.81,.047],[.86,.049],[.90,.043],[.92,.041],[.93,.037],[.94,.037]];
    surface(m,rows,16,([y,r],a,j)=>{let rr=r*(1+.036*Math.sin(a*6+j)+.02*Math.cos(a*9-j));return [rr*Math.sin(a),y,rr*Math.cos(a)]},
    ([t,r],p,a,mid)=>[-2,(high?195-42*t+12*Math.sin(a):152-16*t+13*Math.sin(a))/1254,delta+((high?81:251)+t*(high?170:205))/1254]);
  }else if(kind==='elbow'){
    surface(m,Array.from({length:11},(_,j)=>j*pi/10),16,
      (t,a)=>{const r=.057*Math.sin(t)*(1+.016*Math.cos(5*a-t));return [r*Math.sin(a),-.057*Math.cos(t),r*Math.cos(a)]},
      (t,p,a)=>[-2,(152+13*Math.sin(a))/1254,delta+(245-29*Math.cos(t))/1254]);
  }
  else if(kind==='trouser')loft(m,[[0,.08,.082],[.12,.086,.09],[.48,.079,.077],[.52,.075,.079],[.69,.072,.076],[.78,.072,.071],[.94,.063,.062],[1,.067,.065]],'#354758',15,.03);
  else if(kind==='sneaker'){m.sphere(0,.064,.033,.071,.061,.138,'#263542',18,10);m.sphere(0,.034,.033,.075,.029,.143,'#182a37',18,8);m.sphere(0,.074,.092,.065,.036,.077,'#536170',14,8)}
  else if(kind==='joint')loft(m,Array.from({length:8},(_,i)=>{let a=i*pi/7;return [-Math.cos(a),Math.sin(a),Math.sin(a)]}),gloveBlue,10);
  else if(kind==='digit')loft(m,[[-.12,.75,.75],[0,1,1],[.48,.97,.97],[.87,.93,.93],[1,.75,.75],[1.11,.22,.22]],gloveBlue,9);
  else if(kind==='cuff')loft(m,[[0,.032,.033],[.10,.039,.040],[.25,.038,.039],[.52,.037,.037],[.69,.039,.039],[.78,.037,.037],[1,.032,.032]],'#488acd',14,.03);
  else if(kind==='palm')loft(m,[[0,.019,.025],[.16,.024,.035],[.48,.026,.043],[.72,.024,.044],[.92,.021,.041],[1,.016,.033]],gloveBlue,14,.014);
  else return false;
  return true
 }
 // Turned parts, front-panel fittings and live operating indicators.
 function instrument(m,k,v){
   const active=v==='active'||v==='filled',open=v==='open',steel=metallic;
   const turned=(rows,color,n=24)=>loft(m,rows.map(([y,r])=>[y,r,r]),color,n);
   const disc=(x,y,z,r,d,col)=>m.cylinder([x,y,z],[x,y,z+d],r,col,24);
   const ring=(x,y,z,r,d,col)=>{m.cyl(x,y,z,r,d,col,32)};
   function dial(x,y,z,r,col=graphite){
     disc(x,y,z,r,.016,steel);disc(x,y,z+.016,r*.86,.037,col);
     for(let i=0;i<16;i++){let a=i*TAU/16;disc(x+r*.81*Math.sin(a),y+r*.81*Math.cos(a),z+.025,r*.052,.027,'#64818e')}
     let a=active?.75:-.56;m.rod([x,y,z+.056],[x+r*.6*Math.sin(a),y+r*.6*Math.cos(a),z+.056],r*.068,ceramic)
   }
   function lcd(x,y,z,w,h,digits='0.00'){
     m.box(x,y,z,w,h,.014,'#172935');m.box(x,y,z+.009,w*.92,h*.81,.007,active?'#123f50':'#335264');
     const s=Math.min(w/(digits.length*1.24),h*.405),start=x-s*.56*(digits.length-1);
     const seg=[[0,.68,.63,.1],[.31,.345,.1,.62],[.31,-.345,.1,.62],[0,-.68,.63,.1],[-.31,-.345,.1,.62],[-.31,.345,.1,.62],[0,0,.63,.1]];
     for(let i=0;i<digits.length;i++){
       const ch=digits[i],xx=start+i*s*1.12,lit=active?'#98ffdc':'#c3e2ec';
       if(ch==='.')m.box(xx,y-s*.65,z+.016,s*.17,s*.17,.004,lit);
       else for(let segID of (['012345','12','01643','01623','5612','05623','056234','012','0123456','012356'][+ch]||'6')){
         let [dx,dy,sw,sh]=seg[+segID];m.box(xx+s*dx,y+s*dy,z+.016,sw*s,sh*s,.004,lit)
       }
     }
   }
   function foot(x,y,z){m.cyl(x,y,z,.043,.044,rubber,16);m.cyl(x,y+.023,z,.038,.022,steel,16)}
   function vents(x,y,z,n,step,w){for(let i=0;i<n;i++)m.box(x,y+i*step,z,w,.009,.009,'#546775')}
   if(k==='leaf'){
     m.rod([-.014,.002,-.006],[.018,.003,.008],.0023,'#4b7e40');
     for(let i of [-1,1]){m.sphere(.009*i,.004,-.004*i,.013,.003,.008,'#7aa947',12,6);m.rod([.002*i,.006,0],[.018*i,.006,-.006*i],.00079,'#a8c779')}
   }else if(k==='knob'){
     disc(0,0,-.072,1,.127,graphite);
     for(let j=0;j<18;j++){let a=j*TAU/18;disc(.94*Math.cos(a),.94*Math.sin(a),-.068,.044,.115,'#7d96a2')}
     m.box(0,.43,-.08,.093,.62,.05,'#f3f5ff')
   }else if(k==='doseBody'||k==='pipette'){
     let small=k==='doseBody';
     if(!small)turned([[-.196,.001],[-.138,.005],[-.136,.006]],active?'#2bb3d4':'#b4d9e8',12);
     turned([[-.137,.005],[-.126,.006],[-.088,.0065],[-.073,.01]],steel,16);
     turned([[-.077,.009],[-.057,.012],[-.037,.015],[.015,.016],[.046,.019],[.058,.018],[.06,.015]],ceramic);
     for(let i=0;i<4;i++)m.cyl(0,-.059+i*.003,0,.0125,.0016,indigo,20);
     m.cyl(0,.051,0,.019,.005,aqua,24);m.cyl(0,.061,0,.015,.006,graphite,24);
     m.box(0,.04,-.018,.025,.009,.031,ceramic);
     m.box(0,.022,.016,.016,.029,.004,'#334b5e');for(let i=0;i<3;i++)m.box(0,.013+.008*i,.0184,.009,.004,.001,'#b9ced6');
     m.cyl(.015,.049,-.003,.005,.033,indigo,12);m.cyl(.015,.068,-.003,.006,.006,aqua,12);
     if(!small){
       m.cyl(0,.07,0,.006,.018,steel);m.cyl(0,.081,0,.013,.009,aqua);
       for(let j=0;j<m.v.length;j+=9){m.v[j]*=2.15;m.v[j+1]=(m.v[j+1]+.197)*2.15;m.v[j+2]*=2.15}
       m.cyl(0,.018,0,.076,.035,graphite);m.cyl(0,.041,0,.066,.016,steel)
     }
   }else if(k==='doseTip'){
     turned([[-.196,.001],[-.138,.005],[-.136,.006],[-.129,.006]],active?'#2bb3d4':'#b4d9e8',14);
     m.cyl(0,-.132,0,.0065,.004,'#dae9ef',14)
   }else if(k==='piston'){m.cyl(0,-.009,0,.006,.024,metallic,14);m.cyl(0,.001,0,.012,.009,aqua,24);m.cyl(0,.007,0,.010,.003,'#84d6cf',24)}
   else if(k==='rack01'){
     m.box(0,.009,0,.254,.018,.109,indigo);m.box(0,.036,0,.251,.037,.105,'#71a6bd');m.box(0,.056,0,.254,.006,.107,'#e0ebf3');
     for(let i=-3;i<=3;i++)for(let j of [-1,0,1])m.cyl(i*.032,.060,j*.031,.012,.003,graphite,10)
   }else if(k==='socket'){
     turned([[0,.006],[.027,.014],[.088,.015],[.09,.016]],'#badce8',20);
     m.cyl(0,.05,0,.0145,.014,v?'#44a6c4':'#92bdc9');
     for(let i=0;i<4;i++)m.box(0,.046+.010*i,.015,.012,.0008,.0007,ceramic);
     m.cyl(0,.091,0,.017,.005,ceramic,20);m.cyl(0,.094,0,.014,.001,'#507690',20)
   }else if(k==='flowline')m.cyl(0,.5,0,1,1,'#63bcd6',8)
   else if(k==='dispensingBottle'){
     turned([[-.068,.031],[-.062,.039],[.041,.039],[.055,.035],[.067,.018],[.094,.016]],'#85bbcb');
     m.cyl(0,-.018,0,.0396,.048,ceramic);m.cyl(0,-.003,0,.040,.009,indigo);m.cyl(0,.092,0,.018,.009,steel);
   }else if(k==='probe'){m.cyl(0,-.037,0,.007,.148,indigo,18);m.cyl(0,-.105,0,.006,.032,steel,16);m.cyl(0,.027,0,.009,.025,'#a3c0c9',16)}
   else if(k==='spatula'){m.rod([0,.033,0],[0,-.107,0],.0032,metallic);m.sphere(0,-.109,0,.014,.003,.021,steel,14,6)}
   else if(k==='forceps'){for(let i of [-1,1])m.cylinder([0,.045,0],[i*(v?.002:.009),-.115,0],.005,steel,8,.002)}
   else if(k==='weighBoat'){m.box(0,.005,0,.119,.009,.087,'#fafbff');if(v)m.sphere(0,.012,0,.025,.01,.022,'#e2d0a4',14,6)}
   else if(k==='tube'||k==='chromVial'){
     const tube=k==='tube';let h=tube?.45:.34;
     turned([[.006,.012],[.026,.038],[.066,.054],[h-.05,.054],[h-.042,.062],[h-.032,.062]],'#bcdbe2');
     m.cyl(0,.113,0,.055,.147,active?'#46acc9':'#9ec7d2');
     for(let j=0;j<6;j++)m.box(.020,.12+j*.036,.051,j%2?.022:.034,.003,.004,'#f9fcff');
     m.cyl(0,h-.01,0,.067,.051,tube?indigo:'#387e99',26);
     for(let j=0;j<20;j++)m.cyl(.067*Math.cos(j*TAU/20),h-.01,.067*Math.sin(j*TAU/20),.002,.043,'#597f9c',5);
     m.cyl(0,h+.016,0,.048,.002,ceramic,26);
   }else if(k==='bottle'){
     turned([[0,.102],[.017,.124],[.035,.129],[.397,.129],[.431,.126],[.455,.117],[.495,.079],[.519,.070],[.58,.070]],'#b6d2dc',32);
     m.cyl(0,.194,0,.131,.30,active?'#46a0bd':'#77b9cb',32);
     m.cyl(0,.396,0,.13,.008,'#eef4f8',32);
     m.cyl(0,.58,0,.085,.092,indigo,32);
     for(let i=0;i<32;i++)m.cyl(.084*Math.sin(i*TAU/32),.58,.084*Math.cos(i*TAU/32),.0035,.081,'#31668c',6);
     m.box(0,.21,.13,.167,.147,.009,ceramic);m.box(0,.25,.137,.147,.021,.006,aqua);
     for(let j=0;j<4;j++)m.box(-.009,.153+j*.016,.137,.12-j*.007,.004,.003,'#5d7a8c')
   }else if(k==='balance'){
     for(let i of [-1,1])for(let j of [-1,1])foot(.286*i,.023,.243*j);
     m.box(0,.102,0,.762,.113,.65,graphite);m.box(0,.169,0,.758,.12,.645,'#e1e7ec');
     m.box(0,.228,-.06,.71,.026,.502,metallic);
     ring(0,.252,-.064,.233,.026,graphite);ring(0,.27,-.064,.228,.017,'#8493a0');ring(0,.294,-.064,.212,.038,'#d1dce1');
     for(let j of [-1,1]){m.cyl(.317*j,.479,-.297,.017,.463,metallic);m.cyl(.317*j,.47,.168,.009,.458,'#a2c1cb');m.box(.317*j,.695,-.067,.021,.026,.484,steel)}
     m.box(0,.695,-.295,.654,.026,.032,metallic);m.box(0,.695,.171,.654,.019,.021,'#c6d5da');
     lcd(-.121,.162,.329,.342,.116,active?'10.0':'0.0');
     for(let i=0;i<3;i++){disc(.117+i*.08,.157,.327,.029,.018,i===2?aqua:graphite);disc(.117+i*.08,.157,.345,.016,.002,'#d3dfeb')}
   }else if(k==='mixer'){
     m.box(0,.052,0,.69,.097,.661,graphite);m.box(0,.132,0,.697,.126,.667,ceramic);m.box(0,.193,0,.661,.029,.641,steel);m.box(0,.224,0,.624,.047,.597,ceramic);
     ring(0,.251,0,.248,.012,'#879eaf');ring(0,.26,0,.240,.012,'#dde4ed');
     turned([[.266,.161],[.277,.174],[.304,.172],[.51,.089],[.54,.067],[.70,.067],[.712,.075],[.728,.075]],'#afced8',32);
     turned([[.28,.174],[.303,.173],[.423,.126]],active?'#449984':'#79bacc',32);
     m.cyl(0,.73,0,.066,.004,'#546e85');
     for(let j=0;j<4;j++)m.box(0,.323+.037*j,.169-.015*j,.052,.004,.005,ceramic);
     lcd(-.125,.124,.336,.254,.083,active?'300':'000');dial(.187,.116,.337,.064)
   }else if(k==='centrifuge'){
     m.box(0,.096,0,1.16,.17,.859,graphite);m.box(0,.389,0,1.225,.541,.904,ceramic);
     m.box(0,.644,0,1.223,.046,.905,'#909ea9');m.box(0,.692,0,1.218,.071,.895,'#dee4eb');
     if(open){
       for(const [y,r,h,c] of [[.743,.39,.038,'#758791'],[.762,.363,.014,'#263a47'],[.783,.328,.047,'#637687'],[.813,.312,.024,'#a2b2bd'],[.83,.092,.057,'#536776'],[.875,.063,.038,steel]])ring(0,y,-.05,r,h,c);
       for(let j=0;j<8;j++){let a=j*pi/4,x=Math.sin(a)*.246,z=-.05+Math.cos(a)*.246;ring(x,.835,z,.054,.02,graphite);ring(x,.845,z,.044,.003,'#132739')}
       m.box(0,1.114,-.406,1.183,.782,.099,ceramic);disc(0,1.111,-.352,.353,.02,steel);disc(0,1.111,-.329,.315,.017,'#607686');disc(0,1.111,-.310,.292,.012,'#a9b9c3')
     }else{m.box(0,.778,0,1.211,.112,.898,'#c4d0d9');m.box(0,.838,0,1.164,.04,.858,ceramic);m.box(0,.766,.452,.4,.044,.026,'#263a47');ring(0,.859,0,.072,.009,'#78909d')}
     m.box(0,.395,.455,1.126,.253,.027,graphite);lcd(-.21,.411,.474,.424,.148,active?'2000':'0000');lcd(.118,.410,.474,.167,.108,'07');
     dial(.415,.408,.462,.081);disc(.258,.416,.479,.034,.02,aqua);disc(.258,.332,.479,.026,.02,'#ea8464');
     for(let j of [-1,1])for(let i=0;i<10;i++)m.box(.614*j,.237+i*.031,-.098,.008,.012,.337,'#6f818a')
   }else if(k==='microscope'){
     m.box(0,.048,0,.741,.085,.596,graphite);m.box(0,.108,0,.727,.1,.58,ceramic);m.box(0,.162,-.064,.593,.059,.364,'#c3cdd6');
     m.cylinder([-.185,.15,-.12],[-.22,.694,-.12],.103,ceramic,24,.091);m.cylinder([-.22,.694,-.12],[.11,.851,-.04],.098,ceramic,24,.103);
     m.sphere(-.22,.692,-.12,.096,.094,.096,ceramic,20,12);
     m.box(.112,.838,-.027,.29,.206,.239,ceramic);ring(.114,.739,-.01,.142,.052,steel);ring(.114,.694,-.01,.151,.049,graphite);
     for(let i of [-1,1]){
       let p=[.101+i*.077,.889,.014],q=[.058+i*.077,1.122,.193];m.cylinder(p,q,.054,graphite,24,.05);
       m.cylinder(interpolate(p,q,.35),interpolate(p,q,.44),.057,metallic,22);
       m.cylinder(interpolate(p,q,.78),q,.065,'#1b2731',24);m.cylinder(q,interpolate(p,q,1.022),.041,'#325376',24);
       m.cylinder([-.20+i*.067,.385,.037],[-.20+i*.132,.385,.037],.085,graphite,24);
     }
     for(let i=0;i<4;i++){let a=i*pi/2,x=.112+.098*Math.cos(a),z=.098*Math.sin(a)-.01;ring(x,.598,z,.037,.144,metallic);ring(x,.555,z,.038,.019,['#408dc3','#edb747','#d4494f','#65b693'][i]);ring(x,.514,z,.031,.028,graphite)}
     m.box(.098,.43,0,.512,.055,.402,graphite);m.box(.109,.463,.039,.235,.01,.101,'#9bc6d0');m.box(-.035,.473,.055,.022,.016,.161,steel);
     for(let i=0;i<3;i++)ring(.117,.314+i*.033,.0,.085+i*.006,.027,graphite);
     ring(.122,.203,.0,.117,.034,'#334656');ring(.122,.227,0,.085,.021,active?'#ffeaad':'#ace0ec');dial(-.24,.389,.141,.092);
     m.box(.196,.117,.30,.112,.037,.022,active?aqua:graphite);m.rod([-.112,.479,.118],[.08,.479,.118],.009,steel)
   }else return false;
   return true
 }
 function fittingsDetail(m,k,v){
   const active=v==='active',status=active?'#72edbf':'#7893a4';
   const sizes={sequencer:[1.34,.8,.9],plateReader:[1.18,.76,.58],autoclave:[1.17,.90,1.04],growthChamber:[1.34,.78,1.22],laminar:[1.74,.9,1.44],cycler:[.85,.61,.476],spectro:[.93,.66,.32],analyzer:[.84,.66,.32],phMeter:[.5,.43,.21]};
   if(sizes[k]){
     let [w,d,h]=sizes[k];
     for(let side of [-1,1])for(let j=0;j<8;j++)m.box(side*(w/2+.004),h*.24+j*h*.04,-d*.18,.008,.012,d*.346,'#586e7e');
     for(let x of [-1,1])for(let z of [-1,1])m.cyl(x*w*.39,.02,z*d*.39,.034,.04,graphite,10);
     let yy=k==='laminar'?1.33:h*.89;
     m.box(-.315*w,yy,d*.5+.012,.19*w,.035,.014,indigo);
     m.box(-.315*w,yy,d*.5+.023,.115*w,.006,.006,ceramic);
     if(k!=='laminar')m.box(.269*w,.086,d*.5+.015,.175*w,.011,.008,status)
   }
   if(k==='autoclave'){for(let j=0;j<12;j++){let a=j*pi/6;m.cylinder([-.14+.332*Math.sin(a),.60+.332*Math.cos(a),.50],[-.14+.332*Math.sin(a),.60+.332*Math.cos(a),.53],.0145,steelColor(),6)}
     for(let i=0;i<5;i++)m.box(.41,.337+.022*i,.49,.166,.009,.011,graphite)
   }
   if(k==='laminar'){for(let j=0;j<18;j++)m.box(-.71+j*.079,1.317,.459,.018,.11,.008,'#778e98');
     for(let i=0;i<12;i++)m.box(-.05,.35+.028*i,-.301,1.348,.006,.011,'#82979e')}
   if(k==='growthChamber'&&v==='open'){
     m.box(-.63,.695,.887,.054,.939,.865,'#c3d1d9');m.box(-.585,.695,.887,.047,.837,.79,graphite);
     m.rod([-.669,.49,1.24],[-.669,.89,1.24],.021,metallic);
     for(let j=0;j<3;j++)m.box(-.12,.36+j*.22,.556,.785,.021,.156,metallic);
   }
   if(k==='sequencer'||k==='plateReader'){
     let unit=k==='sequencer',x=unit?-.29:-.12,y=unit?.517:.256,z=unit?.511:.489;
     if(v==='open'){m.box(x,y,z,.537,.043,.29,graphite);m.box(x,y+.021,z,.48,.014,.233,metallic)}
     for(let j of [-1,1])m.box(x+j*.253,y+.02,z,.016,.044,.301,metallic);
     if(unit)for(let j=0;j<6;j++)m.box(.292+j*.038,.195,.413,.021,.079,.012,'#597586')
   }
   if(k==='hplc')for(let k=0;k<3;k++)for(let j=0;j<4;j++)m.box(-.34,.181+k*.31+.024*j,.394,.077,.008,.008,graphite);
   function steelColor(){return '#dfe7ed'}
 }
 // Motion tracks are normalized to display time. No instrument control values
 // are derived from them. The same analytic two-link solve drives both arms.
 const unitAxes=[[1,0,0],[0,1,0],[0,0,1]],rotate=(a,p)=>add(add(mul(a[0],p[0]),mul(a[1],p[1])),mul(a[2],p[2]));
 const euler=(yaw=0,pitch=0,roll=0)=>unitAxes.map(([x,y,z])=>{
   let u=x*Math.cos(roll)-y*Math.sin(roll),v=x*Math.sin(roll)+y*Math.cos(roll);
   y=v*Math.cos(pitch)-z*Math.sin(pitch);z=v*Math.sin(pitch)+z*Math.cos(pitch);
   return [u*Math.cos(yaw)+z*Math.sin(yaw),y,z*Math.cos(yaw)-u*Math.sin(yaw)]
 });
 function linkAxes(a,b,diam=1,axis=[1,0,0]){
   const d=sub(b,a),y=norm(d),z=norm(cross(Math.abs(dot(axis,y))>.978?[0,0,1]:axis,y)),x=cross(y,z);
   return [mul(x,diam),d,mul(z,diam)]
 }
 function solveArm(shoulder,target,side,raise=0){
   const a=.315,b=.278,dir=norm(sub(target,shoulder)),distance=clamp(Math.hypot(...sub(target,shoulder)),.066,a+b-.0001);
   const bend=[side*(.67+.22*raise),-1+1.09*raise,-.35],knee=norm(sub(bend,mul(dir,dot(dir,bend))));
   const projection=(distance*distance+a*a-b*b)/(2*distance);
   return {elbow:add(shoulder,add(mul(dir,projection),mul(knee,Math.sqrt(Math.max(0,a*a-projection*projection))))),wrist:add(shoulder,mul(dir,distance))}
 }
 function track(t,frames){
   for(let i=1;i<frames.length;i++){let [t1,p1]=frames[i];if(t<=t1){let [t0,p0]=frames[i-1];return interpolate(p0,p1,smooth(t,t0,t1))}}
   return frames.at(-1)[1]
 }
 const deck=1.025;
 // Coordinates are in the operator's frame. Positive Z points from the
 // operator towards the instrument, positive X is the operator's left.
 const fittings={
  balance:[.54,.56,0,.00,.585,.313,-.12,.348,.16],
  mixer:[.54,.62,0,0,.62,.73,-.187,.393,.116],
  phMeter:[.74,.55,.00,-.09,.62,.34,.0,.38,.22],
  microscope:[.54,.62,.06,-.07,.56,.47,.24,.198,.389],
  centrifuge:[.434,.675,0,0,.6967,.81,-.258,.499,.416],
  autoclave:[.52,.75,0,.14,.44,.58,-.41,.526,.54],
  incubator:[.54,.75,0,.12,.44,.52,-.54,.466,.9],
  hood:[.57,.76,0,0,.58,.18,-.48,.515,1.34],
  cycler:[.56,.61,0,0,.58,.50,0,.375,.29],
  sequencer:[.55,.73,0,.29,.46,.55,-.43,.475,.42],
  reader:[.56,.72,0,.12,.45,.32,-.34,.448,.33],
  spectro:[.6,.62,0,-.28,.65,.52,.15,.362,.32],
  analyzer:[.6,.62,0,-.28,.65,.52,.15,.362,.32],
  hplc:[.49,.69,.02,-.5,.63,.58,.16,.433,.24],
  stain:[.73,.53,0,0,.44,.18,.09,.41,.17],
  burner:[.55,.54,0,0,.47,.64,.0,.42,.18]
 };
 function choreography(a,t,items){
  const g=a.gesture!==undefined?a.gesture:((a.hold||a.consume)?'load':a.give?'unload':'panel'),id=a.device;
  const [scale,z,x,px,pz,py,bx,bz,by]=fittings[id]||[.74,.54,0,0,.50,.16,0,.41,.14];
  const at=[x+px*scale,deck+py*scale,pz],button=[x+bx*scale,deck+by*scale,z-bz*scale];
  let props=[],support=[.21,1.087,.365],hand=[-.19,1.19,.34],mode='grip',leftMode='rest',press=0,curl=1,tilt=0;
  let target=at;
  const prop=(kind,p,s,variant='',axes=unitAxes)=>props.push({kind,p,s,variant,axes});
  const pip=['tip','eject','aspirate','dispense','plate'].includes(g),timer=a.timer||a.result&&g==='model';
  const profile=pip?'pipette':g==='mediumWeigh'?'weigh':g==='phAdjust'?'meter':timer||!g||g==='panel'?'control':g==='pour'?'pour':['load','unload','heat','rinse'].includes(g)?'carry':'tool';
  if(profile==='pipette'){
    let pos=g==='dispense'||g==='eject'?.055:-.068;
    target=[pos,1.15,.46];
    if(g==='plate'){target=[-.07+.14*smooth(t,.24,.79),1.084,.472];prop('microplate',[0,1.026,.475],.55)}
    else{prop('rack01',[0,1.027,.46],1);prop('socket',[-.068,1.052,.46],1,g==='aspirate'?'cyan':'');prop('socket',[.055,1.052,.46],1,g==='dispense'&&t>.56?'cyan':'')}
    const away=[-.16,1.36,.345],over=add(target,[0,.258,0]),dip=add(target,[0,.182,0]);
    hand=track(t,[[0,away],[.26,over],[.43,dip],[.65,dip],[.82,over],[1,away]]);
    support=track(t,[[0,support],[.24,[.147,1.074,.425]],[.84,[.147,1.074,.425]],[1,support]]);
    let push=smooth(t,.42,.57),release=smooth(t,.65,.77);
    press=g==='aspirate'?smooth(t,.09,.25)-push:push-release;
    mode='pipette';leftMode='brace';
    let loaded=(g==='aspirate'?push:g==='dispense'?1-push:0);
    prop('doseBody',hand,1,loaded>.5?'filled':'');prop('piston',add(hand,[0,.078-.012*press,0]),1);
    let fixed=add(target,[0,.182,0]);
    let attached=g==='tip'?t>=.43:g==='eject'?t<.56:true;
    prop('doseTip',attached?hand:fixed,1,loaded>.5?'filled':'');
  }else if(profile==='control'){
    mode='point';target=button;
    if(id==='microscope'||id==='mixer'){mode='dial';target=button}
    const offset=mode==='dial'?[0,0,-.007]:[0,0,-.007];
    hand=track(t,[[0,hand],[.23,add(target,[0,.02,-.08])],[.35,add(target,offset)],[.56,add(target,offset)],[.76,add(target,[0,.01,-.08])],[1,hand]]);
    press=smooth(t,.3,.4)-smooth(t,.51,.62);tilt=mode==='dial'?smooth(t,.32,.57)*.75:0;
    if(mode==='dial'){
      let r=id==='microscope'?.037:.024;
      prop('knob',add(button,[0,0,-.0035]),r,'',euler(0,0,.45-tilt));
    }
  }else if(profile==='pour'){
    const above=add(at,[-.092,.086,0]);let rest=[-.205,1.245,.35];
    hand=track(t,[[0,rest],[.32,above],[.74,above],[1,rest]]);
    tilt=-1.97*(smooth(t,.25,.49)-smooth(t,.63,.85));const ax=euler(0,0,tilt);
    prop('dispensingBottle',hand,1,'',ax);target=at;
    if(tilt<-1.62){let mouth=add(hand,rotate(ax,[0,.099,0]));let end=[mouth[0],at[1]+.004,mouth[2]];prop('flowline',mouth,1,'',linkAxes(mouth,end,.0018))}
    support=[.17,1.093,.416];leftMode='brace';
  }else if(profile==='meter'||profile==='weigh'||profile==='tool'){
    mode='pinch';let base=add(at,[0,.118,0]),source=[-.18,1.22,.355];
    if(profile==='meter'){base=[-.24,1.201,.433];prop('socket',[-.24,1.024,.433],1,'cyan')}
    let sweep=profile==='tool'?.052*Math.sin(TAU*2*smooth(t,.32,.76)):0;
    let low=add(base,[sweep,profile==='tool'?.007*Math.cos(t*20):0,0]);
    hand=track(t,[[0,source],[.27,add(base,[0,.095,0])],[.38,low],[.71,low],[.85,add(base,[0,.095,0])],[1,source]]);
    prop(profile==='meter'?'probe':profile==='weigh'?'spatula':'forceps',hand,1,t>.45&&t<.74?'closed':'');
    support=[.222,1.074,.362];leftMode='brace';target=base;
    if(id==='plantBench'||id==='hood'){
      const life=t>.38&&t<.74?add(hand,[.0,-.116,0]):[.021,at[1]+.006,at[2]];
      prop('leaf',life,1);
    }
    if(profile==='weigh')support=[.248,1.074,.379];
    if(profile==='weigh')prop('weighBoat',at,1,t>.56?'filled':'');
  }else{
    const k=items[a.hold||a.give]?.kind||'tube',sc=({tube:.26,bottle:.265,slide:.32,plantJar:.28,petri:.45,dnaCassette:.32,microplate:.47,cuvette:.25,chromVial:.26})[k]||.32;
    const h=({tube:.08,bottle:.10,plantJar:.095,slide:.01,petri:.022,microplate:.02,dnaCassette:.016,cuvette:.055,chromVial:.06})[k]||.05;
    let slot=at.slice();
    if(id==='centrifuge'){slot[0]+=scale*.246*(a.id==='spinLoadB'?1:-1);slot[1]-=.024;slot[2]=z+.05*scale}
    if(id==='balance'||id==='spectro'||id==='cycler')slot[2]-=.012;
    let start=[-.225,1.025,.35],raised=add(slot,[0,.085,-.08]),u=g==='unload'?1-t:t;
    if(['autoclave','reader','sequencer','incubator'].includes(id))raised=add(slot,[0,.007,-.129]);
    if(g==='heat'||g==='rinse'){slot=add(slot,[0,.012,0]);u=Math.sin(Math.PI*t)*.67}
    let pos=track(u,[[0,start],[.135,start],[.35,add(start,[0,Math.max(.105,raised[1]-start[1]),-.056])],[.54,raised],[.7,slot],[1,slot]]);
    let f=smooth(u,.725,.94);curl=smooth(u,.02,.14)*(1-smooth(u,.69,.8));
    hand=add(pos,[-.002-.10*f,h+.055*f,-.09*f]);
    if(k==='slide'||k==='dnaCassette'||k==='microplate'){
      hand=add(hand,[-.038,.013,-.026]);
    }mode=h<.04?'pinch':'grip';target=slot;
    prop(k,pos,sc,'filled');leftMode='brace';
  }
  const stages={pipette:['Подводит дозатор','Совмещает наконечник с меткой','Работает поршнем','Поднимает дозатор'],control:mode==='dial'?['Подводит кисть к регулятору','Обхватывает ручку','Поворачивает регулятор','Отводит руку']:['Подводит кисть к панели','Совмещает палец с кнопкой','Нажимает и отпускает кнопку','Проверяет отклик прибора'],carry:['Берёт предмет','Поднимает и переносит','Совмещает с посадочным местом','Завершает перенос'],tool:['Берёт инструмент','Подводит к рабочей зоне','Выполняет движение кистью','Возвращает инструмент'],pour:['Берёт флакон','Подводит к сосуду','Наклоняет флакон','Выпрямляет кисть'],meter:['Берёт датчик','Подводит к ёмкости','Проверяет показание','Поднимает датчик'],weigh:['Берёт шпатель','Совмещает с чашей','Переносит учебный материал','Отводит шпатель']};
  if(g==='unload')stages.carry=['Подводит руку к предмету','Берёт предмет','Переносит предмет на стол','Отпускает предмет'];
  if(g==='tip')stages.pipette=['Подводит дозатор','Совмещает с насадкой','Присоединяет наконечник','Поднимает дозатор'];
  if(g==='eject')stages.pipette=['Подводит дозатор','Совмещает наконечник с меткой','Отсоединяет наконечник','Отводит дозатор'];
  return {profile,hand,support,mode,leftMode,curl,press,tilt,props,target,device:[x,deck,z],scale,caption:stages[profile][t<.18?0:t<.39?1:t<.72?2:3]}
 }
 function rig(person,pose=null,clock=0){
   let angle=person.rot||0,frame=euler(angle),org=[person.x,person.y||0,person.z],parts=[],female=person.kind==='staff',v=female?'f':'m';
   const put=(kind,p,scale=1,variant='',axes=unitAxes)=>{
     const pos=add(org,rotate(frame,p)),basis=axes.map(a=>rotate(frame,mul(a,scale)));
     parts.push({id:person.id+'-'+parts.length,kind,variant,x:pos[0],y:pos[1],z:pos[2],basis})
   };
   const bone=(k,a,b,r=1,axis,variant='')=>put(k,a,1,variant,linkAxes(a,b,r,axis));
   const walking=person.variant.startsWith('walk'),beat=clock*9,wave=walking?Math.sin(beat):0;
   const bob=walking?.019*Math.abs(Math.sin(beat)):.003*Math.sin(clock*2),lean=pose?.145:0;
   const spine=euler(walking?.045*wave:0,lean),root=[0,.92+bob,0],body=p=>add(root,rotate(spine,sub(p,[0,.92,0])));
   put('coat',body([0,0,0]),1,v,spine);
   let aim=pose?Math.atan2(pose.hand[0],.65):walking?.045*wave:(female?-.20:.19);
   const look=pose?Math.atan2(1.555-pose.hand[1],Math.max(.28,pose.hand[2]-.12)):0;
   const headFrame=euler(aim,pose?clamp(.22+.37*look,.09,.59)+.012*Math.cos(clock*1.4):.03);
   put('head',add(body([0,1.586,.014]),[0,0,pose?.037:0]),1,v,headFrame);
   for(let j of [-1,1]){
     let dz=j*.19*wave,lift=walking?.072*Math.max(0,j*Math.cos(beat)):0;
     const ankle=[j*.092,.085+lift,dz],knee=[j*.096,.45+lift*.5,.022+dz*.44+lift*.96],hip=body([j*.092,.8,0]);
     bone('trouser',hip,knee);bone('trouser',knee,ankle);put('sneaker',[ankle[0],lift,ankle[2]]);
     const main=j===-1,reach=pose&&main?smooth(pose.hand[2],.47,.71):0;
     const shoulder=body([j*(female?.182:.202),1.365+.016*reach,.056*reach]);
     let grip=pose?(main?pose.mode:pose.leftMode):'rest',hand=pose?(main?pose.hand:pose.support):[j*.255,.794+bob,.065-j*wave*.166];
     const turning=grip==='dial',point=grip==='point',rest=grip==='rest'&&!pose,brace=grip==='brace'||(pose&&grip==='rest'),pinch=grip==='pinch';
     let direction=rest?norm([-.04*j,-1,.13-j*wave*.32]):norm([-.22*j,point?.025:brace?-.24:pinch?-.12:.13,1]);
     const len=point?.165:brace?.119:rest?.105:.086;
     let desired=sub(hand,mul(direction,len));
     if(!rest&&!point&&!brace)desired[0]+=j*(pinch?.025:.032);
     if(grip==='pipette')desired[1]+=.013;
     if(grip==='grip'&&pose){desired[0]+=.003;desired[2]+=.001}
     if(pinch)desired[1]-=.018;
     if(turning)desired=add(hand,[-.023,.004,-.115]);
     // High reach clears the rim of a tall instrument without stretching the forearm.
     const liftArm=main&&pose?.profile==='carry'?smooth(hand[1],1.3,1.419)*smooth(hand[2],.35,.54):0;
     const {wrist,elbow}=solveArm(shoulder,desired,j,liftArm);
     bone('sleeve',sub(shoulder,[0,-.046,0]),elbow,1,undefined,v);put('elbow',elbow,1,v);bone('lowerSleeve',elbow,wrist,1,undefined,v);
     bone('cuff',interpolate(elbow,wrist,.89),add(wrist,mul(direction,.022)));
     if(point)direction=norm(sub(hand,wrist));
     let across=norm(cross(direction,brace||point?[0,1,0]:[-1,0,0]));
     if(turning)across=rotate(euler(0,0,.45-pose.tilt),across);
     const palmx=norm(cross(direction,across));
     put('palm',wrist,1,'',[palmx,mul(direction,.085),across]);
     const gripScale=pose&&main?pose.curl:1;
     const joint=(a,b,r)=>{bone('digit',a,b,r);put('joint',b,r*.96)};
     for(let i=0;i<4;i++){
       const off=(i-1.5)*.019,base=add(add(wrist,mul(direction,.071)),mul(across,off));
       let bent=rest?.32:brace?.285:(point&&i===0)?0:(1.30+.046*i)*gripScale;
       let p=base;
       for(let k=0;k<3;k++){
         let bend=bent*[.36,1.08,1.95][k],towards=brace||point?[0,-1,0]:[-j,0,0];
         const step=add(mul(direction,Math.cos(bend)),mul(towards,Math.sin(bend)));
         let q=add(p,mul(norm(step),[.033,.024,.019][k]*(i===3?.82:1)));
         if(point&&i===0)q=interpolate(base,hand,[.43,.77,1][k]);
         if(turning){
           const t=.45-pose.tilt,r=(pose.props.find(x=>x.kind==='knob')?.s||.035)+.008;
           let phi=2.0+i*.50;
           const dst=add(hand,rotate(euler(0,0,t),[Math.cos(phi)*r,Math.sin(phi)*r,-.004]));
           q=add(interpolate(base,dst,[.43,.77,1][k]),[-.015,-.006,0].map(v=>v*(1-k*.5)))
         }else if(pinch&&i===0){
           q=add(hand,[[-.020,.016,.009],[-.010,.014,.017],[.002,.008,.011]][k]);
         }
         joint(p,q,.0105-k*.0008);p=q;
       }
     }
     let base=add(add(wrist,mul(direction,.039)),mul(across,-.022));
     let thumb=grip==='pipette'?add(hand,[0,.087-.012*pose.press,0]):add(add(wrist,mul(direction,.078)),brace||point?[j*.036,0,0]:[-j*.042,.020,.005]);
     if(pinch)thumb=add(hand,[.009,.009,-.007]);
     if(turning)thumb=add(hand,rotate(euler(0,0,.45-pose.tilt),[.031,.002,-.012]));
     let mid=add(interpolate(base,thumb,.49),[-j*.012,rest?0:.016,-.009]);
     joint(base,mid,.016);joint(mid,thumb,.0135);
     if(grip==='pipette'||pinch)bone('digit',add(base,mul(direction,.015)),interpolate(mid,thumb,.045),.018);
   }
   if(pose)for(const p of pose.props)put(p.kind,p.p,p.s,p.variant,p.axes);
   return parts
 }
 // Shared material and camera pipeline. Negative red denotes an atlas index;
 // G/B store projected coordinates on a fully volumetric, triangulated mesh.
 const shaderVert=`attribute vec3 aPos,aNormal,aColor;uniform mat4 uProjection,uView,uModel;uniform mat3 uLight;varying vec3 col,nrm,world;varying float depth;
 void main(){vec4 w=uModel*vec4(aPos,1.);vec4 v=uView*w;gl_Position=uProjection*v;col=aColor;nrm=normalize(uLight*aNormal);world=w.xyz;depth=-v.z;}`;
 const shaderFrag=`precision mediump float;varying vec3 col,nrm,world;varying float depth;uniform vec3 uEye;uniform sampler2D faces,cloth;uniform float readyFace,readyCloth;
 void main(){
 if(col.r < -2.5){gl_FragColor=vec4(.04,.11,.17,col.g);return;}
 vec3 N=normalize(nrm),L=normalize(vec3(-.38,1.,.56)),E=normalize(uEye-world);
 float sun=max(dot(N,L),0.),bounce=max(dot(N,normalize(vec3(.76,.38,-.54))),0.);
 float diffuse=.64+.32*sun+.15*bounce+.042*N.y;
 vec3 base=col;
 if(col.r<-.5){if(col.r< -1.5)base=mix(vec3(.94),texture2D(cloth,col.gb).rgb,readyCloth);else base=mix(vec3(.76,.60,.49),texture2D(faces,col.gb).rgb,readyFace);
 diffuse=.83+.18*sun+.07*bounce;}
 float g=pow(max(0.,dot(N,normalize(E+L))),45.)*(col.r < 0.0 ? 0.016 : 0.126);
 float fresnel=pow(1.-max(0.,dot(N,E)),4.)*.035;
 vec3 rgb=base*diffuse+vec3(.008,.014,.022)+g+fresnel;
 gl_FragColor=vec4(mix(rgb,vec3(.73,.82,.86),smoothstep(6.,23.,depth)*.42),1.);
 }`;
 function renderer(canvas,stations){
  let gl=canvas.getContext('webgl',{antialias:true,alpha:false})||canvas.getContext('experimental-webgl',{antialias:true,alpha:false});
  let ctx=gl?null:canvas.getContext('2d',{alpha:false});
  if(!gl&&!ctx)throw Error('No supported canvas');
  let room=makeRoom(stations),meshCache=new Map(),W=0,H=0,ratio=1,f=1,near=.034,frame={},last='',atlas=[],revision=0;
  let drawOne,begin,clearDepth,present,loadAtlas;
  const getModel=(k,v)=>{const id=k+':'+v;if(!meshCache.has(id))meshCache.set(id,model(k,v));return meshCache.get(id)};
  function transformed(o){
    let basis=o.basis||euler(o.rot||0).map(a=>mul(a,o.scale||1));
    return {org:[o.x,o.y,o.z],axes:basis,normal:basis.map(a=>mul(a,1/Math.max(1e-10,dot(a,a))))}
  }
  function resize(){
   let w=canvas.clientWidth||1,h=canvas.clientHeight||1;
   let zoom=Math.min(window.devicePixelRatio||1.0,gl?1.75:1.28,(gl?1920:1366)/w,(gl?1440:950)/h);
   let nw=Math.max(1,Math.round(w*zoom)),nh=Math.max(1,Math.round(h*zoom));
   if(nw!==W||nh!==H){W=canvas.width=nw;H=canvas.height=nh;ratio=W/H;f=.5*H/Math.tan((ratio<.9?78:58)*pi/360);last='';if(gl)gl.viewport(0,0,W,H)}
  }
  if(gl){
   function compile(type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
   let pg=gl.createProgram();gl.attachShader(pg,compile(gl.VERTEX_SHADER,shaderVert));gl.attachShader(pg,compile(gl.FRAGMENT_SHADER,shaderFrag));gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));gl.useProgram(pg);
   let ap=gl.getAttribLocation(pg,'aPos'),an=gl.getAttribLocation(pg,'aNormal'),ac=gl.getAttribLocation(pg,'aColor'),u=k=>gl.getUniformLocation(pg,k);
   let up=u('uProjection'),uv=u('uView'),um=u('uModel'),ul=u('uLight'),ue=u('uEye');
   [ap,an,ac].forEach(a=>gl.enableVertexAttribArray(a));
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.71,.79,.85,1);
   let tex=[0,1].map(i=>{
    let tt=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tt);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([237,242,247,255]));gl.uniform1i(u(i?'cloth':'faces'),i);return tt
   });
   loadAtlas=(im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.uniform1f(u(i?'readyCloth':'readyFace'),1)};
   begin=()=>{
    const {right:r,up:t,forward:l,eye:e}=frame,b=mul(l,-1),far=57;
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3fv(ue,e);
    gl.uniformMatrix4fv(uv,false,[r[0],t[0],b[0],0,r[1],t[1],b[1],0,r[2],t[2],b[2],0,-dot(r,e),-dot(t,e),-dot(b,e),1]);
    gl.uniformMatrix4fv(up,false,[2*f/W,0,0,0,0,2*f/H,0,0,-frame.shiftX*2,frame.shiftY*2,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0])
   };
   const cache=new WeakMap();
   drawOne=(mesh,tr)=>{
    let buf=cache.get(mesh);if(!buf){buf=gl.createBuffer();cache.set(mesh,buf);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.v),gl.STATIC_DRAW)}else gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.vertexAttribPointer(ap,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(ac,3,gl.FLOAT,false,36,24);
    gl.uniformMatrix4fv(um,false,[...tr.axes[0],0,...tr.axes[1],0,...tr.axes[2],0,...tr.org,1]);gl.uniformMatrix3fv(ul,false,tr.normal.flat());gl.drawArrays(gl.TRIANGLES,0,mesh.v.length/9);
   };
   clearDepth=()=>gl.clear(gl.DEPTH_BUFFER_BIT);present=()=>{};
  }else{
   // Perspective-correct z-buffer for devices with WebGL disabled. This removes
   // painter-order artifacts between hands, sleeves, tables and fine controls.
   let im,depth,pixels;const sun=norm([-.38,1,.56]),fill=norm([.76,.38,-.54]);
   loadAtlas=(image,i)=>{let surface=document.createElement('canvas');surface.width=image.width;surface.height=image.height;let c=surface.getContext('2d');c.drawImage(image,0,0);atlas[i]=c.getImageData(0,0,image.width,image.height)};
   clearDepth=()=>depth.fill(0);
   begin=()=>{if(!im||im.width!==W||im.height!==H){im=ctx.createImageData(W,H);pixels=new Uint32Array(im.data.buffer);depth=new Float32Array(W*H)}clearDepth();pixels.fill(0xffe3d7c9)};
   present=()=>ctx.putImageData(im,0,0);
   function tri(a,b,c,material,texture){
    let ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1];
    let minX=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxX=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx)));
    let minY=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxY=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));
    if(minX>maxX||minY>maxY)return;
    let area=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(area)<.01)return;
    let dx1=(by-cy)/area,dy1=(cx-bx)/area,dx2=(cy-ay)/area,dy2=(ax-cx)/area;
    let d0=a[2],d1=b[2],d2=c[2],red=material[0],green=material[1],blue=material[2],channel=texture?.data;
    for(let y=minY;y<=maxY;y++){
      let A=dx1*(minX+.5-cx)+dy1*(y+.5-cy),B=dx2*(minX+.5-cx)+dy2*(y+.5-cy);
      for(let x=minX,k=y*W+x;x<=maxX;x++,k++,A+=dx1,B+=dx2){
        if(A<-.000001||B<-.000001||A+B>1.000001)continue;
        let C=1-A-B,z=A*d0+B*d1+C*d2;if(z<depth[k])continue;depth[k]=z;
        if(material[0]===-3){
          const alpha=(A*a[3]+B*b[3]+C*c[3])/z,k0=pixels[k];
          const rr=k0&255,gg=(k0>>8)&255,bb=(k0>>16)&255;
          pixels[k]=0xff000000|((bb+(43-bb)*alpha)<<16)|((gg+(28-gg)*alpha)<<8)|((rr+(10-rr)*alpha)|0);
          continue
        }
        let light=A*a[5]+B*b[5]+C*c[5];
        if(channel){
         let u=(A*a[3]+B*b[3]+C*c[3])/z,v=(A*a[4]+B*b[4]+C*c[4])/z;
         let off=((u*texture.width|0)+(v*texture.height|0)*texture.width)*4;
         red=channel[off];green=channel[off+1];blue=channel[off+2]
        }
        pixels[k]=0xff000000|(Math.min(255,blue*light+5)<<16)|(Math.min(255,green*light+3)<<8)|(Math.min(255,red*light+2)|0)
      }
    }
   }
   const vertex=()=>new Float64Array(6),A=vertex(),B=vertex(),C=vertex(),Q=vertex(),R=vertex();
   function projectPoint(p){let iz=1/p[2];p[0]=frame.cx+p[0]*f*iz;p[1]=frame.cy-p[1]*f*iz;p[2]=iz;p[3]*=iz;p[4]*=iz;return p}
   const edge=(a,b,out)=>{let t=(near-a[2])/(b[2]-a[2]);for(let i=0;i<6;i++)out[i]=a[i]+t*(b[i]-a[i]);return out};
   function paint(a,b,c,color,tex){
    if(a[2]>=near&&b[2]>=near&&c[2]>=near){tri(projectPoint(a),projectPoint(b),projectPoint(c),color,tex);return}
    if(a[2]<near&&b[2]<near&&c[2]<near)return;
    if(a[2]<near){if(b[2]>=near)[a,b,c]=[b,c,a];else [a,b,c]=[c,a,b]}
    if(c[2]>=near)[b,c]=[c,b];
    edge(a,c,Q);
    if(b[2]<near){edge(a,b,R);tri(projectPoint(a),projectPoint(R),projectPoint(Q),color,tex)}
    else{edge(b,c,R);projectPoint(a);projectPoint(b);projectPoint(Q);projectPoint(R);tri(a,b,Q,color,tex);tri(b,R,Q,color,tex)}
   }
   drawOne=(mesh,tr)=>{
    const v=mesh.v,o=sub(tr.org,frame.eye),right=frame.right,up=frame.up,forward=frame.forward;
    const projectAxis=p=>[dot(p,right),dot(p,up),dot(p,forward)];
    const base=projectAxis(o),[X,Y,Z]=tr.axes.map(projectAxis),[nx,ny,nz]=tr.normal;
    const half=norm(sub(sun,norm(o))),color=[0,0,0];
    function read(p,i,photo){
      const x=v[i],y=v[i+1],z=v[i+2],r=v[i+3],g=v[i+4],b=v[i+5];
      p[0]=base[0]+x*X[0]+y*Y[0]+z*Z[0];p[1]=base[1]+x*X[1]+y*Y[1]+z*Z[1];p[2]=base[2]+x*X[2]+y*Y[2]+z*Z[2];p[3]=v[i+7];p[4]=v[i+8];
      let lx=r*nx[0]+g*ny[0]+b*nz[0],ly=r*nx[1]+g*ny[1]+b*nz[1],lz=r*nx[2]+g*ny[2]+b*nz[2];
      let inv=1/Math.sqrt(lx*lx+ly*ly+lz*lz+1e-12);lx*=inv;ly*=inv;lz*=inv;
      let l=Math.max(0,lx*sun[0]+ly*sun[1]+lz*sun[2]),m=Math.max(0,lx*fill[0]+ly*fill[1]+lz*fill[2]),s=Math.max(0,lx*half[0]+ly*half[1]+lz*half[2]);
      s*=s;s*=s;s*=s;s*=s;s*=s;
      p[5]=photo?.83+.18*l+.07*m:.64+.32*l+.15*m+.042*ly+.11*s;
    }
    for(let i=0;i<v.length;i+=27){
      let typ=v[i+6],photo=typ<-.5&&typ>-2.5,texture=photo?atlas[typ< -1.5?1:0]:null;
      read(A,i,photo);read(B,i+9,photo);read(C,i+18,photo);
      if(A[2]<near&&B[2]<near&&C[2]<near)continue;
      if(!texture){color[0]=typ===-3?-3:photo?215:typ*255;color[1]=photo?210:v[i+7]*255;color[2]=photo?205:v[i+8]*255}
      paint(A,B,C,color,texture)
    }
   };
  }
  if(typeof Image!=='undefined')for(const [i,file] of ['crew-portraits.png','crew-cloth.png'].entries()){
   const img=new Image();img.onload=()=>{try{loadAtlas(img,i);revision++}catch(e){console.warn('Материал недоступен',file)}};img.src=file;
  }
  // Radial ambient occlusion for objects in contact with a desk or the floor.
  const footprint=new Mesh();
  surface(footprint,[[0,.39],[.46,.34],[.64,.25],[.84,.069],[1,0]],26,
     ([r],a)=>[r*Math.sin(a),0,r*Math.cos(a)],([r,opacity])=>[-3,opacity,0]);
  const diameters={microscope:[.62,.49],balance:[.619,.503],phMeter:[.45,.36],mixer:[.56,.51],centrifuge:[.98,.697],workbench:[.53,.295],stainKit:[.57,.39],autoclave:[.96,.705],laminar:[1.25,.74],sequencer:[1.06,.648],cycler:[.67,.462],spectro:[.748,.53],analyzer:[.71,.51],hplc:[1.28,.644],plateReader:[.927,.58],growthChamber:[1.038,.64],rack01:[.20,.101],microplate:[.34,.25],tube:[.096,.096],bottle:[.193,.193],chromVial:[.099,.099],pipette:[.138,.138],plantJar:[.214,.214],cuvette:[.14,.14],burner:[.22,.22],sneaker:[.18,.30],petri:[.26,.26],slide:[.249,.13],dnaCassette:[.27,.198]};
  function grounding(objects){
    for(let o of objects){
      const size=diameters[o.kind],shoe=o.kind==='sneaker';
      if(!size||o.hidden||o.held||(!shoe&&Math.abs(o.y-1.025)>.021))continue;
      const mult=o.basis?Math.hypot(...o.basis[0]):o.scale||1;
      let dx=size[0]*mult,dz=size[1]*mult;
      if(!shoe){
        const table=stations.find(s=>Math.abs(s.x-o.x)<2.07&&Math.abs(s.z-o.z)<.80);
        if(!table)continue;
        dx=Math.min(dx,2.04-Math.abs(o.x-table.x));dz=Math.min(dz,.769-Math.abs(o.z-table.z));
        if(dx<=0||dz<=0)continue
      }
      drawOne(footprint,transformed({x:o.x,y:shoe?-.004:1.011,z:o.z,basis:[[dx,0,0],[0,1,0],[0,0,dz]]}))
    }
  }
  const identity={org:[0,0,0],axes:unitAxes,normal:unitAxes};
  function draw(player,objects,held){
   resize();
   const eye=[player.x,player.y??1.65,player.z],yaw=player.yaw,p=player.pitch,forward=[Math.sin(yaw)*Math.cos(p),Math.sin(p),-Math.cos(yaw)*Math.cos(p)],right=[Math.cos(yaw),0,Math.sin(yaw)],up=cross(right,forward);
   let shiftX=player.studio&&ratio>1.12?.115:0,shiftY=player.studio&&ratio<.95?-.156:0;
   frame={eye,forward,right,up,shiftX,shiftY,cx:W*(.5+shiftX),cy:H*(.5+shiftY)};
   let stamp=[revision,...eye,yaw,p,shiftX,shiftY,held?.id,held?.variant,...objects.map(o=>o.basis?[o.x,o.y,o.z,o.basis[1][1],o.basis[0][1],o.variant].join(','):[o.id,o.variant,o.x,o.y,o.z,o.rot,o.hidden,o.held].join(','))].join(';');
   if(stamp===last&&!gl)return;last=stamp;
   begin();drawOne(room.mesh,identity);grounding(objects);
   for(let o of objects){
    if(o.held||o.hidden)continue;
    let d=sub([o.x,o.y,o.z],eye),z=dot(d,forward),margin=o.kind==="coat"?1.85:o.basis?.85:1.55;
    if(z< -margin||Math.abs(dot(d,right))>Math.max(0,z)*W/(2*f)+margin||Math.abs(dot(d,up))>Math.max(0,z)*H/(2*f)+margin)continue;
    if(o.kind==='staff'||o.kind==='staff2'){for(let p of rig(o))drawOne(getModel(p.kind,p.variant),transformed(p));continue}
    drawOne(getModel(o.kind,o.variant||''),transformed(o))
   }
   if(held){
    clearDepth();
    const pos=add(add(add(eye,mul(forward,.60)),mul(right,.265)),mul(up,-.20)),axes=[right,up,mul(forward,-1)];
    const handTr=(p,scale)=>transformed({x:p[0],y:p[1],z:p[2],basis:axes.map(a=>mul(a,scale))});
    const sz=held.kind==='pipette'?.49:held.kind==='slide'?.60:.45;
    drawOne(getModel('glove',''),handTr(pos,.7));drawOne(getModel(held.kind,held.variant||''),handTr(add(pos,mul(up,held.kind==='pipette'?-.182:held.kind==='slide'?.018:-.075)),sz))
   }
   present()
  }
  function project(p){if(!frame.eye)return null;const d=sub(p,frame.eye),z=dot(d,frame.forward);if(z<.06)return null;
   let x=(frame.cx+dot(d,frame.right)*f/z)/W,y=(frame.cy-dot(d,frame.up)*f/z)/H;
   return {x:x*canvas.clientWidth,y:y*canvas.clientHeight,z,visible:x>-.04&&x<1.04&&y>-.04&&y<1.04}}
  return {draw,project,collisions:room.collisions,software:!gl,gl}
 }
 return {renderer,V,add,sub,mul,dot,norm,clamp,rig,solveArm,choreography,model,euler,rotate,track};
})();
