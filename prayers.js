'use strict'
;(()=>{
const titles=['دعاء ختم القرآن','أذكار الصباح','أذكار المساء','أذكار بعد الصلاة']
const ending=[
 'اللَّهُمَّ لَكَ الْحَمْدُ أَنْ يَسَّرْتَ لَنَا تِلَاوَةَ كِتَابِكَ، فَتَقَبَّلْ مِنَّا، وَاغْفِرْ لَنَا تَقْصِيرَنَا، وَارْزُقْنَا الْإِخْلَاصَ فِي الْقَوْلِ وَالْعَمَلِ.',
 'اللَّهُمَّ اجْعَلِ الْقُرْآنَ نُورًا لِقُلُوبِنَا، وَهُدًى لَنَا، وَأَعِنَّا عَلَى تَدَبُّرِ آيَاتِهِ وَالْعَمَلِ بِهَا، وَذَكِّرْنَا مِنْهُ مَا نَسِينَا، وَعَلِّمْنَا مِنْهُ مَا جَهِلْنَا.',
 'اللَّهُمَّ اغْفِرْ لَنَا وَلِوَالِدِينَا وَلِمَنْ عَلَّمَنَا وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ، وَارْحَمْ مَوْتَانَا، وَاشْفِ مَرْضَانَا، وَاخْتِمْ لَنَا بِالْخَيْرِ، وَصَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ.'
]
const shortSurahs=()=>[112,113,114].map(s=>books.hafs.b+'\n'+books.hafs.rows.filter(a=>a[0]===s).map(a=>a[5]+' ﴿'+num(a[1])+'﴾').join(' ')).join('\n\n')
const kursi=()=>books.hafs.rows.find(a=>a[0]===2&&a[1]===255)[5]
function daily(eve){
 const {text,footnote:f}=hisn[26][1],t=text.slice()
 t[1]='أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\n'+kursi()
 t[2]=shortSurahs()+'\n(ثلاث مرات)'
 t[3]=t[3].split('وإذا')[0].trim()
 t[4]=t[4].split('وإذا')[0].trim()
 if(eve){
  t[3]=t[3].replace('أصبحنا وأصبح','أمسينا وأمسى').replaceAll('هذا اليوم','هذه الليلة').replaceAll('ما بعده','ما بعدها')
  t[4]=f[6].split(':').pop().trim()
  t[6]=t[6].replace('أصبحت','أمسيت')
  t[7]=t[7].replace('أصبح','أمسى')
  t[15]=[21,22].map(k=>f[k].split(':').pop().trim()).join('، ')
  t[16]=t[16].replace('أصبحنا','أمسينا')
 }
 return t.filter((_,k)=>eve?![19,20,21].includes(k):k!==23)
}
function afterPrayer(){
 const t=hisn[24][1].text.slice()
 t[4]=shortSurahs()+'\nبعد كل صلاة مرة واحدة، وبعد المغرب والفجر ثلاث مرات.'
 t[5]=kursi()+'\nعقب كل صلاة.'
 return t
}
let filter='',scroll=0
function library(){
 openBox('الأذكار ودعاء الختم')
 const q=el('input'),grid=el('div',null,'prayerGrid'),list=el('div',null,'chapters')
 q.type='search';q.placeholder='ابحث في أبواب الأذكار…';q.ariaLabel=q.placeholder;q.value=filter
 const desc=el('small','حصن المسلم · سعيد بن علي بن وهف القحطاني')
 const src=el('a','مصدر البيانات');src.href='https://github.com/rn0x/hisn_almuslim_json';src.target='_blank';src.rel='noopener'
 desc.append(' · ',src)
 const heading=el('h3',null,'subhead')
 body.append(grid,heading,q,list,desc)
 function render(){
  filter=q.value
  const term=norm(filter);list.replaceChildren();grid.replaceChildren()
  titles.forEach((t,i)=>{if(!term||norm(t).includes(term))grid.append(button(t,()=>detail(-1-i)))})
  hisn.forEach(([name,c],i)=>{
   if(!term||norm(name).includes(term)||c.text.some(t=>norm(t).includes(term))){
    const b=button(name,()=>detail(i),'row');b.append(el('small',num(c.text.length)+' نص'));list.append(b)
   }
  })
  heading.textContent='أبواب حصن المسلم · '+num(list.childElementCount)
  if(!list.childElementCount&&!grid.childElementCount)list.append(el('p','لا توجد نتائج. جرّب كلمة أخرى.'))
 }
 q.oninput=render;render();list.scrollTop=scroll
}
function detail(i){
 scroll=body.querySelector('.chapters')?.scrollTop||0
 const code=-1-i,title=i>=0?hisn[i][0]:titles[code]
 const data=i>=0?hisn[i][1]:[null,hisn[26][1],hisn[26][1],hisn[24][1]][code]
 const items=i>=0?data.text:[()=>ending,()=>daily(false),()=>daily(true),afterPrayer][code]()
 openBox(title)
 const nav=el('div',null,'line'),back=button('→ كل الأذكار',library),count=el('small'),card=el('div',null,'prayerText')
 const note=el('small',i===-1?'دعاء مقترح عند الختم، وليس صيغة منسوبة للنبي ﷺ.':'حصن المسلم · '+(i<0?hisn[code===3?24:26][0]:title))
 nav.append(back,count);body.append(nav,note)
 if(i===-1){card.textContent=ending.join('\n\n');body.append(card);return}
 const tools=el('div',null,'line dhikrTools'),previous=button('السابق',()=>display(at-1)),next=button('التالي',()=>at===items.length-1?library():display(at+1),'primary')
 const counter=button('',()=>{ticks[at]++;refresh()}),reset=button('تصفير',()=>{ticks[at]=0;refresh()})
 const refs=el('details'),label=el('summary','المراجع والهوامش'),notes=el('div')
 refs.append(label,notes);tools.append(previous,counter,reset,next);body.append(card,tools,refs)
 let at=0,ticks=items.map(()=>0)
 function refresh(){counter.textContent='عدّاد · '+num(ticks[at]);reset.disabled=!ticks[at]}
 function display(n){
  at=n;card.textContent=items[n].trim()
  card.style.font=card.textContent.includes('ٱ')?'23px/1.85 hafs,serif':'20px/1.85 "Traditional Arabic",Arial,sans-serif'
  card.scrollTop=0;modal.scrollTop=0;count.textContent=num(n+1)+' من '+num(items.length)
  previous.disabled=n===0;next.textContent=n===items.length-1?'تمّ':'التالي';refresh()
  refs.open=false;notes.replaceChildren()
  const f=data.footnote,matched=f.length===items.length
  label.textContent=matched?'مرجع النص':'مراجع الباب وهوامشه'
  for(const t of matched?[f[n]]:f)notes.append(el('p',t))
  refs.hidden=!f.length
 }
 display(0)
}
$('devotions').onclick=()=>{scroll=0;filter='';library()}
})()
