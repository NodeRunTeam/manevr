(function(){
var B=window.BOOT,root=document.getElementById('app'),ed=null,cur=null,cover='';
function q(s,r){return(r||document).querySelector(s)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function api(a,body,form){var o={method:body?'POST':'GET',headers:{'X-CSRF':B.csrf}};
 if(body){if(form)o.body=body;else{o.body=JSON.stringify(body);o.headers['Content-Type']='application/json'}}
 return fetch('api.php?a='+a,o).then(function(r){if(r.status===401&&B.state==='app'){location.reload()}return r.json().catch(function(){return{error:'Сервер вернул не JSON. Проверьте версию PHP и права на файлы (кнопка «Проверка»).'}})})}
function toast(t,bad){var d=document.createElement('div');d.className='toast'+(bad?' bad':'');d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},4500)}

/* ---------- вход и первая настройка ---------- */
function authView(){var s=B.state==='setup';
 root.innerHTML='<form class="auth" id="af"><h1>'+(s?'Первая настройка':'Вход в админку')+'</h1>'
 +(s?'<p class="hint">Код установки лежит в файле <code>admin/data/setup.txt</code>. Откройте его через файловый менеджер хостинга.</p><label>Код установки<input name="code" required autocomplete="off"></label>':'')
 +'<label>'+(s?'Придумайте пароль (от 10 символов)':'Пароль')+'<input type="password" name="password" required minlength="'+(s?10:1)+'" autocomplete="'+(s?'new-password':'current-password')+'"></label>'
 +'<button class="pri">'+(s?'Создать и войти':'Войти')+'</button><p class="err" id="ae"></p></form>';
 q('#af').onsubmit=function(e){e.preventDefault();var f=e.target,b={password:f.password.value};if(s)b.code=f.code.value;
  api(s?'setup':'login',b).then(function(r){if(r.ok)location.reload();else q('#ae').textContent=r.error||'Ошибка'})}}

/* ---------- русский интерфейс Editor.js ---------- */
var RU={messages:{ui:{blockTunes:{toggler:{'Click to tune':'Настроить','or drag to move':'или перетащить'}},inlineToolbar:{converter:{'Convert to':'Преобразовать в'}},toolbar:{toolbox:{Add:'Добавить'}},popover:{Filter:'Поиск','Nothing found':'Ничего не найдено'}},
 toolNames:{Text:'Текст',Heading:'Заголовок',List:'Список',Quote:'Цитата',Image:'Картинка',Table:'Таблица',Delimiter:'Разделитель',Marker:'Маркер',Bold:'Жирный',Italic:'Курсив',InlineCode:'Код',Link:'Ссылка','Ordered List':'Нумерованный','Unordered List':'Маркированный'},
 tools:{link:{'Add a link':'Вставьте ссылку'},stub:{'The block can not be displayed correctly.':'Блок не удаётся показать'},image:{'Select an Image':'Выберите картинку','With border':'С рамкой','Stretch image':'На всю ширину','With background':'С фоном'},table:{'Add column to left':'Столбец слева','Add column to right':'Столбец справа','Delete column':'Удалить столбец','Add row above':'Строка выше','Add row below':'Строка ниже','Delete row':'Удалить строку','With headings':'С заголовками','Without headings':'Без заголовков'}},
 blockTunes:{delete:{Delete:'Удалить','Click to delete':'Нажмите ещё раз'},moveUp:{'Move up':'Вверх'},moveDown:{'Move down':'Вниз'}}}};

function initEditor(data){if(ed&&ed.destroy){try{ed.destroy()}catch(e){}}
 ed=new EditorJS({holder:'editor',data:data||{blocks:[]},placeholder:'Начните писать статью или нажмите «+» слева, чтобы добавить блок',i18n:RU,
 tools:{header:{class:Header,inlineToolbar:true,config:{levels:[2,3,4],defaultLevel:2,placeholder:'Заголовок'}},list:{class:List,inlineToolbar:true},
 quote:{class:Quote,inlineToolbar:true,config:{quotePlaceholder:'Цитата',captionPlaceholder:'Автор'}},
 image:{class:ImageTool,config:{endpoints:{byFile:'api.php?a=upload'},field:'image',additionalRequestHeaders:{'X-CSRF':B.csrf},captionPlaceholder:'Описание картинки (подпись и alt для поиска)',buttonContent:'Выбрать картинку',features:{border:false,background:false,stretch:false}}},
 table:{class:Table,inlineToolbar:true},delimiter:Delimiter,marker:Marker,inlineCode:InlineCode}})}

/* ---------- каркас ---------- */
function appView(){
 root.innerHTML='<div class="top"><b>Админка блога · Маневр Плюс</b><a href="../blog.html" target="_blank">Блог на сайте</a><button id="bEnv">Проверка</button><button id="bRb">Пересобрать все</button><button id="bOut">Выйти</button></div>'
 +'<div class="lay"><aside><button class="pri" id="bNew">+ Новая статья</button><ul id="list"></ul></aside><div id="ed"><div class="card empty">Выберите статью слева или создайте новую.</div></div></div>';
 q('#bNew').onclick=function(){openPost('')};
 q('#bOut').onclick=function(){api('logout',{}).then(function(){location.reload()})};
 q('#bRb').onclick=function(){if(!confirm('Пересоздать страницы всех опубликованных статей (подтянутся новая шапка и подвал сайта)?'))return;api('rebuild',{}).then(function(r){toast(r.ok?'Готово: страницы пересобраны'+(r.warn?'. '+r.warn:''):r.error,!r.ok)})};
 q('#bEnv').onclick=envView;loadList()}
function loadList(sel){api('list').then(function(r){var ul=q('#list');ul.innerHTML='';
 if(!(r.posts||[]).length)ul.innerHTML='<li><small>Статей пока нет</small></li>';
 (r.posts||[]).forEach(function(p){var li=document.createElement('li');if(p.slug===(sel||cur))li.className='on';
  li.innerHTML='<b>'+esc(p.title)+'</b><span class="badge'+(p.status==='published'?' pub':'')+'">'+(p.status==='published'?'Опубликовано':'Черновик')+'</span><small>'+esc(p.date)+'</small>';
  li.onclick=function(){openPost(p.slug)};ul.appendChild(li)})})}

/* ---------- редактирование ---------- */
function openPost(slug){(slug?api('get&slug='+encodeURIComponent(slug)):Promise.resolve({post:{}})).then(function(r){
 if(r.error){toast(r.error,true);return}var p=r.post||{};cur=p.slug||'';cover=p.cover||'';
 q('#ed').innerHTML='<div class="card"><label>Заголовок<input id="fT" maxlength="120" value="'+esc(p.title)+'"></label>'
 +'<div class="row"><label>Адрес статьи <small>(необязательно, создаётся из заголовка)</small><input id="fS" value="'+esc(p.slug)+'" placeholder="naprimer-kak-sdat-ekzamen"></label><label>Дата публикации<input type="date" id="fD" value="'+esc(p.date||new Date().toISOString().slice(0,10))+'"></label></div>'
 +'<label>Описание для поиска и соцсетей <small id="cnt"></small><textarea id="fDesc" rows="2" maxlength="300">'+esc(p.description)+'</textarea></label>'
 +'<div class="row"><div><label>Обложка</label><div id="cv"></div><button type="button" id="bCv">Загрузить обложку</button> <button type="button" id="bCvX" class="ghost">Убрать</button><input type="file" id="fCv" accept="image/*" hidden></div><label>Описание обложки (alt)<input id="fCa" value="'+esc(p.cover_alt)+'"></label></div></div>'
 +'<div class="card"><div id="editor"></div></div>'
 +'<div class="bar"><button class="pri" id="bPub">Опубликовать</button><button id="bDr">Сохранить черновик</button><a class="btn" id="bView" target="_blank" hidden>Открыть на сайте</a><button class="danger" id="bDel" hidden>Удалить</button></div>';
 showCover();var d=q('#fDesc'),c=function(){q('#cnt').textContent=d.value.length+' / 160 знаков'};d.oninput=c;c();
 q('#bCv').onclick=function(){q('#fCv').click()};q('#bCvX').onclick=function(){cover='';showCover()};
 q('#fCv').onchange=function(){var f=this.files[0];if(!f)return;var fd=new FormData();fd.append('image',f);api('upload',fd,true).then(function(u){if(u.success){cover=u.file.url;showCover()}else toast(u.message||'Ошибка загрузки',true)})};
 q('#bPub').onclick=function(){save('published')};q('#bDr').onclick=function(){save('draft')};
 q('#bDel').onclick=function(){if(confirm('Удалить статью «'+p.title+'» навсегда?'))api('delete',{slug:cur}).then(function(r){if(r.ok){toast('Удалено');cur='';q('#ed').innerHTML='<div class="card empty">Статья удалена.</div>';loadList()}else toast(r.error,true)})};
 setLinks(p);initEditor(p.content);loadList(cur)})}
function setLinks(p){var v=q('#bView'),x=q('#bDel');if(cur){x.hidden=false}else x.hidden=true;
 if(cur&&p.status==='published'){v.hidden=false;v.href='../blog/'+cur+'/'}else v.hidden=true}
function showCover(){q('#cv').innerHTML=cover?'<img src="'+esc(cover)+'" alt="">':'<small>Обложка не выбрана</small>'}
function save(status){var title=q('#fT').value.trim();if(!title){toast('Введите заголовок',true);return}
 if(status==='published'&&q('#fDesc').value.trim().length<50&&!confirm('Описание короче 50 знаков — для поиска лучше написать 120–160. Опубликовать всё равно?'))return;
 ed.save().then(function(out){return api('save',{old_slug:cur,slug:q('#fS').value.trim(),title:title,date:q('#fD').value,description:q('#fDesc').value.trim(),cover:cover,cover_alt:q('#fCa').value.trim(),status:status,content:out})}).then(function(r){
  if(r.error){toast(r.error,true);return}cur=r.slug;q('#fS').value=r.slug;setLinks({status:r.status});
  toast(status==='published'?'Опубликовано: '+r.url+(r.warn?' ('+r.warn+')':''):'Черновик сохранён');loadList(cur)})}

/* ---------- проверка окружения и настройки ---------- */
function envView(){api('env').then(function(r){var m=document.createElement('div');m.className='modal';
 m.innerHTML='<div><h2 style="margin-top:0">Проверка хостинга</h2>'+(r.checks||[]).map(function(c){return'<div class="chk'+(c.ok?'':' no')+'"><i>'+(c.ok?'✓':'✗')+'</i><span>'+esc(c.name)+(c.ok?'':'<small>'+esc(c.hint)+'</small>')+'</span></div>'}).join('')
 +'<label style="margin-top:16px">Адрес сайта (для sitemap и соцсетей)<input id="fU" value="'+esc(r.site_url)+'" placeholder="https://example.ru"></label><button class="pri" id="bSU">Сохранить и пересобрать</button> <button id="bX">Закрыть</button></div>';
 document.body.appendChild(m);q('#bX',m).onclick=function(){m.remove()};
 q('#bSU',m).onclick=function(){api('settings',{site_url:q('#fU',m).value}).then(function(x){toast(x.ok?'Адрес сохранён, страницы пересобраны':x.error,!x.ok);if(x.ok)m.remove()})}})}

if(B.state==='app')appView();else authView();
})();
