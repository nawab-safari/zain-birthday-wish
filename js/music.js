/* ============ Music: "Happy Birthday to You" (public domain), played live by the browser ============ */
// [start beat, length in beats, MIDI note]
const TUNE=[[0,.75,60],[.75,.25,60],[1,1,62],[2,1,60],[3,1,65],[4,2,64],
  [6,.75,60],[6.75,.25,60],[7,1,62],[8,1,60],[9,1,67],[10,2,65],
  [12,.75,60],[12.75,.25,60],[13,1,72],[14,1,69],[15,1,65],[16,1,64],[17,2,62],
  [19,.75,70],[19.75,.25,70],[20,1,69],[21,1,65],[22,1,67],[23,3,65]];
// [start beat, bass note, chord notes] for each bar of three beats
const BARS=[[1,41,[57,60,65]],[4,36,[58,60,64]],[7,36,[58,60,64]],[10,41,[57,60,65]],
  [13,41,[57,60,65]],[16,46,[58,62,65]],[20,41,[57,60,65]],[23,41,[57,60,65]]];
const TUNE_BEATS=26;
const hz=m=>440*2**((m-69)/12);

function noiseBuffer(ctx){
  const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  return b;
}
function hallImpulse(ctx){
  const n=ctx.sampleRate*1.5|0,b=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.5}
  return b;
}
// Builds the output chain once per AudioContext.
function makeRig(ctx){
  const master=ctx.createGain(),comp=ctx.createDynamicsCompressor(),hall=ctx.createConvolver(),wet=ctx.createGain();
  hall.buffer=hallImpulse(ctx);wet.gain.value=.22;
  master.connect(comp);master.connect(hall);hall.connect(wet);wet.connect(comp);comp.connect(ctx.destination);
  return {ctx,master,noise:noiseBuffer(ctx)};
}
// Schedules one time through the song. Returns its end time and the sources, so it can be stopped early.
function playSong(rig,out,style,t0){
  const {ctx,noise}=rig,party=style==='party',beat=60/(party?138:104),src=[];
  const tone=(type,f,t,len,vol,{attack=.004,hold=0,to=out,detune=0}={})=>{
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.value=f;o.detune.value=detune;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);
    if(hold)g.gain.setValueAtTime(vol,t+hold);
    g.gain.exponentialRampToValueAtTime(.0004,t+len);
    o.connect(g).connect(to);o.start(t);o.stop(t+len+.02);src.push(o);
  };
  const bell=(m,t,vol)=>{const f=hz(m);tone('sine',f,t,1.7,vol);tone('sine',f*2,t,.9,vol*.35);tone('sine',f*5.4,t,.18,vol*.16)};
  const clap=(t,vol)=>{
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    s.buffer=noise;f.type='bandpass';f.frequency.value=1700;f.Q.value=.9;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);
    s.connect(f).connect(g).connect(out);s.start(t,Math.random()*1.5,.15);src.push(s);
  };
  const soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=2300;soft.connect(out);
  for(const [b,len,m] of TUNE){
    const t=t0+b*beat,d=len*beat;
    if(party){
      const o={attack:.025,hold:d*.72,to:soft};
      tone('sawtooth',hz(m),t,d*1.02,.13,{...o,detune:-7});tone('sawtooth',hz(m),t,d*1.02,.13,{...o,detune:7});
      bell(m+12,t,.15);
    }else bell(m+12,t,.34);
  }
  for(const [b,bass,ch] of BARS){
    const t=t0+b*beat;
    if(party){
      tone('triangle',hz(bass+12),t,beat*.95,.34);
      for(const k of [1,2]){ch.forEach(n=>tone('triangle',hz(n),t+k*beat,beat*.5,.1));clap(t+k*beat,.3)}
    }else{
      tone('sine',hz(bass+12),t,beat*2.8,.15,{attack:.03});
      ch.forEach((n,i)=>tone('triangle',hz(n),t+i*beat,beat*1.8,.07,{attack:.015}));
    }
  }
  return {end:t0+(TUNE_BEATS+(party?0:2))*beat,src};
}
function playPuff(rig,t){
  const {ctx,noise,master}=rig,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=noise;f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(1100,t);f.frequency.linearRampToValueAtTime(480,t+.9);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.45,t+.12);g.gain.linearRampToValueAtTime(0,t+.95);
  s.connect(f).connect(g).connect(master);s.start(t,0,1);
}
function playCheer(rig,t){
  const {ctx,noise,master}=rig;
  [[800,.2],[1500,.16],[2600,.07]].forEach(([fr,v],i)=>{
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    s.buffer=noise;s.loop=true;f.type='bandpass';f.Q.value=2.2;
    f.frequency.setValueAtTime(fr*.75,t);f.frequency.linearRampToValueAtTime(fr*1.2,t+.6);f.frequency.linearRampToValueAtTime(fr*.85,t+3);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.35);g.gain.linearRampToValueAtTime(0,t+3.2);
    s.connect(f).connect(g).connect(master);s.start(t,i*.3);s.stop(t+3.3);
  });
  for(let i=0;i<70;i++){
    const at=t+.15+Math.random()*3.1,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    s.buffer=noise;f.type='bandpass';f.frequency.value=1100+Math.random()*1300;
    g.gain.setValueAtTime(.2*(1-(at-t)/4),at);g.gain.exponentialRampToValueAtTime(.001,at+.06);
    s.connect(f).connect(g).connect(master);s.start(at,Math.random()*1.8,.07);
  }
}

function playPop(rig,t){
  const {ctx,noise,master}=rig,s=ctx.createBufferSource(),g=ctx.createGain(),o=ctx.createOscillator(),og=ctx.createGain();
  s.buffer=noise;g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);
  s.connect(g).connect(master);s.start(t,Math.random(),.08);
  o.frequency.setValueAtTime(620,t);o.frequency.exponentialRampToValueAtTime(110,t+.09);
  og.gain.setValueAtTime(.5,t);og.gain.exponentialRampToValueAtTime(.001,t+.11);
  o.connect(og).connect(master);o.start(t);o.stop(t+.12);
}
function playBoom(rig,t,vol){
  const {ctx,noise,master}=rig;
  // a low thump, then crackle
  [['lowpass',420,vol,.7,0],['highpass',3800,vol*.13,1,.12]].forEach(([type,fr,v,len,at])=>{
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
    s.buffer=noise;f.type=type;f.frequency.value=fr;
    g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+at+len);
    s.connect(f).connect(g).connect(master);s.start(t+at,Math.random()*.8,len);
  });
}

const music={
  rig:null,on:true,song:null,token:0,
  // Must be called from a tap: phones only allow sound after one.
  start(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC||this.rig)return;
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    this.rig=makeRig(new AC());this.rig.ctx.resume();
  },
  play(style,delay=.1,left=style==='party'?2:Infinity){
    if(!this.rig)return;
    this.stop();
    const {ctx,master}=this.rig,out=ctx.createGain(),token=++this.token;
    out.connect(master);
    const {end,src}=playSong(this.rig,out,style,ctx.currentTime+delay);
    // A silent marker ends with the song, so looping stays right even if the music is paused.
    const mark=ctx.createOscillator(),mute=ctx.createGain();
    mute.gain.value=0;mark.connect(mute).connect(out);mark.start();mark.stop(end-.12);
    mark.onended=()=>{if(token===this.token){this.song=null;left>1?this.play(style,.12,left-1):this.play('soft',3)}};
    this.song={out,src:[...src,mark]};
  },
  stop(){
    this.token++;
    if(!this.song)return;
    const {out,src}=this.song,t=this.rig.ctx.currentTime;this.song=null;
    out.gain.setValueAtTime(1,t);out.gain.linearRampToValueAtTime(0,t+.3);
    src.forEach(s=>{try{s.stop(t+.35)}catch{}});
  },
  toggle(){this.on=!this.on;this.sync()},
  sync(){if(this.rig)this.on&&!document.hidden?this.rig.ctx.resume():this.rig.ctx.suspend()},
  fx(fn,delay=0){if(this.rig&&this.on)fn(this.rig,this.rig.ctx.currentTime+delay)}
};
document.addEventListener('visibilitychange',()=>music.sync());
