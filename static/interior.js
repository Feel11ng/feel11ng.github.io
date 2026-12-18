'use strict'
const search=$('.filters input')
if(search){
 const os=$('#platform'), category=$('#category')
 const items=[...document.querySelectorAll('.listing')]
 const compact=s=>s.toLowerCase().replace(/\s+/g,'')
 function filter(){
  const q=compact(search.value)
  for(const field of [os,category])field.parentNode.classList.toggle('enabled',Boolean(field.value))
  for(const el of items){
   const data=el.dataset
   el.hidden=!compact(data.keywords).includes(q)||(os.value&&!data.platforms.includes(os.value))||
    (category.value&&data.category!==category.value)
  }
  $('#empty').hidden=items.some(el=>!el.hidden)
 }
 search.oninput=filter
 os.onchange=category.onchange=filter
 window.addEventListener('pageshow',filter)
 $('#empty button').onclick=()=>{
  search.value=os.value=category.value=''
  filter()
  search.focus()
 }
 for(const item of items){
  const shot=item.querySelector('.preview img'),choices=item.querySelectorAll('.switches button')
  let pending=null
  for(const choice of choices)choice.onclick=async()=>{
   pending=choice
   const image=new Image()
   image.src=choice.dataset.src
   try{await image.decode()}catch{return}
   if(pending!==choice||shot.src===image.src)return
   for(const btn of choices)btn.setAttribute('aria-pressed',btn===choice)
   shot.src=image.src
   shot.alt=item.querySelector('h2').textContent.trim()+' · '+choice.textContent
   if(!mode.matches){
    shot.getAnimations().forEach(a=>a.cancel())
    shot.animate([{opacity:.32,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
   }
  }
 }
}
const zoom=$('#qr-zoom')
if(zoom){
 const toast=$('.toast'), ru=html.lang==='ru'
 let timer
 for(const button of document.querySelectorAll('.qr'))button.onclick=()=>{
  const pay=button.closest('.pay')
  const title=pay.querySelector('h2').cloneNode(true)
  const code=button.querySelector('img').cloneNode(true)
  const link=pay.querySelector('a').cloneNode(true)
  zoom.querySelector('.qr-content').replaceChildren(title,code,link)
  zoom.setAttribute('aria-label','QR · '+title.textContent)
  zoom.showModal()
 }
 for(const button of document.querySelectorAll('[data-copy]'))button.onclick=async()=>{
  const text=button.dataset.copy
  let copied=false
  try{await navigator.clipboard.writeText(text); copied=true}catch{
   const field=document.createElement('textarea')
   field.value=text
   field.style.cssText='position:fixed;top:0;opacity:0'
   document.body.append(field)
   field.select()
   try{copied=document.execCommand('copy')}catch{}
   field.remove()
   button.focus({preventScroll:true})
  }
  if(!copied){window.prompt(ru?'Скопируйте ссылку':'Copy link',text);return}
  clearTimeout(timer)
  document.querySelector('.copied')?.classList.remove('copied')
  button.classList.add('copied')
  toast.textContent=ru?'Ссылка скопирована':'Link copied'
  toast.classList.add('shown')
  timer=setTimeout(()=>{toast.classList.remove('shown');button.classList.remove('copied')},1900)
 }
}
