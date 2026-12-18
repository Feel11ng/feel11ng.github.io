'use strict'
const $=q=>document.querySelector(q)
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const html=document.documentElement
const mode=matchMedia('(prefers-reduced-motion: reduce)')
const hero=$('.hero'), sc=$('#sculpture'), canvas=$('#sculpture canvas'), poster=$('.poster')
const piece=$('#exitecho'), room=$('.theatre'), stage=$('.stack a'), dialog=$('dialog')
const tabs=[...document.querySelectorAll('.tabs button')], views=[...stage.children]
const nameplate=$('.object-name'), names=nameplate.dataset.names.split('|')
const strap=$('.pass'), card=$('.badge'), studio=$('#studio')
let on=!mode.matches, track=false, heroLive=false, studioLive=false, ready=false
let frame=0, prev=0, clock=0, budget=0, warned=0
let dirtySize=true
let art, form=0, visible=0, p=0, swapped=0, swapDir=1, initial=0
const stills=[[.28,.04,.45,.894],[.05,.06,.33,.92],[.42,-.45,-.33,.925]]
const hand={x:0,y:0,dx:0,dy:0,id:null}
let tiltX=0,tiltY=0,targetX=0,targetY=0
let angle=-.25, velocity=0, spring=false, pointer=null
function fallback(){
 art=null
 sc.classList.remove('rendered')
 canvas.tabIndex=-1
}
function size(){
 const n=Math.max(2,Math.round(Math.min(budget||1440,sc.clientWidth*Math.min(devicePixelRatio,1.8))))
 if(canvas.width!==n){canvas.width=n; canvas.height=n}
}
function startArt(){
 if(!on||ready||!heroLive)return
 ready=true
 try{
  art=makeObjects(canvas)
  if(!art)return fallback()
  size()
  art.load(form)
  // Prepare the next shape outside of scroll and pointer events.
  let i=0
  function warm(){
   if(!art||!on||i>2||!heroLive||p>.015)return
   art.load(i++)
   setTimeout(warm,400)
  }
  setTimeout(warm,1100)
 }catch{fallback()}
}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fallback()})
canvas.addEventListener('webglcontextrestored',()=>{ready=false;startArt();wake()})
function choose(next){
 swapDir=next>form?1:-1
 form=(next+3)%3
 sc.dataset.form=form
 nameplate.querySelector('b').textContent='0'+(form+1)
 nameplate.querySelector('span').textContent=names[form]
 poster.src='/static/study-'+form+'.webp'
 hand.dx=hand.dy=targetX=targetY=0
 if(on&&art){
  swapped=performance.now()
  wake()
 }else{
  visible=form
  poster.style.transform=''
  if(on)poster.animate([{opacity:.3,transform:'scale(.7) rotate(-21deg)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'})
 }
}
$('#prevObject').onclick=()=>choose(form-1)
$('#nextObject').onclick=()=>choose(form+1)
canvas.onpointerdown=e=>{
 if(e.button!==0||!on)return
 hand.x=e.clientX; hand.y=e.clientY; hand.id=e.pointerId
 canvas.setPointerCapture(e.pointerId)
}
function release(){hand.id=null}
canvas.onlostpointercapture=release
canvas.onpointercancel=release
canvas.onpointerup=release
canvas.onpointermove=e=>{
 if(hand.id!==e.pointerId||!on)return
 targetY-=(e.clientX-hand.x)*.011
 targetX-=(e.clientY-hand.y)*.011
 hand.x=e.clientX;hand.y=e.clientY
 wake()
}
hero.onpointermove=e=>{
 if(!on||hand.id!==null||e.pointerType==='touch')return
 hand.dx=(e.clientX/innerWidth-.62)*.53
 hand.dy=(e.clientY/innerHeight-.5)*.37
}
hero.onpointerleave=()=>{hand.dx=hand.dy=0}
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 if(!on||!art)return choose(form+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))
 targetX+=e.key==='ArrowDown'?-.35:e.key==='ArrowUp' ? .35 : 0
 targetY+=e.key==='ArrowLeft' ? .35 :e.key==='ArrowRight'?-.35:0
 wake()
}
function draw(dt,now){
 const lag=1-Math.exp(-dt*9)
 tiltX+=(targetX-hand.dy-tiltX)*lag
 tiltY+=(targetY-hand.dx-tiltY)*lag
 if(hand.id===null)clock+=dt
 const fade=swapped?clamp((now-swapped)/760):1
 const morph=Math.sin(Math.PI*fade)**4
 if(fade>=.5)visible=form
 const [x,y,z,zoom]=stills[visible]
 const rise=smooth(initial/1.1)
 const rx=x+tiltX+Math.sin(clock*.61)*.155+p*1.13
 const ry=y+tiltY+Math.sin(clock*.37)*.24+swapDir*smooth(fade)*Math.PI*2+p*1.7
 const rz=z+Math.sin(clock*.42)*.12-(1-rise)*.22
 if(art){
  // Resizing clears WebGL. Always redraw in the same animation frame.
  if(dt>.027&&initial>.4&&canvas.width>496)warned++
  else warned=Math.max(0,warned-.12)
  if(warned>6){budget=Math.round(canvas.width*.8);dirtySize=true;warned=0}
  if(dirtySize){size();dirtySize=false}
  art.draw(visible,rx,ry,rz,clock,zoom*(1-.83*morph)*(.9+.1*rise)*(1-.25*p),p*.24)
  if(!sc.classList.contains('rendered')){sc.classList.add('rendered');canvas.tabIndex=0}
 }else{
  poster.style.transform='perspective(950px) rotateY('+Math.sin(tiltY)*22+'deg) rotateZ('+(rz-z+tiltY*.6)+'rad) scale('+(1+p*.22)+')'
 }
}
function wake(){
 if(!frame&&on&&!document.hidden&&!dialog.open&&(heroLive&&p<.55||studioLive&&spring))frame=requestAnimationFrame(loop)
}
function loop(now){
 frame=0
 if(!on||document.hidden||dialog.open)return
 const dt=Math.max(.001,Math.min(.048,(now-prev)/1000))
 prev=now
 if(heroLive&&p<.55){initial+=dt;draw(dt,now)}
 if(studioLive&&spring)pendulum(dt)
 wake()
}
const observe=(el,fn)=>new IntersectionObserver(([entry])=>fn(entry.isIntersecting)).observe(el)
observe(hero,active=>{
 heroLive=active
 hero.classList.toggle('live',active)
 if(active){startArt();wake()}
})
document.addEventListener('visibilitychange',wake)
// The physical pass and strap share a pivot, so the clip stays attached.
function pose(){
 strap.style.rotate=angle+'rad'
 card.style.rotate=(-angle*.24+velocity*.028)+'rad'
 card.style.setProperty('--glint',50+angle*64+'%')
 card.style.setProperty('--shine',angle*94+'%')
}
function pendulum(dt){
 if(pointer!==null)return
 // Semi-implicit integration with two short substeps for a dropped frame.
 for(let i=0;i<2;i++){
  velocity+=(-30*(angle+.068)-3.25*velocity)*dt*.5
  angle+=velocity*dt*.5
 }
 if(Math.abs(angle+.068)+Math.abs(velocity)<.001){
  angle=-.068;velocity=0; spring=false
 }
 pose()
}
observe(studio,active=>{
 studioLive=active
 if(active&&on){spring=true;wake()}
})
card.onpointerdown=e=>{
 if(!on||e.button!==0)return
 pointer=e.pointerId
 card.setPointerCapture(pointer)
 hand.x=e.clientX;hand.y=e.clientY
 velocity=0
}
card.onpointermove=e=>{
 if(e.pointerId!==pointer)return
 const v=angle
 angle=Math.max(-.55,Math.min(.55,angle-(e.clientX-hand.x)/Math.max(220,strap.offsetHeight*.48)))
 hand.x=e.clientX
 velocity=Math.min(1.7,Math.max(-1.7,(angle-v)*25))
 pose()
}
card.onlostpointercapture=()=>{
 pointer=null
 spring=true;wake()
}
card.onkeydown=e=>{
 if(!e.key.startsWith('Arrow')||!on)return
 e.preventDefault()
 velocity=['ArrowLeft','ArrowUp'].includes(e.key)?1.65:-1.65
 spring=true;wake()
}
$('.bigword').onpointermove=function(e){
 if(!on)return
 const r=this.getBoundingClientRect()
 this.style.setProperty('--x',e.clientX-r.left+'px')
 this.style.setProperty('--y',e.clientY-r.top+'px')
}


// Fine strands follow the same projection as the object before converging at the app.
// The canvas is allocated only while the seam between the scenes is visible.
const bridge=document.createElement('canvas')
bridge.className='bridge'
bridge.hidden=true
bridge.ariaHidden='true'
document.body.append(bridge)
const ctx=bridge.getContext('2d')
let flying=false
function weave(t){
 if(!ctx)return
 if(!on||t<=.082||t>=.855){
  if(flying){bridge.hidden=true;flying=false}
  return
 }
 const w=innerWidth,h=innerHeight
 const ratio=Math.min(1.3,devicePixelRatio,Math.sqrt(900000/(w*h)))
 if(bridge.width!==Math.round(w*ratio)||bridge.height!==Math.round(h*ratio)){
  bridge.width=Math.round(w*ratio); bridge.height=Math.round(h*ratio)
  ctx.scale(ratio,ratio)
 }
 if(!flying){bridge.hidden=false;flying=true}
 ctx.clearRect(0,0,w,h)
 const from=sc.getBoundingClientRect(),to=$('.stack').getBoundingClientRect()
 const x0=from.left+from.width*.5,y0=from.top+from.height*.47
 const x1=to.left+to.width*.54,y1=to.top+to.height*.37
 const f=(t-.082)/.773,env=Math.sin(Math.PI*f)
 const low=w<820
 const extent=Math.min(w*.285,from.width*.56)
 ctx.globalCompositeOperation='lighter'
 for(let k=0;k<8;k++){
  const angle=(k%4)*1.57+(k>=4?.37:0)
  const n=low?126:240
  const head=smooth(f*1.6-.42)
  const tail=smooth(f*1.56-.033)
  const tone=k%3===0?'#c2e4ff':k%3===1?'#4066ff':'#76b8ff'
  ctx.beginPath()
  ctx.strokeStyle=tone;ctx.fillStyle=tone
  for(let j=0;j<=n;j++){
   const u=j/n,s=head+(tail-head)*u
   const phase=angle+s*6.8+u*1.5+f*2.7
   const scatter=Math.sin(j*19.234+k*11)*Math.cos(j*2.12+k)*env
   const r=(.36+.44*env)*Math.sin(Math.PI*(.1+s*.87))
   const x=x0+(x1-x0)*s+extent*(Math.cos(phase)*r+Math.sin(s*3.1)*.05)
   const y=y0+(y1-y0)*s+extent*.21*Math.sin(phase)
   const opacity=env*Math.sin(Math.PI*u)
   if(j===0)ctx.moveTo(x,y)
   else ctx.lineTo(x,y)
   ctx.globalAlpha=opacity*(.42+.32*Math.sin(j*3.83+k))
   const size=(j%7===0?2.45:1.55)*(.65+.4*env)
   ctx.fillRect(x+extent*.082*scatter,y+24*scatter,size,size)
   if(!(j%3)){
    ctx.globalAlpha=opacity*.32
    ctx.fillRect(x+extent*.33*scatter,y-70*scatter,1.3,1.3)
   }
  }
  ctx.globalAlpha=env*.58
  ctx.lineWidth=.94
  ctx.stroke()
  ctx.globalAlpha=env*.075
  ctx.lineWidth=7
  ctx.stroke()
 }
}

// Native scrolling drives the projection and depth of the exhibit.
let index=0, override=null, locked=false, anchor=null
function select(i){
 if(index===i)return
 index=i
 piece.dataset.index=i
 for(const [j,tab] of tabs.entries()){
  tab.setAttribute('aria-pressed',j===i)
  views[j].setAttribute('aria-hidden',i!==j)
 }
 $('.explanation').textContent=tabs[i].dataset.note
 if(on){
  $('.explanation').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
  views[i].animate([{opacity:.18,translate:'0 -13%',rotate:'-3deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:610,easing:'cubic-bezier(.15,.83,.23,1)'})
 }
}
function arrange(entry=0,progress=0){
 const lean=innerWidth<=820 ? .48 : 1
 const sweep=(progress-.5)*8*lean
 const coming=smooth(1-entry)
 stage.style.transform='translateY('+coming*24+'%) rotateX('+(22*coming+3*lean)+'deg) rotateY('+(-14*lean+coming*29+sweep)+'deg) rotateZ('+(-2*lean-coming*7)+'deg)'
 views.forEach((view,j)=>{
  const level=(j-index+3)%3
  const gap=1+coming*2.7+Math.sin(progress*2*Math.PI)**6*.62
  view.style.transform='translate3d('+level*gap*2.6+'%,'+(-level*gap*5.2)+'%,'+(-level*gap*56)+'px)'
  view.style.opacity=level===0?'1':level===1?'.66':'.34'
 })
}
function update(){
 locked=false
 const top=piece.getBoundingClientRect().top
 const h=innerHeight,travel=piece.offsetHeight-room.offsetHeight
 const focus=location.hash&&document.getElementById(location.hash.slice(1))
 anchor=focus&&Math.abs(focus.getBoundingClientRect().top)<34?focus:null
 const along=track?clamp(-top/travel):0
 if(track&&override===null)select(along<.33?0:along<.69?1:2)
 if(override!==null&&Math.abs(along-override)<.015)override=null
 if(!on){weave(0);return}
 const travelRatio=scrollY/hero.offsetHeight
 p=smooth(travelRatio)
 wake()
 if(top>=-40){
  hero.classList.toggle('leaving',travelRatio>.31)
  hero.style.setProperty('--ui',1-smooth((travelRatio-.08)/.25))
  $('.hero-copy').style.transform='translateY('+p*18+'%)'
  $('.art').style.transform='translateY('+p*26+'%)'
  $('.art').style.opacity=1-smooth((travelRatio-.13)/.35)
 }
 weave(travelRatio)
 if(top<h+50&&top+piece.offsetHeight>=-60){
  const entry=clamp(1-top/h)
  arrange(entry,along)
  $('.light').style.transform='translateX('+(along-.5)*15+'%) scale('+(1+.15*Math.sin(along*Math.PI))+')'
 }
}
tabs.forEach((tab,i)=>tab.onclick=()=>{
 select(i)
 if(track){
  override=[0,.51,.91][i]
  window.scrollTo({top:piece.offsetTop+(piece.offsetHeight-room.offsetHeight)*override,behavior:'smooth'})
 }
 arrange(1,i*.5)
})
for(const event of ['wheel','touchmove','keydown'])window.addEventListener(event,()=>override=null,{passive:true})
function resize(){
 const old=piece.offsetHeight, below=scrollY>=piece.offsetTop+old-45
 const current=on&&room.offsetHeight<=innerHeight+1
 if(current!==track){
  track=current;override=null
  html.classList.toggle('track',track)
  if(anchor)anchor.scrollIntoView({behavior:'instant'})
  else if(below)window.scrollBy({top:piece.offsetHeight-old,behavior:'instant'})
 }
 dirtySize=true
 update()
}
function movement(value){
 on=value
 html.classList.toggle('still',!on)
 html.classList.toggle('opt-in',on)
 $('#motion').setAttribute('aria-pressed',on)
 if(!on){
  sc.classList.remove('rendered')
  hero.style.removeProperty('--ui')
  hero.classList.remove('leaving')
  for(const node of [poster,strap,card,$('.hero-copy'),$('.art'),$('.light')])node.removeAttribute('style')
  for(const a of document.getAnimations())if(a.playState==='running')a.cancel()
  arrange(1,index*.5)
 }else{startArt();wake()}
 resize()
}
window.addEventListener('resize',resize)
window.addEventListener('scroll',()=>{if(!locked){locked=true;requestAnimationFrame(update)}},{passive:true})
mode.addEventListener('change',()=>movement(!mode.matches))
$('#motion').onclick=()=>movement(!on)
movement(on)
if(on){
 const opts={duration:800,easing:'cubic-bezier(.18,.75,.19,1)',fill:'backwards'}
 ;[...document.querySelectorAll('.hero-copy>*')].forEach((el,i)=>{
  el.animate([{opacity:.01,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{...opts,delay:i*73})
 })
 const reveal=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
   reveal.unobserve(e.target)
   if(on)e.target.animate([{clipPath:'inset(0 -10% 100% -10%)',transform:'translateY(52px)'},{clipPath:'inset(-10% -10% -12% -10%)',transform:'none'}],opts)
  }
 },{threshold:.18})
 for(const node of document.querySelectorAll('.pitch h2,.note h2,.bigword'))reveal.observe(node)
}
const movie=$('video')
$('.watch').onclick=e=>{
 e.preventDefault()
 movie.src=e.currentTarget.dataset.film
 dialog.showModal();movie.play().catch(()=>{})
}
$('.dismiss').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>{
 movie.pause();movie.removeAttribute('src');movie.load();wake()
}

async function loadStats(card){
 const repo=card.dataset.repo
 const prefix='https://api.github.com/repos/'+repo+'/releases'
 const get=async path=>{
  const r=await fetch(prefix+path,{referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(7000)})
  if(!r.ok)throw Error()
  return r.json()
 }
 const ru=document.documentElement.lang==='ru'
 const show=data=>{
  card.querySelector('small').textContent=data.version
  const n=data.downloads
  if(n>0){
   const word=ru?({one:'скачивание',few:'скачивания',many:'скачиваний'}[new Intl.PluralRules('ru').select(n)]):'downloads'
   card.querySelector('.stats').textContent=n.toLocaleString(ru?'ru':'en')+' '+word
  }
 }
 const key='feelven:'+repo
 try{const saved=JSON.parse(sessionStorage.getItem(key));if(saved&&Date.now()-saved.time<600000)return show(saved)}catch{}
 const latest=await get('/latest')
 const data={version:latest.tag_name,time:Date.now(),downloads:0}
 show(data)
 for(let page=1;page<=10;page++){
  const releases=await get('?per_page=100&page='+page)
  for(const release of releases)for(const a of release.assets){
   if(/\.(exe|zip|msi|dmg|apk|deb|appimage|tar.gz)$/i.test(a.name))data.downloads+=a.download_count
  }
  if(releases.length<100)break
 }
 show(data)
 sessionStorage.setItem(key,JSON.stringify(data))
}

const once=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){once.disconnect();loadStats(piece).catch(()=>{})}}); once.observe(piece)
