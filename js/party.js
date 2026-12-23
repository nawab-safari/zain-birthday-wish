/* ============ The party ============ */
const $=id=>document.getElementById(id),root=document.documentElement;
const gift=$('gift'),room=$('room'),blow=$('blow'),hint=$('hint'),sound=$('sound'),candles=[...document.querySelectorAll('.candle')];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const themeColor=c=>document.querySelector('meta[name=theme-color]').content=c;
let busy=false;
// The page always starts with the present, so never restore an old scroll position.
history.scrollRestoration='manual';

document.body.classList.add('wrapped');room.inert=true;sound.hidden=true;sound.style.display='none';

gift.addEventListener('click',async()=>{
  if(gift.classList.contains('open'))return;
  gift.classList.add('open');themeColor('#1d092b');
  music.start();music.play('soft',.7);
  await wait(calm.matches?60:1500);
  gift.remove();document.body.classList.remove('wrapped');room.inert=false;
  sound.hidden=false;sound.style.display='';blow.focus({preventScroll:true});
});

function setLit(){root.style.setProperty('--lit',candles.filter(c=>!c.classList.contains('out')).length/candles.length)}
function putOut(c){c.classList.add('out');setLit()}
async function lightsOn(){
  busy=true;music.stop();
  await wait(750);
  root.dataset.lights='on';themeColor('#ffc234');
  hint.textContent='Wish made. Keep it secret!';blow.textContent='Light them again';
  $('status').textContent='The candles are out and the party lights are on. Happy birthday, Aoun!';
  music.fx(playCheer);music.play('party',.5);
  cannons();setTimeout(cannons,900);
  await wait(1200);busy=false;
}
async function relight(){
  busy=true;root.dataset.lights='off';themeColor('#1d092b');
  hint.textContent='Close your eyes and make a wish';blow.textContent='Blow out the candles';
  $('status').textContent='The candles are lit again.';
  music.play('soft',.9);
  await wait(500);
  for(const c of candles){c.classList.remove('out');setLit();await wait(140)}
  busy=false;
}
const allOut=()=>candles.every(c=>c.classList.contains('out'));

blow.addEventListener('click',async()=>{
  if(busy)return;
  if(allOut())return relight();
  busy=true;music.fx(playPuff);await wait(160);
  for(const c of candles)if(!c.classList.contains('out')){putOut(c);await wait(130)}
  lightsOn();
});
// Candles can also be tapped one at a time.
candles.forEach(c=>c.addEventListener('click',()=>{
  if(busy||c.classList.contains('out'))return;
  music.fx(playPuff);putOut(c);if(allOut())lightsOn();
}));
// Once the lights are on, tapping anywhere in the room pops more confetti.
$('stage').addEventListener('click',e=>{
  if(root.dataset.lights==='on'&&!e.target.closest('button'))burst(e.clientX,e.clientY,36,-Math.PI/2,Math.PI*1.5,520);
});
sound.addEventListener('click',()=>{music.toggle();sound.setAttribute('aria-pressed',music.on)});
