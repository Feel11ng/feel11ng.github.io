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
logo='<img class="logo" src="/static/logo.svg" alt="Feelven">'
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
 studio=l('Independent software studio','Независимая студия разработки')
 copy=l('I build lightweight tools for everyday tasks. Each one solves a specific problem and keeps your computer free for the work that matters.','Я создаю лёгкие программы для повседневных задач. Каждая решает одну конкретную проблему и бережно расходует ресурсы компьютера.')
 def card(a):
  link=html.escape(a['path'])+root[1:]
  name=html.escape(a['name'])
  platforms=' · '.join(a['platforms'])
  category=html.escape(a['category'][i])
  keywords=html.escape(' '.join(a['tags']+[name,category,platforms]))
  return f"""<article data-keywords="{keywords}" data-platforms="{','.join(a['platforms'])}" data-category="{category}" data-repo="{a['repo']}">
<div class="body"><div class="meta">{platforms} <span>/</span> {category}</div>
<h3><img src="/static/{a['icon']}" alt="">{name}<small>{a['version']}</small></h3>
<p>{html.escape(a['description'][i])}</p>
<div class="more"><a class="btn" href="{link}">{l('Explore','О программе')} {arr}</a>
<a class="stats" href="https://github.com/{a['repo']}/releases">{l('Releases','Релизы')} {ext}</a></div></div>
<a class="shot" href="{link}" aria-label="{name}"><img src="/static/{a['screen'][i]}" alt="{name}"></a></article>"""
 def page(slug,title,desc,body):
  path=root+slug
  url=base+path
  urls.append(url)
  alt=l('/ru/','/')+slug
  schema={'@context':'https://schema.org','@type':'CollectionPage' if slug=='apps/' else ('WebPage' if slug else 'WebSite'),'url':url,'name':title if slug else 'Feelven','inLanguage':lang,'description':desc,'publisher':{'@type':'Organization','name':'Feelven','url':base+'/','logo':base+'/static/mark.svg','sameAs':['https://github.com/Feel11ng']}}
  if slug!='support/':schema['mainEntity']={'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':j+1,'name':a['name'],'url':base+a['path']+root[1:]} for j,a in enumerate(apps)]}
  def link(s,t):return f'<a href="{root+s}" '+('aria-current="page"' if slug==s else '')+'>'+t+'</a>'
  scripts='<link rel="stylesheet" href="/static/flow.css"><script defer src="/static/flow.js"></script>' if slug else '<link rel="stylesheet" href="/static/studio.css?v=1"><script defer src="/static/metal.js?v=1"></script><script defer src="/static/studio.js?v=2"></script>'
  cover='share.png' if slug else 'cover-'+lang+'.png'
  locale=Path('static/locale.js').read_text(encoding='utf8')
  tail='' if slug else f'<div class="bigword" aria-hidden="true">{mark}</div>'
  save(path[1:]+'index.html',f"""<!doctype html>
<html lang="{lang}"><head>
<meta name="google-site-verification" content="9SL-gMPiESFPFKe8bsJ38tfBBQdpNjD-kuvklPh8fA0"><meta name="yandex-verification" content="8e091088b15c58bc">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><meta name="theme-color" content="#030405">
<link rel="canonical" href="{url}"><link rel="alternate" hreflang="en" href="{base}/{slug}"><link rel="alternate" hreflang="ru" href="{base}/ru/{slug}"><link rel="alternate" hreflang="x-default" href="{base}/{slug}">
<meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:url" content="{url}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{base}/static/{cover}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/static/mark.svg"><script>{locale}</script>{scripts}
<script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script></head>
<body class="{l('en','ru')} {'interior' if slug else 'home'}"><header><nav><a href="{root}">{logo}</a><div class="links">{link('apps/',appsname)}<a href="{root}#studio">{l('Studio','Студия')}</a><a href="https://github.com/Feel11ng">GitHub {ext}</a></div>
<a class="language" title="{l('Switch to Russian · Automatic language uses browser settings and IP country via GeoJS','Переключить на английский · Автовыбор по языку браузера и стране IP через GeoJS')}" href="{alt}" hreflang="{l('ru','en')}">{globe} {l('RU','EN')}</a>
<a class="donate" href="{support}">{heart} {dev}</a></nav></header>
<main>{body}</main>
<footer>{tail}<a href="{root}">{logo}</a><span>Small footprint. Big impact.</span><a href="{appslink}">{appsname}</a><a href="{support}">{dev}</a><a href="https://github.com/Feel11ng">GitHub {ext}</a></footer>
</body></html>""")
 play=icon('M7 4 20 12 7 20Z')
 down=icon('M12 3v18m-7-7 7 7 7-7')
 prev=icon('M20 12H4m7-7-7 7 7 7')
 move=icon('M8 5H4v4M16 5h4v4m0 6v4h-4M8 19H4v-4')
 a=next(x for x in apps if x['name']=='ExitEcho')
 product=a['path']+root[1:]
 mark=Path('static/word.svg').read_text(encoding='utf8')
 forms=l(['Knot','Pulse','Orbit'],['Узел','Импульс','Орбита'])
 exhibits=l([('Overview','See which processes keep running after you close a window and how much memory they use.'),('History','Look back at earlier alerts and check which processes you stopped or left running.'),('Game mode','Pause alerts while you play. You can review missed events in History when you’re done.')],[('Обзор','Узнайте, какие процессы остались после закрытия окна и сколько памяти они занимают.'),('История','Посмотрите, какие процессы вы завершили, а какие оставили работать в фоне.'),('Игровой режим','Приостановите уведомления во время игры. После матча все события можно найти в истории.')])
 tabs=''.join(f'<button type="button" aria-pressed="{str(j==0).lower()}" data-step="{j}" data-note="{t}"><span></span>{k}</button>' for j,(k,t) in enumerate(exhibits))
 screens=''.join(f'<img width="2120" height="1440" loading="lazy" src="{src}" alt="ExitEcho · {k}" aria-hidden="{str(j!=0).lower()}" style="--level:{j}">' for j,((k,t),src) in enumerate(zip(exhibits,['/static/'+a['screen'][i],a['path']+'media/'+lang+'/history.png',a['path']+'media/'+lang+'/game.png'])))
 page('',l('Feelven Studio — independent software · ExitEcho','Feelven Studio — независимая студия разработки · ExitEcho'),l('Lightweight apps by Feelven Studio. Try ExitEcho for Windows, watch the demo and explore the open source project on GitHub.','Лёгкие программы от Feelven Studio. Попробуйте ExitEcho для Windows, посмотрите демонстрацию и скачайте последнюю версию с GitHub.'),f"""
<section class="hero" aria-labelledby="name">
 <div class="frame scene">
  <div class="hero-copy">
   <div class="eyebrow"><i></i>{studio}</div>
   <h1 id="name" aria-label="Feelven Studio">{mark}</h1>
   <p class="slogan">Small footprint. <strong>Big impact.</strong></p>
   <div class="actions"><a class="button" href="#exitecho">{l('Explore the work','К проектам')} {down}</a>
   <a class="watch" href="{product}#tour" data-film="{a['path']}media/{lang}.mp4"><span>{play}</span>{l('Watch ExitEcho','Видео об ExitEcho')}</a></div>
  </div>
  <div class="art">
   <div class="wash"></div>
   <div id="sculpture" data-form="0" role="group" aria-label="{l('Interactive 3D object. Drag or use arrow keys.','Трёхмерная фигура. Вращайте мышью или клавишами со стрелками.')}">
    <img class="poster" fetchpriority="high" src="/static/study-0.webp" alt="">
    <canvas tabindex="0" aria-label="{l('Rotate object','Вращать фигуру')}"></canvas>
   </div>
  </div>
  <div class="tuner">
   <button id="prevObject" aria-label="{l('Previous sculpture','Предыдущая фигура')}">{prev}</button>
   <span class="object-name" aria-live="polite" data-names="{'|'.join(forms)}"><b>01</b><span>{forms[0]}</span></span>
   <button id="nextObject" aria-label="{l('Next sculpture','Следующая фигура')}">{arr}</button>
  </div>
  <div class="utility"><a class="scroll" href="#exitecho"><span>{down}</span>{l('Scroll to explore','Листайте вниз')}</a>
   <button id="motion" aria-pressed="true" aria-label="{l('Motion','Анимация')}"><i></i><i></i><i></i><i></i><i></i><span>{l('Motion','Анимация')}</span></button></div>
  <div class="drag-hint" aria-hidden="true">{move}{l('Drag to rotate','Потяните, чтобы вращать')}</div>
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
     <div class="pass-head"><img src="/static/word.svg" alt=""> <span>STUDIO</span></div>
     <div class="holo"></div>
     <div class="pass-foot"><b>Feel11ng</b><span>DEVELOPER</span><i></i></div>
    </div>
   </div>
  </div>
  <div class="note"><div class="eyebrow"><i></i>{l('Behind Feelven','О студии')}</div>
   <h2>{l('Hi, I’m','Привет, я')}<br>Feel11ng<span>.</span></h2>
   <p>{l('I started ExitEcho because I kept opening Task Manager to check if an app had really closed. I wanted that answer as soon as I closed the window.','Я то и дело открывал диспетчер задач, чтобы проверить, закрылась ли программа. Хотелось узнать это сразу после нажатия на крестик. Так появился ExitEcho.')}</p>
   <p>{l('Feelven is my independent software studio. I build small tools for everyday problems and make them lightweight enough for the oldest PC in the house.','Feelven — моя студия. Здесь я собираю программы, которыми пользуюсь сам. Хочу, чтобы они хорошо работали даже на самом старом компьютере в доме.')}</p>
   <div class="actions"><a href="{support}" class="button">{heart} {l('Support the studio','Поддержать студию')}</a><a href="https://github.com/Feel11ng">GitHub {ext}</a></div>
  </div>
 </div>
</section>
<dialog aria-label="ExitEcho"><button class="dismiss" aria-label="{l('Close','Закрыть')}">×</button><video controls playsinline preload="none"></video></dialog>""")

 def select(key,alltext,items):return f'<select id="{key}" aria-label="{alltext}"><option value="">{alltext}</option>'+''.join(f'<option>{html.escape(k)}</option>' for k in sorted(set(items)))+'</select>'
 page('apps/',l('Apps by Feelven — Software catalog','Программы Feelven — каталог'),l('Filter Feelven software by platform or category. Find ExitEcho for Windows and the latest GitHub releases.','Выберите платформу и категорию в каталоге Feelven. Найдите ExitEcho для Windows, инструкции и свежие релизы GitHub.'),f"""
<div class="banner" aria-hidden="true"></div><section class="sub"><div class="label"><em></em>Feelven / {l('Catalog','Каталог')}</div><h1>{l('All apps','Программы')}<b>.</b></h1>
<div class="filters"><label>{search}<input type="search" aria-label="{l('Search','Поиск')}" placeholder="{l('Search apps','Поиск программ')}"></label>
{select('platform',l('All platforms','Все платформы'),[x for a in apps for x in a['platforms']])}
{select('category',l('All categories','Все категории'),[a['category'][i] for a in apps])}</div>
<div class="cards">{''.join(map(card,apps))}</div><div id="empty" role="status" hidden><p>{l('No apps found. Try a different name or filter.','Ничего не найдено. Попробуйте другое название или категорию.')}</p><button class="btn">{l('Clear filters','Сбросить фильтры')}</button></div></section>""")
 def pay(name,path,text,qr):
  return f'<article class="pay"><h2>{name}</h2><p>{text}</p><img src="/static/{qr}.svg" alt="QR · {name}"><a class="btn" href="{path}">{l("Open","Открыть")} {name} {ext}</a></article>'
 page('support/',l('Support Feelven — Independent software','Поддержать Feelven — помощь разработчику'),l('Support independent software development at Feelven through T-Bank or Lava.top.','Добровольная поддержка разработки Feelven через Т-Банк или Lava.top.'),f"""
<div class="banner" aria-hidden="true"></div><section class="sub"><div class="label"><em></em>Feelven / {l('Support','Поддержка')}</div><h1>{l('Support Feelven','Поддержать Feelven')}<b>.</b></h1><p>{l('Donations help me test on more computers and release updates. Choose any amount on the payment page. ExitEcho stays free.','Поддержка помогает мне тестировать программы на разных компьютерах и выпускать обновления. Сумму вы выбираете сами. ExitEcho остаётся бесплатной.')}</p>
<div class="payments">{pay(l('T-Bank','Т-Банк'),'https://t.tb.ru/pm_short/1ER5hCKfK1O',l('For transfers in Russia. Check the recipient before confirming.','Для переводов в России. Перед подтверждением проверьте получателя.'),'tbank')}
{pay('Lava.top','https://app.lava.top/feel11ng',l('Open the Donations tab. Payment methods vary by country.','Откройте вкладку «Донаты». Способы оплаты зависят от страны.'),'lava')}</div>
<p>{l('You can also help by sharing an app or reporting a bug on GitHub.','Ещё можно рассказать о программе друзьям или сообщить об ошибке на GitHub.')}</p></section>""")
 urls.extend(base+a['path']+root[1:] for a in apps)
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc></url>' for u in urls)+'</urlset>')
save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
Path('.nojekyll').touch()
