'use strict'
const $=q=>document.querySelector(q)
const html=document.documentElement
const mode=matchMedia('(prefers-reduced-motion: reduce)')
const menu=$('.menu'), navlinks=$('#navlinks')
function toggleMenu(open){
 menu.setAttribute('aria-expanded',open)
 navlinks.classList.toggle('open',open)
}
menu.onclick=e=>{
 const open=!navlinks.classList.contains('open')
 toggleMenu(open)
 if(open&&e.detail===0)navlinks.querySelector('a').focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&navlinks.classList.contains('open')){toggleMenu(false);menu.focus()}
})
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('nav'))toggleMenu(false)})
for(const modal of document.querySelectorAll('dialog')){
 modal.querySelector('.dismiss').onclick=()=>modal.close()
 modal.onclick=e=>{if(e.target===modal)modal.close()}
}
const film=$('#film'),movie=$('#film video')
if(film){
 for(const link of document.querySelectorAll('[data-film]')){
  link.onclick=e=>{
   if(!film.showModal||e.ctrlKey||e.metaKey||e.shiftKey)return
   e.preventDefault()
   movie.src=link.dataset.film
   film.showModal()
   movie.play().catch(()=>{})
  }
 }
 film.onclose=()=>{
  movie.pause()
  movie.removeAttribute('src')
  movie.load()
 }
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


const statsObserver=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  statsObserver.unobserve(entry.target)
  loadStats(entry.target).catch(()=>{}) // Offline visitors retain the static release link.
 }
})
for(const el of document.querySelectorAll('[data-repo]'))statsObserver.observe(el)
