const $=id=>document.getElementById(id);
const muscleInfo={Chest:['chest','Pectorals drive pressing and bring the upper arm across the body.'],Shoulders:['shoulders','Deltoids lift, rotate and stabilize the upper arm.'],Biceps:['biceps','Biceps bend the elbow and rotate the forearm.'],Triceps:['triceps','Triceps straighten the elbow during presses and extensions.'],Forearms:['forearms','Forearm muscles move the wrist and help grip equipment.'],Abs:['abdominals','The abdominal wall stabilizes and flexes the trunk.'],Obliques:['abdominals','Obliques rotate and stabilize the torso.'],Quadriceps:['quadriceps','Four muscles on the front of the thigh straighten the knee.'],Adductors:['adductors','Inner thigh muscles draw the legs together.'],Calves:['calves','Calf muscles raise the heel and help propel each step.'],Neck:['neck','Neck muscles support and move the head.'],Trapezius:['traps','Trapezius moves and stabilizes the shoulder blades.'],Lats:['lats','Latissimus dorsi pulls the arm down and toward the torso.'],Rhomboids:['middle back','Rhomboids draw the shoulder blades toward the spine.'],Back:['middle back','The upper and middle back control pulling and posture.'], 'Lower back':['lower back','Spinal erectors stabilize and extend the torso.'],Glutes:['glutes','Glute muscles extend and stabilize the hips.'],Hamstrings:['hamstrings','Hamstrings bend the knee and extend the hip.']};
Object.assign(muscleInfo, {
  'Front delts': ['shoulders', 'The front of the shoulder raises your arm forward. Results use the catalog’s shoulder category.'],
  'Side delts': ['shoulders', 'The side of the shoulder raises your arm out to the side. Results use the catalog’s shoulder category.'],
  'Rear delts': ['shoulders', 'The back of the shoulder draws your upper arm backward. Results use the catalog’s shoulder category.'],
  Abductors: ['abductors', 'Hip abductors move the leg away from the body’s midline.'],
});

function diagramMarkup(diagram, selectedName) {
  const scale = 1199 / 1536;
  const x = (656 - 1024 * scale) / 2;
  const gradients = [...new Set(diagram.regions.map(([, color]) => color))]
    .map(color => `<linearGradient id="shade-${color.slice(1)}" x2="100%" y2="100%">
        <stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity=".67"/>
       </linearGradient>`).join('');
  const regions = diagram.regions.map(([name, color, path], index) => {
    const active = name === selectedName;
    return `<path class="muscle-region${active ? ' active' : ''}" d="${path}" fill="url(#shade-${color.slice(1)})"
      data-muscle="${esc(name)}" data-region-index="${index}" role="button" tabindex="0"
      aria-label="Select ${esc(name)}" aria-pressed="${active}"><title>${esc(name)}</title></path>`;
  }).join('');
  return `<defs>${gradients}</defs><g transform="translate(${x} 0) scale(${scale})">
    <path d="${diagram.outline}" class="body-silhouette"/>${regions}</g>`;
}

let view='front',selected='Chest',allMode=false,exercises=[],shown=24,zoom=1,panX=0,panY=0;let workout=JSON.parse(localStorage.getItem('ff-workout-v2')||'[]');let activeExercise=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const media=path=>'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'+path.split('/').map(encodeURIComponent).join('/');
function renderMap() {
  const diagram = anatomyDiagrams[view];
  const body = $('body');
  body.innerHTML = diagramMarkup(diagram, allMode ? null : selected);
  body.querySelectorAll('[data-muscle]').forEach(region => {
    region.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      const { muscle, regionIndex } = region.dataset;
      select(muscle);
      body.querySelector(`[data-region-index="${regionIndex}"]`)?.focus();
    });
  });
  document.querySelectorAll('[data-view]').forEach(button => {
    const active = button.dataset.view === view;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', active);
  });
  $('mapSelection').textContent = allMode ? 'Tap a muscle' : selected;
  const colors = new Map(diagram.regions.map(([name, color]) => [name, color]));
  $('muscleChips').innerHTML = [...colors].map(([name, color]) => {
    const active = name === selected && !allMode;
    return `<button data-chip="${esc(name)}" class="${active ? 'active' : ''}" aria-pressed="${active}">
      <span class="chip-swatch" style="--muscle-color:${color}"></span>${esc(name)}</button>`;
  }).join('');
  $('muscleChips').querySelectorAll('[data-chip]').forEach(button => {
    button.onclick = () => {
      const name = button.dataset.chip;
      select(name);
      [...$('muscleChips').querySelectorAll('[data-chip]')]
        .find(chip => chip.dataset.chip === name)?.focus({preventScroll: true});
    };
  });
  showZoom();
}
function select(name){selected=name;allMode=false;shown=24;$('muscleTitle').textContent=name;$('panelEyebrow').textContent='Muscle focus';$('muscleInfo').textContent=muscleInfo[name]?.[1]||'';$('selectedLabel').textContent='Target: '+muscleInfo[name]?.[0];renderMap();renderResults()}
function showAll(){allMode=true;shown=24;$('muscleTitle').textContent='All exercises';$('panelEyebrow').textContent='Complete library';$('muscleInfo').textContent='Browse every movement in the public-domain catalog. Filter by name, equipment, and level.';$('selectedLabel').textContent='All muscle groups';renderMap();renderResults();$('library').scrollIntoView({behavior:'smooth'})}
function currentList(){let list=allMode?exercises:exercises.filter(e=>e.primaryMuscles?.includes(muscleInfo[selected]?.[0])||e.secondaryMuscles?.includes(muscleInfo[selected]?.[0]));const q=$('search').value.toLowerCase().trim(),gear=$('equipment').value,level=$('level').value;list=list.filter(e=>(!q||(e.name+' '+e.primaryMuscles?.join(' ')+' '+e.secondaryMuscles?.join(' ')).toLowerCase().includes(q))&&(!gear||e.equipment===gear)&&(!level||e.level===level));if(!allMode)list.sort((a,b)=>Number(b.primaryMuscles?.includes(muscleInfo[selected]?.[0]))-Number(a.primaryMuscles?.includes(muscleInfo[selected]?.[0])));return list}
function renderResults(){if(!exercises.length)return;const list=currentList();$('exerciseCount').textContent=`${list.length} exercise${list.length===1?'':'s'}`;$('results').innerHTML=list.slice(0,shown).map(e=>{const added=workout.some(w=>w.id===e.id);return `<article class="card">${e.images?.[0]?`<img loading="lazy" src="${media(e.images[0])}" alt="${esc(e.name)} demonstration" onerror="this.style.display='none'">`:'<div class="fallback">✦</div>'}<div class="card-content"><button data-open="${esc(e.id)}">${esc(e.name)}</button><small>${esc(e.equipment||'No equipment')} · ${esc(e.level||'All levels')}</small><span>${esc(e.primaryMuscles?.join(', ')||'Full body')}</span></div><button class="add ${added?'added':''}" data-add="${esc(e.id)}" aria-label="${added?'Remove':'Add'} ${esc(e.name)}">${added?'✓':'+'}</button></article>`}).join('')||'<p class="muted">No matching exercises. Try another filter.</p>';$('loadMore').hidden=list.length<=shown;document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openExercise(b.dataset.open));document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>toggleExercise(b.dataset.add))}
function toggleExercise(id){const i=workout.findIndex(w=>w.id===id);if(i>=0)workout.splice(i,1);else{const e=exercises.find(x=>x.id===id);if(e)workout.push({id:e.id,name:e.name,equipment:e.equipment,sets:[{kg:'',reps:''}]})}saveWorkout();renderResults();renderWorkout();if(activeExercise?.id===id)openExercise(id)}
function saveWorkout(){localStorage.setItem('ff-workout-v2',JSON.stringify(workout))}
function renderWorkout(){$('workoutCount').textContent=workout.length;$('navCount').textContent=workout.length;$('workoutList').innerHTML=workout.length?workout.map((w,i)=>`<div class="workout-item"><button class="remove" data-remove="${i}" aria-label="Remove ${esc(w.name)}">×</button><strong>${esc(w.name)}</strong><small>${esc(w.equipment||'Bodyweight')} · ${w.sets.length} set${w.sets.length===1?'':'s'}</small>${w.sets.map((set,j)=>`<div class="set"><span>${j+1}</span><input type="number" min="0" step="0.5" placeholder="kg" aria-label="Weight for ${esc(w.name)} set ${j+1}" data-field="kg" data-i="${i}" data-j="${j}" value="${esc(set.kg)}"><input type="number" min="0" step="1" placeholder="reps" aria-label="Reps for ${esc(w.name)} set ${j+1}" data-field="reps" data-i="${i}" data-j="${j}" value="${esc(set.reps)}"><button data-delset="${i}:${j}" aria-label="Remove set">×</button></div>`).join('')}<button class="add-set" data-set="${i}">+ Add set</button></div>`).join(''):'<p class="muted">Tap + on an exercise to start your session.</p>';$('workoutList').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{workout.splice(+b.dataset.remove,1);saveWorkout();renderWorkout();renderResults()});$('workoutList').querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{workout[+b.dataset.set].sets.push({kg:'',reps:''});saveWorkout();renderWorkout()});$('workoutList').querySelectorAll('[data-delset]').forEach(b=>b.onclick=()=>{const [i,j]=b.dataset.delset.split(':').map(Number);workout[i].sets.splice(j,1);saveWorkout();renderWorkout()});$('workoutList').querySelectorAll('[data-field]').forEach(input=>input.oninput=()=>{workout[+input.dataset.i].sets[+input.dataset.j][input.dataset.field]=input.value;saveWorkout()})}
function openExercise(id){const e=exercises.find(x=>x.id===id);if(!e)return;activeExercise=e;const added=workout.some(w=>w.id===id);$('dialogContent').innerHTML=`<div class="detail"><span class="eyebrow">Exercise detail</span><h2>${esc(e.name)}</h2><p>${esc(e.equipment||'No equipment')} · ${esc(e.level||'All levels')} · ${esc(e.category||'Exercise')}</p><p><strong>Primary:</strong> ${esc(e.primaryMuscles?.join(', ')||'Not listed')} &nbsp; <strong>Secondary:</strong> ${esc(e.secondaryMuscles?.join(', ')||'None listed')}</p>${e.images?.length?`<div class="demo">${e.images.slice(0,2).map((img,i)=>`<img src="${media(img)}" alt="${esc(e.name)} position ${i+1}">`).join('')}</div>`:''}<h3>How to do it</h3><ol>${(e.instructions||[]).map(step=>`<li>${esc(step)}</li>`).join('')}</ol><button class="primary" id="dialogAdd">${added?'Remove from workout':'Add to workout'}</button></div>`;$('dialogAdd').onclick=()=>toggleExercise(id);if(!$('exerciseDialog').open)$('exerciseDialog').showModal()}
const W=656,H=1199;function showZoom(){const w=W/zoom,h=H/zoom;panX=Math.min(W-w,Math.max(0,panX));panY=Math.min(H-h,Math.max(0,panY));$('body').setAttribute('viewBox',`${panX} ${panY} ${w} ${h}`);$('zoomLabel').textContent=Math.round(zoom*100)+'%';$('zoomOut').disabled=zoom<=1.001}function changeZoom(next,ax=.5,ay=.5){const x=panX+W/zoom*ax,y=panY+H/zoom*ay;zoom=Math.max(1,Math.min(4,next));panX=x-W/zoom*ax;panY=y-H/zoom*ay;showZoom()}const pointers=new Map();let start=null,dragged=false,pinch=0;$('body').addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){start={x:e.clientX,y:e.clientY,muscle:e.target.closest('[data-muscle]')?.dataset.muscle};dragged=false}else{pinch=0;dragged=true}$('body').setPointerCapture(e.pointerId)});$('body').addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const r=$('body').getBoundingClientRect();if(pointers.size>1){const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)changeZoom(zoom*d/pinch,(a.x+b.x-2*r.left)/(2*r.width),(a.y+b.y-2*r.top)/(2*r.height));pinch=d;dragged=true;return}if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>7)dragged=true;if(dragged&&zoom>1){panX-=(e.clientX-old.x)*W/zoom/r.width;panY-=(e.clientY-old.y)*H/zoom/r.height;showZoom()}});$('body').addEventListener('pointerup',e=>{if(!pointers.has(e.pointerId))return;const tap=pointers.size===1&&!dragged&&start?.muscle;pointers.delete(e.pointerId);pinch=0;if(tap)select(tap)});$('body').addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);pinch=0});$('body').addEventListener('wheel',e=>{e.preventDefault();const r=$('body').getBoundingClientRect();changeZoom(zoom*(e.deltaY<0?1.18:1/1.18),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:false});$('zoomIn').onclick=()=>changeZoom(zoom*1.35);$('zoomOut').onclick=()=>changeZoom(zoom/1.35);$('zoomReset').onclick=()=>{zoom=1;panX=panY=0;showZoom()};document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;zoom=1;panX=panY=0;select(view==='back'?'Lats':view==='side'?'Side delts':'Chest')});$('showAll').onclick=showAll;$('navLibrary').onclick=showAll;$('navExplore').onclick=()=>$('explore').scrollIntoView({behavior:'smooth'});$('navWorkout').onclick=()=>$('workout').scrollIntoView({behavior:'smooth'});$('search').oninput=()=>{shown=24;renderResults()};$('equipment').onchange=$('level').onchange=()=>{shown=24;renderResults()};$('loadMore').onclick=()=>{shown+=24;renderResults()};$('clearWorkout').onclick=()=>{workout=[];saveWorkout();renderWorkout();renderResults()};$('exportWorkout').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({date:new Date().toISOString(),exercises:workout},null,2)],{type:'application/json'}));a.download='my-workout.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};$('closeDialog').onclick=()=>$('exerciseDialog').close();$('exerciseDialog').onclick=e=>{if(e.target===$('exerciseDialog'))$('exerciseDialog').close()};
renderMap();renderWorkout();fetch('assets/exercises.json').then(r=>{if(!r.ok)throw Error('catalog unavailable');return r.json()}).then(data=>{exercises=data;$('equipment').innerHTML='<option value="">All equipment</option>'+[...new Set(data.map(e=>e.equipment).filter(Boolean))].sort().map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');if(allMode)renderResults();else select(selected)}).catch(()=>{$('exerciseCount').textContent='Catalog unavailable';$('results').innerHTML='<p class="muted">Unable to load exercises. Please refresh.</p>'});
