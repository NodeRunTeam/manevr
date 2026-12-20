
var DM=document.createElement('div');document.createElement('div').appendChild(DM);var $=function(i){return document.getElementById(i)||DM},R=function(n){return n.toLocaleString('ru-RU')+' ₽'};
var CAR=['Полный теоретический курс (18:00–20:00)','Полное сопровождение на экзаменах','Удобное время (вечерние группы / выходного дня)','Поддержка администрации 24/7','Рассрочка 3, 6, 12 месяцев'],
MOTO=['Полный теоретический курс','Мотопарк: Yamaha YBR 125, Suzuki Bandit 250','Поддержка администрации 24/7','Рассрочка 3, 6 и 12 месяцев'],
TH=['Полный теоретический курс','Полное сопровождение на экзаменах','Поддержка администрации 24/7','Рассрочка 3, 6, 12 месяцев'];
var P=[
{t:'B · Механика',c:CAR,i:5,box:'Механика',v:[['1 занятие',19200,1,'900 ₽'],['10 занятий',40000,10,'800 ₽'],['15 занятий',36000,15,'800 ₽'],['20 занятий',42000,20,'800 ₽'],['38 — полный курс',61200,38]]},
{t:'B · Автомат',c:CAR,i:0,box:'Автомат',v:[['1 занятие',19500,1,'1 000 ₽'],['10 занятий',33000,10,'900 ₽'],['15 занятий',40500,15,'900 ₽'],['20 занятий',48000,20,'900 ₽'],['36 — полный курс',72000,36]]},
{t:'A · A1',c:MOTO,i:7,box:'',v:[['1 занятие',1000,1,'700 ₽'],['10 занятий',28000,10],['18 занятий',36000,18]]},
{t:'C · D и комбо',c:TH,i:3,box:'',v:[['C (теория)',18000,0],['D (теория)',18000,0],['A + B',26000,0],['B + C',26000,0],['A + C',26000,0],['C + D',26000,0]]}];
var tp=0,vp=1,imgs=['assets/b9983a7bb9.webp','assets/4b76d85b55.webp','assets/67169e08cf.webp','assets/69685a20df.webp','assets/f6fd26b8c5.webp','assets/d45e26fd28.webp','assets/8ad7d57847.webp'];
function draw(){var g=P[tp],v=g.v[vp],n=v[2];
$('tabs').innerHTML=P.map(function(x,i){return '<button class="tab'+(i==tp?' on':'')+'" data-t="'+i+'">'+x.t+'</button>'}).join('');
$('pills').innerHTML=g.v.map(function(x,i){return '<button class="tab'+(i==vp?' on':'')+'" data-v="'+i+'">'+x[0]+'</button>'}).join('');
var th=g.c.slice(0,4).map(function(x){return '<div class="it">'+x+'</div>'}).join('');
$('left').innerHTML='<div class="box"><h3>Теория</h3><div class="g2">'+th+'</div></div>'+(n?'<div class="box"><h3>Практика</h3><div class="g2"><div>'+['Занятия на автодроме с инструктором','Индивидуальный график вождения','Выбор удобного времени','Практика — в пакете, без скрытых доплат'].map(function(x){return '<div class="it" style="margin-bottom:10px">'+x+'</div>'}).join('')+'</div><div class="big"><div><b>'+n+' '+(n==1?'занятие':n<5?'занятия':'занятий')+'</b><br>практического вождения'+(v[3]?'<br><small>'+v[3]+' за занятие</small>':'')+'</div><img src="'+('assets/v/'+(g.i==5?'golf-mt':g.i==0?'skoda-at':'moto')+'.webp')+'" alt=""></div></div></div>':'<div class="box"><h3>Практика</h3><div class="it">Вождение оплачивается отдельным пакетом — от 1 занятия</div></div>');
$('cond').innerHTML='<ul>'+g.c.map(function(x){return '<li>'+x+'</li>'}).join('')+(n?'<li>'+n+' уроков вождения на автодроме</li>':'')+'</ul>';
$('price').innerHTML=R(v[1]);$('kpp').parentNode.style.display='';if(g.box)$('kpp').value=g.box;else $('kpp').selectedIndex=0}
document.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.t!=null){tp=+b.dataset.t;vp=Math.min(1,P[tp].v.length-1);draw();history.replaceState(null,'','#'+PM[tp]);crumbs()}if(b.dataset.v!=null){vp=+b.dataset.v;draw()}});
$('f').addEventListener('submit',function(e){e.preventDefault();var d=new FormData(e.target),g=P[tp],v=g.v[vp];
/* TODO: отправить на свой сервер/CRM; пока — открываем диалог ВК и показываем подтверждение */
$('ok').style.display='block';e.target.reset()});
var H=document.documentElement,FS=[1.15,1.3,1.5],LH=[1.5,1.8,2.2],LS=['0','.06em','.12em'],FF=['Arial,sans-serif','Verdana,sans-serif','Tahoma,sans-serif','"Times New Roman",serif','Georgia,serif'],
CS=[['#fff','#000'],['#000','#fff'],['#9dd1ff','#063462'],['#f7f3d6','#4d4b43'],['#3b2716','#a9e44d']],
VG=[['fs','Размер шрифта',['А','А','А']],['lh','Межстрочный интервал',['Обычный','Полуторный','Двойной']],['ls','Кернинг (расстояние между буквами)',['Обычный','Средний','Большой']],['ff','Шрифт',['Arial','Verdana','Tahoma','Times New Roman','Georgia']],['cs','Цветовая схема',['Чёрный на белом','Белый на чёрном','Синий на голубом','Коричневый на бежевом','Зелёный на коричневом']]],
st={on:0,fs:0,lh:0,ls:0,ff:0,cs:0};
try{var sv=JSON.parse(localStorage.getItem('vi')||'null');if(sv)st=sv}catch(e){}
function vapply(){var r=H.style,k=['--z','--lh','--ls','--ff','--bg','--card','--ink','--mut','--line'];H.classList.toggle('vi',!!st.on);
if(st.on){var c=CS[st.cs];r.setProperty('--z',FS[st.fs]);r.setProperty('--lh',LH[st.lh]);r.setProperty('--ls',LS[st.ls]);r.setProperty('--ff',FF[st.ff]);r.setProperty('--bg',c[0]);r.setProperty('--card',c[0]);r.setProperty('--ink',c[1]);r.setProperty('--mut',c[1]);r.setProperty('--line',c[1])}else k.forEach(function(p){r.removeProperty(p)});
$('vp').innerHTML='<div class="in">'+VG.map(function(g){return '<div class="vg"><b>'+g[1]+':</b>'+g[2].map(function(n,i){var s=g[0]=='cs'?' style="background:'+CS[i][0]+';color:'+CS[i][1]+';border-color:'+CS[i][1]+'"':g[0]=='fs'?' style="font-size:'+(12+i*4)+'px"':'';return '<button type="button" data-g="'+g[0]+'" data-i="'+i+'" class="'+(st[g[0]]==i?'on':'')+'"'+s+' title="'+n+'" aria-pressed="'+(st[g[0]]==i)+'">'+(g[0]=='cs'?'Аа':n)+'</button>'}).join('')+'</div>'}).join('')+'<div class="vg"><button type="button" data-x="reset">Сбросить настройки</button><button type="button" data-x="off">Обычная версия сайта</button></div></div>';
try{localStorage.setItem('vi',JSON.stringify(st))}catch(e){}}
$('vp').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.g)st[b.dataset.g]=+b.dataset.i;else if(b.dataset.x=='reset')st={on:1,fs:0,lh:0,ls:0,ff:0,cs:0};else st.on=0;vapply()});
$('lv').onclick=function(){st.on=st.on?0:1;vapply()};vapply();
var PM=["programs-b-mt", "programs-b-at", "programs-a", "programs-cd"];function crumbs(){if($('tabs')!==DM){document.title='Обучение: '+P[tp].t+' — автошкола Маневр Плюс';route()}}
function rep(id,n,h){$(id).innerHTML=new Array(n+1).join(h)}
rep('tm',8,'<div class="card"><div class="pi">Фото</div><b class="ph">[ФИО инструктора]</b><br>[Автомобиль, коробка]<br>Стаж: [ ] лет</div>');
rep('bl',3,'<div class="card"><div class="pi">Обложка</div><b>[Заголовок статьи]</b><p>[Короткое описание]</p></div>');
document.querySelectorAll('.call').forEach(function(b){b.onclick=function(){$('dlg').showModal()}});
$('df').onsubmit=function(e){e.preventDefault();$('df').innerHTML='<h3>Спасибо!</h3><p>Перезвоним в течение 15 минут.</p><button type="button" class="btn k" onclick="this.closest(\'dialog\').close()">Закрыть</button>'};
document.querySelectorAll('.dd').forEach(function(d){d.addEventListener('click',function(){d.classList.add('shut');if(document.activeElement)document.activeElement.blur()});d.addEventListener('mouseleave',function(){d.classList.remove('shut')})});
$('bg').onclick=function(){$('mn').classList.toggle('open')};
function route(e){var h=location.hash.slice(1),i=PM.indexOf(h),p=location.pathname.split('/').pop()||'index.html',sb=$('svbody'),id=h;
if($('tabs')!==DM&&i>=0&&i!=tp){tp=i;vp=Math.min(1,P[tp].v.length-1);draw()}
if(sb!==DM){if(id.indexOf('sveden-')!=0||$(id)===DM)id='sveden-common';sb.querySelectorAll('section').forEach(function(s){s.classList.toggle('on',s.id==id)});var al=document.querySelector('#svnav a[href$="#'+id+'"]');if(al)document.title=al.textContent+' — сведения об образовательной организации, Маневр Плюс'}
$('mn').classList.remove('open');
document.querySelectorAll('.mn a:not(.mlg):not(.mcall),#svnav a').forEach(function(a){var f=a.getAttribute('href').split('#')[0],ha=a.hash.slice(1);a.classList.toggle('on',f==p&&(!ha||ha==(sb!==DM?id:h)))});
if(e&&e.type=='hashchange'&&(i>=0||sb!==DM)){var t=$(i>=0?'programs':'sveden');if(t!==DM)t.scrollIntoView()}}
var q={},qt=0;
var VEH={gm:['golf-mt','Volkswagen Golf · механика'],sa:['skoda-at','Škoda · автомат'],mo:['moto','Мотоцикл · категория A'],kz:['kamaz','КАМАЗ · категория C','p']},HK={'c:b':'gm','c:a':'mo','c:cd':'kz','x:0':'gm','x:1':'sa'};
function qv(k){var e=$('qv');if(e===DM||e.dataset.k==k)return;e.dataset.k=k;var v=VEH[k];e.innerHTML='<img class="'+(v[2]||'')+'" src="assets/v/'+v[0]+'.webp" alt="'+v[1]+'"><span>'+v[1]+'</span>'}
function sk(){return q.c=='b'?(q.x=='1'?'sa':'gm'):q.c=='a'?'mo':q.c=='cd'?'kz':''}
function qc(){clearInterval(qt);if(q.c){qv(sk());return}var o=['gm','mo','kz','sa'],i=0;qv(o[0]);qt=setInterval(function(){i=(i+1)%o.length;qv(o[i])},2600)}
function qs(n,t){return '<div class="qp"><i class="on"></i><i class="'+(n>1?'on':'')+'"></i><i class="'+(n>2?'on':'')+'"></i></div><small class="qs">Шаг '+n+' из 3</small><h3>'+t+'</h3>'}
function qb(a){return '<div class="qb v">'+a.map(function(x){return '<button type="button" data-q="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'}
var QI='<ul class="qi"><li>Сопровождение на экзаменах</li><li>Рассрочка на 3, 6 или 12 месяцев</li><li>Вечерние группы</li><li>Поддержка 24/7</li></ul>',QB='<div class="qk"><button type="button" data-q="back">← Назад</button></div>';
function qr(a){var h='',p;
if(!a)q={};else if(a=='back'){if(q.n!=null)delete q.n;else if(q.x!=null)delete q.x;else delete q.c}
else{p=a.split(':');if(p[0]=='c')q={};q[p[0]]=p[1]}
var g=q.c=='b'?+q.x:q.c=='a'?2:3;
if(!q.c)h=qs(1,'Какая категория вас интересует?')+qb([['c:b','B — легковой автомобиль'],['c:a','A — мотоцикл'],['c:cd','C / D — грузовой, автобус']]);
else if(q.x==null){
if(q.c=='b')h=qs(2,'Какая коробка передач?')+qb([['x:0','Механика'],['x:1','Автомат']])+QB;
else if(q.c=='a')h=qs(2,'Есть ли у вас опыт езды на мотоцикле?')+qb([['x:new','Нет, начинаю с нуля'],['x:exp','Да, уже езжу']])+QB;
else h=qs(2,'Какая программа вас интересует?')+qb(P[3].v.map(function(v,k){return['x:'+k,v[0]+' — '+R(v[1])]}))+QB}
else if(q.n==null){
if(q.c=='cd')h=qs(3,'Когда планируете начать?')+qb([['n:0','В ближайшие дни'],['n:1','В течение месяца'],['n:2','Пока выбираю']])+QB;
else h=qs(3,'Сколько занятий вождения вам нужно?')+'<div class="qb v">'+P[g].v.map(function(v,k){var rec=q.c=='a'&&((q.x=='new'&&v[2]==18)||(q.x=='exp'&&v[2]==10));return '<button type="button" class="pk" data-q="n:'+k+'"><b>'+v[0]+'</b><span>'+R(v[1])+(v[3]?'<small>'+v[3]+' за занятие</small>':'')+'</span>'+(rec?'<em>рекомендуем</em>':'')+'</button>'}).join('')+'</div>'+QB}
else{var v=P[g].v[q.c=='cd'?+q.x:+q.n];
h='<div class="qp"><i class="on"></i><i class="on"></i><i class="on"></i></div><small class="qs">Готово</small><h3>Вам подойдёт</h3><p class="qres"><b>'+P[g].t+' · '+v[0]+'</b><br><span class="qpr">'+R(v[1])+'</span>'+(v[3]?' <small>('+v[3]+' за занятие)</small>':'')+'</p><div class="qb"><a class="btn" href="programs.html#'+PM[g]+'">Смотреть программу</a><button type="button" data-q="">Пройти заново</button></div>'}
if($('qq')===DM)$('qz').innerHTML='<div id="qq"></div><div class="qv" id="qv"></div>'+QI;
$('qq').innerHTML=h;qc()}
$('qz').addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b.dataset.q!=null)qr(b.dataset.q)});
$('qz').addEventListener('mouseover',function(e){var b=e.target.closest('button'),d=b&&b.dataset.q,k=d&&HK[d];if(k&&(d[0]=='c'||q.c=='b')){clearInterval(qt);qv(k)}});
$('qz').addEventListener('mouseout',function(e){if(e.target.closest('button'))qc()});
qr('');

$('gl').innerHTML=imgs.slice(0,6).map(function(s){return '<img src="'+s+'" alt="Фото автошколы «Маневр Плюс»" loading="lazy">'}).join('');
rep('tm2',4,'<div class="card"><div class="pi">Фото</div><b class="ph">[ФИО инструктора]</b><br>[Автомобиль, стаж]</div>');
rep('rv2l',3,'<div class="card">★★★★★<p>[Текст отзыва выпускника]</p><b>Имя Ф.</b></div>');
$('f2').onsubmit=function(e){e.preventDefault();$('f2').innerHTML='<h3 style="font-size:22px">Спасибо!</h3><p>Перезвоним в течение 15 минут.</p>'};
window.addEventListener('hashchange',route);draw();route();

/* ===== v2: анимации ===== */
(function(){var d=document,rm=matchMedia('(prefers-reduced-motion:reduce)').matches,hdr=d.querySelector('header'),pr=$('prog'),car=d.querySelector('.car');
function hd(){if(hdr&&!hdr.classList.contains('hc'))d.documentElement.style.setProperty('--hdr',hdr.offsetHeight+'px')}
function sc(){var y=scrollY,h=d.documentElement.scrollHeight-innerHeight;
if(hdr){var was=hdr.classList.contains('hc'),c=y>60;hdr.classList.toggle('hc',c);if(was&&!c)setTimeout(hd,560)}
if(pr!==DM)pr.style.width=(h>0?y/h*100:0)+'%'}
hd();sc();addEventListener('scroll',sc,{passive:true});addEventListener('resize',hd);addEventListener('load',hd);
d.querySelectorAll('details').forEach(function(el){var s=el.querySelector('summary'),an;
s.addEventListener('click',function(e){e.preventDefault();if(an)an.cancel();el.style.overflow='hidden';var a=el.offsetHeight,op=el.open,b;
if(op){el.open=false;b=el.offsetHeight;el.open=true}else{el.open=true;b=el.offsetHeight}
an=el.animate({height:[a+'px',b+'px']},{duration:380,easing:'cubic-bezier(.2,.7,.2,1)'});
an.onfinish=an.oncancel=function(){an=null;el.style.overflow='';el.open=!op}})});

var lw=0;function mq(f){if(!f&&lw==innerWidth)return;lw=innerWidth;d.querySelectorAll('.band .w').forEach(function(w){if(!w._s)w._s=w.innerHTML;w.style.animation='none';w.innerHTML=w._s;var k=w.children.length,sw=Math.max(w.scrollWidth-40,1),n=Math.ceil(innerWidth/sw)+1;w.innerHTML=new Array(n+1).join(w._s);var dist=w.children[k].offsetLeft-w.children[0].offsetLeft;w.style.setProperty('--mw',dist+'px');w.style.animation='mq2 '+(dist/55)+'s linear infinite'})}
mq(1);addEventListener('resize',function(){mq()});if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){mq(1)});
d.querySelectorAll('.stat b').forEach(function(b){var t=b.textContent.trim();if(!/^\d+$/.test(t))return;var n=+t,e=b.querySelector('em')||b,done=0;e.textContent='0';
new IntersectionObserver(function(es,o){if(!es[0].isIntersecting||done)return;done=1;o.disconnect();var s=performance.now();(function f(x){var k=Math.min((x-s)/1200,1);e.textContent=Math.round(n*k);if(k<1)requestAnimationFrame(f)})(s)}).observe(b)});
if(!('IntersectionObserver' in window))return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -5% 0px'});
d.querySelectorAll('main h1,main h2,.card,.box,.it,.big,.ins,.ask,details,.gl img,.pp .card').forEach(function(e){
if(e.closest('.h2,.panel,#left,#qz,dialog,#vp'))return;e.classList.add('rv');e.style.setProperty('--d',([].indexOf.call(e.parentNode.children,e)%5*.09)+'s');io.observe(e)})})();

/* ===== окно при уходе со страницы ===== */
(function(){var m=$('exd');if(m===DM||!m.showModal)return;var t0=Date.now(),D=864e5;
function set(n){try{localStorage.setItem('xd',Date.now()+n*D)}catch(e){}}
function ok(){try{if(sessionStorage.getItem('xs'))return 0;if(Date.now()<(+localStorage.getItem('xd')||0))return 0}catch(e){}return 1}
function show(){if(!ok()||Date.now()-t0<5000||document.querySelector('dialog[open]'))return;try{sessionStorage.setItem('xs','1')}catch(e){}m.showModal()}
function hide(){set(3);m.close()}
m.querySelector('.xc').onclick=hide;m.addEventListener('cancel',function(){set(3)});
m.addEventListener('click',function(e){var r=m.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()});
$('xf').addEventListener('submit',function(e){e.preventDefault();set(14);$('xf').innerHTML='<h3>Спасибо!</h3><p>Перезвоним в течение 15 минут.</p><button type="button" class="btn k" onclick="this.closest(\'dialog\').close()">Закрыть</button>'});
document.addEventListener('mouseout',function(e){if(!e.relatedTarget&&e.clientY<=0)show()});
var ly=scrollY,lt=Date.now(),touch=matchMedia('(hover:none)').matches;
addEventListener('scroll',function(){var y=scrollY,n=Date.now();if(touch&&ly>600&&(ly-y)/Math.max(n-lt,1)>1.6)show();ly=y;lt=n},{passive:true});
})();

document.querySelectorAll('.eye-m').forEach(function(b){b.onclick=function(){$('lv').click()}});

/* ===== cookie ===== */
(function(){var b=$('ck');if(b===DM)return;try{if(localStorage.getItem('ck'))return}catch(e){}
setTimeout(function(){b.classList.add('show')},1200);
$('ckb').onclick=function(){b.classList.remove('show');try{localStorage.setItem('ck','1')}catch(e){}}})();

/* ===== отзывы из data/reviews.json ===== */
(function(){var a=$('rvx'),h=$('rvh');if(a===DM&&h===DM)return;
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function st(n){var s='';for(var i=1;i<=5;i++)s+='<i class="'+(i<=Math.round(n)?'on':'')+'">★</i>';return '<span class="stars" role="img" aria-label="Оценка '+n+' из 5">'+s+'</span>'}
function fd(s){var d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})}
function card(r){var t=r.text||'';return '<article class="rvc"><div class="rvh"><span class="av">'+esc((r.name||'У').trim().charAt(0).toUpperCase())+'</span><div><b>'+esc(r.name||'Ученик')+'</b><small>'+fd(r.date)+'</small></div>'+st(r.rating||5)+'</div><p>'+esc(t)+'</p>'+(t.length>330?'<button type="button" class="rvm">Читать полностью</button>':'')+(r.reply?'<div class="rvr"><b>Ответ автошколы</b><p>'+esc(r.reply)+'</p></div>':'')+'</article>'}
var YM='https://yandex.ru/maps/org/manevr_plyus/186314052862/';
fetch('data/reviews.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(d){
if(!d||!d.reviews||!d.reviews.length)return;
var sum='<div class="rvs">'+(d.rating?'<div class="rn">'+String(d.rating).replace('.',',')+'</div>':'')+'<div class="rt">'+(d.rating?st(d.rating):'')+'<b>Отзывы на Яндекс Картах</b><small>'+(d.count?'Оценок: '+d.count+'. ':'')+(d.updated?'Обновлено '+fd(d.updated)+'.':'')+'</small></div><div class="rvf"><a class="btn" href="'+YM+'reviews/" target="_blank" rel="noopener">Оставить отзыв</a></div></div>';
function bind(el){el.onclick=function(e){var b=e.target.closest('.rvm');if(!b)return;var c=b.closest('.rvc');c.classList.toggle('open');b.textContent=c.classList.contains('open')?'Свернуть':'Читать полностью'}}
if(a!==DM){a.innerHTML=sum+'<div class="rvg">'+d.reviews.map(card).join('')+'</div><p class="rvsrc">Отзывы опубликованы на Яндекс Картах, показаны с указанием источника.</p>';bind(a)}
if(h!==DM){h.innerHTML=sum+'<div class="rvg">'+d.reviews.slice(0,3).map(card).join('')+'</div><p><a class="btn" href="reviews.html">Все отзывы</a></p>';bind(h)}
}).catch(function(){})})();
/* сведения: раскрывающийся список разделов на телефоне */
(function(){var t=$('svt'),n=$('svnav');if(t===DM||n===DM)return;
function lab(){var a=n.querySelector('a.on'),b=t.querySelector('b');if(b)b.textContent=a?a.textContent:'Основные сведения'}
function shut(){n.classList.remove('open');t.setAttribute('aria-expanded','false')}
t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false')});
n.addEventListener('click',function(e){if(e.target.closest('a')){shut();setTimeout(lab,0)}});
window.addEventListener('hashchange',function(){setTimeout(lab,0)});lab()})();

