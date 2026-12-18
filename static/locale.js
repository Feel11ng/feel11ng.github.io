// A direct Russian URL always wins. The site root also accepts ?lang=en or ?lang=ru.
(()=>{
 const key='feelven:language',visit=key+':visit'
 function store(lang){
  try{localStorage.setItem(key,lang)}catch{}
  try{sessionStorage.setItem(visit,lang)}catch{}
 }
 let active=true
 document.addEventListener('click',event=>{
  const link=event.target.closest('a.language')
  if(!link)return
  active=false
  const to=link.hreflang
  store(to)
  const target=new URL(link.href)
  target.search=location.search
  target.searchParams.delete('lang')
  target.hash=location.hash
  try{if(localStorage.getItem(key)!==to)target.searchParams.set('lang',to)}
  catch{target.searchParams.set('lang',to)}
  link.href=target.href
 },true)
 if(location.pathname!=='/')return
 const url=new URL(location.href)
 function russian(){
  if(!active)return
  active=false
  url.pathname='/ru/'
  location.replace(url.href)
 }
 const explicit=url.searchParams.get('lang')
 let choice
 if(['ru','en'].includes(explicit)){choice=explicit;store(choice)}
 try{choice=choice||localStorage.getItem(key)||sessionStorage.getItem(visit)}catch{}
 if(choice==='en')return
 if(choice==='ru'||/^ru(-|$)/i.test(navigator.language))return russian()
 // Skip the country lookup on repeat visits, on non-HTTP previews and after interaction.
 if(location.protocol!=='https:'&&location.hostname!=='127.0.0.1'&&location.hostname!=='localhost')return
 const cancel=()=>{active=false}
 for(const type of ['pointerdown','keydown','wheel','touchstart','pagehide'])
  addEventListener(type,cancel,{once:true,passive:true})
 const fallback=()=>/^ru(-|$)/i.test((navigator.languages||[]).find(x=>/^(ru|en)(-|$)/i.test(x))||'')
 function resolve(ru){
  if(!active)return
  try{sessionStorage.setItem(visit,ru?'ru':'en')}catch{}
  if(ru)russian()
 }
 if(!window.fetch||!window.AbortController)return resolve(fallback())
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),1050)
 fetch('https://get.geojs.io/v1/ip/country',{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal})
  .then(r=>r.ok?r.text():'').then(country=>resolve(country.trim()==='RU'||fallback()))
  .catch(()=>resolve(fallback())).finally(()=>clearTimeout(timer))
})()
