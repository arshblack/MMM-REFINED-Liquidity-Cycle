/* Method page: signature pattern and pillar details. */
/* ---------- CYCLE ENGINE ---------- */
const phases=[
 {t:'Accumulation', s:'Range-building before expansion', b:'Price coils in a tight range. Tick activity can build while attention fades. This is where the next setup starts to form, but the chart alone cannot tell you who is building it.'},
 {t:'Manipulation', s:'The stop-run before the move', b:'Price extends beyond an obvious level — equal highs or lows. Stops may be nearby; the chart cannot identify participants or motives. It can look like the move; the skill is waiting for evidence after the sweep.'},
 {t:'Confirmation', s:'The market shows its hand', b:'After the sweep, price rejects and shifts character — a CHoCH then a Break of Structure. This can support a directional reading without establishing what happens next. This is a chart interpretation; how the EA evaluates a setup is not published.'},
 {t:'Expansion', s:'The directional move develops', b:'With liquidity taken and structure confirmed, price can expand toward the next pool. This is the phase where the trade plan manages T1, T2 and the possibility of a larger continuation without assuming the extension must happen.'},
 {t:'Reset', s:'The cycle closes and reloads', b:'Momentum fades into a new range. The prior read may no longer apply; a new range needs its own evidence. Discipline here — knowing the cycle is over — is what protects the gains from the last one.'}
];
const ringNodes=document.getElementById('cNodes');
const CX=220,CY=220,RAD=150;
const C=2*Math.PI*RAD;
phases.forEach((p,i)=>{
  const ang=(-90+i*(360/phases.length))*Math.PI/180;
  const x=CX+RAD*Math.cos(ang), y=CY+RAD*Math.sin(ang);
  // label position pushed outward
  const lx=CX+(RAD+30)*Math.cos(ang), ly=CY+(RAD+30)*Math.sin(ang)+3;
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('class','cnode'+(i%2?' aq':'')+(i===0?' on':''));
  g.dataset.idx=i;
  g.innerHTML=`
    <circle class="glow" cx="${x}" cy="${y}" r="20"/>
    <circle class="ringo" cx="${x}" cy="${y}" r="14"/>
    <circle class="dot" cx="${x}" cy="${y}" r="9"/>
    <text class="cnum" x="${x}" y="${y+3}">${String(i+1).padStart(2,'0')}</text>
    <text class="ctext" x="${lx}" y="${ly}">${p.t}</text>
    <circle class="hit" cx="${x}" cy="${y}" r="26"/>`;
  g.addEventListener('click',()=>{userTouch();setPhase(i)});
  g.addEventListener('mouseenter',()=>{pauseAuto()});
  g.addEventListener('mouseleave',()=>{resumeAuto()});
  ringNodes.appendChild(g);
});
const cProgress=document.getElementById('cProgress');
const cFlow=document.getElementById('cFlow');
cProgress.style.strokeDasharray=C; cProgress.style.strokeDashoffset=C;
// comet: short visible arc traveling around
cFlow.style.strokeDasharray=`${C*0.12} ${C*0.88}`;
let flowOff=0;
function animateFlow(){flowOff-=1.1;cFlow.style.strokeDashoffset=flowOff;requestAnimationFrame(animateFlow)}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches) animateFlow();

const cNav=document.getElementById('cNav');
phases.forEach((p,i)=>{
  const c=document.createElement('button');c.type='button';c.className='cyc-chip'+(i===0?' on':'');c.textContent=p.t;
  c.setAttribute('aria-pressed',String(i===0));c.onclick=()=>{userTouch();setPhase(i)};cNav.appendChild(c);
});
let curPhase=0;
function setPhase(i){
  curPhase=i;const p=phases[i];
  document.getElementById('cStep').textContent='Phase '+String(i+1).padStart(2,'0')+' / 05';
  document.getElementById('cTitle').textContent=p.t;
  document.getElementById('cSub').textContent=p.s;
  document.getElementById('cBody').textContent=p.b;
  document.getElementById('coreNum').textContent=String(i+1).padStart(2,'0');
  document.querySelectorAll('.cyc-chip').forEach((c,j)=>{c.classList.toggle('on',j===i);c.setAttribute('aria-pressed',String(j===i));});
  document.querySelectorAll('.cnode').forEach((n,j)=>n.classList.toggle('on',j===i));
  // progress arc to this phase
  const frac=i/(phases.length-1||1);
  cProgress.style.strokeDashoffset=C*(1-(i+1)/phases.length);
}
/* auto-advance with clear highlight (not a spin) */
let autoT=null,paused=false;
function startAuto(){autoT=setInterval(()=>{if(!paused){setPhase((curPhase+1)%phases.length)}},4200)}
function pauseAuto(){paused=true}
function resumeAuto(){paused=false}
function userTouch(){paused=true;clearTimeout(window._rt);window._rt=setTimeout(()=>paused=false,9000)}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches) startAuto();

/* ---------- MATRIX RAIN (subtle, on-brand) ---------- */
(function(){
  const cv=document.getElementById('matrix');if(!cv)return;
  const ctx=cv.getContext('2d');
  const glyphs='01ABCDEF↑↓◇△▽LIQXAU<>/{}'.split('');
  let cols,drops,fs=14;
  function size(){const r=cv.getBoundingClientRect();cv.width=r.width;cv.height=r.height;cols=Math.floor(cv.width/fs);drops=Array(cols).fill(0).map(()=>Math.random()*cv.height/fs)}
  size();addEventListener('resize',size);
  function draw(){
    ctx.fillStyle='rgba(8,9,13,.12)';ctx.fillRect(0,0,cv.width,cv.height);
    ctx.font=fs+'px monospace';
    for(let i=0;i<cols;i++){
      const ch=glyphs[Math.floor(Math.random()*glyphs.length)];
      const x=i*fs,y=drops[i]*fs;
      ctx.fillStyle = Math.random()>.5 ? 'rgba(233,201,122,.45)' : 'rgba(63,224,197,.40)';
      if(Math.random()>.985)ctx.fillStyle='rgba(243,242,236,.7)';
      ctx.fillText(ch,x,y);
      if(y>cv.height&&Math.random()>.975)drops[i]=0;
      drops[i]+=0.5;
    }
  }
  let visible=false,last=0;
  function frame(now){
    if(visible&&now-last>70){draw();last=now}
    requestAnimationFrame(frame);
  }
  const watch=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{rootMargin:'120px'});
  watch.observe(cv);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(frame);
})();

/* ---------- MODALS ---------- */
function openM(id){document.getElementById(id).classList.add('active');document.body.style.overflow='hidden'}
function closeM(id){document.getElementById(id).classList.remove('active');document.body.style.overflow=''}
[ 'pillarModal'].forEach(id=>{document.getElementById(id).addEventListener('click',e=>{if(e.target.id===id)closeM(id)})});
addEventListener('keydown',e=>{if(e.key==='Escape')closeM('pillarModal')});

function openPillar(k){document.getElementById('pillarBody').innerHTML=pillarData[k];openM('pillarModal')}

/* CHART COLORS for dark */
const CL={aqua:'#3FE0C5',gold:'#E9C97A',rust:'#F08A63',grid:'rgba(255,255,255,.12)',mut:'#878D9C'};

/* ============ PILLAR DETAIL DATA ============ */
const pillarData={
 structure:`<h2>Structure</h2><span class="ptg">Read the market's blueprint</span>
   <p>Market structure describes recent price behaviour; it does not reveal intent or predict the next move. Higher highs with higher lows is a bullish trend; lower highs with lower lows is bearish. Read it first — everything else is built on top.</p>
   <div class="chart-box"><strong>Higher highs / higher lows = uptrend</strong>
     <svg viewBox="0 0 560 180" style="width:100%">
       <line x1="30" y1="150" x2="540" y2="150" stroke="${CL.grid}"/>
       <polyline fill="none" stroke="${CL.aqua}" stroke-width="2.4" points="50,135 95,98 130,118 175,78 215,98 260,58 300,78 345,40 385,60 430,22 475,40 520,12"/>
       <circle cx="95" cy="98" r="3.5" fill="${CL.aqua}"/><text x="95" y="86" text-anchor="middle" font-size="11" fill="${CL.aqua}" font-family="monospace">HH</text>
       <circle cx="175" cy="78" r="3.5" fill="${CL.aqua}"/><text x="175" y="66" text-anchor="middle" font-size="11" fill="${CL.aqua}" font-family="monospace">HH</text>
       <circle cx="260" cy="58" r="3.5" fill="${CL.aqua}"/><text x="260" y="46" text-anchor="middle" font-size="11" fill="${CL.aqua}" font-family="monospace">HH</text>
       <circle cx="130" cy="118" r="3.5" fill="${CL.gold}"/><text x="130" y="135" text-anchor="middle" font-size="10" fill="${CL.gold}" font-family="monospace">HL</text>
       <circle cx="215" cy="98" r="3.5" fill="${CL.gold}"/><text x="215" y="115" text-anchor="middle" font-size="10" fill="${CL.gold}" font-family="monospace">HL</text>
       <text x="285" y="172" text-anchor="middle" font-size="11" fill="${CL.mut}" font-family="monospace">UPTREND → BULLISH BIAS</text>
     </svg></div>
   <h3>What you'll be able to do</h3>
   <ul><li>Mark swing highs and lows on any timeframe in seconds</li><li>Call a Break of Structure (BOS) the moment it confirms momentum</li><li>Read a Change of Character (CHoCH) as a possible warning</li><li>Mark order blocks and fair value gaps as areas of interest</li></ul>
   <p class="modal-foot">Pillar I of the Refined Liquidity method.</p>`,
 liquidity:`<h2>Liquidity</h2><span class="ptg">Observe the level</span>
   <p>Large orders need counterparties. Price often extends beyond obvious stops above equal highs or below equal lows, then either rejects or continues. The sequence is observable; the motive is not.</p>
   <div class="chart-box"><strong>The sweep &amp; reversal</strong>
     <svg viewBox="0 0 560 210" style="width:100%">
       <polyline fill="none" stroke="${CL.mut}" stroke-width="1.6" stroke-dasharray="5 5" points="60,120 110,116 160,124 200,118"/>
       <text x="120" y="104" font-size="11" fill="${CL.mut}" font-family="monospace">① accumulation</text>
       <line x1="160" y1="115" x2="160" y2="78" stroke="${CL.gold}" stroke-width="1.6"/><circle cx="160" cy="78" r="4" fill="${CL.gold}"/><text x="160" y="68" text-anchor="middle" font-size="10" fill="${CL.gold}" font-family="monospace">EQ HIGH</text>
       <polyline fill="none" stroke="${CL.rust}" stroke-width="2.4" points="200,118 240,92 280,42 312,52 344,72"/>
       <text x="282" y="30" text-anchor="middle" font-size="11" fill="${CL.rust}" font-family="monospace">② sweep</text>
       <rect x="270" y="36" width="50" height="28" fill="rgba(224,104,63,.12)" stroke="${CL.rust}" stroke-dasharray="3 3"/>
       <polyline fill="none" stroke="${CL.aqua}" stroke-width="2.6" points="344,72 366,140 392,128 430,160 470,138 510,176"/>
       <text x="430" y="106" text-anchor="middle" font-size="11" fill="${CL.aqua}" font-family="monospace">③ movement away</text>
       <circle cx="366" cy="140" r="5" fill="${CL.aqua}"/><text x="366" y="160" text-anchor="middle" font-size="10" fill="${CL.aqua}" font-family="monospace">OBSERVED</text>
     </svg></div>
   <h3>What you'll be able to do</h3>
   <ul><li>Mark equal highs / lows where resting orders may cluster</li><li>Tell a real breakout from a liquidity grab</li><li>Plan an entry, invalidation and multiple structural targets</li><li>Record failed sweeps and invalidations</li></ul>
   <p class="modal-foot">Pillar II of the Refined Liquidity method.</p>`,
 timing:`<h2>Timing</h2><span class="ptg">Read the session context</span>
   <p>Volatility is not constant. London and New York often produce more activity, while the overlap can create faster expansion and sharper invalidation. Session context is recorded as evidence; it does not guarantee that a setup will succeed.</p>
   <div class="chart-box"><strong>Session context profile</strong>
     <svg viewBox="0 0 560 180" style="width:100%">
       <line x1="30" y1="150" x2="540" y2="150" stroke="${CL.grid}"/>
       <polyline fill="none" stroke="${CL.mut}" stroke-width="2" points="50,142 90,138 130,140"/><text x="90" y="166" text-anchor="middle" font-size="10" fill="${CL.mut}" font-family="monospace">ASIAN</text>
       <polyline fill="none" stroke="${CL.gold}" stroke-width="2.4" points="160,120 200,82 240,96"/><text x="200" y="166" text-anchor="middle" font-size="10" fill="${CL.gold}" font-family="monospace">LONDON</text>
       <rect x="250" y="20" width="90" height="130" fill="rgba(63,224,197,.07)" stroke="${CL.aqua}" stroke-dasharray="4 4"/><text x="295" y="36" text-anchor="middle" font-size="9" fill="${CL.aqua}" font-family="monospace">KILLZONE</text>
       <polyline fill="none" stroke="${CL.aqua}" stroke-width="2.8" points="250,98 295,46 340,62"/><text x="295" y="166" text-anchor="middle" font-size="10" fill="${CL.aqua}" font-family="monospace">N.YORK</text>
       <polyline fill="none" stroke="${CL.mut}" stroke-width="2" points="360,108 410,132 470,140 520,144"/><text x="450" y="166" text-anchor="middle" font-size="10" fill="${CL.mut}" font-family="monospace">CLOSE</text>
     </svg></div>
   <h3>What you'll be able to do</h3>
   <ul><li>Study London &amp; New York as higher-activity windows</li><li>Account for daylight-saving shifts and broker-server time</li><li>Record whether session context supports each setup family</li><li>Sit out low-quality conditions without FOMO</li></ul>
   <p class="modal-foot">Pillar III of the Refined Liquidity method.</p>`
};

