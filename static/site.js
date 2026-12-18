const $=q=>document.querySelector(q)
const art=$('.art'), motion=matchMedia('(prefers-reduced-motion: reduce)')
if(art){
 new IntersectionObserver(([entry])=>art.classList.toggle('play',entry.isIntersecting)).observe(art)
 $('.hero').onpointermove=e=>{
  if(motion.matches||e.pointerType!=='mouse')return
  const box=art.getBoundingClientRect()
  art.style.setProperty('--x',((e.clientX-box.left)/box.width-.5)*10+'px')
  art.style.setProperty('--y',((e.clientY-box.top)/box.height-.5)*18+'px')
 }
 $('.hero').onpointerleave=()=>art.removeAttribute('style')
}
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
