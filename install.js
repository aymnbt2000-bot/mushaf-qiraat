;(()=>{
const btn=document.getElementById('installApp'),label=btn.querySelector('span')
const standalone=matchMedia('(display-mode: standalone)')
let installed=standalone.matches||navigator.standalone, promptEvent
const update=()=>label.textContent=installed?'مصحفي مثبّت':'تثبيت مصحفي'
update()
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
window.addEventListener('appinstalled',()=>{installed=true;promptEvent=null;update()})
if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)
btn.onclick=async()=>{
 if(!installed&&promptEvent){
  const event=promptEvent;promptEvent=null;drawer(false)
  try{await event.prompt();await event.userChoice;return}catch{}
 }
 openBox(label.textContent)
 const note=t=>body.append(el('p',t))
 if(installed)return note('مصحفي مثبّت على هذا الجهاز. يمكنك فتحه من أيقونة التطبيق.')
 if(location.protocol==='file:'){
  note('افتح المصحف في المتصفح ثم اختر «تثبيت مصحفي» من القائمة.')
  const link=el('a','فتح موقع مصحفي');link.href='https://aymnbt2000-bot.github.io/mushaf-qiraat/';body.append(link);return
 }
 const ua=navigator.userAgent
 if(/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(ua)&&navigator.maxTouchPoints>1)){
  note('افتح هذه الصفحة في سفاري واضغط على زر المشاركة (مربّع بسهم للأعلى).')
  note('اختر «إضافة إلى الشاشة الرئيسية»، وفعّل «فتح كتطبيق ويب» إن ظهر، ثم اضغط «إضافة».')
 }else if(/Android/.test(ua)){
  note('افتح هذه الصفحة في كروم، ثم اضغط على قائمة المتصفح ⋮ واختر «إضافة إلى الشاشة الرئيسية» ثم «تثبيت» أو «إنشاء اختصار».')
 }else{
  note('في كروم أو إيدج، اضغط على أيقونة التثبيت في شريط العنوان أو اختر تثبيت الموقع كتطبيق من قائمة المتصفح.')
  if(/Mac/.test(ua))note('في سفاري على ماك، اختر «إضافة إلى شريط الأيقونات» من قائمة «ملف».')
 }
 note('إذا لم يظهر الخيار، تأكّد من أن مصحفي غير مثبّت بالفعل أو جرّب متصفحًا آخر.')
}
})()
