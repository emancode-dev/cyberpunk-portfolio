// ── MATRIX RAIN ──
const canvas = document.getElementById('matrix-canvas');
const ctx = canvas.getContext('2d');
let cols, drops;

function initMatrix(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  cols = Math.floor(canvas.width / 16);
  drops = Array(cols).fill(1);
}

function drawMatrix(){
  ctx.fillStyle='rgba(0,0,0,0.04)';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  const chars='アイウエオカキクケコサシスセソタチツテトナニヌネノABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  ctx.font='14px monospace';
  for(let i=0;i<drops.length;i++){
    const char=chars[Math.floor(Math.random()*chars.length)];
    const opacity=Math.random()*0.06+0.02;
    ctx.fillStyle=`rgba(0,255,65,${opacity})`;
    ctx.fillText(char,i*16,drops[i]*16);
    if(drops[i]*16>canvas.height&&Math.random()>0.975) drops[i]=0;
    drops[i]++;
  }
}

initMatrix();
setInterval(drawMatrix,50);
window.addEventListener('resize',initMatrix);

// ── TICKER ──
const tickerWords=['HTML5','CSS3','JavaScript','React','Python','C++','REST APIs','Git','UI/UX Design','Figma','Prompt Engineering','Machine Learning','LLM Integration','AI Engineering','Responsive Design','3D Modeling','Graphic Design','Frontend Dev','Full-Stack','Web Applications'];
const tickerEl=document.getElementById('ticker');
const tickerStr=tickerWords.map(w=>`${w} //`).join(' ');
tickerEl.textContent=tickerStr+' '+tickerStr;

// ── TYPING EFFECT ──
const titleEl=document.getElementById('typed-title');
const titleText='FRONTEND DEV // AI ENGINEER // FULL-STACK';
let ti=0;

function typeTitle(){
  if(ti<titleText.length){
    titleEl.textContent=titleText.slice(0,++ti)+'█';
    setTimeout(typeTitle,60);
  } else {
    titleEl.textContent=titleText;
  }
}

// ── LOAD SEQUENCE ──
setTimeout(()=>{
  document.getElementById('sidebar').classList.add('visible');
},200);

setTimeout(()=>{
  document.getElementById('hero-content').classList.add('visible');
  typeTitle();
},600);

setTimeout(()=>{
  document.getElementById('robot-wrap').classList.add('visible');
},1000);

// ── HEX GRID ──
const skills=[
  {name:'HTML5',icon:'⬡'},
  {name:'CSS3',icon:'✦'},
  {name:'JavaScript',icon:'⚡'},
  {name:'React',icon:'◈'},
  {name:'Python',icon:'⬟'},
  {name:'C++',icon:'⊞'},
  {name:'REST APIs',icon:'⇄'},
  {name:'Git',icon:'⌥'},
  {name:'UI/UX',icon:'◉'},
  {name:'Figma',icon:'⬡'},
  {name:'Prompt Eng',icon:'⋈'},
  {name:'Machine ML',icon:'⊛'},
  {name:'LLM Integ',icon:'⊚'},
  {name:'Resp. Design',icon:'⊡'},
  {name:'3D Modeling',icon:'◬'},
  {name:'Graphic Des',icon:'✧'},
];

const grid=document.getElementById('hex-grid');
skills.forEach((s,i)=>{
  const cell=document.createElement('div');
  cell.className='hex-cell';
  cell.style.animationDelay=`${i*50}ms`;
  cell.innerHTML=`<span class="hex-icon">${s.icon}</span><span class="hex-name">${s.name}</span>`;
  grid.appendChild(cell);
});

// ── INTERSECTION OBSERVER ──
const observer=new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('revealed');
    }
  });
},{threshold:0.1});

document.querySelectorAll('section:not(#hero), .proj-card').forEach(el=>observer.observe(el));

// ── NAV ACTIVE ──
function setActive(el){
  document.querySelectorAll('nav a').forEach(a=>a.classList.remove('active'));
  el.classList.add('active');
}

// ── ROBOT CURSOR TRACKING ──
const armLeft    = document.getElementById('arm-left');
const armRight   = document.getElementById('arm-right');
const headGroup  = document.getElementById('head-group');
const particlesG = document.getElementById('particles');
const robotSVG   = document.getElementById('robot-svg');
const pupilLeft  = document.getElementById('pupil-left');
const pupilRight = document.getElementById('pupil-right');
const eyeLeft    = document.getElementById('eye-left');
const eyeRight   = document.getElementById('eye-right');

// Pivot points in SVG viewBox space (420 x 580)
// Head pivots at base of helmet where it meets the neck
const HEAD_PX = 210, HEAD_PY = 118;
// Left arm pivots at shoulder (viewer's right)
const ARM_L_PX = 113, ARM_L_PY = 185;
// Right arm pivots at shoulder (viewer's left)
const ARM_R_PX = 307, ARM_R_PY = 185;
// Eye base positions
const EYE_L = { cx: 185, cy: 87 };
const EYE_R = { cx: 235, cy: 87 };

// Current smoothed angles
let curHead = 0, tarHead = 0;
let curArmL = 0, tarArmL = 0;
let curArmR = 0, tarArmR = 0;
let curPupLx = EYE_L.cx, tarPupLx = EYE_L.cx;
let curPupLy = EYE_L.cy, tarPupLy = EYE_L.cy;
let curPupRx = EYE_R.cx, tarPupRx = EYE_R.cx;
let curPupRy = EYE_R.cy, tarPupRy = EYE_R.cy;

function getSVGPoint(clientX, clientY) {
  const r = robotSVG.getBoundingClientRect();
  if (r.width === 0) return { x: 210, y: 290 };
  return {
    x: ((clientX - r.left) / r.width)  * 420,
    y: ((clientY - r.top)  / r.height) * 580
  };
}

function angleBetween(px, py, tx, ty) {
  return Math.atan2(ty - py, tx - px) * 180 / Math.PI;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

document.addEventListener('mousemove', (e) => {
  const sv = getSVGPoint(e.clientX, e.clientY);

  // ── HEAD: rotate toward cursor, clamped to ±18 deg ──
  // Natural "forward" for head is straight down (90 deg)
  const rawHead = angleBetween(HEAD_PX, HEAD_PY, sv.x, sv.y) - 90;
  tarHead = clamp(rawHead, -18, 18);

  // ── LEFT ARM (pivots at 113,185): forward = 90 deg down ──
  const rawArmL = angleBetween(ARM_L_PX, ARM_L_PY, sv.x, sv.y) - 90;
  tarArmL = clamp(rawArmL, -50, 30);

  // ── RIGHT ARM (pivots at 307,185): mirror — forward = 90 deg ──
  const rawArmR = angleBetween(ARM_R_PX, ARM_R_PY, sv.x, sv.y) - 90;
  tarArmR = clamp(rawArmR, -30, 50);

  // ── PUPILS: shift inside visor toward cursor ──
  const maxShift = 2.0;
  function pupilTarget(eye) {
    const dx = sv.x - eye.cx;
    const dy = sv.y - eye.cy;
    const dist = Math.sqrt(dx*dx + dy*dy) || 1;
    const factor = Math.min(dist / 100, 1);
    return {
      x: eye.cx + (dx / dist) * maxShift * factor,
      y: eye.cy + (dy / dist) * maxShift * factor
    };
  }
  const tl = pupilTarget(EYE_L);
  const tr = pupilTarget(EYE_R);
  tarPupLx = tl.x; tarPupLy = tl.y;
  tarPupRx = tr.x; tarPupRy = tr.y;

  // ── Eye glow: brighten when cursor near robot face ──
  const r = robotSVG.getBoundingClientRect();
  const faceCX = r.left + r.width  * (HEAD_PX / 420);
  const faceCY = r.top  + r.height * (HEAD_PY / 580);
  const d = Math.sqrt((e.clientX-faceCX)**2 + (e.clientY-faceCY)**2);
  const intensity = clamp(1 - d / 350, 0, 1);
  const alpha = (0.45 + intensity * 0.55).toFixed(2);
  eyeLeft.setAttribute('fill',  `rgba(0,255,65,${alpha})`);
  eyeRight.setAttribute('fill', `rgba(0,255,65,${alpha})`);
});

// ── SMOOTH RAF LOOP ──
function lerp(a, b, t) { return a + (b - a) * t; }

function robotLoop() {
  const e = 0.09; // easing

  curHead = lerp(curHead, tarHead, e);
  curArmL = lerp(curArmL, tarArmL, e);
  curArmR = lerp(curArmR, tarArmR, e);
  curPupLx = lerp(curPupLx, tarPupLx, 0.15);
  curPupLy = lerp(curPupLy, tarPupLy, 0.15);
  curPupRx = lerp(curPupRx, tarPupRx, 0.15);
  curPupRy = lerp(curPupRy, tarPupRy, 0.15);

  // Apply SVG rotate() with explicit pivot point — works reliably
  headGroup.setAttribute('transform',
    `rotate(${curHead.toFixed(2)},${HEAD_PX},${HEAD_PY})`);
  armLeft.setAttribute('transform',
    `rotate(${curArmL.toFixed(2)},${ARM_L_PX},${ARM_L_PY})`);
  armRight.setAttribute('transform',
    `rotate(${curArmR.toFixed(2)},${ARM_R_PX},${ARM_R_PY})`);

  pupilLeft.setAttribute('cx',  curPupLx.toFixed(2));
  pupilLeft.setAttribute('cy',  curPupLy.toFixed(2));
  pupilRight.setAttribute('cx', curPupRx.toFixed(2));
  pupilRight.setAttribute('cy', curPupRy.toFixed(2));

  requestAnimationFrame(robotLoop);
}

requestAnimationFrame(robotLoop);

// ── SCROLL → PARTICLES ──
window.addEventListener('scroll', () => {
  const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight);
  if (pct > 0.75) spawnParticles();
});

let particleTimer=null;

function spawnParticles(){
  if(particleTimer) return;
  particleTimer=setTimeout(()=>{particleTimer=null},1500);
  for(let i=0;i<20;i++){
    const angle=Math.random()*Math.PI*2;
    const dist=Math.random()*80+20;
    const p=document.createElementNS('http://www.w3.org/2000/svg','circle');
    p.setAttribute('r','3');
    p.setAttribute('cx','210');
    p.setAttribute('cy','245');
    p.setAttribute('fill','#00FF41');
    p.setAttribute('opacity','0.8');
    p.style.filter='url(#glow-strong)';
    particlesG.appendChild(p);
    const tx=210+Math.cos(angle)*dist;
    const ty=245+Math.sin(angle)*dist;
    let start=null;
    function animParticle(ts){
      if(!start) start=ts;
      const progress=(ts-start)/800;
      if(progress>=1){p.remove();return}
      p.setAttribute('cx',210+Math.cos(angle)*dist*progress);
      p.setAttribute('cy',245+Math.sin(angle)*dist*progress);
      p.setAttribute('opacity',0.8*(1-progress));
      requestAnimationFrame(animParticle);
    }
    requestAnimationFrame(animParticle);
  }
}

// ── CONTACT SUBMIT ──
function handleSubmit(){
  const btn=document.getElementById('submit-btn');
  const label=document.getElementById('submit-label');
  label.textContent='TRANSMITTING';
  let dots=0;
  const dotTimer=setInterval(()=>{
    label.textContent='TRANSMITTING'+'...'.slice(0,++dots%4);
  },400);
  setTimeout(()=>{
    clearInterval(dotTimer);
    label.textContent='✓ MESSAGE_SENT //';
    btn.style.borderColor='var(--green)';
    btn.style.boxShadow='0 0 20px rgba(0,255,65,0.4)';
  },2200);
}
