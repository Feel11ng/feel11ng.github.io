"""Run python build.py after editing apps.json, then commit the generated pages."""
import json,html
from pathlib import Path
base='https://feel11ng.github.io'
apps=json.loads(Path('apps.json').read_text(encoding='utf8'))
def save(file,content):
 p=Path(file);p.parent.mkdir(parents=True,exist_ok=True);p.write_text(content,encoding='utf8')
def icon(path):return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{path}"/></svg>'
arr=icon('M4 12h16m-7-7 7 7-7 7')
ext=icon('M5 19 19 5M6 5h13v13')
heart=icon('M12 21 3 12C-2 5 7 0 12 6C17 0 26 5 21 12Z')
globe=icon('M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20')
search=icon('M3 10a7 7 0 1 1 14 0 7 7 0 1 1-14 0M15 15l6 6')
logo='<img class="logo" src="/static/logo.svg" alt="Feelven Studio"><span class="suffix" aria-hidden="true">Studio</span>'
code=icon('M7 6 1 12l6 6M17 6l6 6-6 6M14 3 10 21')
grid=icon('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')
monitor=icon('M2 4h20v13H2zM12 17v4M8 21h8')
download=icon('M12 2V16M6 10l6 6 6-6M3 16v5h18v-5')
chevron=icon('M5 8l7 7 7-7')
copy_icon=icon('M8 8h13v13H8zM15 5V3H3v12h2')
tick=icon('M4 13l5 5L20 6')
zoom=icon('M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6')
share=icon('M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 13l6 5M9 11l6-5')
cursor=icon('M4 3l16 8-7 2-2 7zM13 13l7 7')
urls=[]
for i in [0,1]:
 l=lambda a,b:[a,b][i]
 lang=l('en','ru')
 root=l('/','/ru/')
 appslink=root+'apps/'
 support=root+'support/'
 appsname=l('Apps','Программы')
 dev=l('Support','Поддержать')
 home=l('Home','Главная')
 def card(a):
  link=html.escape(a['path'])+root[1:]
  name=html.escape(a['name'])
  platforms=' · '.join(a['platforms'])
  category=html.escape(a['category'][i])
  keywords=html.escape(' '.join(a['tags']+[name,category,platforms]))
  gh='https://github.com/'+a['repo']
  releases=gh+'/releases'
  choices=[(l('Overview','Обзор'),'/static/'+a['screen'][i])]
  if name=='ExitEcho':
   choices.extend([(l('Game mode','Игровой режим'),a['path']+'media/'+lang+'/game.png'),(l('Light theme','Светлая тема'),a['path']+'media/'+lang+'/light.png')])
  views=''.join(f'<button data-src="{src}" aria-pressed="{str(j==0).lower()}">{label}</button>' for j,(label,src) in enumerate(choices))
  install=a.get('installer')
  portable=a.get('portable')
  get=f'<a class="button install" href="{releases}/latest/download/{install}">{download}{l("Download x64","Скачать x64")}</a>' if install else ''
  alt=f'<a href="{releases}/latest/download/{portable}">{l("Portable ZIP","Без установки · ZIP")} {download}</a>' if portable else ''
  movie=f'<a href="{link}#tour" class="watch" data-film="{a["path"]}media/{lang}.mp4?v=2">{play} {l("Watch demo","Видео")} · 0:24</a>' if name=='ExitEcho' else ''
  note=f'<p class="safety">{l("Unsigned installer. Check the SHA-256 hash on","Установщик без цифровой подписи. Сверьте SHA‑256 на")} <a href="{releases}/latest">GitHub {ext}</a></p>' if install else ''
  return f"""<article class="listing" data-keywords="{keywords}" data-platforms="{','.join(a['platforms'])}" data-category="{category}" data-repo="{a['repo']}">
<div class="listing-art" aria-hidden="true"></div>
<div class="listing-text">
 <div class="platform">{platforms} <em>/</em> {category}</div>
 <h2><img src="/static/{a['icon']}" width="62" height="62" alt="">{name}</h2>
 <div class="versions"><small>{a['version']}</small><span></span><a class="stats" href="{releases}">{l('Releases','Релизы')} {ext}</a></div>
 <p>{html.escape(a['description'][i])}</p>
 <div class="actions">{get}<a href="{link}">{l('App details','О программе')}{arr}</a></div>
 {note}
</div>
<div class="showroom">
 <a class="preview" href="{link}#tour" aria-label="{l('Explore the interface','Посмотреть интерфейс')} · {name}"><img width="2120" height="1440" src="{choices[0][1]}" alt="{name} · {choices[0][0]}"></a>
 <div class="switches" role="group" aria-label="{l('Screenshots','Скриншоты')}">{views if len(choices)>1 else ''}</div>
</div>
<div class="resources">{movie}{alt}<a href="{releases}">{l('All versions','Все версии')} {ext}</a><a href="{gh}">{code}{l('Source code','Исходный код')}</a></div>
</article>"""

 def page(slug,title,desc,body):
  path=root+slug
  url=base+path
  urls.append(url)
  alt=l('/ru/','/')+slug
  schema={'@context':'https://schema.org','@type':'CollectionPage' if slug=='apps/' else ('WebPage' if slug else 'WebSite'),'url':url,'name':title if slug else 'Feelven Studio','inLanguage':lang,'description':desc,'publisher':{'@type':'Organization','name':'Feelven Studio','url':base+'/','logo':base+'/static/mark.svg','sameAs':['https://github.com/Feel11ng']}}
  if slug!='support/':schema['mainEntity']={'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':j+1,'name':a['name'],'url':base+a['path']+root[1:]} for j,a in enumerate(apps)]}
  def link(s,t):return f'<a href="{root+s}" '+('aria-current="page"' if slug==s else '')+'>'+t+'</a>'
  bundle='interior' if slug else 'home'
  tag=slug[:-1] if slug else 'studio'
  cover=tag+'-'+lang+'.png'
  locale=Path('static/locale.js').read_text(encoding='utf8')
  active=' aria-current="page"' if slug=='support/' else ''
  js=scripts+f'<script defer src="/static/{bundle}.js?v=2"></script>'
  save(path[1:]+'index.html',f"""<!doctype html>
<html lang="{lang}"><head>
<meta name="google-site-verification" content="9SL-gMPiESFPFKe8bsJ38tfBBQdpNjD-kuvklPh8fA0"><meta name="yandex-verification" content="8e091088b15c58bc">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><meta name="theme-color" content="#030405">
<link rel="canonical" href="{url}"><link rel="alternate" hreflang="en" href="{base}/{slug}"><link rel="alternate" hreflang="ru" href="{base}/ru/{slug}"><link rel="alternate" hreflang="x-default" href="{base}/{slug}">
<meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:url" content="{url}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{base}/static/{cover}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/static/mark.svg"><script>{locale}</script>{js}
<script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script><script defer src="/static/metrics.js?v=1"></script></head>
<body class="{l('en','ru')} {'interior' if slug else 'home'}"><header><nav><a href="{root}">{logo}</a><div class="links" id="navlinks">{link('apps/',appsname)}<a href="{root}#studio">{l('Studio','Студия')}</a><a href="https://github.com/Feel11ng">GitHub {ext}</a></div>
<a class="language" title="{l('Switch to Russian · Automatic language uses browser settings and IP country via GeoJS','Переключить на английский · Автовыбор по языку браузера и стране IP через GeoJS')}" href="{alt}" hreflang="{l('ru','en')}">{globe} {l('RU','EN')}</a>
<a class="donate" aria-label="{dev}" href="{support}"{active}>{heart}<span>{dev}</span></a><button type="button" class="menu" aria-label="{l('Menu','Меню')}" aria-controls="navlinks" aria-expanded="false">{icon('M3 8h18M3 16h18')}</button></nav></header>
<main>{body}</main>
<footer><a class="stamp" href="{root}" aria-label="{home}"><img width="40" height="40" src="/static/mark.svg" alt=""></a><span>{'Small footprint. Big impact.' if slug or i else 'Windows · Open source'}</span><a href="{appslink}">{appsname}</a><a href="{support}">{dev}</a><a href="https://github.com/Feel11ng">GitHub {ext}</a></footer>
</body></html>""")
 play=icon('M7 4 20 12 7 20Z')
 down=icon('M12 3v18m-7-7 7 7 7-7')
 a=next(x for x in apps if x['name']=='ExitEcho')
 product=a['path']+root[1:]
 repo='https://github.com/'+a['repo']
 scripts='<link rel="stylesheet" href="/static/showcase.css?v=2"><script defer src="/static/common.js?v=2"></script>'
 cinema=f'<dialog id="film" aria-label="ExitEcho"><button class="dismiss" aria-label="{l("Close","Закрыть")}">×</button><video width="1920" height="1080" controls playsinline preload="none"></video></dialog>'
 motion=f'<button id="motion" aria-pressed="true" aria-label="{l("Motion","Анимация")}"><i></i><i></i><i></i><i></i><i></i><span>{l("Motion","Анимация")}</span></button>'
 chips=[(1,code,l('Source','Код'),repo,'source'),(2,grid,appsname,appslink,'catalog'),(3,play,l('Demo','Демо'),product+'#tour','watch'),(1,heart,l('Support','Поддержка'),support,'fund')]
 def key(n,data):
  surface,sign,label,href,kind=data
  x,y=n%2*2-1,n//2*2-1
  X=50+(x*.927025+y*.375)/6.35*100
  Y=50+((-x*.375+y*.927025)*.775-.255)/6.35*100
  attrs='data-film="'+a['path']+'media/'+lang+'.mp4?v=2"' if kind=='watch' else ''
  desc=[l('ExitEcho source code','Исходный код ExitEcho'),appsname,l('Watch the ExitEcho demo','Демо ExitEcho'),dev][n]
  return f'<a class="key {kind}" {attrs} href="{href}" aria-label="{desc}" style="--x:{X:.4f}%;--y:{Y:.4f}%;--delay:{n*52}ms"><img src="/static/cap{surface}.webp" width="840" height="840" alt=""><span class="legend">{sign}<span>{label}</span></span></a>'
 keys=''.join(key(n,d) for n,d in enumerate(chips))

 exhibits=l([('Overview','See which processes keep running after you close a window and how much memory they use.'),('History','Look back at earlier alerts and check which processes you stopped or left running.'),('Game mode','Pause alerts while you play. You can review missed events in History when you’re done.')],[('Обзор','Узнайте, какие процессы остались после закрытия окна и сколько памяти они занимают.'),('История','Посмотрите, какие процессы вы завершили, а какие оставили работать в фоне.'),('Игровой режим','Приостановите уведомления во время игры. После матча все события можно найти в истории.')])
 tabs=''.join(f'<button type="button" aria-pressed="{str(j==0).lower()}" data-step="{j}" data-note="{t}"><span></span>{k}</button>' for j,(k,t) in enumerate(exhibits))
 screens=''.join(f'<img width="2120" height="1440" loading="lazy" src="{src}" alt="ExitEcho · {k}" aria-hidden="{str(j!=0).lower()}" style="--level:{j}">' for j,((k,t),src) in enumerate(zip(exhibits,['/static/'+a['screen'][i],a['path']+'media/'+lang+'/history.png',a['path']+'media/'+lang+'/game.png'])))
 page('',l('Feelven Studio — independent software · ExitEcho','Feelven Studio — независимая студия разработки · ExitEcho'),l('Lightweight apps by Feelven Studio. Try ExitEcho for Windows, watch the demo and explore the open source project on GitHub.','Лёгкие программы от Feelven Studio. Попробуйте ExitEcho для Windows, посмотрите демонстрацию и скачайте последнюю версию с GitHub.'),f"""
<section class="hero" aria-labelledby="name">
 <div class="frame scene">
  <div class="hero-copy">
   <div class="eyebrow"><i></i>{l('Independent software studio','Независимая студия разработки')}</div>
   <h1 id="name">{l('Small footprint.<br>Big impact','Меньше нагрузки.<br>Больше пользы')}<b>.</b></h1>
   <p>{l('Free, open-source tools for Windows.','Бесплатные утилиты для Windows с открытым кодом.')}</p>
   <div class="actions"><a class="button" href="{appslink}">{l('Browse apps','Все программы')}{arr}</a>
   <a class="jump" href="#exitecho">{l('Explore ExitEcho','Обзор ExitEcho')} {down}</a></div>
  </div>
  <div class="art" role="group" aria-label="{l('Shortcut keys','Клавиши быстрого доступа')}">
   <div class="pad">
    <img class="tray" src="/static/tray.webp" width="1620" height="1620" alt="" fetchpriority="high">
    {keys}
   </div>
  </div>
  <div class="utility"><a class="scroll" href="#exitecho"><span>{down}</span>{l('Scroll to explore','Листайте вниз')}</a>{motion}</div>
  <div class="drag-hint" aria-hidden="true">{cursor}<span>{l('Press a key to explore','Нажмите на клавишу')}</span></div>
 </div>
</section>

<section id="exitecho" data-repo="{a['repo']}" data-index="0">
 <div class="theatre">
  <div class="light"></div>
  <div class="frame product">
   <div class="shelf"><span class="eyebrow"><i></i>{l('Featured project','Проект студии')}</span><a href="{appslink}">{l('All apps','Все программы')} {arr}</a></div>
   <div class="pitch">
    <div class="platform"><img src="/static/{a['icon']}" alt="">Windows <span></span><small>{a['version']}</small></div>
    <h2>ExitEcho</h2>
    <p class="explanation" aria-live="polite">{exhibits[0][1]}</p>
    <div class="actions"><a class="button" href="{product}">{l('Explore ExitEcho','О программе')} {arr}</a>
    <a class="stats" href="https://github.com/{a['repo']}/releases">{l('Releases','Релизы')} {ext}</a></div>
   </div>
   <div class="stack"><a href="{product}#tour" aria-label="{l('Explore the interface','Посмотреть интерфейс ExitEcho')}">{screens}</a></div>
   <div class="tabs">{tabs}</div>
  </div>
 </div>
</section>
<section id="studio">
 <div class="frame founder">
  <div class="pass">
   <div class="lanyard"></div>
   <div class="badge" tabindex="0" role="group" aria-label="{l('Studio pass. Drag to swing it or use arrow keys.','Пропуск студии. Потяните мышью или нажимайте стрелки.')}">
    <div class="clip"></div>
    <div class="plastic">
     <div class="hole"></div>
     <div class="pass-head"><span>DEV / 01</span><span>{code}</span></div>
     <div class="holo"></div>
     <div class="pass-foot"><b>Studio</b><span>INDEPENDENT</span><i></i></div>
    </div>
   </div>
  </div>
  <div class="note"><div class="eyebrow"><i></i>{l('Studio','Студия')}</div>
   <h2>{l('It starts with<br>a small thing','Всё начинается<br>с мелочи')}<span>.</span></h2>
   <p>{l('“I closed the window. Why is the app still running?” That question became ExitEcho.','«Окно закрыто. Почему программа всё ещё работает?» С этого вопроса начался ExitEcho.')}</p>
   <div class="actions"><a href="{support}" class="button">{heart} {l('Support development','Поддержать разработку')}</a><a href="https://github.com/Feel11ng">GitHub {ext}</a></div>
  </div>
 </div>
</section>
{cinema}""")
 def select(key,alltext,items,symbol):
  return f'<div class="select">{symbol}<select id="{key}" aria-label="{alltext}"><option value="">{alltext}</option>'+''.join(f'<option>{html.escape(k)}</option>' for k in sorted(set(items)))+f'</select>{chevron}</div>'
 page('apps/',l('Apps · Feelven Studio — Windows tools','Программы · Feelven Studio — утилиты для Windows'),l('Search by name, platform or category. Get the latest ExitEcho installer or portable ZIP for Windows.','Найдите утилиту по названию, платформе или категории. Скачайте установщик ExitEcho для Windows или переносную ZIP-версию.'),f"""
<section class="frame catalog-page">
<div class="catalog-head">
 <div><div class="eyebrow"><i></i>{l('Open source','Открытый код')}</div><h1>{l('Apps','Программы')}<b>.</b></h1></div>
 <div class="filters" role="search">
 <label>{search}<input type="search" aria-label="{l('Find an app','Найти программу')}" placeholder="{l('Search apps','Поиск программ')}"></label>
 {select('platform',l('Platforms','Платформы'),[x for a in apps for x in a['platforms']],monitor)}
 {select('category',l('Categories','Категории'),[a['category'][i] for a in apps],grid)}
 </div>
</div>
<div class="listings">{''.join(map(card,apps))}</div>
<div id="empty" role="status" hidden>{search}<h2>{l('No apps found','Ничего не найдено')}</h2><p>{l('Try another name or remove a filter.','Попробуйте другое название или снимите фильтры.')}</p><button class="button">{l('Clear filters','Сбросить фильтры')}</button></div>
<div class="aside-row"><span>{l('Found a bug or have an idea?','Нашли ошибку или есть идея?')}</span><a href="{repo}/issues">{l('Discuss on GitHub','Обсудить на GitHub')}{ext}</a></div>
</section>{cinema}""")
 def pay(name,path,text,qr,region):
  return f"""<article class="pay {qr}">
  <div class="payment-body">
   <div class="eyebrow">{region}</div>
   <h2>{name}</h2>
   <p>{text}</p>
   <div class="actions"><a class="button" href="{path}" target="_blank" rel="noopener noreferrer">{l("Open","Открыть")} {name}{ext}</a>
   <button class="copy" data-copy="{path}" aria-label="{l('Copy link to','Скопировать ссылку на')} {name}" title="{l('Copy link','Скопировать ссылку')}">{copy_icon}{tick}</button></div>
  </div>
  <button class="qr" aria-label="{l('Enlarge QR code','Увеличить QR-код')} · {name}"><img width="220" height="220" src="/static/{qr}.svg" alt="QR · {name}"><span>{zoom} QR</span></button>
 </article>"""
 page('support/',l('Support development · Feelven Studio','Поддержать разработку · Feelven Studio'),l('Support independent software development via T-Bank or Lava.top, or help test ExitEcho on GitHub.','Помогите разработчику через Т-Банк или Lava.top, поделитесь приложением или отправьте отзыв о работе ExitEcho.'),f"""
<section class="frame support-page">
 <div class="thanks">
  <div class="invitation">
   <div class="eyebrow"><i></i>{l('Voluntary donations','Добровольная поддержка')}</div>
   <h1>{l('Support<br>development','Поддержать<br>разработку')}<b>.</b></h1>
   <p>{l('Donations help fund testing and updates. You choose the amount. ExitEcho stays free.','Донаты помогают тестировать программы и выпускать обновления. Сумму выбираете вы. ExitEcho остаётся бесплатной.')}</p>
  </div>
  <a class="gift" href="#ways" aria-label="{l('Choose a way to support','Выбрать способ поддержки')}"><img src="/static/cap3.webp" width="840" height="840" alt="">{heart}</a>
 </div>
 <div class="payments" id="ways">
 {pay(l('T-Bank','Т-Банк'),'https://t.tb.ru/pm_short/1ER5hCKfK1O',l('Transfer in rubles. Check the recipient before confirming.','Перевод в рублях. Перед отправкой проверьте получателя.'),'tbank',l('From Russia','Из России'))}
 {pay('Lava.top','https://app.lava.top/feel11ng',l('Open Donations. Available methods depend on your country.','Откройте «Донаты». Способы оплаты зависят от страны.'),'lava',l('International','Из других стран'))}
 </div>
 <div class="aside-row"><span>{l('Want to help in another way?','Как ещё помочь?')}</span>
 <button data-copy="{base}{product}">{share}{l('Share ExitEcho','Поделиться ExitEcho')}</button>
 <a href="{repo}/issues">{l('Report a bug','Сообщить об ошибке')}{ext}</a></div>
 <div class="toast" role="status"></div>
 <dialog id="qr-zoom"><button class="dismiss" aria-label="{l('Close','Закрыть')}">×</button><div class="qr-content"></div></dialog>
</section>""")

 urls.extend(base+a['path']+root[1:] for a in apps)
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc></url>' for u in urls)+'</urlset>')
save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
Path('.nojekyll').touch()
