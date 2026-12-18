'use strict'
const hero=$('.hero'), piece=$('#exitecho'), room=$('.theatre')
const strap=$('.pass'), card=$('.badge'), studio=$('#studio')
const tabs=[...document.querySelectorAll('.tabs button')], views=[...document.querySelectorAll('.stack img')]
// Warm the incoming screenshots once near the tour, without delaying first paint.
const warm=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 warm.disconnect()
 for(const view of views)if(!view.complete&&view.decode)view.decode().catch(()=>{})
},{rootMargin:'75% 0px'})
warm.observe(piece)
const hand={x:0,y:0}
const observe=(el,fn)=>new IntersectionObserver(entries=>fn(entries.at(-1).isIntersecting)).observe(el)
const motion=$('#motion')
let on=!mode.matches, angle=-.23,velocity=0,spring=false,pointer=null,studioLive=false
let pending=0,previous=0
function wake(){
 if(visibleSpring()&&!pending&&pointer===null){
  pending=requestAnimationFrame(t=>{
   pending=0
   if(visibleSpring()){
    pendulum(Math.min(.035,(t-previous)/1000))
    previous=t
    wake()
   }
  })
 }
}
function visibleSpring(){return on&&studioLive&&spring&&!document.hidden&&!film.open}
film.addEventListener('close',wake)
document.addEventListener('visibilitychange',wake)
observe(hero,active=>hero.classList.toggle('live',active))

const gloss=document.createElement('i')
gloss.className='glint'
$('.plastic').append(gloss)
// The physical pass and strap share a pivot, so the clip stays attached.
function pose(){
 strap.style.rotate=angle+'rad'
 card.style.rotate=(-angle*.24+velocity*.028)+'rad'
 gloss.style.transform='translateX('+angle*86+'%)'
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
 angle=Math.max(-.55,Math.min(.55,angle-(e.clientX-hand.x)/Math.max(220,strapHeight*.48)))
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

let copyAnimation,shotAnimation
let current=0,start=0,travel=0,strapHeight=0,chosenAt=null
function select(i){
 if(current===i)return
 current=i
 piece.dataset.index=i
 for(const [j,tab] of tabs.entries()){
  tab.setAttribute('aria-pressed',j===i)
  views[j].setAttribute('aria-hidden',i!==j)
  views[j].style.setProperty('--level',(j-i+views.length)%views.length)
 }
 const copy=$('.explanation')
 copy.textContent=tabs[i].dataset.note
 if(on){
  copyAnimation?.cancel()
  copyAnimation=copy.animate([{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
  shotAnimation?.cancel()
  shotAnimation=views[i].animate([{opacity:.18,translate:'0 -10%',rotate:'-3deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:560,easing:'cubic-bezier(.15,.83,.23,1)'})
 }
}
// All geometry is measured on resize. Scrolling only changes the UI twice per tour.
function follow(){
 if(!travel)return
 if(chosenAt!==null&&Math.abs(scrollY-chosenAt)<60)return
 chosenAt=null
 const progress=(scrollY-start)/travel
 select(progress<.31?0:progress<.67?1:2)
}
function measure(){
 html.classList.toggle('track',on&&room.offsetHeight<=innerHeight+1)
 strapHeight=strap.offsetHeight
 start=piece.offsetTop
 travel=Math.max(0,piece.offsetHeight-room.offsetHeight)
 follow()
}
for(const [i,tab] of tabs.entries())tab.onclick=()=>{chosenAt=scrollY;select(i)}
window.addEventListener('scroll',follow,{passive:true})
new ResizeObserver(measure).observe(room)
window.addEventListener('resize',measure)
function motionMode(enabled){
 on=enabled
 html.classList.toggle('still',!on)
 html.classList.toggle('opt-in',on)
 motion.setAttribute('aria-pressed',on)
 if(!on){
  document.getAnimations().forEach(a=>a.cancel())
  velocity=0;angle=-.068;pose()
 }else if(studioLive){spring=true;wake()}
 measure()
}
motion.onclick=()=>motionMode(!on)
mode.addEventListener('change',()=>motionMode(!mode.matches))
motionMode(on)

const hint=$('.drag-hint span'), original=hint.textContent
const hints=html.lang==='ru'?
 ['GitHub · ExitEcho','Открыть каталог','ExitEcho · 24 секунды','Поддержать разработку']:
 ['GitHub · ExitEcho','Browse all apps','ExitEcho · 24 seconds','Support development']
function showHint(text){
 if(hint.textContent===text)return
 hint.textContent=text
 if(on&&innerWidth>960){
  hint.getAnimations().forEach(a=>a.cancel())
  hint.animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:195})
 }
}
for(const [i,key] of document.querySelectorAll('.key').entries()){
 key.onfocus=key.onpointerenter=()=>showHint(hints[i])
 key.onblur=key.onpointerleave=()=>showHint(original)
}
