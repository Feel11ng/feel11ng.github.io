// The light field follows the user's native scroll. No wheel or touch interception.
const $=q=>document.querySelector(q)
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const ru=document.documentElement.lang==='ru'
function field(canvas,img) {
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,
   powerPreference:'low-power',failIfMajorPerformanceCaveat:true})
 if(!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE)<img.naturalWidth)return
 const prog=gl.createProgram()
 function attach(type,source) {
  const sh=gl.createShader(type)
  gl.shaderSource(sh,source)
  gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(prog,sh)
  gl.deleteShader(sh)
 }
 attach(gl.VERTEX_SHADER,`
 attribute vec2 point;
 varying vec2 uv;
 void main(){ uv=point*vec2(.5,-.5)+.5;gl_Position=vec4(point,0.,1.); }`)
 attach(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec2 uv;
 uniform sampler2D sea;
 uniform float time;
 uniform vec4 pointer;
 uniform vec2 state;
 void main(){
   vec2 p=uv;
   float t=time;
   float y=uv.y;
   float x=uv.x;
   float depth=smoothstep(.15,.83,y);
   vec2 d=(uv-pointer.xy)*vec2(state.x,1.);
   float len=length(d);
   float lift=exp(-len*len*26.)*pointer.z;
   float pulse=sin(59.*len-pointer.w*7.)*exp(-abs(len-pointer.w*.32)*15.)*max(0.,1.-pointer.w);
   float roll=sin(8.*x+3.1*y+t*.51)*.021 + cos(16.*x-4.*y-t*.65)*.012;
   float drift=sin(4.5*y+3.*x-t*.35)*.012;
   p.y+=y*min(1.,(1.-y)*6.)*(roll+drift+.04*lift+.014*pulse);
   p.x+=sin(7.*y+t*.38+4.*x)*.013*depth*x*(1.-x)*4.;
   p+=(vec2(.5,.63)-p)*state.y*.21;
   p-=d*(.105*lift+.12*pulse);
   vec3 c=texture2D(sea,p).rgb;
   float sheen=pow(max(0.,sin(p.x*7.+p.y*4.-t*.71)),8.);
   c*=.93+sheen*.31+lift*.48+pulse*.45;
   c+=vec3(.02,.07,.2)*lift*depth;
   float grain=fract(52.982*fract(dot(floor(p*vec2(1440.,810.)),vec2(.06711056,.00583715))));
   float sparkle=pow(max(0.,cos(grain*62.+t*2.2+x*15.)),40.)*smoothstep(.85,1.,grain);
   c+=sparkle*c.g*vec3(.75,.92,1.)*(1.+lift*4.);
   c+=vec3(.02,.1,.33)*max(0.,pulse)*.65;
   gl_FragColor=vec4(c,1.);
 }`)
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('WebGL link failed')
 gl.useProgram(prog)
 const attr=gl.getAttribLocation(prog,'point')
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(attr)
 gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 const uniform=name=>gl.getUniformLocation(prog,name)
 const time=uniform('time'),point=uniform('pointer'),state=uniform('state')
 let aspect
 return {
  resize(w,h){
   const ratio=Math.min(devicePixelRatio,Math.sqrt(2190000/(w*h)),1.8)
   canvas.width=Math.round(w*ratio)
   canvas.height=Math.round(h*ratio)
   aspect=w/h
   gl.viewport(0,0,canvas.width,canvas.height)
  },
  draw(t,x,y,gain,pulse,s){
   gl.uniform1f(time,t)
   gl.uniform4f(point,x,y,gain,pulse)
   gl.uniform2f(state,aspect,s)
   gl.drawArrays(gl.TRIANGLES,0,3)
  }
 }
}
// The last frame of the demo window breaks into two streams, one per process.
function fragments(){
 const surface=document.createElement('canvas')
 surface.className='fragments'
 surface.setAttribute('aria-hidden','true')
 $('.display').append(surface)
 const ctx=surface.getContext('2d')
 if(!ctx)return ()=>{}
 const particles=[]
 let seed=1110
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<1250;i++){
  const a=rand(),row=i%2,side=rand(),t=rand()*Math.PI*2,r=rand()**.63
  const dx=side<.5?a-.5:(side<.75?-.5:.5)
  const dy=side>=.5?a-.5:(side<.25?-.5:.5)
  const sx=.5+.835*dx-.05*dy, sy=.51+.114*dx+.864*dy
  particles.push({sx,sy,ex:.13+rand()*(row?.23:.51),ey:row?.815:.605,
   dx:Math.cos(t)*r*.35,dy:Math.sin(t)*r*.52,delay:rand()*.28,
   size:.65+rand()**4*2.7})
 }
 let frame=0
 return reverse=>{
  cancelAnimationFrame(frame)
  const w=surface.width=Math.min(1450,surface.clientWidth*devicePixelRatio)
  const h=surface.height=Math.round(w*surface.clientHeight/surface.clientWidth)
  const scale=w/860
  const start=performance.now()
  ctx.globalCompositeOperation='lighter'
  function render(now){
   const u=clamp((now-start)/930),pos=reverse?1-u:u
   ctx.clearRect(0,0,w,h)
   ctx.globalAlpha=Math.min(1,Math.sin(pos*Math.PI)*1.8)*.89
   for(let j=0;j<particles.length;j++){
    const p=particles[j],q=smooth((pos-p.delay)/.72)
    const spread=4*q*(1-q)
    const x=(p.sx+(p.ex-p.sx)*q+spread*p.dx+.2)/1.4*w
    const y=(p.sy+(p.ey-p.sy)*q+spread*p.dy+.3)/1.6*h
    const size=p.size*scale
    if(j%250===0)ctx.fillStyle=['#3475ff','#5bb4ff','#ffffff','#144dff','#b3dcff'][j/250]
    ctx.fillRect(x,y,size*(1+spread*1.3),size)
   }
   if(u<1)frame=requestAnimationFrame(render)
   else ctx.clearRect(0,0,w,h)
  }
  frame=requestAnimationFrame(render)
 }
}


function direct(){
 const feature=$('.feature'), hero=$('.hero'), ocean=$('.ocean')
 const canvas=$('.ocean canvas'),img=$('.ocean img')
 const toggle=$('#motion'), dialog=$('dialog'),film=$('video')
 const intro=$('.intro'),glyphs=[...document.querySelectorAll('h1 svg>g>g')],controls=$('.controls')
 const tabs=[...document.querySelectorAll('.steps button')]
 const about=$('.stencil')
 let renderer,pending=false,visible=false,raf=0,scrollFrame=0,time=0,prev=0
 let progress=0,enabled=true,heroH,span,start,aboutTop,aboutSize,active=-1
 let x=.5,y=.5,gain=0,tx=.5,ty=.5,target=0,clicked=-5
 let slow=0,frames=0
 let burst
 const word=$('.intro .label')
 const symbol=$('.stencil')
 const bio=$('.bio')
 let paused=false
 try{paused=localStorage.getItem('feelven-motion')==='off'}catch{}
 function step(j){
  if(j===active)return
  if(enabled&&active>=0&&j+active===1&&feature.classList.contains('visible')){
   burst??=fragments()
   burst(j===0)
  }
  active=j
  feature.dataset.step=j
  tabs.forEach((b,k)=>b.setAttribute('aria-pressed',String(j===k)))
  $('.window').inert=j!==0
  $('.actual').inert=j!==2
  $('.residual').setAttribute('aria-hidden',String(j!==1))
 }
 function update(){
  scrollFrame=0
  const top=scrollY
  const scrub=document.body.classList.contains('scrub')
  const s=scrub?clamp((top-start)/span):0
  if(scrub)step(s<.31?0:s<.69?1:2)
  const aim=smooth(s/.27)
  feature.style.setProperty('--aim',aim)
  if(enabled){
   const entrance=smooth((top-start+innerHeight*.9)/(innerHeight*.8))
   $('.display').style.transform='translate3d(0,'+((1-entrance)*56)+'px,0) rotate('+((1-entrance)*-8)+'deg)'
  }else $('.display').removeAttribute('style')
  feature.classList.toggle('target',s>.245&&s<.31)
  if(enabled){
   const a=smooth((top-aboutTop+innerHeight)/(innerHeight+aboutSize))
   about.style.setProperty('--drift',(a-.5)*190+'px')
   const reveal=smooth((a-.055)/.43)
   symbol.style.transform='translate3d(0,'+((1-reveal)*75)+'px,0) rotate('+(-13+(1-reveal)*34)+'deg) scale('+(1-(1-reveal)*.5)+')'
   bio.style.transform='translate3d(0,'+((1-reveal)*85)+'px,0)'
   bio.style.opacity=.18+.82*reveal
  }else{
   about.removeAttribute('style')
   bio.removeAttribute('style')
  }
  const p=enabled?clamp(top/(heroH*.92)):0
  if(p===progress&&p!==0)return
  progress=p
  const leave=smooth((p-.08)/.65)
  const fold=smooth((p-.18)/.82)
  const hide=smooth(p/.24)
  controls.style.opacity=1-hide
  word.style.opacity=1-smooth(p/.24)
  intro.style.visibility=leave===1?'hidden':'visible'
  controls.style.visibility=hide===1?'hidden':'visible'
  intro.style.transform='translate3d(0,'+(-16*leave)+'vh,0) scale('+(1+.12*leave)+')'
  intro.style.opacity=1-leave
  glyphs.forEach((g,i)=>{
   const amount=smooth((p-.02-.027*i)/.52)
   const path=g.firstElementChild
   path.style.translate='0 '+(-amount*(32+5*i))+'px'
   path.style.opacity=1-amount
  })
  ocean.style.transform='translate3d(0,'+(fold*37)+'%,0) scale('+(1+fold*.3)+','+(1-.97*fold)+')'
  // Retain the nearly invisible layer until it leaves the viewport to avoid a GPU upload on reverse scroll.
  ocean.style.opacity=1-.99*smooth((p-.72)/.28)
 }
 function queue(){if(!scrollFrame)scrollFrame=requestAnimationFrame(update)}
 function resize(){
  const short=matchMedia('(max-width:780px)').matches?innerHeight<=710:innerHeight<600
  document.body.classList.toggle('scrub',enabled&&!short&&innerHeight<1650)
  heroH=hero.offsetHeight
  start=feature.offsetTop
  span=Math.max(1,feature.offsetHeight-$('.reel').offsetHeight)
  aboutTop=$('#studio').offsetTop
  aboutSize=$('#studio').offsetHeight
  renderer?.resize(ocean.clientWidth,ocean.clientHeight)
  update()
 }
 function animate(now){
  const dt=prev?(now-prev)/1000:0
  prev=now
  if(++frames>20&&dt>.041)slow++
  if(frames===85){
   if(slow>24){fallback();return}
   frames=slow=0
  }
  time+=Math.min(.055,dt)
  const ease=1-Math.exp(-dt*6.4)
  x+=(tx-x)*ease
  y+=(ty-y)*ease
  gain+=(target-gain)*ease
  renderer.draw(time,x,y,gain,Math.min(time-clicked,2),progress)
  if(!ocean.classList.contains('ready'))ocean.classList.add('ready')
  raf=requestAnimationFrame(animate)
 }
 function fallback(){
  cancelAnimationFrame(raf)
  raf=0
  renderer=null
  pending=true
  ocean.classList.remove('ready')
  ocean.classList.add('light')
 }
 function run(){
  const live=visible&&enabled&&!document.hidden&&!dialog.open
  ocean.classList.toggle('live',live)
  if(!live){
   cancelAnimationFrame(raf);raf=prev=0
   if(!enabled)ocean.classList.remove('ready')
   return
  }
  if(!pending){
   pending=true
   img.decode().then(()=>{
    renderer=field(canvas,img)
    if(!renderer){fallback();return}
    renderer.resize(ocean.clientWidth,ocean.clientHeight)
    run()
   }).catch(fallback)
  }
  if(renderer&&!raf)raf=requestAnimationFrame(animate)
 }
 function preference(){
  enabled=!motion.matches&&!paused
  document.documentElement.classList.toggle('still',!enabled)
  toggle.hidden=motion.matches
  toggle.setAttribute('aria-pressed',String(enabled))
  toggle.title=ru?(enabled?'Остановить анимацию':'Включить анимацию'):(enabled?'Pause motion':'Enable motion')
  resize();run()
 }
 toggle.onclick=()=>{
  paused=!paused
  try{localStorage.setItem('feelven-motion',paused?'off':'on')}catch{}
  preference()
 }
 $('.watch').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault()
  film.src=e.currentTarget.dataset.film
  dialog.showModal();run()
  film.play().catch(()=>{})
 }
 $('.dismiss').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.onclose=()=>{film.pause();film.removeAttribute('src');film.load();run()}
 function point(e){
  if(!enabled)return
  const r=ocean.getBoundingClientRect()
  tx=clamp((e.clientX-r.left)/r.width);ty=clamp((e.clientY-r.top)/r.height);target=1
  if(!renderer){
   img.style.translate=(tx-.5)*-2+'% '+(ty-.5)*-2+'%'
  }
 }
 hero.onpointermove=point
 hero.onpointerdown=e=>{point(e);clicked=time}
 hero.onpointerleave=()=>{target=0;img.style.removeProperty('translate')}
 canvas.addEventListener('webglcontextlost',fallback)
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.target===hero){visible=entry.isIntersecting;run()}
   else feature.classList.toggle('visible',entry.isIntersecting)
  }
 })
 observer.observe(hero);observer.observe(feature)
 document.querySelectorAll('[data-go]').forEach(button=>button.onclick=()=>{
  const j=Number(button.dataset.go)
  if(button.closest('.window'))tabs[j].focus({preventScroll:true})
  if(document.body.classList.contains('scrub')){
   scrollTo({top:start+span*[.015,.5,.98][j],behavior:'smooth'})
  }else step(j)
 })
 step(0)
 preference()
 motion.addEventListener('change',preference)
 addEventListener('resize',resize)
 addEventListener('scroll',queue,{passive:true})
 document.addEventListener('visibilitychange',run)
 document.fonts.ready.then(resize)
}
if($('.hero'))direct()

const cards=[...document.querySelectorAll('[data-repo]')]
if($('.filters')){
 const search=$('input'),platform=$('#platform'),category=$('#category')
 const norm=s=>s.toLowerCase().replace(/\s/g,'')
 function filter(){
  for(const card of cards){
   const d=card.dataset
   card.hidden=!norm(d.keywords).includes(norm(search.value))||
    (platform.value&&!d.platforms.split(',').includes(platform.value))||
    (category.value&&d.category!==category.value)
  }
  $('#empty').hidden=cards.some(c=>!c.hidden)
 }
 $('.filters').oninput=filter
 $('#empty button').onclick=()=>{search.value=platform.value=category.value='';filter();search.focus()}
 filter()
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
const view=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){view.unobserve(e.target);loadStats(e.target).catch(()=>{})}
},{rootMargin:'240px'})
cards.forEach(card=>view.observe(card))
