'use strict';
const $=(s,root=document)=>root.querySelector(s),all=(s,root=document)=>Array.from(root.querySelectorAll(s)),
  icon=x=>'<svg aria-hidden="true"><use href="#'+x+'"/></svg>',title=x=>x[0].toUpperCase()+x.slice(1),
  stage=$('#films'),single=$('#single'),movie=$('#movie'),scene=$('#scenery'),teaser=$('#teaser'),products=$('#products'),
  compare=$('#comparison'),theater=$('#theater'),big=$('video',theater),triptych=$('.triptych'),styles=['luxury','cinematic','bold'],
  reduce=matchMedia('(prefers-reduced-motion:reduce)');
const concepts=[
 {id:'pour',name:'First Pour',kind:'Cold brew',line:['Morning, poured slowly.','The city can wait. The ice can’t.','Ice first. Then impact.'],motion:true},
 {id:'nocte',name:'Nocte 07',kind:'Fragrance',line:['Amber in the last light.','The tide comes in. The day slips out.','After dark, in electric blue.'],motion:true},
 {id:'fold',name:'Fold & Flake',kind:'Pastry',line:['A window into the layers.','Listen for the first crack.','Pistachio under pressure.'],motion:true},
 {id:'pocket',name:'Pocket Sunday',kind:'Photo prints',line:['A small stack of Sundays.','He kept the blurry one.','Off the phone. Onto the fridge.']}
];

let group=concepts,product=concepts[0],style='cinematic',muted=false,still=reduce.matches||!!navigator.connection?.saveData,onstage=true;
let cuts=styles,runtime=6,pilot=false;
let chosen=style,clips=[],timeline=0,playing=false,lastFrame=0,ticket=0,prior=null,usingCut=false;
const source=(cut=style)=>'films/'+product.id+'-'+cut+'.mp4',label=()=>'Fictional · AI footage';
const pressed=(b,v)=>b.setAttribute('aria-pressed',String(v));
function graphic(b,id,name){$('use',b).setAttribute('href','#'+id); b.setAttribute('aria-label',name)}
function toggleIcon(block,run){graphic($('.toggle',block),run?'pause':'play',run?'Pause':'Play')}
function speakerIcon(block){graphic($('.speaker',block),muted?'mute':'sound',muted?'Turn on sound':'Mute')}
function unload(v){v.pause();v.removeAttribute('src');v.load()}
function motion(){
 const available=product.motion&&!reduce.matches, display=single.hidden&&!compare.open&&!theater.open&&onstage&&!document.hidden;
 $('#coverToggle').hidden=!available||!single.hidden;
 if(!available||!display||still){teaser.pause()}else{
  if(!teaser.getAttribute('src')){teaser.muted=true;teaser.src='art/'+product.id+'.mp4'}
  teaser.play().catch(e=>{if(e.name==='NotAllowedError'){still=true;motion()}});
 }
 graphic($('#coverToggle'),still?'play':'pause',still?'Play background motion':'Pause background motion')
}
window.addEventListener('resize',()=>{if(compare.open)requestAnimationFrame(project)});
teaser.onplaying=()=>teaser.classList.add('ready');
teaser.ontimeupdate=()=>{if(!teaser.paused&&teaser.duration&&!reduce.matches)teaser.classList.toggle('ready',teaser.currentTime<teaser.duration-.6)};
$('#coverToggle').onclick=()=>{still=!still;motion()};
reduce.onchange=()=>{still=reduce.matches||!!navigator.connection?.saveData;teaser.classList.remove('ready');motion()};
function shelf(){

 products.replaceChildren(...group.map(item=>{
  const button=document.createElement('button');
  button.dataset.id=item.id;
  button.innerHTML='<img alt="" src="art/'+item.id+'-sm.jpg"><span>'+item.name+'<small>'+item.kind+'</small></span>';
  button.onclick=()=>choose(item);return button
 }));

}
function repaint(full=false){
 const url=new URL(location.href);
 const before=url.search;
 if(product.id==='pour'&&style==='cinematic'){url.searchParams.delete('film');url.searchParams.delete('style')}
 else{url.searchParams.set('film',product.id);url.searchParams.set('style',style)}
 if(/^https?:$/.test(url.protocol)&&before!==url.search)history.replaceState(null,'',url);

 stage.dataset.product=product.id;stage.dataset.cut=style;
 if(full){
  teaser.classList.remove('ready');if(teaser.hasAttribute('src'))unload(teaser);
  stage.style.setProperty('--cover','url(art/'+product.id+'.jpg)');$('.focus img').src='art/'+product.id+'.jpg';
  if(!reduce.matches)scene.animate([{opacity:.55,transform:'scale(1.016)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'});
 }
 $('#name').textContent=product.name;$('#line').textContent=product.line[styles.indexOf(style)];
 $('#byfilm').textContent=label();
 $('#pilotlink').hidden=false;
 $('#kind').textContent=product.kind;$('#tag').textContent=label();
 $('#sequence').textContent='0'+(group.indexOf(product)+1)+' / 0'+group.length;
 all('#products [data-id]').forEach(b=>pressed(b,b.dataset.id===product.id));
 all('[data-style]').forEach(b=>pressed(b,b.dataset.style===style));
 updateBrief();
 $('#announce').textContent=product.name+' · '+title(style)+' · '+label();motion()
}
function choose(item){
 if(item===product)return;
 const run=!movie.paused;
 product=item;repaint(true);
 if(!single.hidden)screen(0,run)
}
function change(dir){choose(group[(group.indexOf(product)+dir+group.length)%group.length])}
$('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1);
let swipe;
stage.addEventListener('touchstart',e=>{swipe=e.target.closest('button,a,input,video,.story')?null:e.touches[0]},{passive:true});
stage.addEventListener('touchend',e=>{if(!swipe)return;const end=e.changedTouches[0];const dx=swipe.clientX-end.clientX;if(Math.abs(dx)>52&&Math.abs(dx)>1.6*Math.abs(end.clientY-swipe.clientY))change(Math.sign(dx));swipe=null},{passive:true});
function reflect(){
 const run=!single.hidden&&!movie.paused;
 toggleIcon(single,run);speakerIcon(single);
 $('.watchlabel').textContent=single.hidden?'Play film':run?'Pause film':'Resume film';$('.watch use').setAttribute('href',run?'#pause':'#play')
}
function play(v){v.play().catch(e=>{if(e.name==='NotAllowedError'){muted=true;v.muted=true;v.play().catch(()=>{});reflect();if(compare.open)selection()}})}
function screen(t=0,run=true){
 single.hidden=false;stage.classList.add('screening');$('.error',single).hidden=true;
 movie.setAttribute('aria-label',product.name+' · '+title(style)+' · '+label());
 if(movie.getAttribute('src')!==source()){movie.pause();movie.src=source();movie.preload='auto';movie.load()}
 movie.currentTime=t;movie.muted=muted;if(run)play(movie);else movie.pause();
 repaint();reflect()
}
function cover(){
 single.hidden=true;stage.classList.remove('screening');unload(movie);reflect();motion()
}
movie.onplay=movie.onpause=reflect;
movie.onerror=()=>{if(movie.hasAttribute('src')){const el=$('.error',single);el.textContent='This file didn’t load. Choose another cut or return to the cover.';el.hidden=false}};
movie.ontimeupdate=()=>{$('input',single).value=movie.currentTime};
$('input',single).oninput=e=>{movie.currentTime=+e.target.value};
$('#collapse').onclick=()=>{cover();$('[data-style="'+style+'"]').focus({preventScroll:true})};
all('[data-style]').forEach(b=>b.onclick=()=>{
 const t=single.hidden||style===b.dataset.style?0:movie.currentTime;
 style=b.dataset.style;screen(t)
});
function watch(){if(single.hidden)screen();else if(movie.paused)play(movie);else movie.pause()}
$('.watch').onclick=$('.toggle',single).onclick=watch;
$('.speaker',single).onclick=()=>{movie.muted=muted=!muted;speakerIcon(single)};
const monitor=$('#monitor'),ctx=monitor.getContext('2d',{alpha:false});
function project(){
 const focus=clips[cuts.indexOf(chosen)];
 if(compare.open&&monitor.clientHeight&&focus?.readyState>=2)ctx.drawImage(focus,0,0,540,960);
}
function selection(){
 clips.forEach(v=>v.muted=true);
 const index=cuts.indexOf(chosen);
 clips[index].muted=muted;
 all('button',triptych).forEach((b,i)=>{
  pressed(b,i===index);$('span',b).innerHTML=(i===index?icon(muted?'mute':'sound'):'')+title(cuts[i]);
 });
 project();
 $('#soundhint').textContent=muted?'Sound off. Tap a film to listen.':pilot?'Compare the opening shot and sound.':monitor.clientHeight?'Tap a film to enlarge it and hear it.':'Select a film to switch the audio.';
 $('#selectCut').innerHTML='Open '+title(chosen)+icon('arrow');speakerIcon(compare)
}
function syncUI(t){
 $('input',compare).value=t;$('time',compare).textContent='0:'+String(Math.floor(t)).padStart(2,'0')+(pilot?' / 0:10.5':' / 0:06')
}
function align(t){
 clips.forEach(v=>{v.currentTime=t;v.playbackRate=1});syncUI(t)
}
function tick(now){
 if(!playing)return;
 const main=clips[cuts.indexOf(chosen)],t=main.currentTime;
 if(now-lastFrame>100){
  clips.forEach(v=>{const diff=((v.currentTime-t+1.5*runtime)%runtime)-runtime/2;
   if(v.seeking||v.readyState<2)return;
   if(Math.abs(diff)>.09)v.currentTime=t;
   v.playbackRate=Math.abs(diff)>.025?1-Math.sign(diff)*.04:1
  });
  lastFrame=now
 }
 project();syncUI(t);timeline=requestAnimationFrame(tick)
}
function pauseAll(match=true){
 playing=false;cancelAnimationFrame(timeline);clips.forEach(v=>v.pause());toggleIcon(compare,false);
 if(match&&clips.length)align(clips[cuts.indexOf(chosen)].currentTime)
}
function playAll(){
 if(playing||!compare.open)return;
 playing=true;clips.forEach(play);toggleIcon(compare,true);timeline=requestAnimationFrame(tick)
}
function suspend(){
 prior={run:!movie.paused,inline:!single.hidden,t:movie.currentTime,style};movie.pause();teaser.pause()
}
function restore(){
 if(prior?.run&&onstage&&!document.hidden)play(movie);
 prior=null;motion()
}
function comparison(example=false){
 pilot=example;cuts=pilot?['can','pour','ice']:styles;runtime=pilot?10.5:6;
 $('input',compare).max=runtime;
 suspend();usingCut=false;chosen=pilot?'pour':style;const nonce=++ticket;
 $('#ctitle').textContent=pilot?'First Pour / Pilot':product.name;
 $('.meta',compare).textContent=pilot?'Three openings · Fictional · AI footage':'Style tests · '+label();
 triptych.replaceChildren();
 clips=cuts.map(cut=>{
  const b=document.createElement('button'),v=document.createElement('video');
  v.loop=v.playsInline=v.muted=true;v.preload='auto';v.src=pilot?'films/pilot/'+cut+'.mp4':source(cut);v.onerror=()=>{if(ticket===nonce&&compare.open&&v.hasAttribute('src')){pauseAll(false);$('#soundhint').textContent='A film could not load. Close and try again.'}};v.onseeked=project;v.onloadeddata=project;v.setAttribute('aria-hidden','true');
  b.setAttribute('aria-label','Select '+title(cut)+' and hear its audio');
  b.append(v,document.createElement('span'));b.onclick=()=>{chosen=cut;muted=false;selection()};triptych.append(b);return v
 });
 ctx.clearRect(0,0,540,960);compare.showModal();selection();align(!pilot&&prior.inline?prior.t:0);playAll();
 Promise.all(clips.map(v=>new Promise(resolve=>{if(v.readyState>=3)resolve();else v.addEventListener('canplay',resolve,{once:true})}))).then(()=>{
  if(compare.open&&ticket===nonce&&playing)align(clips[cuts.indexOf(chosen)].currentTime)
 })
}
$('#compareOpen').onclick=()=>comparison();
$('input',compare).oninput=e=>align(+e.target.value);
$('.toggle',compare).onclick=()=>playing?pauseAll():playAll();
$('.speaker',compare).onclick=()=>{muted=!muted;selection()};
$('#selectCut').onclick=()=>{usingCut=true;compare.close()};
compare.onclose=()=>{
 ticket++;const t=clips[cuts.indexOf(chosen)].currentTime;
 pauseAll(false);clips.forEach(unload);clips=[];triptych.replaceChildren();movie.muted=muted;reflect();
 if(usingCut&&pilot){
   const original=prior;showFilm('pilot/'+chosen,'First Pour / '+title(chosen),'Fictional · AI footage · 10.5s pilot');prior=original
 }
 else if(usingCut){style=chosen;prior=null;screen(t);$('[data-style="'+style+'"]').focus({preventScroll:true})}
 else restore()
};
big.onerror=()=>{if(theater.open&&big.hasAttribute('src'))$('.meta',theater).textContent='This film could not load. Close and try again.'};
function showFilm(file,name,meta,inline=false){
 suspend();$('#theaterTitle').textContent=name;$('.meta',theater).textContent=meta;big.setAttribute('aria-label',name);big.loop=false;big.src='films/'+file+'.mp4';big.muted=muted;
 if(inline)big.currentTime=prior.t;theater.dataset.resume=String(inline);theater.showModal();play(big)
}
$('#reel2').onclick=$('#reel').onclick=()=>showFilm('reel','Studio reel','Fictional brands · AI-generated concepts');
$('#openings').onclick=$('#pilotlink').onclick=()=>comparison(true);
$('#artwork').onclick=()=>showFilm('label-finish','First Pour','Original artwork ending · Fictional AI concept');
$('.enlarge').onclick=()=>showFilm(product.id+'-'+style,product.name+' / '+title(style),label(),true);
theater.onclose=()=>{
 if(theater.dataset.resume==='true'){movie.currentTime=big.ended?0:big.currentTime;prior.run=!big.paused&&!big.ended}
 movie.muted=muted=big.muted;unload(big);reflect();restore()
};
all('dialog .dismiss').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.addEventListener('keydown',e=>{
 if(compare.open||theater.open||e.target.closest('input,button,a')||!onstage||e.metaKey||e.altKey||e.ctrlKey)return;
 if(e.key==='ArrowRight')change(1);
 if(e.key==='ArrowLeft')change(-1);
 if(e.code==='Space'&&!single.hidden){e.preventDefault();watch()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!compare.open&&!theater.open&&!single.hidden){e.preventDefault();$('#collapse').click()}});
function background(){if(!onstage||document.hidden)movie.pause();if(document.hidden){if(compare.open)pauseAll();big.pause()}motion()}
new IntersectionObserver(([entry])=>{onstage=entry.isIntersecting&&entry.intersectionRatio>=.2;background()},{threshold:.2}).observe(stage);
document.addEventListener('visibilitychange',background);
const goals=all('.answer');
let selectedGoal='';
function updateBrief(){
 const brief=['Public product link — ', 'Ad placement — ', 'Goal — '+selectedGoal, '', 'Studio reference — '+product.name+' / '+title(style)];
 $('#email').href='mailto:info@cedarstonellc.com?subject=Product%20film%20pilot&body='+encodeURIComponent(brief.join('\r\n'));
}
function pickGoal(id,explicit){
 const active=goals.find(el=>el.id===id);
 if(!active)return;
 goals.forEach(el=>{el.hidden=el!==active});
 all('[data-goal]').forEach(el=>{
  if(el.dataset.goal===id) el.setAttribute('aria-current','true'); else el.removeAttribute('aria-current')
 });
 if(explicit){
  selectedGoal=active.dataset.name;
  $('.plan').textContent='Plan a test →';
  updateBrief();
 }
}
function readGoal(){
 const id=location.hash.slice(1);
 if(goals.some(g=>g.id===id)){
  pickGoal(id,true);
  $('.questions').scrollIntoView({block:'start',behavior:'instant'})
 }
}
pickGoal('attention',false);
all('[data-goal]').forEach(el=>el.addEventListener('click',ev=>{
 if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
 ev.preventDefault();pickGoal(el.dataset.goal,true);
 if(/^https?:$/.test(location.protocol))history.replaceState(null,'',el.hash);
}));
$('.plan').addEventListener('click',()=>{
 selectedGoal=$('.answer:not([hidden])').dataset.name;
 updateBrief()
});
window.addEventListener('hashchange',readGoal);
readGoal();
const params=new URLSearchParams(location.search);
product=concepts.find(item=>item.id===params.get('film'))||concepts[0];
if(styles.includes(params.get('style')))style=params.get('style');
shelf();repaint(product!==concepts[0]);reflect();

const quick=$('.smallnav');
$('#smallReel').onclick=()=>{quick.open=false; $('summary',quick).focus();$('#reel').click()};
document.addEventListener('click',e=>{if(quick.open&&(!quick.contains(e.target)||e.target.closest('a')))quick.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&quick.open){quick.open=false;$('summary',quick).focus()}});
quick.addEventListener('focusout',e=>{if(e.relatedTarget&&!quick.contains(e.relatedTarget))quick.open=false});
