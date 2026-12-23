/* ============ Fireworks that write a name in the sky ============ */
const NAME_IN_SKY='Aoun';
const SPARKS=['#ffc234','#ff6f9f','#58d6cc','#fff4dc','#ff8f4d','#c98bff'];
const sky=$('sky'),fw=$('fireworks'),fx=fw.getContext('2d');
let W=0,H=0,rockets=[],sparks=[],letters=[],skyOn=false,skyLast=0,nextAuto=0,shown=false,looping=false;
const pick=a=>a[Math.random()*a.length|0];

function fitSky(){
  const s=Math.min(devicePixelRatio||1,2);W=sky.clientWidth;H=sky.clientHeight;
  fw.width=W*s;fw.height=H*s;fx.setTransform(s,0,0,s,0,0);
  if(calm.matches&&letters.length)drawLetters(0);
}
function launch(x,y,quiet=false){
  const flight=.75+Math.random()*.25,from=x+(Math.random()-.5)*90;
  rockets.push({x0:from,y0:H-150,x1:x,y1:Math.max(50,Math.min(y,H-210)),t:0,d:flight,c:pick(SPARKS),quiet});
}
function explode(r){
  const n=W<700?60:95,power=130+Math.random()*(W<700?70:150),two=pick(SPARKS),ring=Math.random()<.3;
  for(let i=0;i<n;i++){
    const a=Math.PI*2*i/n+Math.random()*.1,v=power*(ring?1:.25+Math.random()*.85);
    sparks.push({x:r.x1,y:r.y1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,d:1.1+Math.random()*.7,c:i%3?r.c:two});
  }
  music.fx(rig=>playBoom(rig,rig.ctx.currentTime,r.quiet?.16:.4));
}
// Draws the name off screen, then turns its pixels into sparks.
async function writeName(){
  try{await document.fonts.load('100px Shrikhand')}catch{}
  const size=Math.min(W*.33,H*.34,300),c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
  c.width=Math.ceil(W);c.height=Math.ceil(size*1.4);
  g.font=`${size}px Shrikhand,Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(NAME_IN_SKY,W/2,c.height/2);
  const px=g.getImageData(0,0,c.width,c.height).data,step=Math.max(4,size/24),top=H*.47-c.height/2;
  letters=[];
  for(let y=0;y<c.height;y+=step)for(let x=0;x<c.width;x+=step)
    if(px[((y|0)*c.width+(x|0))*4+3]>128)
      letters.push({tx:x+(Math.random()-.5)*1.5,ty:top+y+(Math.random()-.5)*1.5,t:-Math.random()*.12,k:Math.random()*6,vy:20+Math.random()*70,c:Math.random()<.75?'#ffc234':pick(SPARKS),r:step*.3});
  music.fx(rig=>playBoom(rig,rig.ctx.currentTime,.6));
  if(!calm.matches)startSky();
}
const HOLD=4.2;
function drawLetters(dt){
  const cx0=W/2,cy0=H*.47;
  for(const p of letters){
    p.t+=dt;if(p.t<0)continue;
    const e=1-(1-Math.min(p.t/.9,1))**4,over=Math.max(0,p.t-HOLD);
    fx.globalAlpha=Math.max(0,1-over/1.3)*(p.t<1?1:.82+.18*Math.sin(p.t*7+p.k));
    fx.fillStyle=p.c;fx.beginPath();fx.arc(cx0+(p.tx-cx0)*e,cy0+(p.ty-cy0)*e+p.vy*over*over,p.r,0,7);fx.fill();
  }
  if(letters.length&&letters[0].t>HOLD+1.5)letters=[];
}
function skyFrame(now){
  const dt=Math.min((now-skyLast)/1000,.04);skyLast=now;
  fx.clearRect(0,0,W,H);fx.lineCap='round';
  if(skyOn&&!letters.length&&shown&&now>nextAuto){
    nextAuto=now+1300+Math.random()*1500;launch(W*(.14+Math.random()*.72),H*(.3+Math.random()*.3),true);
  }
  for(const r of rockets){
    r.t+=dt;const u=Math.min(r.t/r.d,1),e=1-(1-u)**2,x=r.x0+(r.x1-r.x0)*e,y=r.y0+(r.y1-r.y0)*e;
    fx.globalAlpha=.9;fx.strokeStyle='#ffe3a3';fx.lineWidth=3;fx.beginPath();fx.moveTo(x,y);fx.lineTo(x-(r.x1-r.x0)*.05*(1-u),y+26*(1-u)+4);fx.stroke();
    if(u===1){r.done=true;explode(r)}
  }
  rockets=rockets.filter(r=>!r.done);
  fx.lineWidth=2.6;
  for(const s of sparks){
    s.t+=dt;const k=Math.exp(-1.9*dt);s.vx*=k;s.vy=s.vy*k+75*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
    fx.globalAlpha=Math.max(0,1-(s.t/s.d)**2);fx.strokeStyle=s.c;fx.beginPath();fx.moveTo(s.x,s.y);fx.lineTo(s.x-s.vx*.075,s.y-s.vy*.075);fx.stroke();
  }
  sparks=sparks.filter(s=>s.t<s.d);
  drawLetters(dt);fx.globalAlpha=1;
  if(skyOn||rockets.length||sparks.length||letters.length)requestAnimationFrame(skyFrame);else looping=false;
}
function startSky(){if(!looping){looping=true;skyLast=performance.now();requestAnimationFrame(skyFrame)}}
async function show(){
  shown=true;nextAuto=Infinity;
  if(calm.matches){                       // no moving fireworks: just the name, held still
    await writeName();letters.forEach(p=>p.t=2);fx.clearRect(0,0,W,H);drawLetters(0);return;
  }
  startSky();
  for(const [x,y] of [[.22,.4],[.78,.34],[.5,.46]]){launch(W*x,H*y);await wait(330)}
  await wait(760);await writeName();nextAuto=0;
}
new IntersectionObserver(([e])=>{
  skyOn=e.isIntersecting&&!calm.matches;
  if(skyOn)startSky();
},{threshold:.05}).observe(sky);
const firstLook=new IntersectionObserver(([e])=>{
  if(e.isIntersecting){firstLook.disconnect();show()}
},{threshold:.6});
if(calm.matches){$('skyhint').textContent='This one is for you.';$('encore').hidden=true}
fitSky();firstLook.observe(sky);
new ResizeObserver(fitSky).observe(sky);

sky.addEventListener('click',e=>{
  if(calm.matches)return;                 // tap to launch a rocket at that spot
  const r=sky.getBoundingClientRect();startSky();launch(e.clientX-r.left,e.clientY-r.top);
});
$('encore').addEventListener('click',show);
$('rewrap').addEventListener('click',()=>{scrollTo(0,0);location.reload()});
