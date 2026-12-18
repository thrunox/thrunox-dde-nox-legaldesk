// Independent SVG parts let NOX wave without moving the laptop or feet.
export function character(id){
  return `<svg class="nox-person" viewBox="0 0 152 202" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}-suit" x2=".9" y2="1"><stop stop-color="#344f78"/><stop offset="1" stop-color="#11203c"/></linearGradient>
    <linearGradient id="${id}-metal" x2=".85" y2="1"><stop stop-color="#f5f9ff"/><stop offset=".55" stop-color="#b6cbe2"/><stop offset="1" stop-color="#819ab8"/></linearGradient>
    <radialGradient id="${id}-skin" cx=".4" cy=".33" r=".72"><stop stop-color="#ffce99"/><stop offset=".75" stop-color="#eda269"/><stop offset="1" stop-color="#c97848"/></radialGradient>
  </defs>
  <ellipse cx="82" cy="193" rx="45" ry="6" fill="#0c2135" opacity=".18"/>
  <g stroke="#101e36" stroke-width="2" stroke-linejoin="round">
    <path fill="#213554" d="M58 130h47l5 52-17 2-11-34-9 34-17-2z"/>
    <path fill="#101d34" d="M58 179q-4 5-12 7-6 3-3 7h29l1-12zm35 2 1 12h30q3-6-5-8l-10-6z"/>
    <path stroke="#587193" stroke-linecap="round" d="M49 188l9-3m50 0 9 3M65 146l-2 27m33-27 5 27"/>
  </g>
  <g class="torso">
    <path d="M63 90Q51 91 41 110L29 99" fill="none" stroke="#152846" stroke-width="18" stroke-linecap="round"/>
    <g class="wave-arm">
      <path d="M36 106Q27 99 25 85" stroke="#314d75" stroke-width="17" fill="none" stroke-linecap="round"/>
      <path d="M16 82l16-4 2 8-16 4z" fill="#fff"/>
      <path fill="#f2ab76" stroke="#a95534" stroke-width="1.5" d="M19 82q-7-3-9-10L5 61q-1-5 3-4l6 9-5-15q0-5 4-3l6 14-3-17q1-5 5-2l4 17V46q2-5 5 0l1 21 5-7q6-4 5 2l-6 12q-3 6-7 7z"/>
      <path d="M21 75q0-6 8-8" stroke="#c37349" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="27" cy="94" r="2" fill="#f5c268"/>
    </g>
    <path fill="url(#${id}-suit)" stroke="#132541" stroke-width="2" d="M54 99Q58 89 73 87h17q17 1 23 15l8 23-11 9-1 10-25 1-4-7-6 7-23-2z"/>
    <path fill="#fff" d="M66 90l15 39 16-39-14-5z"/>
    <path fill="#d88a55" d="M72 78v12l10 7 9-8V77z"/>
    <path fill="#efb84f" d="M77 99l5-4 5 4-3 5 3 15-6 11-5-11 4-15z"/>
    <path fill="#47628a" d="M68 89l12 41-20-25 6-3-6-4zm27 0-12 41 19-25-6-3 7-4z"/>
    <circle cx="64" cy="111" r="3" fill="#f3c36b"/>
    <g class="head">
      <path fill="#132039" d="M46 55C30 23 49 7 64 9 91-6 128 14 116 53z"/>
      <g fill="#eea16a" stroke="#ba6743" stroke-width="2"><ellipse cx="45" cy="57" rx="8" ry="11"/><ellipse cx="115" cy="57" rx="8" ry="11"/></g>
      <path fill="url(#${id}-skin)" d="M45 42Q45 14 80 16t35 26v15q-1 29-34 32-35-1-36-32z"/>
      <path d="M45 55l-3-23Q27 22 41 11q0 6 9 6Q79-9 105 13q19 2 10 38l-6-15q-6-2-8-13Q83 38 52 35z" fill="#14233c"/>
      <path fill="#344967" d="M49 26Q71 6 91 12 75 14 64 24q13-3 24-9-15 14-39 11"/>
      <path d="M56 42q8-5 15-1m18 0q8-4 14 1" fill="none" stroke="#392833" stroke-width="3" stroke-linecap="round"/>
      <g fill="#effaff" fill-opacity=".28" stroke="#102641" stroke-width="3.3">
        <rect x="49" y="46" width="28" height="20" rx="8"/><rect x="84" y="46" width="28" height="20" rx="8"/>
        <path fill="none" d="M77 52q3-3 7 0m-35-1-6-1m69 1 5-1"/>
      </g>
      <g class="eyes" fill="#182239"><ellipse cx="65" cy="56" rx="3.6" ry="5"/><ellipse cx="96" cy="56" rx="3.6" ry="5"/>
        <circle fill="white" cx="66" cy="54" r="1.3"/><circle fill="white" cx="97" cy="54" r="1.3"/></g>
      <path class="joy" fill="none" stroke="#192239" stroke-width="3" stroke-linecap="round" d="M59 58q6-8 12 0m19 0q6-8 12 0"/>
      <path fill="none" stroke="#c37647" stroke-width="2" stroke-linecap="round" d="M79 59l-2 5q2 2 5 1"/>
      <path d="M67 70q13 4 27-1-3 13-14 12-9 0-13-11" fill="#762d34"/>
      <path d="M69 70q12 3 23 0-3 5-12 5t-11-5" fill="white"/>
      <path fill="#fa8a81" d="M74 79q6-4 13 0-7 4-13 0"/>
    </g>
    <path fill="#efad78" d="M94 136q-13 0-15 6t18 5l17-4v-10z"/>
    <g stroke="#233c5b" stroke-width="1.6" stroke-linejoin="round">
      <path fill="#829ab5" d="M65 136h72l-4 5H71z"/>
      <path fill="url(#${id}-metal)" d="M81 104q-1-4 3-4h56q4 0 3 5l-6 31H87z"/>
    </g>
    <path class="monogram" d="M104 124l2-12h4l6 7 1-7h4l-2 12h-4l-6-7-1 7z" fill="#183457"/>
    <path class="laptop-mark" transform="translate(102 107) scale(.94)" fill="none" stroke="#142c49" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M121 108h5l-1 4h-5z" fill="#f4b947"/>
    <path d="M92 142q-8-3-10 1t8 6l10-1q5-1 4-6z" fill="#ffbf88" stroke="#ce804f"/>
  </g>
  <path class="spark" fill="#ffc34c" d="M133 30l3 9 8 3-8 3-3 9-3-9-8-3 8-3zm-5 31 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
  </svg>`;
}


export function movable(host,root,open,remember){
  const launch=root.getElementById('launch'), bubble=root.getElementById('bubble');
  const key='nox-seat-v1', clamp=(n,max)=>Math.max(0,Math.min(n,max));
  let seat,drag,moved=false,waveTimer,happyTimer;
  try{
    const p=JSON.parse(sessionStorage.getItem(key));
    if(remember() && Array.isArray(p) && p.length===2 && p.every(n=>Number.isFinite(n)&&n>=0&&n<=1))seat=p;
    if(!remember())sessionStorage.removeItem(key);
  }catch{}
  function save(){
    try{
      if(remember() && seat)sessionStorage.setItem(key,JSON.stringify(seat));
      else sessionStorage.removeItem(key);
    }catch{}
  }
  function bounds(){
    const v=window.visualViewport;
    const width=v?.width||document.documentElement.clientWidth,height=v?.height||innerHeight;
    return {x:(v?.offsetLeft||0)+8,y:(v?.offsetTop||0)+8,w:width-16,h:height-16};
  }
  function place(){
    if(!host.isConnected)return;
    const style=host.style;
    for(const name of ['left','top','right','bottom'])style.removeProperty(name);
    if(launch.hidden)return;
    const {x,y,w,h}=bounds(),r=launch.getBoundingClientRect();
    const dx=Math.max(0,w-r.width),dy=Math.max(0,h-r.height);
    const left=x+(seat?seat[0]*dx:clamp(r.left-x,dx));
    const top=y+(seat?seat[1]*dy:clamp(r.top-y,dy));
    style.right=style.bottom='auto';
    style.left=left+'px';style.top=top+'px';
    if(bubble.hidden)return;
    bubble.style.width=Math.min(w,222)+'px';
    const bw=bubble.offsetWidth,bh=bubble.offsetHeight;
    const bx=x+clamp(left-x+(r.width-bw)/2,w-bw);
    let by=top-y>=bh+8?top-bh-8:Math.min(top+r.height+8,y+h-bh);
    // Leave the upload controls usable when an Execute tip appears on a phone.
    if(host.hasAttribute('execute')&&!drag){
      const controls=Array.from(document.querySelectorAll('#editor button:not(:disabled),#editor a,#editor input'))
        .map(el=>el.getBoundingClientRect()).filter(b=>b.width&&b.right>bx&&b.left<bx+bw)
        .sort((a,b)=>b.top-a.top);
      for(const b of controls){
        if(by+bh>b.top-5&&by<b.bottom+5&&b.top-bh-6>=y)by=b.top-bh-6;
      }
    }
    bubble.style.left=(bx-left)+'px';
    bubble.style.top=(by-top)+'px';
  }
  function move(left,top){
    const {x,y,w,h}=bounds();
    seat=[clamp((left-x)/Math.max(1,w-launch.offsetWidth),1),clamp((top-y)/Math.max(1,h-launch.offsetHeight),1)];
    place();
  }
  function reset(){seat=null;save();place()}
  launch.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    moved=false;
    const r=launch.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};
    launch.setPointerCapture(e.pointerId);
  };
  launch.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!moved && Math.hypot(dx,dy)<6)return;
    moved=true;host.setAttribute('moving','');
    move(drag.left+dx,drag.top+dy);
  };
  launch.onpointerup=launch.onpointercancel=launch.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return;
    drag=null;host.removeAttribute('moving');
    if(moved)save();
  };
  launch.onclick=e=>{
    if(!moved||!e.detail)open();
    moved=false;
  };
  launch.onkeydown=e=>{
    if(e.key==='Home'){e.preventDefault();reset();return}
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;
    e.preventDefault();
    const r=launch.getBoundingClientRect(),step=e.shiftKey?60:16;
    move(r.left+step*delta[0],r.top+step*delta[1]);save();
  };
  function wave(){
    if(drag)return;
    host.removeAttribute('waving');
    bubble.hidden=false;place();
    host.setAttribute('waving','');clearTimeout(waveTimer);
    waveTimer=setTimeout(()=>host.removeAttribute('waving'),2600);
  }
  function cheer(){
    host.removeAttribute('waving');
    host.setAttribute('happy','');clearTimeout(happyTimer);
    happyTimer=setTimeout(()=>host.removeAttribute('happy'),1250);
  }
  window.addEventListener('resize',place);
  window.visualViewport?.addEventListener('resize',place);
  window.visualViewport?.addEventListener('scroll',place);
  if(window.ResizeObserver){
    const observer=new ResizeObserver(place);
    observer.observe(launch);observer.observe(bubble);
  }
  root.querySelector('link').addEventListener('load',place);
  return {place,reset,wave,cheer};
}
