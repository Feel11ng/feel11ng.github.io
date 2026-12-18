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
  save(path[1:]+'index.html',f"""<!doctype html>
<html lang="{lang}"><head>
<meta name="google-site-verification" content="9SL-gMPiESFPFKe8bsJ38tfBBQdpNjD-kuvklPh8fA0"><meta name="yandex-verification" content="8e091088b15c58bc">
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><meta name="theme-color" content="#030405">
<link rel="canonical" href="{url}"><link rel="alternate" hreflang="en" href="{base}/{slug}"><link rel="alternate" hreflang="ru" href="{base}/ru/{slug}"><link rel="alternate" hreflang="x-default" href="{base}/{slug}">
<meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:url" content="{url}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{base}/static/share.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/static/mark.svg"><link rel="stylesheet" href="/static/flow.css"><script defer src="/static/flow.js"></script>
<script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script></head>
<body class="{l('en','ru')} {'interior' if slug else 'home'}"><header><nav><a href="{root}">{logo}</a><div class="links">{link('apps/',appsname)}<a href="{root}#studio">{l('Studio','Студия')}</a><a href="https://github.com/Feel11ng">GitHub {ext}</a></div>
<a class="language" href="{alt}" hreflang="{l('ru','en')}">{globe} {l('RU','EN')}</a>
<a class="donate" href="{support}">{heart} {dev}</a></nav></header>
<main>{body}</main>
<footer><a href="{root}">{logo}</a><span>Small footprint. Big impact.</span><a href="{appslink}">{appsname}</a><a href="{support}">{dev}</a><a href="https://github.com/Feel11ng">GitHub {ext}</a></footer>
</body></html>""")
 play=icon('M7 4 20 12 7 20Z')
 down=icon('M12 3v18m-7-7 7 7 7-7')
 stage=['Window','Processes','ExitEcho'] if not i else ['Окно','Процессы','ExitEcho']
 captions=l([('Close the window.','Sometimes a click on × only hides the window. The app can keep running in the background.'),('Still running.','In this example, two processes are still using 89 MB of RAM. ExitEcho shows you exactly what stayed behind.'),('You decide.','Check memory usage, ignore an app or set a rule to close it. Nothing closes automatically by default.')],[('Закрыли окно.','Иногда крестик только скрывает окно. Сама программа продолжает работать в фоне.'),('Процессы остались.','В этом примере два процесса всё ещё занимают 89 МБ памяти. ExitEcho покажет, что осталось работать.'),('Решаете вы.','Проверьте расход памяти, добавьте программу в исключения или настройте правило. По умолчанию ExitEcho ничего не закрывает.')])
 a=next(x for x in apps if x['name']=='ExitEcho')
 product=a['path']+root[1:]
 scene=''.join(f'<div class="caption"><h2>{head}</h2><p>{line}</p></div>' for head,line in captions)
 tabs=''.join(f'<button data-go="{j}" aria-pressed="{str(j==0).lower()}"><span>0{j+1}</span> {text}</button>' for j,text in enumerate(stage))
 mark=Path('static/word.svg').read_text(encoding='utf8')
 page('',l('Feelven — Independent software studio · ExitEcho','Feelven — независимая студия разработки · ExitEcho'),l('Lightweight apps by Feelven. Explore ExitEcho for Windows, watch the demo and download releases from GitHub.','Каталог программ Feelven. Скачайте ExitEcho для Windows, посмотрите демонстрацию и узнайте, что нового в последней версии.'),f"""
<div class="overture"><section class="hero">
<div class="ocean" aria-hidden="true"><img fetchpriority="high" src="/static/sea.webp" alt=""><canvas></canvas></div>
<div class="intro">
<div class="label"><em></em>{studio}</div>
<h1 aria-label="Feelven">{mark}</h1>
<p>Small footprint. Big impact.</p>
<div class="actions"><a class="btn" href="{appslink}">{l('Browse apps','Все программы')}{arr}</a>
<a class="watch" href="{product}#tour" data-film="{a['path']}media/{lang}.mp4">{play} {l('Watch ExitEcho','Видео об ExitEcho')}</a></div>
</div>
<div class="controls"><a class="scroll" href="#exitecho">{down}<span>{l('Scroll to explore','Листайте вниз')}</span></a>
<button id="motion" hidden aria-pressed="true" aria-label="{l('Motion','Анимация')}"><i></i><i></i><i></i><i></i><i></i><span>{l('Motion','Анимация')}</span></button></div>
</section></div>
<div id="exitecho" class="feature" data-repo="{a['repo']}" data-step="0">
<section class="reel">
 <div class="featurebar"><a href="{product}"><img width="42" height="42" src="/static/{a['icon']}" alt="">ExitEcho <small>{a['version']}</small></a>
 <a class="stats" href="https://github.com/{a['repo']}/releases">{l('Releases','Релизы')} {ext}</a></div>
 <div class="demo">
  <div class="story"><div class="label">Windows <span>/</span> {l('System utilities','Системные утилиты')}</div>
  <div class="captions">{scene}</div>
  <a class="btn" href="{product}">{l('Explore ExitEcho','Открыть ExitEcho')}{arr}</a></div>
  <div class="display">
  <div class="halo"></div>
  <div class="window">
   <div class="bar"><span class="square"></span>DemoApp <button data-go="1" aria-label="{l('Close sample window','Закрыть окно примера')}">×</button></div>
   <div class="rings">{''.join(f'<i style="--j:{j}"></i>' for j in range(26))}</div>
   <svg class="cursor" viewBox="0 0 42 46" fill="white" stroke="black" stroke-width="2" aria-hidden="true"><path d="M5 3 35 27 21 28 15 42Z"/></svg>
  </div>
  <div class="residual">
    <div class="measure"><span>89</span> {l('MB','МБ')} <sup>RAM</sup></div>
    <div class="proc"><div class="square"></div>DemoApp.exe <b>61 {l('MB','МБ')}</b></div>
    <div class="proc"><div class="square"></div>Helper.exe <b>28 {l('MB','МБ')}</b></div>
    <div class="note">{l('Demo data','Демонстрационные данные')}</div>
  </div>
  <a class="actual" href="{product}#tour"><img width="2120" height="1440" loading="lazy" src="/static/{a['screen'][i]}" alt="{l('ExitEcho screenshots','Скриншоты ExitEcho')}"></a>
  </div>
 </div>
 <div class="steps">{tabs}</div>
</section></div>
<section id="studio" class="about">
<div class="aboutinner"><div class="stencil" aria-hidden="true"></div>
<div class="bio"><div class="label"><em></em>{l('Behind Feelven','Кто за этим стоит')}</div>
<h2>{l('Hi, I’m Feel11ng.','Привет, я Feel11ng.')}</h2>
<p>{l('I built ExitEcho because I was tired of opening Task Manager to check whether an app had really closed.','Я сделал ExitEcho, потому что устал открывать диспетчер задач, чтобы проверить, действительно ли закрылась программа.')}</p>
<p>{l('Feelven is where I share the tools I build for myself. I want them to run well even on the oldest computer in the house.','В Feelven я собираю инструменты, которыми пользуюсь сам. Хочу, чтобы они хорошо работали даже на самом старом компьютере в доме.')}</p>
<div class="actions"><a class="btn" href="{support}">{heart}{l('Support my work','Поддержать разработку')}</a><a href="https://github.com/Feel11ng">GitHub {ext}</a></div>
</div></div></section>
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
