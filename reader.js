const $=s=>document.querySelector(s),m=$('dialog'),icon=n=>'<i data-lucide="'+n+'"></i>',draw=()=>lucide.createIcons(),ls=localStorage,marks=JSON.parse(ls.marks||'{}'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;'),name=i=>books[i][1],en=i=>books[i][0].replaceAll('-',' ').replace(/\b\w/g,x=>x.toUpperCase()),order=books.map((_,i)=>(i+27)%73)
let size=+ls.size||20,version=0
function dark(change=true){if(change)ls.dark=ls.dark==='1'?'0':'1';let d=ls.dark==='1';document.body.classList.toggle('dark',d);$('#theme').innerHTML=icon(d?'sun':'moon');draw()}
function home(){m.close();filter(0);scrollTo(0,0)}
function layout(l){ls.list=+l;$('#library').classList.toggle('list',l);document.querySelectorAll('.switch button').forEach((b,i)=>b.classList.toggle('on',i===+l))}
const palette=['e2f1e6 25745b','e4eefb 366ea0','fbedd5 a87028','efe8fa 7958a6','f9e6dc ad5e36','dcf1ee 26756b','f9e4eb a64667','e9eedc 5c782e']
function card(i){
let j=order.indexOf(i),[bg,fg]=palette[j%8].split(' '),sym='sprout mountain scroll-text footprints book-open-text sword scale wheat crown crown castle castle scroll scroll hammer brick-wall fish shield gem swords swords cloud-rain music lamp book-heart heart sun feather'.split(' ')[j]|| (i<4?'cross':i<27?'mail':'scroll-text')
return '<button class=book onclick="chapters('+i+')"><span class=pic style="background:#'+bg+';color:#'+fg+'">'+icon(sym)+'</span><span><b lang=ml>'+name(i)+'</b><small>'+en(i)+' · '+books[i][2]+' ch.</small></span>'+icon('chevron-right')+'</button>'}
function filter(f){document.querySelectorAll('.filters button').forEach((b,i)=>b.classList.toggle('selected',i===f));$('#library').innerHTML=order.filter(i=>!f||(f===1?i>=27:i<27)).map(card).join('');draw()}
function panel(title,body){version++;m.innerHTML='<div class=row><h2>'+title+'</h2><button aria-label="Close" class=round onclick="m.close()">'+icon('x')+'</button></div>'+body;draw();if(!m.open)m.showModal();m.scrollTop=0}
m.onclose=()=>{version++;m.innerHTML=''}
m.onclick=e=>{if(e.target===m&&e.clientX<m.getBoundingClientRect().left)m.close()}
function settings(){panel('Reading settings','<div class=row><button class=plain onclick="resize(-2)">A−</button>Text size<button class=plain onclick="resize(2)">A+</button></div><p id=sample lang=ml style="font-size:'+size+'px">'+esc($('.quote').textContent)+'</p><button class=plain onclick="dark()">Switch light / dark mode</button>')}
function resize(n){ls.size=size=Math.max(16,Math.min(34,size+n));$('#sample').style.fontSize=size+'px'}
function bookmark(k){return '<button class="round '+(marks[k]?'filled':'')+'" aria-label="'+(marks[k]?'Remove bookmark':'Bookmark verse')+'" onclick="toggle(this,\''+k+'\')">'+icon('bookmark')+'</button>'}
const src='https://raw.githubusercontent.com/jjkavalam/holy_bible/main/holy_bible.json'
const state=JSON.parse(ls.getItem('poc.study')||'{"notes":{},"colors":{},"done":{}}')
const {notes,colors,done}=state,save=()=>ls.setItem('poc.study',JSON.stringify(state))
const ref=k=>{let [i,c,v]=k.split(',');return name(i)+' '+c+(v?':'+v:'')}
const verse=k=>{let [i,c,v]=k.split(',');return cacheData[books[i][0]+c]?.[0][v]||marks[k]||''}
const norm=s=>s.normalize('NFC').replace(/[ൺൻർൽൾൿ]/g,c=>['ണ്','ന്','ര്','ല്','ള്','ക്']['ൺൻർൽൾൿ'.indexOf(c)]).replace(/[\u200c\u200d\s]/g,'').toLowerCase()
let full=false,stored=false,shell=false,loading=false,failed=false,installEvent,idx=[],pending,active=0
const total=1339
books[45][2]=21;books[62][2]=3;books[72][2]=4
function statusBar(){
const last=state.last
$('#resume').innerHTML=last?'<button onclick="read('+last+')">'+icon('book-open')+'Continue · '+ref(last)+'</button>':'<button onclick="progressView()">'+icon('chart-no-axes-column')+'Reading progress</button>'
$('#count').textContent=Object.keys(done).length+' / '+total+' read'
$('#sync').innerHTML=icon(stored&&shell?'cloud-check':'download')+(failed?'Retry download':stored&&shell?'Offline ready':full?'Offline options':'Loading books…')
draw()
}
function progressView(){panel('Reading progress','<p>'+Object.keys(done).length+' of '+total+' chapters marked as read on this device.</p>'+order.map(i=>{
let count=Object.keys(done).filter(k=>k.startsWith(i+',')).length
return '<button class=saved onclick="chapters('+i+')">'+name(i)+' · '+count+' / '+books[i][2]+'<progress value="'+count+'" max="'+books[i][2]+'"></progress></button>'}).join(''))}
function offline(){if(failed)loadBible();panel('Offline reading','<p id=report></p><p>Text comes from <a href="https://github.com/jjkavalam/holy_bible" target="_blank" rel="noopener">jjkavalam / holy_bible</a>. This independent edition follows its chapter numbering. Esther 22 is empty in the source and is excluded.</p><p>Notes, highlights, bookmarks and progress stay in this browser. Clearing site data removes them. Audio needs internet.</p><label>Import holy_bible.json<input type=file accept=".json" onchange="if(this.files.length)loadBible(this.files[0])"></label><button class=primary onclick="installApp()">Install app</button> <button class=plain onclick="loadBible()">Retry download</button>');report()}
function report(){if($('#report'))$('#report').textContent=failed?'Download failed. Check your connection or import holy_bible.json.':!full?'Downloading the Malayalam text…':stored&&shell?'All 73 books and the reader are saved for offline use.':stored?'Text saved. Waiting for the offline reader.':'Reading online. Storage is unavailable or full.'}
async function installApp(){if(installEvent){let e=installEvent;installEvent=null;await e.prompt();return}panel('Install the reader','<p>Android or desktop Chrome — open the browser menu and choose Install app or Add to Home screen.</p><p>iPhone or iPad — in Safari, tap Share, then Add to Home Screen.</p><p>Open the installed app online once and wait for Offline ready.</p>')}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e})
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{shell=true;statusBar();report()}).catch(()=>{})
async function loadBible(file){
 if(loading)return
 loading=true;failed=false;statusBar();report()
 try{
 const db=typeof caches==='undefined'?null:await caches.open('poc-text-v1').catch(()=>null)
 const hit=!file&&await db?.match(src)
 const res=file?new Response(file):hit||await fetch(src,{signal:AbortSignal.timeout(60000)})
 if(!res.ok)throw Error()
 const raw=await res.arrayBuffer()
 const data=JSON.parse(new TextDecoder().decode(raw)),next={},rows=[]
 if(data.length!==73)throw Error()
 for(const [j,b] of data.entries()){
 const i=order[j]
 if(+b.bookId!==j+1)throw Error()
 for(let c=1;c<=books[i][2];c++){
 const ch=b.chapters[c-1],key=books[i][0]+c,vs={}
 if(+ch.chapterId!==c||!ch.verses.length)throw Error()
 ch.verses.forEach((s,n)=>{vs[n+1]=s;rows.push([[i,c,n+1].join(','),norm(s)])})
 next[key]=[vs,cacheData[key]?.[1]]
 }}
 if(rows.length!==35398)throw Error()
 Object.assign(cacheData,next);idx=rows;full=true;hero()
 stored=!!hit
 if(db&&!hit)try{await db.put(src,new Response(raw));stored=true}catch{}
 if(pending&&$('#waiting'))read(...pending)
 if($('#query'))results($('#query').value)
 }catch{failed=true;if($('#waiting'))$('#waiting').innerHTML='Text unavailable. Check your connection. <button class=plain onclick="offline()">Retry or import</button>'}
 finally{loading=false;statusBar();report()}
}
function chapters(i){panel(name(i),'<small>'+en(i)+' · Select a chapter</small><div class=chapters>'+Array.from({length:books[i][2]},(_,k)=>'<button class="'+(done[[i,k+1]]?'selected':'')+'" onclick="read('+i+','+(k+1)+')">'+(k+1)+'</button>').join('')+'</div>')}
let matches=[],shown=0
function result(k,s){return '<button class=saved onclick="read('+k+')"><b>'+ref(k)+'</b><br>'+esc(s)+'</button>'}
function searchBooks(){panel('Search the Bible','<input id=query type=search placeholder="Malayalam keyword, book or John 3:16" aria-label="Search" oninput="results(this.value)"><div id=hits></div>');results('');$('#query').focus()}
function results(q){
 const [,term,c,v]=q.trim().match(/^(.*?)(?:\s+(\d+)(?::(\d+))?)?$/),r=norm(term)
 const hits=order.filter(i=>[name(i),en(i)].some(t=>norm(t).includes(r))&&(!c||(+c>0&&+c<=books[i][2])))
 matches=r&&!c&&/[ഀ-ൿ]/.test(r)?idx.filter(row=>row[1].includes(r)):[];shown=0
 $('#hits').innerHTML='<div class="grid list">'+hits.map(i=>c?'<button class=plain onclick="read('+i+','+(+c)+','+(+v||0)+')">'+name(i)+' '+c+(v?':'+v:'')+'</button>':card(i)).join('')+'</div>'+(matches.length?'<p>'+matches.length+' matching verses</p><div id=found></div><button class=plain id=more onclick="moreResults()">More results</button>':hits.length?'':full?'No matches.':failed?'Download the text to search.':'Loading text…')
 if(matches.length)moreResults();draw()
}
function moreResults(){let part=matches.slice(shown,shown+30);$('#found').insertAdjacentHTML('beforeend',part.map(([k])=>result(k,verse(k))).join(''));shown+=part.length;$('#more').hidden=shown>=matches.length}
function saved(tab=0){
 const dict=[marks,colors,notes][tab],keys=Object.keys(dict).reverse()
 panel('My library','<div class=filters>'+['Bookmarks','Highlights','Notes'].map((s,i)=>'<button class="'+(i===tab?'selected':'')+'" onclick="saved('+i+')">'+s+'</button>').join('')+'</div>'+ (keys.map(k=>result(k,tab===2?notes[k]:verse(k))).join('')||'<p>Tap a verse while reading to highlight it, bookmark it or add a note.</p>'))
}
function toggle(btn,k){if(marks[k])delete marks[k];else marks[k]=verse(k);ls.marks=JSON.stringify(marks);btn.outerHTML=bookmark(k);hero()}
function edit(k){
 let color=colors[k]||''
 const render=()=>{panel(ref(k),'<p lang=ml class="excerpt '+color+'">'+esc(verse(k))+'</p><div class=row>'+['gold','mint','rose',''].map((t,i)=>'<button aria-label="'+(t||'Clear highlight')+'" class="swatch '+t+'" onclick="chooseColor(this)">'+(t===color?'✓':t?'':'Clear')+'</button>').join('')+bookmark(k)+'</div><label>Personal note<textarea maxlength=5000 rows=5 placeholder="Write a note…">'+esc(notes[k]||'')+'</textarea></label><div class=row><button class=plain id=cancel>Cancel</button><button class=primary id=apply>Save changes</button></div>')}
 render()
 window.chooseColor=btn=>{color=btn.classList[1]||'';document.querySelectorAll('.swatch').forEach((b,i)=>b.textContent=b===btn?'✓':i===3?'Clear':'');$('.excerpt').className='excerpt '+color}
 $('#cancel').onclick=()=>read(...k.split(',').map(Number))
 $('#apply').onclick=()=>{let s=$('textarea').value.trim();if(s)notes[k]=s;else delete notes[k];if(color)colors[k]=color;else delete colors[k];save();$('#cancel').click()}
}
function read(i,c,v=0){
 const [b,t,n]=books[i],entry=cacheData[b+c],key=[i,c].join(',')
 if(!entry){pending=[i,c,v];panel(t+' '+c,'<p id=waiting>Loading the Malayalam text…</p>');if(!loading)loadBible();return}
 pending=null;state.last=key;save();statusBar()
 const [vs,a]=entry
 panel(t+' '+c,'<div class=row><button class=plain onclick="chapters('+i+')">Chapters</button><button class=plain onclick="readerSize(-2)">A−</button><button class=plain onclick="readerSize(2)">A+</button></div>'+(a?'<audio controls preload=none src="https://www.pocbible.com/audio/'+a+'"></audio>':'')+'<small>Tap a verse to highlight or write a note.</small>'+(v&&!vs[v]?'<p>Verse unavailable.</p>':'')+'<div id=passage lang=ml style="font-size:'+size+'px">'+Object.entries(vs).map(([j,s])=>{
 let k=[i,c,j].join(',')
 return '<div class="verse '+(+j===v?'focus ':'')+(colors[k]||'')+'"><sup>'+j+'</sup><button class=line onclick="edit(\''+k+'\')">'+esc(s)+(notes[k]?'<small>✎ '+esc(notes[k])+'</small>':'')+'</button>'+bookmark(k)+'</div>'}).join('')+'</div><div class=row><button class=plain onclick="stepChapter('+i+','+c+',-1)" '+(i===27&&c===1?'disabled':'')+'>Previous</button><button id=done class=primary onclick="complete(\''+key+'\')">'+(done[key]?'✓ Read':'Mark read')+'</button><button class=plain onclick="stepChapter('+i+','+c+',1)" '+(i===26&&c===n?'disabled':'')+'>Next</button></div>')
 $('.focus')?.scrollIntoView({block:'center'})
}
function readerSize(n){ls.size=size=Math.max(16,Math.min(34,size+n));$('#passage').style.fontSize=size+'px'}
function stepChapter(i,c,d){let j=order.indexOf(i);if(c+d<1)read(order[j-1],books[order[j-1]][2]);else if(c+d>books[i][2])read(order[j+1],1);else read(i,c+d)}
function complete(k){if(done[k])delete done[k];else done[k]=true;save();$('#done').textContent=done[k]?'✓ Read':'Mark read';statusBar()}
const now=new Date(),day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000),daily=[[49,23,1],[10,4,13],[3,1,1],[27,1,1],[49,23,3],[3,3,16],[28+27,41,10],[3,1,5],[49,1,2],[49,23,6],[10,4,4],[3,1,14],[27,1,3],[10,4,6],[49,23,4],[10,4,7],[3,3,17],[49,1,3],[27,1,27],[10,4,19],[49,23,2]],pick=daily[((day-20802)%daily.length+daily.length)%daily.length]
function hero(){let [i,c,v]=pick;$('.quote').textContent=cacheData[books[i][0]+c][0][v];$('.ref').textContent=name(i)+' '+c+':'+v;$('.actions').innerHTML='<button class=primary onclick="read('+i+','+c+')">'+icon('book-open')+'Read chapter</button>'+bookmark(pick.join(','))+'<button class=round aria-label="Share verse" onclick="shareIt()">'+icon('share-2')+'</button>';draw()}
async function shareIt(){let [i,c,v]=pick,text=$('.quote').textContent+' — '+$('.ref').textContent+' '+location.href.split('#')[0]+'#verse='+pick.join(',');try{if(navigator.share)return await navigator.share({text});await navigator.clipboard.writeText(text);$('#notice').textContent='Verse copied';setTimeout(()=>$('#notice').textContent='',2000)}catch(e){if(e.name!=='AbortError')prompt('Copy verse',text)}}
dark(false);hero();filter(0);layout(ls.list==='1')
function shared(){let a=location.hash.match(/^#verse=(\d+),(\d+),(\d+)$/);if(a&&books[+a[1]]&&+a[2]>0&&+a[2]<=books[+a[1]][2])read(...a.slice(1).map(Number))}
window.addEventListener('hashchange',shared);loadBible();shared()
