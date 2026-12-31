'use strict';
(()=>{
const $=q=>document.getElementById(q),app=$('app'),sky=$('sky'),music=$('music');
const pages=[
 [0,''],
 [1,'Hace tiempo comenzamos a hablar, sin imaginar todo lo que terminaríamos compartiendo.'],
 [1,'Entre mensajes, risas, bromas y tantas conversaciones, poco a poco comenzaste a convertirte en alguien especial para mí.'],
 [2,'Hemos compartido tantas cosas que seguramente ni siquiera podría recordarlas todas.'],
 [2,'Desde nuestras conversaciones más bonitas hasta nuestras ocurrencias más tontas.'],
 [2,'Y aunque muchas veces solo nos separaba una pantalla, hubo momentos en los que sentía que estabas cerquita.'],
 [3,'Pero nuestra historia tampoco fue perfecta.'],
 [3,'Hubo momentos difíciles, cosas que no supimos manejar y un día nuestros caminos se separaron.'],
 [3,'Durante un tiempo, cada uno siguió su propio camino.'],
 [4,'Y después de un tiempo, volvimos a hablar.'],
 [4,'Volvieron las risas, las bromas y esas conversaciones que tanto disfruto.'],
 [4,'No podemos cambiar lo que pasó, pero sí podemos decidir cómo hacer las cosas de ahora en adelante.'],
 [5,'A veces me gustaría que no hubiera tantos kilómetros entre nosotros.'],
 [5,'Que cuando me dijeras “ven hoy pues”, pudiera simplemente ir.'],
 [5,'Y que todas esas cosas de las que hablamos pudieran convertirse en momentos de verdad.'],
 [6,'No sé exactamente qué nos espera.'],
 [6,'Pero sería bonito descubrir qué podríamos llegar a construir, si los dos quisiéramos intentarlo.'],
 [7,'A veces me imagino así, caminando contigo de la mano, y me dan ganas de regalarte una rosa.'],
 [7,''],
 [8,'Anny, ¿te gustaría que intentáramos construir algo bonito juntos otra vez?'],
 [8,'Entonces, escribamos esta nueva página juntos.'],
 [8,'Tómate tu tiempo. Lo importante es que ambos estemos seguros de lo que queremos.'],
 [8,'Gracias por ser sincera conmigo. Me alegra haber podido compartirte esto.']
];
const icons={
 home:'M1 8h2V6h2V4h2V2h4v2h2v2h2v2h2v2h-2v6h-5v-5H8v5H3v-6H1Z',
 play:'M4 2h2v1h2v2h3v2h3v1h2v2h-2v1h-3v2H8v2H6v1H4Z',
 pause:'M4 2h4v14H4zm7 0h4v14h-4z',
 repeat:'M2 3h2v2h2V3h2V2h5v2h2v2h2v7h-2v2h-2v1H7v-2h6v-2h2V7h-2V5h-2V4H8v1H6v2h3v2H2Z',
 prev:'M8 2h3v2H9v2H7v2h10v3H7v2h2v2h2v2H8v-2H6v-2H4v-2H2V8h2V6h2V4h2Z',
 volume:'M1 7h3V5h2V3h3v12H6v-2H4v-2H1zm10-1h2v6h-2zm2-4h2v2h2v10h-2v2h-2v-3h2V5h-2z',
 quiet:'M1 7h3V5h2V3h3v12H6v-2H4v-2H1zm10-1h2v2h2V6h2v2h-2v2h2v2h-2v-2h-2v2h-2v-2h2V8h-2z'
};
function icon(el,name){$(el).innerHTML='<svg aria-hidden="true" viewBox="0 0 18 18"><path d="'+icons[name]+'"/></svg>'}
icon('next','prev');
for(let key of ['home','repeat','pause','prev'])icon(key,key);
icon('backletter','prev');
// Duración de cada plano, en segundos. La carta espera a la lectora.
const duration=[0,8.6,11,8.4,8.1,10.4,6.9,10,7.2,9.4,8.7,10.5,8.4,8,9.2,6.8,10.7,17.5];
const splits={2:'poco a poco',5:'hubo momentos',7:'y un día',11:'pero sí podemos',16:'si los dos'};
const descriptions=['Dos siluetas y sus perritos junto al lago','Dos teléfonos en balcones separados, unidos por una luz','Pasan el día y la noche entre mensajes','Una conversación bajo las estrellas','Los perritos juegan junto al puesto de biónicos','Una constelación se dibuja en el cielo','El cielo se cubre de nubes','Cada uno toma su camino bajo la lluvia','Dos caminos separados en la tormenta','Llega un mensaje y el cielo empieza a despejarse','Vuelven las flores y aparece un arcoíris','Nos encontramos en un jardín de cerezos','Una carta viaja entre Quintana Roo y Guadalajara','La distancia entre los dos','Una tarde imaginada compartiendo un biónico','Un camino lleno de flores al atardecer','Caminamos juntos de la mano','La casa rosa y una rosa para Anny','La carta de Luis','Dos personas bajo las estrellas','Un abrazo y fuegos artificiales','Una banca bajo las estrellas','Un jardín tranquilo'];
let scene=0,sec=0,age=0,loaded=false,paused=false,quality=2,last=0,handle,frames=0,elapsed=0,sampled=0,slow=0,fast=0,tagTimer,controlTimer,captionIndex=-1,scrollPos=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const memory='paginas.lugar.v1';
function saved(){try{return Math.min(19,Math.max(0,parseInt(sessionStorage.getItem(memory),10)||0))}catch{return 0}}
function save(){
 if(!scene)return;
 try{
  const stamp=[Math.min(scene,19),scene<18?sec.toFixed(2):0,scene===18?$('letter').scrollTop:0];
  sessionStorage.setItem(memory,stamp.join(','))
 }catch{}
}
function tag(text,x=.5,y=.46,ms=2100){
 clearTimeout(tagTimer);const el=$('tag');el.textContent=text;el.hidden=false;
 let w=sky.clientWidth,h=sky.clientHeight;el.style.left=Math.max(el.offsetWidth/2+5,Math.min(w-el.offsetWidth/2-5,x*w))+'px';
 el.style.top=Math.max(60,Math.min(h-5,y*h))+'px';tagTimer=setTimeout(()=>el.hidden=true,ms)
}
const volume=$('volume'),effects=$('effects');
let muted=false,previous=38,ctx,sfx,air,noise,blocked=false,nextBird=0,nextStep=0,fade=.2,wasRain=-1;
function effective(){return muted?0:Number(volume.value)/100}
function soundIcon(){
 let quiet=effective()===0||blocked;
 icon('sound',quiet?'quiet':'volume');icon('mute',quiet?'quiet':'volume');
 $('mute').setAttribute('aria-label',quiet?'Activar sonido':'Silenciar')
}
function audioSetup(){
 if(ctx)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  ctx=new Context();sfx=ctx.createGain();sfx.gain.value=effective();sfx.connect(ctx.destination);
  noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const d=noise.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();src.buffer=noise;src.loop=true;
  filter.type='lowpass';filter.frequency.value=2200;air=ctx.createGain();air.gain.value=0;
  src.connect(filter);filter.connect(air);air.connect(sfx);src.start()
 }catch{ctx=null}
}
function blip(f,h,dur,amp,after=0,type='sine'){
 if(!ctx||!effects.checked||!effective()||paused||!scene)return;
 let a=ctx.currentTime+after,g=ctx.createGain(),o;
 if(type==='noise'){
  o=ctx.createBufferSource();o.buffer=noise;let filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;o.connect(filter);filter.connect(g)
 }else{
  o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(h,a+dur);o.connect(g)
 }
 g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(amp,a+.018);g.gain.exponentialRampToValueAtTime(.0001,a+dur);g.connect(sfx);o.start(a);o.stop(a+dur+.01)
}
function ambience(dt){
 const rain=world.weather(),target=scene===18||scene===19?.58:scene===17&&sec>8?1:.82-.46*rain;
 fade+=(target-fade)*Math.min(1,dt*1.75);
 const newVol=effective()*fade;if(Math.abs(music.volume-newVol)>.001)music.volume=newVol;
 if(!ctx||!effects.checked||!effective())return;
 if(Math.abs(wasRain-rain)>.02){
  air.gain.setTargetAtTime(rain*.21+.005,ctx.currentTime,.25);wasRain=rain
 }
 if(age>nextStep&&((scene===7&&sec<5.8)||(scene===10&&sec<5)||((scene===16||scene===17)&&sec<6.6))){
  nextStep=age+.43;blip(370,120,.14,.105,0,'noise')
 }
 if(scene>=9&&scene<17&&rain<.4&&age>nextBird){
  nextBird=age+4+Math.random()*6;blip(1850,3120,.24,.028);blip(2210,1600,.16,.018,.17)
 }
}
function refreshAudio(){
 let on=scene>0&&!paused&&!document.hidden&&effective()>0;
 if(sfx)sfx.gain.value=effects.checked?effective():0;
 music.volume=effective()*fade;music.muted=effective()===0;
 if(!on){
  music.pause();if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{});return
 }
 if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});
 if(music.paused){
  let p=music.play();
  if(p)p.then(()=>{blocked=false;soundIcon()}).catch(err=>{
   if(err.name==='AbortError'||!scene)return;
   blocked=true;soundIcon();tag('Puedes seguir leyendo y activar el sonido después.',.5,.42,3500)
  })
 }
}
volume.oninput=()=>{muted=false;blocked=false;soundIcon();refreshAudio()};
$('mute').onclick=()=>{
 if(!effective()||blocked){muted=false;volume.value=previous;blocked=false}
 else{previous=volume.value;muted=true;volume.value=0}
 soundIcon();refreshAudio()
};
effects.onchange=()=>{if(sfx)sfx.gain.value=effects.checked?effective():0;wasRain=-1};
function controls(show,delay=3200){
 clearTimeout(controlTimer);
 const el=$('controls');
 el.classList.toggle('away',!show&&scene>0&&scene<18);
 if(show&&scene>0&&scene<18&&!paused&&$('options').hidden)controlTimer=setTimeout(()=>{
  if(el.contains(document.activeElement))document.activeElement.blur();
  controls(false)
 },delay)
}
function prefs(show){$('options').hidden=!show;$('sound').setAttribute('aria-expanded',String(show));controls(true)}
$('sound').onclick=()=>prefs($('options').hidden);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sound,#options'))prefs(false)});
if(/android/i.test(navigator.userAgent)&&location.protocol==='https:'){
 const a=$('chrome');a.hidden=false;
 a.href='intent://'+location.host+location.pathname+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(location.origin+location.pathname)+';end'
}
soundIcon();
function sample(ms,cost){
 frames++;elapsed+=ms;sampled+=cost;
 if(elapsed<2100)return;
 const mean=elapsed/frames,cpu=sampled/frames;
 if((mean>24&&quality>0)||cpu>13){slow++;fast=0}
 else if(mean<18.6&&cpu<8||quality===0&&mean<37&&cpu<7){fast++;slow=0}
 else{fast=slow=0}
 if(slow>=1&&quality>0){quality--;slow=0}
 if(fast>=4&&quality<2){quality++;fast=0}
 frames=elapsed=sampled=0
}
function captions(){
 if(scene<1||scene>17)return;
 const el=$('line'),copy=pages[scene][1],n=duration[scene],split=splits[scene],idx=split?copy.indexOf(split):-1;
 let mid=idx>0?n*Math.max(.39,Math.min(.62,idx/copy.length)):n;
 let second=idx>0&&sec>=mid,part=second?1:0;
 if(captionIndex!==part){
  el.textContent=idx<0?copy:(second?copy.slice(idx):copy.slice(0,idx)).trim();captionIndex=part
 }
 let start=second?mid:0,end=second?n:mid;
 el.style.opacity=reduced.matches||paused?1:Math.max(0,Math.min(1,(sec-start-.12)/.66,(end-sec)/.55))
}
function draw(){
 if(!loaded)return;
 world.render(scene,sec,age,quality);captions()
}
function tick(now){
 handle=0;
 if(document.hidden||paused||!loaded)return;
 let ms=last?now-last:16.7;
 if(last&&ms<(scene===18?96:reduced.matches?100:quality===0?31:13.4)){handle=requestAnimationFrame(tick);return}
 last=now;
 let dt=Math.min(ms*.001,.22);age+=dt;sec+=dt;
 if(scene>0&&scene<18&&sec>=duration[scene]){show(scene+1,0,true);return}
 const start=performance.now();
 draw();
 if(scene>0)ambience(dt);

 if(!reduced.matches&&scene!==18&&ms<180)sample(ms,performance.now()-start);
 handle=requestAnimationFrame(tick)
}
function run(){
 if(handle)cancelAnimationFrame(handle);
 last=0;if(!document.hidden&&!paused)handle=requestAnimationFrame(tick)
}
function pause(on){
 paused=on;app.classList.toggle('paused',on);
 icon('pause',on?'play':'pause');$('pause').title=on?'Continuar':'Pausar';$('pause').setAttribute('aria-label',$('pause').title);
 refreshAudio();controls(true);run();captions()
}
function show(to,offset=0,auto=false){
 if(!loaded)return;
 const navigating=!auto&&scene>0&&scene<18;
 if(scene!==to&&to>0&&to<=18)world.transition();
 scene=to;sec=offset;world.reset();captionIndex=-1;
 $('tag').hidden=true;$('share').hidden=true;$('message').value='';prefs(false);
 const intro=to===0,letter=to===18,question=to===19,result=to>=20,film=to>0&&to<=17;
 app.className=intro?'intro':letter?'reading':question?'question':result?'result':'film';
 $('welcome').hidden=!intro;$('playback').hidden=!film;$('panel').hidden=intro||letter;
 $('letter').hidden=!letter;$('choices').hidden=!question;$('ending').hidden=!result;$('readAgain').hidden=!question;
 $('resume').hidden=!saved();sky.setAttribute('aria-label',descriptions[to]);
 if(letter){
  $('letter').scrollTop=scrollPos;scrollPos=0;
  document.querySelectorAll('.paper p').forEach((p,i)=>p.style.animationDelay=(i*.13)+'s')
 }
 if(!intro&&!letter){
  $('line').style.opacity=1;$('line').textContent=film?'':pages[to][1];
  if(question){let sub=document.createElement('span');sub.textContent='Sin prisas, poco a poco y haciendo las cosas bien.';$('line').append(sub)}
  if(!film&&!reduced.matches&&$('dialogue').animate)$('dialogue').animate([{opacity:.1,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:720,easing:'ease-out'})
 }
 if(intro){$('resume').hidden=!saved();fade=.14}
 save();pause(false);draw();
 if(film)controls(navigating,3500);
}
function beginStory(){
 audioSetup();if(music.readyState)music.currentTime=0;
 show(1)
}
$('start').onclick=beginStory;
$('resume').onclick=()=>{
 audioSetup();const to=saved()||1;
 let at=0;
 try{let fields=(sessionStorage.getItem(memory)||'').split(',');at=parseFloat(fields[1])||0;scrollPos=Number(fields[2])||0}catch{}
 show(to,at)
};
$('home').onclick=()=>show(0);
$('pause').onclick=()=>pause(!paused);
$('repeat').onclick=()=>show(scene);
$('prev').onclick=()=>show(Math.max(0,scene-1));
$('next').onclick=()=>show(scene+1);
$('backletter').onclick=()=>show(17);
$('ask').onclick=()=>show(19);
$('readAgain').onclick=()=>show(18);
$('chooseAgain').onclick=()=>show(19);
const answers=[...$('choices').children];
answers.forEach((b,i)=>b.onclick=()=>show(20+i));
$('review').onclick=()=>{
 $('message').value=answers[scene-20].textContent+'.';$('share').hidden=false;pause(true)
};
$('cancel').onclick=()=>{$('share').hidden=true;$('message').value='';pause(false)};
$('share').querySelector('form').onsubmit=e=>{
 e.preventDefault();const msg=$('message').value.trim();
 if(!msg){$('message').focus();return}
 location.href='https://wa.me/?text='+encodeURIComponent(msg)
};
document.addEventListener('keydown',e=>{
 if(e.key==='Tab')controls(true);
 if(e.key===' '&&scene>0&&scene<18&&e.target===document.body){e.preventDefault();pause(!paused)}
 if(e.key==='Escape'){if(!$('share').hidden)$('cancel').click();else prefs(false)}
});
sky.onclick=e=>{
 if(!loaded)return;
 controls(true);if(paused)return;
 let b=sky.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
 let name=world.interact(x,y),labels={niki:'Niki',raya:'Raya',puppy:'¡Guau!',kitty:'¡Miau!',monkey:'¡Qué salto!',letter:'Me encanta volver a reír contigo.',fruit:'¡El biónico de Guadalajara!',water:'Un deseo entre los dos'};
 if(labels[name])tag(labels[name],x,y-.08);
 if(['niki','raya','puppy'].includes(name)){blip(390,190,.16,.06,0,'triangle');blip(430,235,.12,.044,.17,'triangle')}
 else if(name==='kitty'){blip(590,870,.2,.04);blip(870,490,.35,.05,.19)}
 else if(name==='water')blip(610,1330,.26,.053);
 else blip(1180,1700,.25,.035)
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){save();cancelAnimationFrame(handle);handle=0}
 refreshAudio();if(!document.hidden){draw();run();if(scene>0&&scene<18)controls(true,1400)}
});
window.addEventListener('pageshow',()=>{draw();run()});
window.addEventListener('pagehide',save);
window.addEventListener('resize',draw);
if(window.ResizeObserver)new ResizeObserver(draw).observe(sky);
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&scene>0&&scene<18)controls(true)});
function begin(){
 loaded=true;$('loader').hidden=true;show(0)
}
world.ready.then(begin).catch(()=>{
 $('loader').innerHTML='<p>Faltó cargar parte del jardín.</p><button class="primary">Volver a intentar</button>';
 $('loader').querySelector('button').onclick=()=>location.reload()
});
})();
