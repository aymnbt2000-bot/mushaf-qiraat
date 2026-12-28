'use strict'
const $=id=>document.getElementById(id),num=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),latin=t=>t.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c))
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
function button(t,f,cls){let e=el('button',t,cls);e.onclick=f;return e}
function read(k,d){try{return JSON.parse(localStorage.getItem('mushafi:v2:'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('mushafi:v2:'+k,JSON.stringify(v))}catch{}}
const modal=$('modal'),body=$('body'),audio=$('audio'),root=document.documentElement
let place=read('place',null)
const qalun=readings.findIndex(r=>r[2]==='qalun')
const openFatiha=new URLSearchParams(location.search).get('fatiha')==='qalun'
const position=openFatiha?null:read('position',null)
let [ri,p]=Array.isArray(position)?position:[qalun,1],size=read('size',0),marks=read('marks',[]),book,pageRows,voices,indexRows,starts,selectedSurah,epoch=0
if(!Number.isInteger(ri)||!readings[ri])ri=qalun
if(openFatiha&&location.protocol==='https:')history.replaceState(null,'',location.pathname)
if(!Number.isInteger(p)||p<1||p>604)p=1
if(!Number.isFinite(size)||size<15||size>52)size=0
function validMark(m){
 const rows=books[readings[m?.i]?.[2]]?.rows
 return !!rows&&rows.some(a=>a[2]===m.p&&(!m.k||a[0]===m.s&&a[1]===m.k))
}
marks=Array.isArray(marks)?marks.filter(validMark):[]
if(!validMark(place)||!place.k)place=null
const editable=e=>e.target.closest('input,textarea,select,[contenteditable=true]')
document.addEventListener('selectstart',e=>{if(!editable(e))e.preventDefault()})
document.addEventListener('contextmenu',e=>{if(!editable(e)&&!e.target.closest('a'))e.preventDefault()})
const nameOf=i=>readings[i][1]+' عن '+readings[i][0],sname=s=>'سورة '+surahNames[s-1],id=()=>readings[ri][2],name=()=>nameOf(ri)
function drawer(v){$('shade').hidden=!v;$('side').classList.toggle('open',v)}
function openBox(t){drawer(false);$('heading').textContent=t;body.replaceChildren();if(!modal.open)modal.showModal();modal.scrollTop=0;return ++epoch}
$('close').onclick=()=>modal.close()
modal.onclose=()=>{if(!modal.open)epoch++}
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
$('settings').onclick=()=>drawer(true);$('hide').onclick=$('shade').onclick=()=>drawer(false)
function theme(d){root.classList.toggle('dark',d);$('theme').textContent=d?'☀':'☾';$('theme').ariaLabel=d?'الوضع النهاري':'الوضع الليلي';save('dark',d)}
theme(read('dark',false));$('theme').onclick=()=>theme(!root.classList.contains('dark'))
function font(){root.style.setProperty('--size',(size||(innerWidth<540?23:innerWidth<950?26:30))+'px');save('size',size)}
const phone=matchMedia('(max-width:820px),(pointer:coarse) and (orientation:landscape) and (max-height:600px)')
const flow=$('verses')
let pane=0,panes=1,fitToken=0
function showPane(index){
 pane=Math.max(0,Math.min(panes-1,index))
 flow.scrollLeft=-pane*flow.clientWidth
 $('sweep').textContent=panes>1?'شاشة '+num(pane+1)+' من '+num(panes):'اسحب للتقليب'
}
function fitPhone(where=0){
 const token=++fitToken
 flow.style.removeProperty('--offset')
 flow.style.removeProperty('--size')
 flow.scrollLeft=0
 panes=1;pane=0
 if(!phone.matches||!flow.clientWidth)return
 function measure(){
  if(token!==fitToken||!phone.matches)return
  flow.style.removeProperty('--offset');flow.scrollLeft=0
  const w=flow.clientWidth,h=flow.clientHeight
  if(!w||!h)return
  if(book){
   let lo=innerWidth<350?16:17,hi=Math.min(32,Math.round(w/13))
   if(size)lo=hi=Math.min(size,Math.floor(w/6))
   while(lo<hi){
    const mid=Math.ceil((lo+hi)/2)
    flow.style.setProperty('--size',mid+'px')
    if(flow.scrollWidth<=w+1&&flow.scrollHeight<=h+1)lo=mid
    else hi=mid-1
   }
   flow.style.setProperty('--size',lo+'px')
  }
  panes=Math.max(1,Math.round(flow.scrollWidth/w))
  if(panes===1&&flow.lastElementChild){
   const extra=flow.getBoundingClientRect().bottom-flow.lastElementChild.getBoundingClientRect().bottom
   flow.style.setProperty('--offset',Math.max(0,Math.floor(extra/2))+'px')
  }
  const rect=where instanceof Element?where.getClientRects()[0]:null
  const dest=rect?Math.floor((flow.getBoundingClientRect().right-rect.right+1)/w):typeof where==='number'?where:0
  showPane(dest)
 }
 measure()
 if(book&&!document.fonts.check('22px '+id()))document.fonts.load('22px '+id()).then(measure,()=>{$('status').textContent='تعذّر تحميل خط الرواية. أعد فتح المصحف.'})
}
font();window.onresize=()=>{font();if(!phone.matches)drawer(false);fitPhone(pane)}
new ResizeObserver(()=>{if(phone.matches)fitPhone(pane)}).observe($('sheet'))

for(const [key,d] of [['minus',-2],['plus',2],['resetSize',0]])$(key).onclick=()=>{size=d?Math.min(52,Math.max(15,parseInt(getComputedStyle(flow).getPropertyValue('--size'))+d)):0;font();fitPhone(pane)}
readings.forEach((r,i)=>$('rawi').add(new Option(nameOf(i)+(books[r[2]]?'':readers[i].length?' · صوت فقط':' · غير متاح'),i)))
for(const [k,label,n] of [['juz','الجزء',30],['hizb','الحزب',60]]){
 for(let i=1;i<=n;i++)$(k).add(new Option(label+' '+num(i),i))
 $(k).onchange=()=>jumpRow(book.rows.find(a=>(k==='juz'?a[3]:Math.ceil(a[4]/4))===+$(k).value))
}
function jumpRow(a){if(a)go(a[2],a)}
function switchTo(i,page=1,target=null){
 stop();ri=i;$('rawi').value=i;book=books[id()];indexRows=null
 root.style.setProperty('--q',book?id():'hafs')
 voices=readers[i].slice().sort((a,b)=>Number(!!a.only)-Number(!!b.only)||Number(b.clip)-Number(a.clip))
 if(id()==='qalun')for(let r of libyanQalun)voices.push({name:r.name+' · ليبيا',base:r.base||'https://media.way2quran.com/'+r.slug+'/qalun-an-nafi/'})
 $('reader').replaceChildren(...voices.map((x,k)=>new Option(x.name+(x.only?' · '+num(x.only.length)+' سور فقط':'')+(!x.clip?' · سورة كاملة':''),k)))
 if(!voices.length)$('reader').add(new Option('لا يوجد تسجيل متاح',''))
 $('reader').disabled=!voices.length
 $('reader').selectedIndex=Math.min(read('voice'+i,0),Math.max(0,voices.length-1))
 $('pg').setCustomValidity('')
 $('avail').textContent=book?'نص مشكول · '+num(book.rows.length)+' آية':voices.length?'استماع فقط · النص غير متاح':'لم يتوفر نص أو تسجيل في المصادر الحالية'
 starts=surahNames.map((_,s)=>book?.rows.find(a=>a[0]===s+1))
 go(page,target)
}
$('rawi').onchange=()=>switchTo(+$('rawi').value,book?p:1)
$('reader').onchange=()=>{save('voice'+ri,$('reader').selectedIndex);stop();sync()}
function go(n,target,fromEnd=false){
 stop();modal.close();drawer(false);p=Math.min(604,Math.max(1,Math.round(n)||1))
 pageRows=book?.rows.filter(a=>a[2]===p)||[];selectedSurah=target?.[0]||pageRows[0]?.[0]||1
 save('position',[ri,p]);$('pg').setCustomValidity('');$('pg').value=p
 for(const k of ['pg','juz','hizb','bookmark','minus','plus','resetSize'])$(k).disabled=!book
 $('jump').hidden=!book;$('jump').style.display=book?'':'none'
 $('prev').disabled=book?p===1:selectedSurah===1;$('next').disabled=book?p===604:selectedSurah===114
 $('pageNumber').textContent=book?'صفحة '+num(p):'سورة '+num(selectedSurah)
 $('title').textContent=sname(selectedSurah)
 const v=$('verses');v.replaceChildren();$('sheet').scrollTop=0
 if(!book){
  $('part').textContent=voices.length?'صوت فقط':'غير متاح'
  v.append(el('b',name(),'sura'),el('div','لا يتوفّر نص موثّق لهذه الرواية في النسخة المحلية. '+(voices.length?'اختر سورة من الفهرس للاستماع إليها.':'اختر رواية أخرى.')),button('فهرس السور',()=>search()),button('اختيار رواية للقراءة',()=>{if(phone.matches)drawer(true);$('rawi').focus()}))
 }else{
  const a=target||pageRows[0],h=Math.ceil(a[4]/4)
  $('part').textContent='الجزء '+num(a[3])+' · الحزب '+num(h)
  $('juz').value=a[3];$('hizb').value=h
  let block,focus
  for(const row of pageRows){
   const [s,k,,,quarter,text]=row
   if(k===1){
    v.append(el('b',sname(s),'sura'))
    if(s!==9&&(s!==1||!norm(text).startsWith('بسم الله')))v.append(el('div',book.b,'basmala'))
    block=null
   }
   if(!block){block=el('div',null,'verseText');v.append(block)}
   const span=el('span',text,'ayah');span.tabIndex=0;span.setAttribute('role','button');span.title='تفسير الآية '+num(k)+' وحفظها'
   span.onclick=()=>tafsir(row);span.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();span.click()}}
   const mark=el('span',String(k),'num verseNumber')
   const split=text.trimEnd().lastIndexOf(' ')+1
   span.textContent=text.slice(0,split)
   const end=el('span',text.slice(split),'verseEnd')
   end.append('\u00a0',mark)
   span.append(end)
   if(s===1&&k===1&&norm(text).startsWith('بسم الله')){
    block.classList.add('basmala')
    block.append(span)
    block=null
   }else block.append(span,' ')
   if(row===target){span.classList.add('target');focus=span}
  }
  if(focus&&!phone.matches)requestAnimationFrame(()=>{if(focus.isConnected&&!phone.matches)$('sheet').scrollTop=Math.max(0,focus.getBoundingClientRect().top-$('sheet').getBoundingClientRect().top-65)})
 }
 updateStar();sync()
 fitPhone(v.querySelector('.target')||(fromEnd?Infinity:0))
}
function step(d){
 if(phone.matches&&pane+d>=0&&pane+d<panes){showPane(pane+d);return}
 if(book){if(p+d>=1&&p+d<=604)go(p+d,null,d<0)}
 else go(1,[Math.min(114,Math.max(1,selectedSurah+d))])
}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
$('jump').onsubmit=e=>{e.preventDefault();let n=+latin($('pg').value);if(Number.isInteger(n)&&n>=1&&n<=604)go(n);else{$('pg').setCustomValidity('أدخل رقمًا من ١ إلى ٦٠٤');$('pg').reportValidity()}}
$('pg').oninput=()=>$('pg').setCustomValidity('')
$('pageNumber').onclick=()=>{if(!book)return search();if(phone.matches)drawer(true);$('pg').select()}
let touch,pressTime=0
const sheet=$('sheet')
sheet.addEventListener('pointerdown',e=>{pressTime=e.timeStamp})
sheet.addEventListener('click',e=>{
 if(e.detail&&pressTime&&e.timeStamp-pressTime>550){e.preventDefault();e.stopImmediatePropagation()}
},true)
$("sheet").ontouchcancel=()=>{touch=null}
$('sheet').ontouchstart=e=>touch=e.touches.length===1?e.touches[0]:null
sheet.addEventListener('touchend',e=>{
 if(!touch)return
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
 touch=null
 if(e.cancelable&&(Math.hypot(dx,dy)>12||pressTime&&e.timeStamp-pressTime>550))e.preventDefault()
 if(Math.abs(dx)>42&&Math.abs(dx)>2*Math.abs(dy))step(dx>0?1:-1)
},{passive:false})
window.onkeydown=e=>{if(modal.open||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select'))return
 if(e.key==='Escape')drawer(false);if(e.key==='/'){e.preventDefault();search()}if(e.key==='ArrowLeft')step(1);if(e.key==='ArrowRight')step(-1)}
// Normalization only affects search keys. The display always uses the source text.
function norm(t){return t.replace(/[أإآٱٲٳٵ\u0870-\u0879]/gu,'ا').replace(/ؤ/g,'و').replace(/[ئى]/g,'ي').replace(/ة/g,'ه').replace(/[\p{M}ـۥۦ\u0887\u0888\u06d6-\u06ed\u200c-\u200f]/gu,'').replace(/[^\u0621-\u064a0-9]+/gu,' ').trim().replace(/\s+/g,' ')}
function expanded(t){return norm(t.replace(/وٰ/g,'ا').replace(/ٰ/g,'ا'))}
// Only reuse unambiguous spelling variants for identical unvocalized words.
let spell
function spelling(){
 if(spell)return spell
 spell=new Map()
 for(const [s,k,,,,text] of books.hafs.rows){
  const a=norm(text).split(' '),b=norm(imla[s-1][k-1]).split(' ')
  if(a.length!==b.length)continue
  a.forEach((w,i)=>spell.set(w,spell.has(w)&&spell.get(w)!==b[i]?w:b[i]))
 }
 return spell
}
function keys(a){
 const t=a[5],out=[norm(t),expanded(t)]
 if(id()==='hafs')out.push(norm(imla[a[0]-1][a[1]-1]))
 else {const dict=spelling();out.push(out[0].split(' ').map(w=>dict.get(w)||w).join(' '))}
 return out
}
function search(){
 openBox('البحث والفهرس')
 const q=el('input'),note=el('small'),res=el('div')
 q.id='query';q.type='search';q.placeholder=book?'اسم السورة أو كلمة من القرآن…':'ابحث باسم السورة…';q.ariaLabel=q.placeholder;res.id='results'
 body.append(q,note,res);q.focus()
 function run(){
  const raw=latin(q.value),term=norm(raw),t=term.replace(/^سور[هة] +/,'')
  res.replaceChildren();res.scrollTop=0
  let found=[]
  surahNames.forEach((s,i)=>{if(!term||(t&&norm(s).includes(t))||+t===i+1)found.push([num(i+1)+' · '+sname(i+1)+(book?'   —   ص '+num(starts[i][2]):''),()=>book?jumpRow(starts[i]):go(1,[i+1]),null,null,i+1])})
  let count=found.length
  if(book&&term){
   indexRows??=book.rows.map(keys)
   let query=[term,expanded(raw)].filter(Boolean)
   indexRows.forEach((ks,i)=>{if(ks.some(k=>query.some(w=>k.includes(w)))){
    let a=book.rows[i];found.push([sname(a[0])+' · الآية '+num(a[1])+' · ص '+num(a[2]),()=>jumpRow(a),a[5],a])
   }})
  }
  note.textContent=(found.length?num(count)+' سورة'+(book&&term?' · '+num(found.length-count)+' آية':''):'لا توجد نتائج')+' · '+name()+(book?'':' · البحث في أسماء السور فقط')
  let offset=0
  function more(){
   for(let [label,f,text,a,s] of found.slice(offset,offset+30)){let b=button(label,f);resultFlags(b,a,s);if(text)b.append(el('span',text,'preview'));res.append(b)}
   offset+=30;if(found.length>offset){const b=button('المزيد من النتائج',()=>{b.remove();more()});res.append(b)}
  }
  more()
 }
 let timer;q.oninput=()=>{clearTimeout(timer);timer=setTimeout(run,120)}
 q.onkeydown=e=>{if(e.key==='Enter'){clearTimeout(timer);run();res.querySelector('button')?.click()}}
 run()
}
for(let k of ['title','index','openSearch'])$(k).onclick=search
function saved(a){return marks.findIndex(m=>m.i===ri&&m.p===p&&m.s===(a?.[0]||0)&&m.k===(a?.[1]||0))}
function locationOf(a){return {i:ri,p,s:a?.[0]||0,k:a?.[1]||0}}
function isPlace(a){return place&&place.i===ri&&place.p===p&&place.s===a[0]&&place.k===a[1]}
function rowFor(m){
 return books[readings[m.i][2]].rows.find(x=>x[2]===m.p&&(!m.s||x[0]===m.s&&x[1]===m.k))
}
function description(m){
 return sname(rowFor(m)[0])+(m.k?' · الآية '+num(m.k):'')+' · صفحة '+num(m.p)
}
function jumpMark(m){switchTo(m.i,m.p,m.k?rowFor(m):null)}
function toggle(a){const x=saved(a);if(x>=0)marks.splice(x,1);else marks.unshift(locationOf(a));save('marks',marks);updateStar()}
const colors=['أخضر','أزرق','أحمر','ذهبي']
const shadeOf=m=>m?.color??(m?.k?0:3)
function badge(m){
 const flag=el('i',null,m.k?'inkDot':'ribbon')
 flag.dataset.ink=shadeOf(m)
 flag.title=(m.k?'آية':'صفحة')+' · '+colors[shadeOf(m)]
 flag.setAttribute('role','img');flag.setAttribute('aria-label',flag.title)
 return flag
}
function resultFlags(btn,a,s){
 if(!book)return
 const seen=new Set()
 for(const m of marks){
  if(m.i!==ri)continue
  if(a?(m.p!==a[2]||(m.k&&(m.s!==a[0]||m.k!==a[1]))):(m.k?m.s!==s:!book.rows.some(t=>t[2]===m.p&&t[0]===s)))continue
  const key=Number(!!m.k)+':'+shadeOf(m)
  if(!seen.has(key)){btn.prepend(badge(m));seen.add(key)}
 }
}
function palette(a){
 const line=el('div',null,'inkLine'),title=a?'الآية':'الصفحة'
 function refresh(){
  const index=saved(a),m=marks[index]
  line.replaceChildren(el('b',title))
  colors.forEach((color,i)=>{
   const b=button('',()=>{
    if(!m)marks.unshift({...locationOf(a),color:i})
    else m.color=i
    save('marks',marks);updateStar();refresh()
   },'swatch')
   b.dataset.ink=i;b.title=b.ariaLabel='تعليم '+title+' · '+color
   b.setAttribute('aria-pressed',String(!!m&&shadeOf(m)===i))
   line.append(b)
  })
  const remove=button('إزالة',()=>{toggle(a);refresh()},'erase')
  remove.disabled=!m;remove.ariaLabel='إزالة علامة '+title;line.append(remove)
 }
 refresh();return line
}
function updateStar(){
 const m=marks[saved()],on=!!m
 const icon=$('bookmark')
 icon.replaceChildren(on?badge(m):'☆')
 icon.title=icon.ariaLabel=on?'تغيير علامة الصفحة · '+colors[shadeOf(m)]:'حفظ الصفحة'
 icon.setAttribute('aria-pressed',String(on))
 $('resume').hidden=!place
 if(place)$('resume').textContent='تابع القراءة من '+description(place)
 $('marks').classList.toggle('hasPlace',!!place)
 $('marks').title='المحفوظات · '+num(marks.length)
 flow.querySelectorAll('.ayah').forEach((span,i)=>{
  const a=pageRows[i],here=!!isPlace(a),item=marks[saved(a)]
  span.classList.toggle('here',here);span.classList.toggle('starred',!!item)
  if(item)span.dataset.ink=shadeOf(item);else delete span.dataset.ink
  span.title=(here?'موضع توقّفي · ':'')+(item?'آية محفوظة · '+colors[shadeOf(item)]+' · ':'')+'تفسير الآية '+num(a[1])+' وعلاماتها'
 })
}
$('bookmark').onclick=()=>{
 openBox('علامة الصفحة '+num(p))
 body.append(el('small','اختَر لون العلم للحفظ أو لتغييره.'),palette(),button('تم',()=>modal.close(),'primary'))
}
$('resume').onclick=()=>{if(place)jumpMark(place)}
function showMarks(filter=-1){
 openBox('علامات القراءة')
 const group=t=>body.append(el('h3',t,'subhead'))
 function card(m,current){
  const row=el('div',null,'line markRow'),b=button(description(m),()=>jumpMark(m),'row')
  if(!current)b.prepend(badge(m))
  b.append(el('small',nameOf(m.i)))
  if(m.k){const clip=el('span',rowFor(m)[5],'excerpt');clip.style.fontFamily=readings[m.i][2];b.append(clip)}
  if(current)b.append(el('b','متابعة القراءة ←','continue'))
  row.append(b,button('إزالة',()=>{if(current){place=null;save('place',null)}else{marks.splice(marks.indexOf(m),1);save('marks',marks)}updateStar();showMarks(marks.length?filter:-1)}))
  body.append(row)
 }
 if(place){group('آخر موضع حدّدته');card(place,true)}
 else body.append(el('small','لتحديد موضعك، اضغط على الآية واختر «وصلت لهنا».'))
 if(marks.length){
  const tools=el('div',null,'inkLine filters')
  tools.append(button('الكل · '+num(marks.length),()=>showMarks(),filter===-1?'primary':''))
  colors.forEach((name,i)=>{
   const total=marks.filter(m=>shadeOf(m)===i).length
   const b=button('',()=>showMarks(i),'swatch')
   b.dataset.ink=i;b.title=b.ariaLabel='تصفية حسب اللون · '+name+' · '+num(total)
   b.disabled=!total;b.setAttribute('aria-pressed',String(filter===i));tools.append(b)
  })
  body.append(tools)
 }
 for(const verse of [true,false]){
  const items=marks.filter(m=>!!m.k===verse&&(filter===-1||shadeOf(m)===filter))
  group((verse?'الآيات المحفوظة':'الصفحات المحفوظة')+' · '+num(items.length))
  if(!items.length)body.append(el('small',filter!==-1?'لا توجد علامات بهذا اللون.':verse?'اضغط على آية واختر لونها.':'اضغط على النجمة ☆ أعلى الصفحة واختر لون العلم.'))
  items.forEach(m=>card(m,false))
 }
 body.append(el('small','تُحفظ العلامات في هذا المتصفّح على هذا الجهاز.'))
}
$('marks').onclick=()=>showMarks()
function placeActions(a){
 const actions=el('div',null,'inkPanel'),pin=button('',()=>{
  place=locationOf(a);save('place',place);updateStar();modal.close()
  flow.querySelectorAll('.target').forEach(x=>x.classList.remove('target'))
 },'primary')
 pin.textContent=isPlace(a)?'✓ هنا توقّفت':'وصلت لهنا'
 const line=el('div',null,'line')
 line.append(pin,button('تم',()=>modal.close()))
 actions.append(el('small','اختر لونًا للحفظ مباشرةً'),palette(a),palette(),line);return actions
}

async function tafsir(a){
 const [s,k]=a,token=openBox(sname(s)+' · تفسير الآية '+num(k)),msg=el('p','جارٍ تحميل التفسير…')
 body.append(placeActions(a),el('div',a[5],'preview'),msg,el('small','التفسير الميسّر · الموسوعة القرآنية'))
 try{
 const ref=id()==='qunbul'?a[6].map(n=>'hafs/'+n):[id()+'/'+k]
 const texts=await Promise.all(ref.map(async pair=>{
 let [r,n]=pair.split('/'),resp=await fetch('https://api.quranpedia.net/v2/ayahs/'+s+':'+n+'?mushaf='+r+'&tafsirs=2012',{signal:AbortSignal.timeout(15000)})
 if(!resp.ok)throw Error()
 const j=await resp.json();return j.data?.tafsirs?.[0]?.text}))
 if(token!==epoch)return
 if(!texts.every(Boolean))throw Error()
 msg.textContent=[...new Set(texts)].join(' ')
 if(id()==='qunbul')body.append(el('small','استُخدم ترقيم الآيات المقابلة في حفص بحسب ربط المصدر.'))
 }catch{if(token===epoch){msg.textContent='تعذّر جلب التفسير. تأكد من اتصال الإنترنت.';body.append(button('إعادة المحاولة',()=>tafsir(a)))}}
}
let queue=[],pos=0,run=0,active=false
const voice=()=>voices[$('reader').selectedIndex]
function sync(){
 let v=voice(),can=book&&v?.clip
 $('scope').options[0].disabled=!can;$('scope').value=can?read('scope'+ri,'page'):'surah'
 $('scope').disabled=!can;$('play').disabled=!v;$('repeat').disabled=!v
 $('now').textContent=name()+(v?' · '+v.name:'')
 $('status').textContent=!v?'لا يوجد تسجيل لهذه الرواية':$('scope').value==='page'?(phone.matches?name():'استماع الصفحة '+num(p)):'من أول '+sname(selectedSurah)
}
let pendingClip,clipUrl,fullOption=false
function releaseClip(){
 pendingClip?.abort();pendingClip=null
 if(clipUrl)URL.revokeObjectURL(clipUrl)
 clipUrl=null
}
function offerSurah(token){
 if(token!==run)return
 stop();fullOption=true
 $('play').textContent='▶ السورة كاملة'
 $('status').textContent='تعذّر مقطع الصفحة. استمع من أول '+sname(selectedSurah)
 $('stop').hidden=false;$('stop').textContent='إلغاء'
}
async function loadClip(item,token){
 const controller=pendingClip=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),30000)
 try{
  for(let n=0;n<5;n++){
   if(token!==run||controller.signal.aborted)return
   const res=await fetch(item.src,{signal:controller.signal,cache:'no-store'})
   if(token!==run)return
   if(res.status===202){
    $('status').textContent='جارٍ تجهيز مقطع الصفحة…'
    const delay=Math.max(2,Number(res.headers.get('Retry-After'))||2+n)
    if(delay>10)break
    await new Promise(resolve=>setTimeout(resolve,delay*1000))
    continue
   }
   if(!res.ok||/json|text/i.test(res.headers.get('content-type')||''))break
   const data=await res.blob()
   if(token!==run)return
   if(data.size)return clipUrl=URL.createObjectURL(data)
   break
  }
 }finally{clearTimeout(timeout);if(pendingClip===controller)pendingClip=null}
}
function stop(){
 releaseClip();fullOption=false;$('stop').textContent='إيقاف'
 ++run;active=false;queue=[];pos=0;audio.onended=null;audio.onerror=null;audio.pause();audio.removeAttribute('src');audio.load()
 $('stop').hidden=true;$('play').textContent='▶ استماع'
}
$('scope').onchange=()=>{save('scope'+ri,$('scope').value);stop();sync()}
$('repeat').onchange=$('stop').onclick=()=>{stop();sync()}
function fail(token){
 if(token!==run)return
 if(queue[pos]?.start)return offerSurah(token)
 if(queue[pos]&&!queue[pos].retried){
  queue[pos].retried=true
  const nextRun=++run
  $('status').textContent='تعذّر الاتصال، نعيد المحاولة…'
  setTimeout(()=>playOne(nextRun),1100)
  return
 }
 stop();$('status').textContent='تعذّر التشغيل. تحقّق من الإنترنت أو اختر قارئًا آخر.'
}
async function playOne(token){
 if(token!==run)return
 if(pos>=queue.length){stop();$('status').textContent='اكتملت التلاوة';return}
 releaseClip()
 const item=queue[pos]
 let source=item.src
 if(item.start){
  $('stop').hidden=false;$('play').textContent='▶ السورة كاملة'
  $('status').textContent='جارٍ تحميل مقطع الصفحة…'
  try{source=await loadClip(item,token)}catch{return offerSurah(token)}
  if(token!==run)return
  if(!source)return offerSurah(token)
 }
 $('play').textContent='Ⅱ إيقاف مؤقت';$('stop').hidden=false
 $('status').textContent=item.label+($('repeat').value>1?' · المرة '+num(item.round):'')
 audio.onended=()=>{if(token===run){pos++;playOne(token)}}
 audio.onerror=()=>fail(token)
 audio.src=source
 try{await audio.play()}catch(e){
  if(token!==run)return
  if(e.name==='NotAllowedError'){$('play').textContent='▶ تشغيل';$('status').textContent='اضغط لتشغيل التلاوة'}
  else fail(token)
 }
}
$('play').onclick=async()=>{
 const full=fullOption||!!pendingClip
 if(full)stop()
 if(active){if(!audio.paused){audio.pause();$('play').textContent='▶ متابعة'}else{const token=run;try{await audio.play();$('play').textContent='Ⅱ إيقاف مؤقت'}catch{fail(token)}}return}
 const v=voice();if(!v)return
 let items=[]
 if(full||$('scope').value==='surah'){
 items=[{s:selectedSurah,label:sname(selectedSurah),src:v.base+String(selectedSurah).padStart(3,'0')+'.mp3'}]
 }else{
 for(let [s,k] of pageRows){if(items.at(-1)?.s===s)items.at(-1).end=k;else items.push({s,start:k,end:k})}
 for(let it of items){
 it.src='https://api.mp3quran.net/v4/recitations/'+v.code+'/surahs/'+it.s+'/clip?ayah='+it.start+'-'+it.end
 it.label=sname(it.s)+' · صفحة '+num(p)
 }
 }
 if(v.only&&items.some(it=>!v.only.includes(it.s))){$('status').textContent='السورة غير متاحة عند هذا القارئ. اختر قارئًا آخر.';return}
 for(let r=1;r<=+$('repeat').value;r++)queue.push(...items.map(it=>({...it,round:r})))
 active=true;playOne(++run)
}
$('sources').onclick=()=>{
 openBox('عن مصحفي')
 body.append(el('p','القراءات العشر · عشرون رواية. النصوص المتاحة محليًا لثماني روايات بخطوطها وترقيمها. لا يُستبدل نص رواية بأخرى. الصوت والتفسير يحتاجان اتصالًا بالإنترنت.'),
 el('p','يعتمد البحث على نص الرواية المختارة دون التشكيل، ويدعم الرسم الإملائي في حفص. تُحفظ العلامات وآخر صفحة في هذا المتصفح.'))
 for(let [title,url] of [['الموسوعة القرآنية · المصاحف والخطوط والتفسير','https://quranpedia.net/dumps'],['التلاوات · المكتبة الصوتية','https://www.mp3quran.net/ar'],['فهرسة إملائية لحفص · Al Quran Cloud','https://alquran.cloud/']]){
 const a=el('a',title,'row');a.href=url;a.target='_blank';a.rel='noopener';body.append(a)}
 readings.forEach((r,i)=>body.append(el('small',nameOf(i)+' — '+(books[r[2]]?'نص وتلاوة':readers[i].length?'تلاوة فقط':'غير متاح'))))
}
switchTo(ri,p,place&&place.i===ri&&place.p===p?rowFor(place):null)


