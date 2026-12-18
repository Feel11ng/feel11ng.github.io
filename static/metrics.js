// Shared by the studio and product pages. No third-party analytics before opt-in.
(() => {
  const id = 115197152, key = 'feelven:metrics:v1'
  const ru = document.documentElement.lang === 'ru'
  const text = (en, russian) => ru ? russian : en
  const get = () => { try { return localStorage.getItem(key) } catch { return null } }
  const campaign = new URLSearchParams()
  for (const [k,v] of new URLSearchParams(location.search)) {
    if (/^utm_(source|medium|campaign|content|term)$/.test(k) && /^[a-z0-9._-]{1,80}$/i.test(v)) campaign.set(k,v)
  }
  const decorated = new Map()
  let choice = get(), started = false
  // Keep the campaign through navigation before the visitor makes a choice.
  if (!choice && campaign.has('utm_source')) {
    for (const a of document.links) {
      const url = new URL(a.href)
      if (url.origin !== location.origin || url.pathname === location.pathname ||
          !url.pathname.endsWith('/') || url.searchParams.has('utm_source')) continue
      campaign.forEach((v,k) => url.searchParams.set(k,v))
      decorated.set(a,a.href)
      a.href = url.href
    }
  }
  const host = document.createElement('div')
  document.body.append(host)
  const root = host.attachShadow({mode:'open'})
  root.innerHTML = `<style>
    :host{display:block;color-scheme:dark;font:13px/1.45 system-ui,sans-serif}
    section{position:fixed;z-index:9999;bottom:max(14px,env(safe-area-inset-bottom));right:14px;
      width:min(354px,100vw - 28px);box-sizing:border-box;padding:16px;background:#111318;color:#fff;
      border:1px solid #41434b;border-radius:16px;box-shadow:0 6px 36px #0005;text-align:left}
    p{margin:0 0 12px;color:#d4d6dc}a{color:inherit}nav{display:flex;gap:8px}
    button{font:inherit;cursor:pointer;background:#272a31;color:white;border:1px solid #4a4e58;border-radius:10px;flex:1;min-height:40px}
    button:hover,button:focus-visible{background:#fff;color:#111}
    @media(max-height:430px){section{max-height:46vh;overflow:auto}}
  </style><section hidden role="region" aria-label="${text('Analytics','Аналитика')}">
    <p>${text('May we use Yandex Metrica cookies to see where visits and download clicks come from?','Разрешить cookies Яндекс Метрики, чтобы узнать, откуда приходят посетители и как часто нажимают «Скачать»?')}
    <a target="_blank" rel="noopener noreferrer" href="https://yandex.ru/legal/confidential/${ru?'':'?lang=en'}">${text('Privacy','Конфиденциальность')}</a></p>
    <nav><button value="no">${text('Decline','Отказаться')}</button><button value="yes">${text('Allow','Разрешить')}</button></nav>
  </section>`
  const panel = root.querySelector('section')
  const settings = document.createElement('button')
  settings.type = 'button'
  settings.textContent = text('Cookie settings','Настройки cookies')
  settings.style.cssText = 'background:none;border:0;color:inherit;font:inherit;cursor:pointer;text-decoration:underline;padding:8px'
  settings.style.display = 'block'
  settings.style.margin = '0 auto 14px'
  settings.style.fontSize = '13px'
  document.querySelector('footer').after(settings)
  settings.onclick = () => { panel.hidden = false; root.querySelector('button').focus() }
  function start() {
    if (started || location.hostname !== 'feel11ng.github.io') return
    started = true
    const ym = window.ym = window.ym || function(){ (ym.a = ym.a || []).push(arguments) }
    ym.l = Date.now()
    const url = new URL(location.pathname, location.origin)
    url.search = campaign.toString()
    let referrer = ''
    if (document.referrer) referrer = new URL(document.referrer).origin
    ym(id,'init',{url:url.href,referrer,webvisor:false,clickmap:false,trackLinks:false,accurateTrackBounce:true})
    const tag = document.createElement('script')
    tag.async = true
    tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id
    document.head.append(tag)
  }
  function apply(value) {
    if (value) { decorated.forEach((href,a) => a.href = href); decorated.clear() }
    choice = value
    panel.hidden = !!choice
    if (choice === 'yes') start()
    else if (started) {
      window.ym(id,'destruct')
      location.reload()
    }
  }
  root.querySelector('nav').onclick = e => {
    if (!e.target.value) return
    try { localStorage.setItem(key,e.target.value) } catch {}
    apply(e.target.value)
  }
  addEventListener('storage', e => { if (e.key === key || e.key === null) apply(get()) })
  function track(e) {
    if (!started || choice !== 'yes' || (e.type === 'auxclick' && e.button !== 1)) return
    const a = e.target.closest('a[href]')
    if (!a || a.origin !== 'https://github.com' || !/^\/Feel11ng\/ExitEcho\/releases(?:\/|$)/i.test(a.pathname)) return
    const ext = a.pathname.match(/\/download\/.*\.(exe|zip)$/i)
    window.ym(id,'reachGoal',ext ? 'download_'+ext[1].toLowerCase() : 'release_page')
  }
  for (const event of ['click','auxclick']) document.addEventListener(event,track,true)
  apply(choice)
})()
