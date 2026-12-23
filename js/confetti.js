/* ============ Confetti ============ */
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const cv=document.getElementById('confetti'),cx=cv.getContext('2d');
const COLORS=['#cf1259','#0b7f7c','#fff4dc','#260d38','#ff7a3d'];
let bits=[],running=false,last=0;
function burst(x,y,n,angle,spread,power,colors=COLORS){
  if(calm.matches)return;
  for(let i=0;i<n;i++){
    const a=angle+(Math.random()-.5)*spread,v=power*(.35+Math.random()*.65);
    bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:7+Math.random()*7,h:4+Math.random()*9,r:Math.random()*6,vr:(Math.random()-.5)*9,
      f:Math.random()*6,vf:4+Math.random()*7,round:Math.random()<.25,c:colors[Math.random()*colors.length|0]});
  }
  if(!running){
    running=true;last=performance.now();
    const s=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*s;cv.height=innerHeight*s;cx.setTransform(s,0,0,s,0,0);
    requestAnimationFrame(frame);
  }
}
function frame(now){
  const dt=Math.min((now-last)/1000,.04);last=now;
  cx.clearRect(0,0,innerWidth,innerHeight);
  bits=bits.filter(b=>b.y<innerHeight+30);
  for(const b of bits){
    const drag=Math.exp(-1.5*dt);b.vx*=drag;b.vy=b.vy*drag+620*dt;
    b.x+=(b.vx+Math.sin(b.f)*28)*dt;b.y+=b.vy*dt;b.r+=b.vr*dt;b.f+=b.vf*dt;
    cx.save();cx.translate(b.x,b.y);cx.rotate(b.r);cx.scale(1,Math.cos(b.f));cx.fillStyle=b.c;
    if(b.round){cx.beginPath();cx.arc(0,0,b.w/2,0,7);cx.fill()}else cx.fillRect(-b.w/2,-b.h/2,b.w,b.h);
    cx.restore();
  }
  if(bits.length)requestAnimationFrame(frame);else{running=false;cx.clearRect(0,0,innerWidth,innerHeight)}
}
function cannons(){
  const wide=innerWidth>=700,p=Math.max(900,innerHeight*1.75,innerWidth*1.45),n=wide?150:75,a=Math.PI*(wide?.25:.33);
  burst(-10,innerHeight*.8,n,-a,.8,p);burst(innerWidth+10,innerHeight*.8,n,a-Math.PI,.8,p);
}
addEventListener('resize',()=>{if(running){const s=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*s;cv.height=innerHeight*s;cx.setTransform(s,0,0,s,0,0)}});
