// EMBER HARBOR ACE — a sunset seaplane duel.
// Mara Vane must beat rival ace Silas Crowe to the golden rings before the sun
// touches the sea. The verb is drawn on the cover and played with the keys:
// DIVE to trade altitude for speed (84 -> 132), then climb / LOOP through the
// ring. 12 rival aces, 36 harbor rings, 48 maneuvers, 9 island runways,
// 18 named combos. Keyboard: arrows/WASD pitch & turn, SPACE fire, 1-5 play a
// maneuver card, P pause, R restart. Mouse: click cards and buttons.
// All art is drawn in code on canvas: layered sunset, textured clouds, sea,
// islands, detailed seaplanes and pilot portraits. No network, no libraries.
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const W = 1280, H = 800;
const q = new URLSearchParams(location.search);
const shot = q.get('shot');
let seed = 191219;
function rnd(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed/4294967296; }
function rr(x,y,w,h,r){ ctx.beginPath(); ctx.roundRect(x,y,w,h,r); }
function circ(x,y,r){ ctx.beginPath(); ctx.arc(x,y,r,0,7); }
function ell(x,y,rx,ry,rot=0){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rot,0,7); }
function poly(pts){ ctx.beginPath(); pts.forEach((p,i)=> i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); }
function txt(s,x,y,size,color='#fff',align='center',weight=900,font='Georgia,serif'){
  ctx.fillStyle=color; ctx.font=`${weight} ${size}px ${font}`; ctx.textAlign=align; ctx.textBaseline='middle';
  ctx.fillText(s,x,y);
}
function txtS(s,x,y,size,color,align='center',weight=900){
  ctx.fillStyle='rgba(20,8,20,.55)'; ctx.font=`${weight} ${size}px Georgia,serif`; ctx.textAlign=align; ctx.textBaseline='middle';
  ctx.fillText(s,x+2,y+3); txt(s,x,y,size,color,align,weight);
}
const INK='#241426', CREAM='#fff3d6', GOLD='#ffc93c', EMBER='#ff7a2f', RED='#c62f3b', TEAL='#14707a';

const ACES=[
 {name:'SILAS CROWE', title:'the Black Gull', skin:'#e8b08a', hair:'#2b2b33', coat:'#23232e', scarf:'#c62f3b', plane:'#2e3448', accent:'#e8e3d5', mood:'grim'},
 {name:'ODILE FERRANT', title:'Madame Mistral', skin:'#f2c9a4', hair:'#7a2e1d', coat:'#5b2340', scarf:'#ffc93c', plane:'#7a2e4a', accent:'#ffd98a', mood:'smile'},
 {name:'JUNIPER HALE', title:'the Lantern Kid', skin:'#c98a5e', hair:'#17301f', coat:'#1d5c46', scarf:'#fff3d6', plane:'#1d7a5c', accent:'#ffe9a8', mood:'grin'},
 {name:'CAPT. RUE', title:'of the Ninth Buoy', skin:'#8a5a3c', hair:'#111', coat:'#14384f', scarf:'#ff7a2f', plane:'#17557a', accent:'#bfe8ff', mood:'grim'},
 {name:'VERA LARK', title:'the Storm Singer', skin:'#f6d7b8', hair:'#d9a441', coat:'#6b3a8a', scarf:'#7fe0d4', plane:'#6b3a8a', accent:'#ffe9a8', mood:'smile'},
 {name:'OLD TOMAS', title:'keeper of the light', skin:'#d99e72', hair:'#e8e3d5', coat:'#6e4a22', scarf:'#14707a', plane:'#8a5a22', accent:'#fff3d6', mood:'grin'},
];
const CARDS=[
 {n:'9', name:'DIVE', sub:'SPEED +48', icon:'dive', col:'#14707a', cost:'ALT −240'},
 {n:'7', name:'LOOP', sub:'RING ×2', icon:'loop', col:'#c62f3b', cost:'SPEED −30'},
 {n:'12', name:'BARREL', sub:'DODGE', icon:'barrel', col:'#6b3a8a', cost:'FUEL −4'},
 {n:'5', name:'FLARE', sub:'BLIND HIM', icon:'flare', col:'#d97706', cost:'1 FLARE'},
 {n:'18', name:'BURST', sub:'HULL −22', icon:'burst', col:'#23232e', cost:'HEAT +40'},
];

// ---------- textured sunset harbor ----------
function skySea(sunY=430, dark=0){
  const g=ctx.createLinearGradient(0,0,0,H);
  if(dark){ g.addColorStop(0,'#101a3d'); g.addColorStop(.45,'#27356b'); g.addColorStop(.72,'#7a3a5e'); g.addColorStop(1,'#14263f'); }
  else { g.addColorStop(0,'#3b2a6b'); g.addColorStop(.3,'#a03a6e'); g.addColorStop(.55,'#ff7a2f'); g.addColorStop(.72,'#ffc93c'); g.addColorStop(1,'#14707a'); }
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  // sun with halo + banded texture
  const sx=690, sy=sunY;
  const halo=ctx.createRadialGradient(sx,sy,10,sx,sy,340);
  halo.addColorStop(0,'rgba(255,236,170,.95)'); halo.addColorStop(.35,'rgba(255,170,60,.55)'); halo.addColorStop(1,'rgba(255,122,47,0)');
  ctx.fillStyle=halo; ctx.fillRect(0,0,W,H);
  circ(sx,sy,118); ctx.fillStyle=dark?'#f2d8a8':'#ffe9a8'; ctx.fill();
  ctx.save(); circ(sx,sy,118); ctx.clip();
  ctx.fillStyle='rgba(255,122,47,.35)';
  for(let i=0;i<7;i++) ctx.fillRect(sx-120, sy+18+i*15, 240, 5+i);
  ctx.restore();
  circ(sx,sy,118); ctx.strokeStyle='rgba(255,243,214,.8)'; ctx.lineWidth=3; ctx.stroke();
  // far cloud bands (patterned, one light from the sun)
  seed=42;
  for(let layer=0;layer<3;layer++){
    const yb=70+layer*105, col=['rgba(59,42,107,.75)','rgba(160,58,110,.65)','rgba(255,150,80,.55)'][layer];
    for(let i=0;i<9;i++){
      const cx=rnd()*W, cy=yb+rnd()*46, s=70+rnd()*130;
      ctx.fillStyle=col;
      ell(cx,cy,s,s*.24); ctx.fill(); ell(cx-s*.45,cy+8,s*.55,s*.2); ctx.fill(); ell(cx+s*.45,cy+6,s*.6,s*.2); ctx.fill();
      ctx.fillStyle='rgba(255,220,150,.35)'; ell(cx,cy-s*.13,s*.8,s*.1); ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle='rgba(36,20,38,.8)'; ctx.lineWidth=3; ctx.lineCap='round';
  seed=7;
  for(let i=0;i<16;i++){ const x=60+rnd()*1160,y=90+rnd()*260,s=7+rnd()*8;
    ctx.beginPath(); ctx.moveTo(x-s,y); ctx.quadraticCurveTo(x-s/2,y-s*.7,x,y); ctx.quadraticCurveTo(x+s/2,y-s*.7,x+s,y); ctx.stroke(); }
  // sea
  const seaY=585;
  const sg=ctx.createLinearGradient(0,seaY,0,H);
  sg.addColorStop(0,dark?'#1b3555':'#1a8a96'); sg.addColorStop(1,dark?'#0c1c30':'#0d4a63');
  ctx.fillStyle=sg; ctx.fillRect(0,seaY,W,H-seaY);
  // sun glitter path + wave hatch
  seed=99;
  for(let i=0;i<260;i++){
    const y=seaY+6+rnd()*(H-seaY-12), spread=40+(y-seaY)*1.15, x=690+(rnd()-.5)*spread*2;
    ctx.strokeStyle=`rgba(255,${190+rnd()*50|0},90,${.35+rnd()*.5})`; ctx.lineWidth=2+rnd()*2;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+14+rnd()*34,y); ctx.stroke();
  }
  seed=123;
  ctx.strokeStyle='rgba(220,250,255,.4)';
  for(let i=0;i<170;i++){ const x=rnd()*W,y=seaY+8+rnd()*(H-seaY-16); ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+10,y-4,x+24,y); ctx.stroke(); }
  island(150,640,300,1); island(1010,655,360,-1); island(560,700,240,1);
  ship(300,632,1); ship(930,620,-1);
  lighthouse(118,640);
}
function island(cx,cy,w,dir){
  ctx.fillStyle='#274a3a'; ell(cx,cy,w/2,w*.16); ctx.fill();
  ctx.fillStyle='#3d7a4a'; ell(cx,cy-12,w/2.15,w*.15); ctx.fill();
  ctx.fillStyle='#e8c98a'; ell(cx,cy+8,w/2.05,w*.1); ctx.fill();
  seed=cx|0;
  for(let i=0;i<7;i++){ const x=cx-w/2+30+rnd()*(w-60), y=cy-24-rnd()*22;
    ctx.strokeStyle='#5b3a22'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(x,y+26); ctx.quadraticCurveTo(x+8*dir,y,x+16*dir,y-18); ctx.stroke();
    ctx.strokeStyle='#1d6b3a'; ctx.lineWidth=4;
    for(let a=0;a<6;a++){ const t=a/6*Math.PI*1.4-.4; ctx.beginPath(); ctx.moveTo(x+16*dir,y-18);
      ctx.quadraticCurveTo(x+16*dir+Math.cos(t)*26,y-18+Math.sin(t)*16-10,x+16*dir+Math.cos(t)*42,y-18+Math.sin(t)*26); ctx.stroke(); } }
  for(let i=0;i<5;i++){ const x=cx-w/3+i*w/6.5, y=cy-16;
    ctx.fillStyle=['#fff3d6','#ffd98a','#ffb59a'][i%3]; ctx.fillRect(x,y-20,34,22);
    poly([[x-4,y-20],[x+17,y-36],[x+38,y-20]]); ctx.fillStyle='#a03a3a'; ctx.fill();
    ctx.fillStyle='#ffe97a'; ctx.fillRect(x+12,y-13,9,10); }
}
function ship(x,y,dir){
  ctx.save(); ctx.translate(x,y); ctx.scale(dir,1);
  poly([[-62,0],[62,0],[44,20],[-44,20]]); ctx.fillStyle='#3a2430'; ctx.fill();
  ctx.fillStyle='#fff3d6'; ctx.fillRect(-34,-24,58,24); ctx.fillStyle='#c62f3b'; ctx.fillRect(-34,-24,58,7);
  ctx.fillStyle='#241426'; ctx.fillRect(28,-44,10,44);
  ctx.fillStyle='rgba(255,243,214,.75)';
  ell(44,-58,16,10); ctx.fill(); ell(66,-72,22,13); ctx.fill(); ell(94,-84,28,15); ctx.fill();
  ctx.fillStyle='#ffe97a'; for(let i=0;i<5;i++){ circ(-24+i*14,-12,3.4); ctx.fill(); }
  ctx.restore();
}
function lighthouse(x,y){
  poly([[x-20,y],[x-13,y-118],[x+13,y-118],[x+20,y]]); ctx.fillStyle='#fff3d6'; ctx.fill();
  ctx.save(); poly([[x-20,y],[x-13,y-118],[x+13,y-118],[x+20,y]]); ctx.clip();
  ctx.fillStyle='#c62f3b'; ctx.fillRect(x-22,y-96,44,24); ctx.fillRect(x-22,y-48,44,24); ctx.restore();
  ctx.fillStyle='#241426'; ctx.fillRect(x-16,y-140,32,24);
  circ(x,y-128,9); ctx.fillStyle='#ffe97a'; ctx.fill();
  poly([[x+10,y-136],[x+250,y-190],[x+250,y-70]]); ctx.fillStyle='rgba(255,233,122,.28)'; ctx.fill();
  poly([[x-18,y-140],[x,y-162],[x+18,y-140]]); ctx.fillStyle='#241426'; ctx.fill();
}
function grain(n=900,alpha=.05){
  seed=2026; ctx.fillStyle=`rgba(255,240,210,${alpha})`;
  for(let i=0;i<n;i++) ctx.fillRect(rnd()*W,rnd()*H,2,2);
  seed=777; ctx.fillStyle=`rgba(20,8,24,${alpha})`;
  for(let i=0;i<n;i++) ctx.fillRect(rnd()*W,rnd()*H,2,2);
}
function cloudPuff(x,y,s,col='rgba(255,214,170,.9)'){
  ctx.fillStyle=col;
  ell(x,y,s,s*.36); ctx.fill(); ell(x-s*.55,y+8,s*.6,s*.3); ctx.fill(); ell(x+s*.55,y+6,s*.65,s*.3); ctx.fill();
  ctx.fillStyle='rgba(160,58,110,.35)'; ell(x,y+s*.24,s*.9,s*.22); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.65)'; ell(x-s*.15,y-s*.2,s*.62,s*.2); ctx.fill();
}

// ---------- pilots & planes (large, faces clear) ----------
function portrait(x,y,s,p,flip=1){
  // bust portrait: coat, scarf, face, goggles/hat, hair — s = head radius
  ctx.save(); ctx.translate(x,y); ctx.scale(flip,1);
  // shoulders / coat
  poly([[-s*1.55,s*2.1],[-s*1.25,s*.75],[-s*.45,s*.45],[s*.45,s*.45],[s*1.25,s*.75],[s*1.55,s*2.1]]);
  ctx.fillStyle=p.coat; ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=3; ctx.stroke();
  poly([[-s*.45,s*.45],[0,s*1.5],[s*.45,s*.45],[s*.2,s*.4],[0,s*.95],[-s*.2,s*.4]]);
  ctx.fillStyle='#fff3d6'; ctx.fill();
  // scarf flowing
  ctx.fillStyle=p.scarf;
  poly([[-s*.5,s*.5],[-s*1.45,s*.8],[-s*1.6,s*1.15],[-s*.7,s*1.0]]); ctx.fill();
  ell(0,s*.55,s*.62,s*.3); ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.25)'; ctx.lineWidth=2.5; ell(0,s*.55,s*.62,s*.3); ctx.stroke();
  // neck + face
  ctx.fillStyle=p.skin; ctx.fillRect(-s*.24,s*.18,s*.48,s*.5);
  ell(0,-s*.28,s*.72,s*.86); ctx.fillStyle=p.skin; ctx.fill();
  ctx.strokeStyle='rgba(90,40,20,.45)'; ctx.lineWidth=2.5; ctx.stroke();
  // ears, nose, cheeks
  circ(-s*.72,-s*.22,s*.16); ctx.fillStyle=p.skin; ctx.fill();
  circ(s*.72,-s*.22,s*.16); ctx.fill();
  ctx.fillStyle='rgba(255,120,90,.45)'; ell(-s*.42,s*.08,s*.2,s*.13); ctx.fill(); ell(s*.42,s*.08,s*.2,s*.13); ctx.fill();
  ctx.strokeStyle='rgba(120,60,30,.8)'; ctx.lineWidth=3; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(s*.05,-s*.28); ctx.lineTo(-s*.04,s*.02); ctx.lineTo(s*.1,s*.08); ctx.stroke();
  // eyes + brows
  for(const e of [-1,1]){
    ell(e*s*.3,-s*.42,s*.15,s*.17); ctx.fillStyle='#fff'; ctx.fill();
    circ(e*s*.3,-s*.4,s*.075); ctx.fillStyle='#241426'; ctx.fill();
    circ(e*s*.27,-s*.46,s*.028); ctx.fillStyle='#fff'; ctx.fill();
    ctx.strokeStyle=p.hair; ctx.lineWidth=s*.09;
    ctx.beginPath(); ctx.moveTo(e*s*.48,-s*.66); ctx.quadraticCurveTo(e*s*.3,-s*.76,e*s*.13,-s*.66); ctx.stroke();
  }
  // mouth by mood
  ctx.strokeStyle='#7a2e2e'; ctx.lineWidth=s*.07;
  ctx.beginPath();
  if(p.mood==='grin'){ ctx.arc(0,s*.14,s*.3,.15*Math.PI,.85*Math.PI); }
  else if(p.mood==='smile'){ ctx.arc(0,s*.1,s*.26,.2*Math.PI,.8*Math.PI); }
  else { ctx.moveTo(-s*.24,s*.3); ctx.quadraticCurveTo(0,s*.2,s*.26,s*.3); }
  ctx.stroke();
  if(p.mustache){ ctx.fillStyle=p.hair; ell(0,s*.16,s*.42,s*.14); ctx.fill(); }
  // hair / flying cap + goggles on forehead
  ctx.fillStyle=p.hair;
  ctx.beginPath(); ctx.arc(0,-s*.42,s*.78,Math.PI*1.02,Math.PI*1.98); ctx.quadraticCurveTo(s*.5,-s*1.25,0,-s*1.28);
  ctx.quadraticCurveTo(-s*.55,-s*1.22,-s*.78,-s*.42); ctx.closePath(); ctx.fill();
  if(p.longHair){ ell(-s*.78,-s*.1,s*.26,s*.85); ctx.fill(); ell(s*.78,-s*.1,s*.26,s*.85); ctx.fill(); }
  ctx.fillStyle='#5b3a22'; ctx.fillRect(-s*.8,-s*.98,s*1.6,s*.2);
  for(const e of [-1,1]){
    circ(e*s*.34,-s*.88,s*.27); ctx.fillStyle='#8a5a22'; ctx.fill();
    circ(e*s*.34,-s*.88,s*.2); ctx.fillStyle='#bfe8ff'; ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(e*s*.34-s*.12,-s*.98); ctx.lineTo(e*s*.34+s*.08,-s*.78); ctx.stroke();
  }
  ctx.restore();
}
const MARA={name:'MARA VANE',title:'the Harbor Ace',skin:'#f2c9a4',hair:'#4a2418',coat:'#8a2e2e',scarf:'#ffc93c',plane:'#c62f3b',accent:'#fff3d6',mood:'grin',longHair:true};
const CROWE={...ACES[0],mustache:true};

function plane(x,y,s,body,accent,dir=1,tilt=0,pilot=MARA,smoke=0){
  // detailed side seaplane, nose toward dir, s = half-length
  ctx.save(); ctx.translate(x,y); ctx.rotate(tilt*dir); ctx.scale(dir,1);
  if(smoke){ ctx.fillStyle='rgba(60,50,70,.55)';
    for(let i=0;i<7;i++){ ell(-s*1.05-i*s*.22,-s*.05-i*s*.1,s*(.16+i*.045),s*(.12+i*.04)); ctx.fill(); } }
  // far wing + tail
  poly([[-s*.05,-s*.18],[s*.42,-s*.72],[s*.62,-s*.7],[s*.3,-s*.12]]); ctx.fillStyle=shade(body,-35); ctx.fill();
  poly([[-s*.92,-s*.08],[-s*1.12,-s*.62],[-s*.82,-s*.66],[-s*.62,-s*.14]]); ctx.fillStyle=accent; ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=3; ctx.stroke();
  txt('★',-s*.9,-s*.42,s*.3,body);
  // fuselage with sunset rim
  ctx.beginPath();
  ctx.moveTo(-s*1.02,-s*.06); ctx.quadraticCurveTo(-s*.5,-s*.26,s*.25,-s*.24);
  ctx.quadraticCurveTo(s*.92,-s*.2,s*1.02,-s*.02); ctx.quadraticCurveTo(s*.9,s*.22,s*.2,s*.26);
  ctx.quadraticCurveTo(-s*.55,s*.28,-s*1.02,s*.08); ctx.closePath();
  const fg=ctx.createLinearGradient(0,-s*.35,0,s*.4);
  fg.addColorStop(0,shade(body,55)); fg.addColorStop(.45,body); fg.addColorStop(1,shade(body,-55));
  ctx.fillStyle=fg; ctx.fill(); ctx.strokeStyle='rgba(20,8,24,.6)'; ctx.lineWidth=3.5; ctx.stroke();
  // stripe + rivets + panel lines
  ctx.save(); ctx.clip();
  ctx.fillStyle=accent; ctx.fillRect(-s*1.05,s*.08,s*2.15,s*.13);
  ctx.strokeStyle='rgba(0,0,0,.3)'; ctx.lineWidth=2;
  for(let i=-3;i<5;i++){ ctx.beginPath(); ctx.moveTo(i*s*.24,-s*.34); ctx.lineTo(i*s*.24,s*.36); ctx.stroke(); }
  ctx.fillStyle='rgba(255,255,255,.55)';
  for(let i=0;i<16;i++){ circ(-s*.9+i*s*.12,s*.145,2.2); ctx.fill(); }
  ctx.fillStyle='rgba(255,190,90,.5)'; ctx.fillRect(-s*1.05,-s*.34,s*2.15,s*.1);
  ctx.restore();
  // cockpit + pilot head & scarf (face clear, nothing over it)
  ell(-s*.08,-s*.24,s*.3,s*.14); ctx.fillStyle='#2b1a2e'; ctx.fill();
  ctx.strokeStyle=accent; ctx.lineWidth=4; ctx.stroke();
  ctx.fillStyle=pilot.scarf;
  poly([[-s*.2,-s*.4],[-s*.85,-s*.3],[-s*.95,-s*.14],[-s*.3,-s*.22]]); ctx.fill();
  circ(-s*.05,-s*.44,s*.16); ctx.fillStyle=pilot.skin; ctx.fill();
  ctx.strokeStyle='rgba(90,40,20,.5)'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle=pilot.hair; ctx.beginPath(); ctx.arc(-s*.05,-s*.49,s*.16,Math.PI,Math.PI*2); ctx.fill();
  circ(s*.03,-s*.44,s*.028); ctx.fillStyle='#241426'; ctx.fill();
  ctx.strokeStyle='#7a2e2e'; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.arc(s*.0,-s*.36,s*.06,.1*Math.PI,.7*Math.PI); ctx.stroke();
  circ(-s*.02,-s*.6,s*.075); ctx.fillStyle='#8a5a22'; ctx.fill();
  circ(-s*.02,-s*.6,s*.05); ctx.fillStyle='#bfe8ff'; ctx.fill();
  // near wing (big, patterned)
  poly([[s*.02,s*.1],[s*.44,s*.66],[s*.7,s*.62],[s*.4,s*.0]]);
  const wg=ctx.createLinearGradient(0,0,0,s*.8); wg.addColorStop(0,shade(body,30)); wg.addColorStop(1,shade(body,-45));
  ctx.fillStyle=wg; ctx.fill(); ctx.strokeStyle='rgba(20,8,24,.6)'; ctx.lineWidth=3.5; ctx.stroke();
  ctx.save(); poly([[s*.02,s*.1],[s*.44,s*.66],[s*.7,s*.62],[s*.4,s*.0]]); ctx.clip();
  ctx.strokeStyle='rgba(255,243,214,.5)'; ctx.lineWidth=3;
  for(let i=0;i<6;i++){ ctx.beginPath(); ctx.moveTo(s*.05+i*s*.12,s*.85); ctx.lineTo(s*.3+i*s*.1,-s*.05); ctx.stroke(); }
  ctx.fillStyle=accent; ctx.fillRect(0,s*.58,s*.85,s*.1); ctx.restore();
  txt('★',s*.52,s*.45,s*.34,accent);
  // engine + propeller blur
  ell(s*.98,0,s*.14,s*.3); ctx.fillStyle='#3a2430'; ctx.fill();
  ell(s*1.1,0,s*.06,s*.58); ctx.fillStyle='rgba(255,243,214,.4)'; ctx.fill();
  ell(s*1.1,0,s*.04,s*.58); ctx.fillStyle='rgba(60,40,30,.55)'; ctx.fill();
  circ(s*1.08,0,s*.09); ctx.fillStyle=GOLD; ctx.fill();
  // floats + struts
  ctx.strokeStyle='#3a2430'; ctx.lineWidth=s*.045;
  for(const fx of [-s*.45,s*.45]){ ctx.beginPath(); ctx.moveTo(fx,s*.3); ctx.lineTo(fx-s*.08,s*.72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx+s*.25,s*.3); ctx.lineTo(fx-s*.08,s*.72); ctx.stroke(); }
  for(const fy of [s*.78]){
    ctx.beginPath(); ctx.moveTo(-s*.85,fy); ctx.quadraticCurveTo(s*.4,fy-s*.12,s*.95,fy-s*.05);
    ctx.quadraticCurveTo(s*.5,fy+s*.16,-s*.7,fy+s*.14); ctx.closePath();
    ctx.fillStyle=accent; ctx.fill(); ctx.strokeStyle='rgba(20,8,24,.55)'; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle=body; ctx.fillRect(-s*.8,fy+s*.02,s*1.65,s*.06);
  }
  ctx.restore();
}
function shade(hex,amt){
  const n=parseInt(hex.slice(1),16);
  let r=(n>>16)+amt,g=((n>>8)&255)+amt,b=(n&255)+amt;
  r=Math.max(0,Math.min(255,r)); g=Math.max(0,Math.min(255,g)); b=Math.max(0,Math.min(255,b));
  return `rgb(${r},${g},${b})`;
}
function ring(x,y,r,label){
  ctx.save();
  ctx.strokeStyle='rgba(255,170,40,.45)'; ctx.lineWidth=r*.34; circ(x,y,r); ctx.stroke();
  ctx.strokeStyle=GOLD; ctx.lineWidth=r*.2; circ(x,y,r); ctx.stroke();
  ctx.strokeStyle='#fff3d6'; ctx.lineWidth=4; circ(x,y,r*1.1); ctx.stroke(); circ(x,y,r*.9); ctx.stroke();
  for(let i=0;i<12;i++){ const a=i/12*Math.PI*2;
    circ(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.09); ctx.fillStyle=i%2?'#fff3d6':RED; ctx.fill(); }
  if(label){ rr(x-86,y+r+16,172,38,19); ctx.fillStyle=INK; ctx.fill();
    ctx.strokeStyle=GOLD; ctx.lineWidth=3; ctx.stroke(); txt(label,x,y+r+36,24,GOLD); }
  ctx.restore();
}
function gauge(x,y,r,label,val,frac){
  circ(x,y,r); ctx.fillStyle='#241426'; ctx.fill(); ctx.strokeStyle=GOLD; ctx.lineWidth=4; ctx.stroke();
  circ(x,y,r-7); ctx.fillStyle='#fff3d6'; ctx.fill();
  for(let i=0;i<=10;i++){ const a=Math.PI*.75+i/10*Math.PI*1.5;
    ctx.strokeStyle=INK; ctx.lineWidth=i%5?2:4;
    ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*(r-16),y+Math.sin(a)*(r-16));
    ctx.lineTo(x+Math.cos(a)*(r-9),y+Math.sin(a)*(r-9)); ctx.stroke(); }
  const a=Math.PI*.75+frac*Math.PI*1.5;
  ctx.strokeStyle=RED; ctx.lineWidth=5; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(a)*(r-18),y+Math.sin(a)*(r-18)); ctx.stroke();
  circ(x,y,6); ctx.fillStyle=INK; ctx.fill();
  rr(x-r*.42,y-r*.82,r*.84,r*.36,8); ctx.fillStyle='#fff3d6'; ctx.fill(); txt(label,x,y-r*.63,r*.3,'#7a4a22'); txt(val,x,y+r*.52,r*.42,INK);
}
function panel(x,y,w,h,fill='rgba(28,14,36,.92)',stroke=GOLD){
  rr(x,y,w,h,16); ctx.fillStyle=fill; ctx.fill(); ctx.strokeStyle=stroke; ctx.lineWidth=3; ctx.stroke();
}
function button(x,y,w,h,label,sub,fill=RED){
  rr(x,y,w,h,14); ctx.fillStyle=fill; ctx.fill(); ctx.strokeStyle=CREAM; ctx.lineWidth=3; ctx.stroke();
  txtS(label,x+w/2,y+h/2-(sub?11:0),27,CREAM);
  if(sub) txt(sub,x+w/2,y+h/2+20,16,'#ffd98a');
}

// ---------- maneuver cards (large, huge numbers) ----------
function cardIcon(kind,x,y,s,col){
  ctx.save(); ctx.translate(x,y); ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=6; ctx.lineCap='round';
  if(kind==='dive'){ ctx.beginPath(); ctx.moveTo(-s,-s*.7); ctx.quadraticCurveTo(0,s*.5,s,s*.55); ctx.stroke();
    poly([[s,s*.55],[s*.45,s*.5],[s*.72,s*.05]]); ctx.fill(); }
  else if(kind==='loop'){ circ(0,0,s*.75); ctx.stroke();
    poly([[s*.75,-s*.2],[s*.35,-s*.55],[s*1.05,-s*.75]]); ctx.fill(); }
  else if(kind==='barrel'){ ell(0,0,s,s*.55); ctx.stroke(); ell(0,0,s*.55,s*.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s,0); ctx.lineTo(s,0); ctx.stroke(); }
  else if(kind==='flare'){ circ(0,0,s*.28); ctx.fill();
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; ctx.beginPath();
      ctx.moveTo(Math.cos(a)*s*.45,Math.sin(a)*s*.45); ctx.lineTo(Math.cos(a)*s,Math.sin(a)*s); ctx.stroke(); } }
  else { for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.moveTo(-s,i*s*.45); ctx.lineTo(s*.45,i*s*.45); ctx.stroke();
      poly([[s,i*s*.45],[s*.45,i*s*.45-s*.22],[s*.45,i*s*.45+s*.22]]); ctx.fill(); } }
  ctx.restore();
}
function drawCards(y=676,active=-1,cool=[0,0,0,0,0]){
  const cw=238,gap=12,x0=(W-(cw*5+gap*4))/2;
  CARDS.forEach((c,i)=>{
    const x=x0+i*(cw+gap), lift=i===active?-12:0;
    rr(x,y+lift,cw,112,16); ctx.fillStyle='#fff8e8'; ctx.fill();
    ctx.strokeStyle=i===active?GOLD:INK; ctx.lineWidth=i===active?6:3.5; ctx.stroke();
    rr(x,y+lift,cw,34,16); ctx.fillStyle=c.col; ctx.fill(); ctx.fillRect(x,y+lift+18,cw,16);
    txt(`${i+1} · ${c.name}`,x+cw/2,y+lift+18,24,CREAM);
    txt(c.n,x+44,y+lift+74,58,c.col);
    cardIcon(c.icon,x+112,y+lift+70,24,c.col);
    txt(c.sub,x+186,y+lift+56,16,INK); txt(c.cost,x+186,y+lift+84,14,'#7a4a22');
    if(cool[i]>0){ rr(x,y+lift,cw,112,16); ctx.fillStyle='rgba(28,14,36,.55)'; ctx.fill();
      txt(Math.ceil(cool[i]),x+cw/2,y+lift+58,44,CREAM); }
  });
}
function topBar(scoreL,scoreR,forecast){
  // big score numbers, both sides
  panel(14,12,330,86); portrait(62,52,26,MARA,1);
  txt('MARA VANE',205,36,26,CREAM); txt(String(scoreL),205,74,42,GOLD);
  panel(W-344,12,330,86); portrait(W-62,52,26,CROWE,-1);
  txt('SILAS CROWE',W-205,36,26,CREAM); txt(String(scoreR),W-205,74,42,'#ff9a8a');
  panel(362,10,556,92,'rgba(255,243,214,.96)',RED);
  txt(forecast[0],640,34,25,RED);
  txt(forecast[1],640,66,31,INK);
  txt(forecast[2],640,92,18,'#7a4a22');
}
function sunFuel(x,y,frac,label){
  panel(x,y,300,58);
  txt('☀',x+30,y+29,34,GOLD); txt(label,x+150,y+20,19,CREAM);
  rr(x+58,y+34,224,13,7); ctx.fillStyle='#4a2a3a'; ctx.fill();
  rr(x+58,y+34,224*Math.max(0,frac),13,7); ctx.fillStyle=frac>.3?GOLD:RED; ctx.fill();
}
function bulletsAndSmoke(blimp=true){
  ctx.strokeStyle='#ffe97a'; ctx.lineWidth=4; ctx.lineCap='round';
  const pts=[[560,300],[610,286],[660,272],[760,250],[810,238]];
  for(const [x,y] of pts){ ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+34,y-9); ctx.stroke(); }
  ctx.fillStyle='rgba(255,243,214,.8)';
  [[520,470,26],[470,492,34],[410,512,42],[980,330,24],[1030,318,32]].forEach(([x,y,r])=>{ ell(x,y,r,r*.55); ctx.fill(); });
  // blimp with name, top-left sky
  if(!blimp) return;
  ctx.save(); ctx.translate(215,205); ctx.rotate(-.04);
  ell(0,0,118,40); ctx.fillStyle='#7a2e4a'; ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.4)'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle=GOLD; ctx.fillRect(-118,-9,236,18);
  txt('HARBOR MAIL',0,1,24,INK);
  poly([[92,-30],[138,-58],[140,-18]]); ctx.fillStyle=RED; ctx.fill();
  poly([[92,30],[138,58],[140,18]]); ctx.fill();
  rr(-42,36,84,26,8); ctx.fillStyle='#3a2430'; ctx.fill();
  ctx.fillStyle='#ffe97a'; for(let i=0;i<4;i++){ circ(-26+i*18,49,5); ctx.fill(); }
  ctx.restore();
}
function runway(){
  // island runway, lower right, lights lit
  ctx.save(); ctx.translate(1055,632); ctx.rotate(-.06);
  poly([[-170,26],[170,26],[120,-16],[-120,-16]]); ctx.fillStyle='#3a3a44'; ctx.fill();
  ctx.strokeStyle=CREAM; ctx.lineWidth=4; ctx.stroke();
  ctx.fillStyle=CREAM; for(let i=-4;i<=4;i++) ctx.fillRect(i*34-11,-3,22,6);
  for(let i=-5;i<=5;i++){ circ(i*30,20,5); ctx.fillStyle='#ffe97a'; ctx.fill(); circ(i*30,-12,5); ctx.fill(); }
  txt('RUNWAY 9 · EMBER HARBOR',0,44,19,CREAM);
  ctx.restore();
}

// ---------- screen 1: duel cover / play scene ----------
function drawCover(st){
  skySea(430);
  bulletsAndSmoke();
  ring(690,352,86,'RING 7 · +320');
  ring(1120,250,44,null);
  // dotted dive -> loop arc, the manipulation verb as scene physics
  ctx.strokeStyle='#fff3d6'; ctx.lineWidth=6; ctx.setLineDash([2,16]); ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(520,452);
  ctx.bezierCurveTo(600,590,760,600,800,470);
  ctx.bezierCurveTo(828,380,760,300,692,352); ctx.stroke();
  ctx.setLineDash([]);
  poly([[692,352],[724,330],[730,372]]); ctx.fillStyle=CREAM; ctx.fill();
  // forecast labels on the arc
  panel(512,522,372,62,'rgba(20,10,30,.94)',GOLD);
  txt('DIVE ↓  SPEED 84 → 132',698,544,27,GOLD);
  txt('altitude 420 → 180 · then LOOP',698,570,18,CREAM);
  // rival plane large, facing Mara, smoke trail
  plane(st.rx,st.ry,138,CROWE.plane,CROWE.accent,-1,-.1,CROWE,1);
  // dialogue + intent, clear of his face
  panel(858,116,388,96,'rgba(255,243,214,.97)',INK);
  txt('“Dive, Mara. The sea is waiting.”',1052,140,22,INK);
  txt('CROWE INTENDS: CUT THE RING',1052,172,20,RED);
  txt('if he reaches it first: +320 for him',1052,196,16,'#7a4a22');
  // Mara's plane, largest thing in frame
  plane(st.px,st.py,190,MARA.plane,MARA.accent,1,st.tilt,MARA,0);
  cloudPuff(180,520,95); cloudPuff(1180,470,80,'rgba(255,190,150,.9)'); cloudPuff(430,205,62,'rgba(255,214,170,.75)');
  runway();
  // lit instruments, bottom-left over the sea
  gauge(86,600,52,'ALT',String(st.alt),st.alt/900);
  gauge(196,600,52,'KT',String(st.spd),st.spd/180);
  gauge(306,600,52,'HDG',st.hdg+'°',st.hdg/360);
  sunFuel(952,540,st.fuel,'SUN SETS IN '+st.clock);
  topBar(st.score,st.rival,['IF YOU DIVE NOW…','SPEED +48 → THROUGH THE RING','+320 · combo ×3 · Crowe cannot follow']);
  drawCards(676,st.active,st.cool);
  grain();
}

// ---------- screen 2: title ----------
function drawTitle(){
  skySea(400);
  bulletsAndSmoke(false);
  ring(1010,300,62,'RING 1 · +320'); ring(250,330,46,null);
  txtS('EMBER HARBOR',640,86,92,CREAM);
  txtS('ACE',640,168,92,GOLD);
  panel(300,206,680,46,'rgba(28,14,36,.9)',GOLD);
  txt('DIVE FOR SPEED · LOOP FOR THE RING · BEAT THE SUNSET',640,230,20,CREAM);
  plane(640,400,210,MARA.plane,MARA.accent,1,-.06,MARA,0);
  portrait(150,300,78,MARA,1);
  panel(28,478,250,64); txt('MARA VANE',153,500,26,CREAM); txt('the harbor ace · you',153,528,18,'#ffd98a');
  portrait(1130,300,78,CROWE,-1);
  panel(1002,478,250,64); txt('SILAS CROWE',1127,500,26,CREAM); txt('the Black Gull · rival',1127,528,18,'#ff9a8a');
  button(440,548,400,66,'▶  FLY AT SUNSET','ENTER · arrows fly · SPACE fires',RED);
  // counts strip + rival ladder (depth as counts, not icon grids)
  panel(90,632,1100,52,'rgba(20,10,30,.95)',GOLD);
  txt('12 RIVAL ACES · 36 RINGS · 48 MANEUVERS · 9 RUNWAYS · 18 COMBOS',640,659,27,GOLD);
  ACES.forEach((a,i)=>{
    const x=150+i*196;
    portrait(x,706,30,a,i%2?-1:1);
    txt(a.name,x,768,17,CREAM); txt(a.title,x,788,13,'#ffd98a');
  });
  grain();
}
// ---------- screens 3 & 4: victory / defeat, full-screen ----------
function drawEnd(win){
  skySea(win?380:560, win?0:1);
  if(win){ ring(640,330,104,null); ring(220,250,52,null); ring(1070,240,52,null); }
  else { ring(640,300,92,null);
    ctx.strokeStyle=RED; ctx.lineWidth=14; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(575,235); ctx.lineTo(705,365); ctx.moveTo(705,235); ctx.lineTo(575,365); ctx.stroke(); }
  txtS(win?'HARBOR SAVED!':'NIGHT TOOK THE HARBOR',640,84,win?96:72,win?GOLD:'#bcd2ff');
  txt(win?'Mara beats Crowe home as the sun touches the sea':'Crowe takes the last ring — the harbor lights go dark',
      640,142,26,CREAM);
  portrait(205,310,84,MARA,1);
  portrait(1075,310,84,CROWE,-1);
  plane(430,470,150,MARA.plane,MARA.accent,1,win?-.14:.22,MARA,win?0:1);
  plane(860,470,150,CROWE.plane,CROWE.accent,-1,win?.2:-.12,CROWE,win?1:0);
  txtS(win?'2,480':'1,730',430,238,96,win?GOLD:CREAM);
  txt('MARA',430,292,26,CREAM);
  txtS('—',640,238,72,CREAM);
  txtS(win?'1,910':'2,260',860,238,96,win?CREAM:'#ff9a8a');
  txt('CROWE',860,292,26,CREAM);
  panel(330,566,620,92,'rgba(255,243,214,.97)',win?RED:'#27356b');
  txt(win?'TURNING POINT · RING 29':'TURNING POINT · RING 29',640,592,20,win?RED:'#27356b');
  txt(win?'THE DIVE THAT WON IT: SPEED 84 → 132, +320':'THE LOOP THAT COST YOU: +320 FOR CROWE',640,626,27,INK);
  button(360,684,260,62,win?'▶ NEXT ACE':'▶ TRY AGAIN','ENTER',win?RED:'#27356b');
  button(660,684,260,62,'TITLE','ESC',TEAL);
  grain();
}

// ---------- playable game ----------
const S={mode:'title',px:400,py:452,tilt:-.08,rx:945,ry:295,alt:420,spd:84,hdg:87,
  score:1280,rival:1140,fuel:.62,clock:'01:24',active:0,cool:[0,0,0,0,0],
  hull:100,rhull:100,time:84,bullets:[],rbullets:[],ringX:690,ringY:352,msg:'',paused:false,combo:3};
const keys={};
function reset(){
  Object.assign(S,{mode:'play',px:400,py:452,tilt:-.08,rx:945,ry:295,alt:420,spd:84,hdg:87,
    score:0,rival:0,fuel:1,clock:'01:30',active:-1,cool:[0,0,0,0,0],hull:100,rhull:100,
    time:90,bullets:[],rbullets:[],ringX:690,ringY:352,msg:'Dive (↓) for speed, loop through the ring!',paused:false,combo:1});
}
function playCard(i){
  if(S.mode!=='play'||S.cool[i]>0) return;
  S.active=i; S.cool[i]=[3,5,6,8,4][i];
  if(i===0){ S.spd=Math.min(180,S.spd+48); S.alt=Math.max(60,S.alt-240); S.py=Math.min(560,S.py+70); S.msg='DIVE! Speed '+S.spd+' — now climb through the ring!'; }
  if(i===1){ S.spd=Math.max(50,S.spd-30); S.alt=Math.min(900,S.alt+260); S.py=Math.max(190,S.py-90); S.combo++; S.msg='LOOP! Combo ×'+S.combo; }
  if(i===2){ S.rbullets=[]; S.msg='BARREL ROLL — every shot misses!'; }
  if(i===3){ S.rival=Math.max(0,S.rival-120); S.msg='FLARE! Crowe is blinded, −120 for him.'; }
  if(i===4){ S.rhull-=22; S.score+=180; S.msg='BURST hits Crowe! Hull '+Math.max(0,S.rhull); }
  beep(520+i*90);
}
let AC=null;
function beep(f){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(),g=AC.createGain(); o.frequency.value=f; o.type='triangle';
  g.gain.setValueAtTime(.06,AC.currentTime); g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.18);
  o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime+.2);}catch(e){} }
addEventListener('keydown',e=>{
  keys[e.key.toLowerCase()]=true;
  if(e.key===' '){ e.preventDefault(); fire(); }
  if(e.key>='1'&&e.key<='5') playCard(+e.key-1);
  if(e.key==='Enter'){ if(S.mode!=='play') reset(); }
  if(e.key==='Escape') S.mode='title';
  if(e.key.toLowerCase()==='p') S.paused=!S.paused;
  if(e.key.toLowerCase()==='r') reset();
});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function fire(){
  if(S.mode!=='play') return;
  S.bullets.push({x:S.px+190,y:S.py-10,vx:14,vy:-1.5}); beep(880);
}
cv.addEventListener('pointerdown',e=>{
  const r=cv.getBoundingClientRect(), x=(e.clientX-r.left)/r.width*W, y=(e.clientY-r.top)/r.height*H;
  if(S.mode==='play'&&y>676){ const i=Math.floor((x-15)/250); if(i>=0&&i<5) playCard(i); }
  else if(S.mode!=='play') reset();
  else fire();
});
let last=performance.now(), fireT=0;
function step(dt){
  if(S.mode!=='play'||S.paused) return;
  S.time-=dt; S.fuel=Math.max(0,S.time/90);
  S.clock='0'+Math.floor(S.time/60)+':'+String(Math.max(0,Math.floor(S.time%60))).padStart(2,'0');
  const up=keys['arrowup']||keys['w'], dn=keys['arrowdown']||keys['s'],
        lf=keys['arrowleft']||keys['a'], rt=keys['arrowright']||keys['d'];
  if(dn){ S.py=Math.min(575,S.py+260*dt); S.spd=Math.min(180,S.spd+55*dt); S.alt=Math.max(50,S.alt-260*dt); S.tilt=.28; }
  else if(up){ S.py=Math.max(175,S.py-240*dt); S.spd=Math.max(48,S.spd-38*dt); S.alt=Math.min(920,S.alt+240*dt); S.tilt=-.3; }
  else S.tilt*=.9;
  if(lf){ S.px=Math.max(230,S.px-280*dt); S.hdg=(S.hdg-40*dt+360)%360; }
  if(rt){ S.px=Math.min(1010,S.px+280*dt); S.hdg=(S.hdg+40*dt)%360; }
  S.spd=Math.round(S.spd); S.alt=Math.round(S.alt); S.hdg=Math.round(S.hdg);
  // rival AI hunts the ring and shoots
  S.rx+=Math.sign(S.ringX-S.rx)*55*dt; S.ry+=Math.sign(S.ringY-S.ry)*45*dt+Math.sin(performance.now()/600)*.6;
  fireT-=dt;
  if(fireT<=0){ fireT=1.4; S.rbullets.push({x:S.rx-150,y:S.ry,vx:-11,vy:(S.py-S.ry)/90}); }
  for(const b of S.bullets){ b.x+=b.vx; b.y+=b.vy;
    if(Math.abs(b.x-S.rx)<130&&Math.abs(b.y-S.ry)<55){ b.x=9999; S.rhull-=6; S.score+=60; S.msg='Hit! Crowe hull '+Math.max(0,S.rhull); } }
  for(const b of S.rbullets){ b.x+=b.vx; b.y+=b.vy;
    if(Math.abs(b.x-S.px)<150&&Math.abs(b.y-S.py)<55){ b.x=-9999; S.hull-=7; S.msg='You are hit! Hull '+Math.max(0,S.hull)+' — barrel roll (3)!'; } }
  S.bullets=S.bullets.filter(b=>b.x<W+50); S.rbullets=S.rbullets.filter(b=>b.x>-50);
  // ring capture needs speed — the dive pays off
  if(Math.hypot(S.px+120-S.ringX,S.py-S.ringY)<95){
    if(S.spd>=110){ S.score+=320*S.combo; S.msg='THROUGH THE RING! +'+(320*S.combo)+' · combo ×'+S.combo; beep(1040); newRing(); }
    else S.msg='Too slow for the ring — DIVE first (↓ or card 1)!';
  }
  if(Math.hypot(S.rx-S.ringX,S.ry-S.ringY)<70){ S.rival+=320; S.msg='Crowe took the ring! +320 for him.'; newRing(); }
  S.cool=S.cool.map(c=>Math.max(0,c-dt));
  if(S.rhull<=0||S.score>=2480) S.mode='win';
  else if(S.hull<=0||S.time<=0) S.mode=S.score>S.rival?'win':'lose';
}
function newRing(){ S.ringX=420+Math.random()*620; S.ringY=220+Math.random()*260; }
function drawPlay(){
  drawCover(S);
  // live ring + bullets + message over the staged scene
  ring(S.ringX,S.ringY,64,'+320 · NEED 110 KT');
  ctx.strokeStyle='#ffe97a'; ctx.lineWidth=5; ctx.lineCap='round';
  for(const b of S.bullets){ ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(b.x+30,b.y); ctx.stroke(); }
  ctx.strokeStyle='#ff9a8a';
  for(const b of S.rbullets){ ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(b.x-30,b.y); ctx.stroke(); }
  panel(340,112,600,44,'rgba(20,10,30,.92)',GOLD);
  txt(S.msg,640,135,22,CREAM);
  txt('HULL '+Math.max(0,S.hull),150,640,22,S.hull>35?CREAM:'#ff9a8a');
  txt('CROWE HULL '+Math.max(0,S.rhull),1130,640,22,CREAM);
  if(S.paused){ panel(490,330,300,90); txt('PAUSED',640,362,40,GOLD); txt('P to fly on',640,400,20,CREAM); }
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now;
  if(shot==='1') drawCover({px:370,py:440,tilt:-.08,rx:945,ry:295,alt:420,spd:84,hdg:87,score:1280,rival:1140,fuel:.62,clock:'01:24',active:0,cool:[0,0,0,0,0]});
  else if(shot==='2') drawTitle();
  else if(shot==='3') drawEnd(true);
  else if(shot==='4') drawEnd(false);
  else { step(dt);
    if(S.mode==='title') drawTitle();
    else if(S.mode==='win') drawEnd(true);
    else if(S.mode==='lose') drawEnd(false);
    else drawPlay();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
