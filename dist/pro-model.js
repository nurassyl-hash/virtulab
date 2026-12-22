/* Practical matching / assembly scenes for inert game objects.
 * No real biological recipes, sequences, or instrument programs are implemented. */
window.ProModel=(()=>{
 const valid=(cfg,index,target)=>Number.isInteger(index)&&cfg.items?.[index]?.[2]===target;
 const traceScore=(sequence,answers)=>sequence.split('').map((b,i)=>answers[i]===b);
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function open(mount,{action:a,mode,onDone,onCancel,onMistake}){
  const cfg=a.model,guide=mode==='guide',description=cfg.visual==='trace'?'Выберите основание для каждой пронумерованной позиции на электрофореграмме. N означает неоднозначный сигнал.':guide?'Перетащите каждый предмет к подходящей ёмкости или выберите предмет, затем нажмите на ёмкость. Используйте этикетки и состояние образца.':'Разместите каждый учебный объект в подходящей области. Можно перетаскивать или выбирать нажатием.';
  mount.innerHTML='<div class="bench-head"><div><b>'+esc(a.label)+'</b><span>'+description+'</span>'+(guide?'<div class="bench-science"><b>Зачем:</b> '+esc(a.desc)+'<br><b>Результат:</b> '+esc(a.expected)+'</div>':'')+'</div><button class="secondary" id="modelCancel">Назад к прибору</button></div><div class="model-workspace"><div id="modelBody"></div><div class="model-status" id="modelStatus" role="status" aria-live="polite"></div></div><div class="bench-progress"><progress max="100" value="0"></progress><span id="modelCount">0%</span></div>';
  const q=id=>mount.querySelector('#'+id),body=q('modelBody'),status=q('modelStatus'),progress=mount.querySelector('progress');let stopped=false,finishTimer=0;
  q('modelCancel').onclick=onCancel;
  const setProgress=(n,total)=>{progress.value=100*n/total;q('modelCount').textContent=n+' / '+total};
  const finish=()=>{if(stopped||finishTimer)return;status.className='model-status model-ok';status.textContent=a.expected;finishTimer=setTimeout(()=>{if(!stopped)onDone()},950)};
  if(cfg.visual==='trace'){
   let seq=cfg.sequence,answers=Array(seq.length).fill(''),verified=false;
   body.innerHTML='<div class="model-title"><b>Запись S-01</b><small>Цветные пики · синтетические данные</small></div><div class="trace-legend"><span style="color:#18a56e">● A</span><span style="color:#387dd5">● C</span><span style="color:#29394d">● G</span><span style="color:#d74863">● T</span></div><canvas class="model-trace" width="720" height="230" aria-label="Синтетическая электрофореграмма с восемью позициями; седьмая позиция имеет два перекрывающихся пика"></canvas><div class="trace-inputs">'+seq.split('').map((_,i)=>'<label>Пик '+(i+1)+'<select aria-label="Основание пика '+(i+1)+'" data-i="'+i+'"><option value="">—</option>'+['A','C','G','T','N'].map(x=>'<option>'+x+'</option>').join('')+'</select></label>').join('')+'</div><div class="trace-answer" aria-live="polite" id="traceAnswer">— — — — — — — —</div><button class="primary" id="traceCheck">Проверить последовательность</button>';
   const cv=body.querySelector('canvas'),c=cv.getContext('2d'),W=cv.width,H=cv.height,L=35,R=18,T=20,B=30,colors={A:'#18a56e',C:'#387dd5',G:'#29394d',T:'#d74863'};
   const y=v=>H-B-v*(H-T-B),xx=t=>L+t*(W-L-R);
   c.fillStyle='#fff';c.fillRect(0,0,W,H);for(let i=0;i<=4;i++){c.strokeStyle='#e0eae5';c.beginPath();c.moveTo(L,y(i/4));c.lineTo(W-R,y(i/4));c.stroke()}
   for(const b of Object.keys(colors)){c.strokeStyle=colors[b];c.lineWidth=2.8;c.beginPath();for(let pixel=0;pixel<=W-L-R;pixel++){let x=pixel/(W-L-R),v=.012;seq.split('').forEach((n,i)=>{let m=(i+.5)/seq.length,amplitude=n===b?.86:n==='N'&&['A','G'].includes(b)?.48:0;if(n==='N')m+=b==='A'?-.01:.01;v+=amplitude*Math.exp(-.5*((x-m)/.019)**2)});pixel?c.lineTo(L+pixel,y(v)):c.moveTo(L,y(v))}c.stroke()}
   c.font='16px system-ui';c.textAlign='center';c.fillStyle='#325951';seq.split('').forEach((_,i)=>c.fillText(i+1,xx((i+.5)/seq.length),H-7)); 
   body.querySelectorAll('select').forEach(el=>el.onchange=()=>{if(verified)return;answers[Number(el.dataset.i)]=el.value;el.classList.remove('incorrect');q('traceAnswer').textContent=answers.map(x=>x||'—').join(' ');setProgress(answers.filter(Boolean).length,seq.length);status.textContent='';status.className='model-status'});
   q('traceCheck').onclick=()=>{if(verified)return;if(answers.some(x=>!x)){status.textContent='Выберите основание для каждой позиции.';return}const checks=traceScore(seq,answers);if(checks.every(Boolean)){verified=true;body.querySelectorAll('select,button').forEach(el=>el.disabled=true);finish()}else{onMistake?.();body.querySelectorAll('select').forEach((el,i)=>el.classList.toggle('incorrect',guide&&!checks[i]));status.className='model-status model-error';status.textContent=guide?'Проверьте позиции с выделенными полями. При перекрывающихся сопоставимых пиках выберите N.':'Запись не прошла проверку. Проверьте пики повторно.';}};
   setProgress(0,seq.length);
  }else{
   let placed=new Map(),selected=null;const n=cfg.items.length;
   const art=(kind,small=false)=>'<span aria-hidden="true" class="model-art art-'+esc(kind||'label')+(small?' art-small':'')+'"><i></i><i></i><i></i></span>';
   body.innerHTML='<div class="model-table"><div class="model-inventory"><div class="model-title"><b>Материалы</b><small>Выберите и переместите</small></div><div class="model-cards" id="modelItems"></div></div><div class="model-destinations"><div class="model-title"><b>Рабочая область</b><small>Назначение ёмкостей</small></div><div class="model-targets" id="modelTargets"></div></div></div>';
   const items=q('modelItems'),targets=q('modelTargets');
   function render(){
    items.innerHTML=cfg.items.map((it,i)=>'<button class="model-card '+(placed.has(i)?'placed':selected===i?'selected':'')+'" data-i="'+i+'" draggable="'+!placed.has(i)+'" '+(placed.has(i)?'disabled':'')+' aria-pressed="'+(selected===i)+'">'+art(it[3])+'<span><b>'+esc(it[0])+'</b><small>'+esc(it[1])+'</small></span>'+(placed.has(i)?'<strong class="model-check">✓</strong>':'')+'</button>').join('');
    targets.innerHTML=cfg.targets.map((t,j)=>'<button class="model-target '+(selected!==null?'ready':'')+'" data-target="'+j+'" aria-label="Поместить в '+esc(t[0])+'"><span class="target-graphic '+(cfg.visual==='plant'||cfg.visual==='root'?'target-plant':cfg.visual==='cassette'?'target-cassette':'target-vial')+'"><span class="target-fill">'+Array.from(placed).filter(([,v])=>v===j).map(([i])=>art(cfg.items[i][3],true)).join('')+'</span></span><b>'+esc(t[0])+'</b><small>'+esc(t[1])+'</small><span class="target-count">'+Array.from(placed.values()).filter(v=>v===j).length+' размещено</span></button>').join('');
    items.querySelectorAll('button').forEach(el=>{const i=Number(el.dataset.i);el.onclick=()=>{if(placed.has(i))return;selected=selected===i?null:i;render();status.className='model-status';status.textContent=selected===null?'Выберите предмет.':'В руке: '+cfg.items[i][0]+'. Выберите ёмкость.';if(selected!==null)items.querySelector('[data-i="'+i+'"]').focus()};el.ondragstart=e=>{if(placed.has(i)){e.preventDefault();return}selected=i;e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move';status.textContent='Переместите выбранный объект в область.'};});
    targets.querySelectorAll('button').forEach(el=>{const j=Number(el.dataset.target);el.onclick=()=>{if(selected===null){status.textContent='Сначала выберите предмет.';return}move(selected,j)};el.ondragover=e=>{e.preventDefault();el.classList.add('dragover')};el.ondragleave=()=>el.classList.remove('dragover');el.ondrop=e=>{e.preventDefault();el.classList.remove('dragover');const raw=e.dataTransfer.getData('text/plain');if(raw!=='')move(Number(raw),j)}});
   }
   function move(i,j){
    if(stopped||finishTimer||placed.has(i)||!cfg.items[i])return;
    if(!valid(cfg,i,j)){onMistake?.();status.className='model-status model-error';status.textContent=guide?'Этот объект не соответствует назначению области. Проверьте подписи.':'Операция не принята. Проверьте материал.';return}
    placed.set(i,j);selected=null;render();setProgress(placed.size,n);status.className='model-status model-ok';status.textContent=cfg.items[i][0]+': размещено в «'+cfg.targets[j][0]+'».';
    if(placed.size===n)finish();
   }
   render();setProgress(0,n);status.textContent='Выберите первый учебный предмет.';
  }
  return ()=>{stopped=true;clearTimeout(finishTimer)};
 }
 return {open,valid,traceScore};
})();
