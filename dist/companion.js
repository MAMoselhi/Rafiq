// Session-only UI rehearsal. No network calls or persistence.
const chatSessions=new Map()
const chatBadge=`<svg class="pilot" viewBox="0 0 64 64" aria-hidden="true" fill="none">
<circle cx="32" cy="32" r="32" fill="#1554df"/>
<circle cx="32" cy="31" r="27" fill="#276eff"/>
<g class="pilotHead">
<rect x="7" y="30" width="50" height="14" rx="6" fill="#65e7eb"/>
<rect x="11" y="18" width="42" height="34" rx="16" fill="#f4fbff"/>
<rect x="15" y="26" width="34" height="21" rx="10.5" fill="#092452"/>
<g class="eyes" fill="#79f5ff"><rect x="22" y="31" width="4" height="8" rx="2"/><rect x="38" y="31" width="4" height="8" rx="2"/></g>
<path d="M29 40q3 3 6 0" stroke="white" stroke-width="1.8" stroke-linecap="round"/>
<path d="M15 22L11 15Q31 2 53 15L49 22Z" fill="#fff"/>
<path d="M15 21H49Q48 28 32 25Q16 28 15 21" fill="#102e68"/>
<path d="M23 14l7 1 2-2 2 2 7-1-3 3-6 2-6-2Z" fill="#ef9223"/>
<path d="M54 41Q54 51 42 51" stroke="#60eaf4" stroke-width="3" stroke-linecap="round"/><rect x="37" y="48" width="9" height="5" rx="2.5" fill="#062b68"/></g></svg>`
const session=()=>{if(!chatSessions.has(role))chatSessions.set(role,{items:[],draft:'',origin:page});return chatSessions.get(role)}
function suggestions(){
 const topics={
 booking:['tickets','إزاي أحجز رحلة؟','اختار رحلة وقارن سعر الفرد واسم الشركة. حدّد الغرفة وعدد المسافرين، وراجع الملف الصحي قبل دفع المقدم.','استكشف الرحلات','home'],
 pay:['wallet','هدفع كام وإمتى؟','المقدم 5% من الإجمالي. الشركة بتراجع الحجز خلال 24 ساعة. بعد تأكيد التفاصيل عندك 48 ساعة لدفع الباقي.','عرض رحلتي','journey'],
 family:['users','إزاي أطمن على أهلي؟','بعد تأكيد الحجز، افتح الاستعداد للسفر وابعث دعوة لشخص في نفس الرحلة. بعد موافقة الطرفين، المتابعة بتبدأ مع انطلاق الرحلة.','جرّب ربط الأسرة','lesson:0'],
 medicine:['pill','فين أضيف الدواء؟','من «صحتي» افتح الدواء والموعد وسجّل بياناتك حسب تعليمات الطبيب. التذكير بيبدأ مع انطلاق الرحلة.','افتح صحتي','care'],
 missed:['bell-ring','لو الجرعة ما اتأكدتش؟','الأسرة المرتبطة بتتنبّه عشان تتحقق. للحالات عالية الخطورة، بيتصعّد طلب التحقق للمشرف بعد المهلة المسجلة حسب الطبيب. عدم التأكيد وحده ما يحددش حالة الشخص.','جرّب تذكير الدواء','lesson:1'],
 map:['map-pin','فين موقع أسرتي؟','افتح الخريطة من الأمان واختار اسم الشخص المرتبط. راجع وقت آخر تحديث، لأن مكان الهاتف ممكن يختلف عن مكان الشخص.','عرض الخريطة','familyMap'],
 meet:['flag','فين التجمع الجاي؟','هتلاقي المكان والموعد تحت «التجمع القادم» في رحلتي. اضغط على المكان لعرضه على الخريطة.','خريطة التجمع','rally'],
 help:['hand-heart','إزاي أوصل للمشرف؟','من طلب المساعدة تقدر تتصل بالمشرف أو تبلغه إنك انفصلت عن المجموعة. الرسائل هنا ما بتوصلش للمشرف.','طلب مساعدة','help'],
 guide:['book-open','إزاي أستخدم التطبيق؟','في دليل الأمان هترافق حسن وأحمد في أربع مواقف عن الموقع والدواء والاستغاثة وبطاقة الطوارئ. تقدر تجرّبها من غير حجز.','افتح دليل الأمان','academy'],
 invite:['users','إزاي أقبل دعوة الأسرة؟','افتح أسرتي وراجع الدعوة وصلاحيات المشاركة قبل الموافقة. يلزم وجودكم في نفس الرحلة.','أسرتي','family'],
 delegate:['pill','أقدر أؤكد الجرعة؟','تقدر تأكدها لو معاك تفويض، وبعد التحقق الفعلي من تناولها. راجع حالة التفويض من أسرتي.','مراجعة الأسرة','family'],
 check:['clipboard-check','إزاي أراجع الجاهزية؟','افتح مجموعتي وراجع الحضور والبطارية والإنترنت والأدوية لكل مسافر قبل إرسال الجاهزية للشركة.','مجموعتي','group'],
 report:['siren','إزاي أتابع البلاغات؟',role===2?'افتح البلاغات حسب الأولوية، استلم البلاغ وابدأ الفحص، ووثّق نتيجة التحقق قبل الإغلاق.':'البلاغات التي لم تُستلم خلال دقيقة تظهر في التصعيد. راجع الاستجابة وكلف مشرفًا بديلًا عند الحاجة.','عرض البلاغات','reports'],
 post:['plane','إزاي أضيف رحلة؟','حدّد الوجهة وموعد السفر والسعر والمقاعد. كمّل تفاصيل الإقامة والبرنامج والإلغاء. احفظ مسودة أو ابعت الطلب للمراجعة.','إضافة رحلة','addOffer'],
 approvals:['clipboard-check','فين طلبات نشر الرحلات؟','افتح الطلب وراجع التفاصيل. تقدر تعتمده للنشر أو ترجعه بملاحظات محددة.','مراجعة الطلبات','offers'],
 review:['tickets','إزاي أراجع الحجز؟','راجع بيانات الحجز وتواصل مع المسافر لتأكيد التفاصيل وتوافر الأماكن قبل بدء مهلة السداد.','الحجوزات','bookings'],
 firm:['building-2','فين طلبات الترخيص؟','راجع بيانات الشركة والترخيص وتاريخ الصلاحية قبل الاعتماد.','عرض التراخيص','firms'],
 claim:['message-square','إزاي أتابع الشكاوى؟','اختار شكوى قيد المراجعة وسجل نتيجة المراجعة لإرسال الرد للمسافر.','عرض الشكاوى','complaints']
 }
 let order=[active()?['meet',linked()?'map':'family','help','missed','medicine']:d.phase===3?['family','medicine','guide','pay']:['booking','family','medicine','pay','guide'],['invite','delegate'],['report','check','post'],['post','review','report'],['approvals','firm','claim']][role]
 if(!role&&session().origin==='care')order=['medicine','missed',...order.filter(k=>!['medicine','missed'].includes(k))]
 if(!role&&['detail','hotel'].includes(session().origin)){
 const t=d.trips[pick]
 topics.summary=['plane','إيه تفاصيل رحلة '+t.name+'؟',t.name+' · '+t.city+'\n'+agency(t)+' · '+t.date+' · '+duration(t)+'\nالإقامة في '+t.hotel+' ('+t.stars+' نجوم) مع '+t.meals+'.\n'+t.service+'\nالسعر بيبدأ من '+money(t.price)+' للفرد، والمقدم '+money(t.price*.05)+'. المتاح '+t.seats+' مقاعد.','شوف الفندق','chatHotel:'+pick]
 topics.policy=['file-text','إيه سياسة الإلغاء؟',t.policy,'تفاصيل الرحلة','trip:'+pick]
 topics.pay=['wallet','المقدم كام للفرد؟','المقدم ٥٪ من سعر الغرفة المختارة، وبيبدأ من '+money(t.price*.05)+' للفرد في رحلة '+t.name+'.','راجع الرحلة','trip:'+pick]
 order=['summary','pay','policy','booking','family']
 }
 if(!role&&session().origin==='safety')order=active()?['help','missed',linked()?'map':'family','guide']:['family','missed','guide']
 return order.map(k=>topics[k])
}
function chatView(){
 const c=session(),topics=suggestions(),start=!c.items.length
 const bubbles=c.items.map(m=>'<div class="bubble '+(m.me?'mine':'theirs')+'"><div dir=auto>'+esc(m.text)+'</div>'+(m.action?btn(esc(m.label)+' '+ic('arrow-left'),m.action,'jump'):'')+'<time>'+stamp(m.time)+'</time></div>').join('')
 return '<div class=chatShell><header>'+round('chevron-right','back','رجوع')+'<div class="flex grow">'+chatBadge+'<div><b>مساعد رفيق</b><small>معاينة • ردود توضيحية</small></div></div>'+round('ellipsis','chatMenu','خيارات المحادثة')+'</header>'+
 (!role&&active()?'<div class=urgent><span>المحادثة لا تُرسل بلاغات</span>'+btn('استغاثة SOS','sos','quickSOS','siren')+'</div>':'')+
 '<div class=conversation><div class=chatIntro>'+chatBadge+'<h1>أقدر أساعدك في إيه؟</h1><p>'+(role?'اختار سؤال عن مهامك عشان تعرف الخطوة الجاية.':active()?'اسأل عن التجمع أو متابعة الأسرة أثناء الرحلة.':'اختار سؤال وجرّب الوصول للخدمة اللي محتاجها.')+'</p></div>'+
 (start?'<div class=chatQuestions>'+topics.slice(0,4).map(([i,q],j)=>line(i,q,'','quick:'+j)).join('')+'</div>':'')+
 '<div class=thread role=log aria-live=polite>'+bubbles+(c.pending?'<div class="bubble theirs typing" aria-label="جاري عرض الرد"><i></i><i></i><i></i></div>':'')+'</div></div>'+
 '<div class=composer>'+(!start&&!c.pending?'<div class=shortcuts>'+topics.map(([,q],j)=>btn(q,'quick:'+j,'chip')).join('')+'</div>':'')+
 '<form data-form=chat><textarea name=message rows=1 dir=auto maxlength=500 aria-label="رسالتك" placeholder="اكتب سؤالك هنا…" autocomplete=off>'+esc(c.draft)+'</textarea><button aria-label="إرسال" '+(c.pending||!c.draft.trim()?'disabled':'')+'>'+ic('send-horizontal')+'</button></form><small>للتجربة فقط. تجنّب كتابة بيانات شخصية أو طبية.</small></div></div>'
}
function chatScroll(){let log=$('.conversation');if(log&&session().items.length)log.scrollTop=log.scrollHeight}
function chatSend(message,index){
 const c=session(),items=suggestions(),q=message.trim()
 if(!q||c.pending)return
 let choice=items[index]||items.find(t=>t[1]===q)
 if(!choice){
 const patterns=[/أضيف|اضيف|نشر|طلبات نشر/,/إلغاء|الغاء/,/تفاصيل|رحلة|فندق|اقامة|إقامة|سعر|ميعاد/,/تجمع|التجمع/,/دواء|دوا|ادوي|أدوي|جرع/,/موقع|عائل|أهل|اهل|أسرت|اسرت/,/حجز|احجز|أحجز/,/دفع|سعر|مقدم/,/مشرف|مساعد/,/بلاغ/,/ترخيص/,/شكاو/]
 const p=patterns.find(x=>x.test(q));if(p)choice=items.find(x=>p.test(x[1]))
 if(items[0]?.[0]==='plane'){
 if(/إلغاء|الغاء/.test(q))choice=items[2]
 else if(/مقدم|دفع/.test(q))choice=items[1]
 else if(/احجز|أحجز|حجز/.test(q))choice=items[3]
 }
 }
 if(/نجدة|إسعاف|اسعاف|استغاث|خطر|طوارئ|sos/i.test(q))choice=['','','لم يُرسل أي بلاغ. عند وجود خطر تواصل فورًا مع الطوارئ المحلية. هذه المحادثة للتجربة فقط.',!role&&active()?'فتح شاشة الاستغاثة':null,!role&&active()?'sos':null]
 c.items.push({me:true,text:q,time:now()});c.draft='';c.pending=true
 render()
 const id=role
 c.timer=setTimeout(()=>{
 c.pending=false
 c.items.push({text:choice?.[2]||'دي معاينة لواجهة المحادثة. جرّب سؤال من الاقتراحات تحت عشان تشوف نموذج للرد والخطوة التالية.',time:now(),label:choice?.[3],action:choice?.[4]})
 if(page==='chat'&&role===id){const focused=document.activeElement?.name==='message';render();if(focused)$('.composer textarea').focus()}
 },650)
}
function chatMenu(){sheet('خيارات المحادثة','<p>الردود هنا مكتوبة مسبقًا. رسائلك بتفضل في التبويب الحالي فقط وبتختفي مع إعادة تحميل الصفحة.</p>'+btn('محادثة جديدة','chatClear','btn soft','message-circle-plus')+btn('العودة للمحادثة','close'))}
document.addEventListener('input',e=>{if(e.target.name!=='message')return;let el=e.target;session().draft=el.value;el.style.height='auto';el.style.height=Math.min(el.scrollHeight,122)+'px';$('.composer button').disabled=session().pending||!el.value.trim()})
document.addEventListener('keydown',e=>{if(e.target.name==='message'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();chatSend(e.target.value)}})
window.visualViewport?.addEventListener('resize',()=>{document.documentElement.style.setProperty('--chatHeight',window.visualViewport.height+'px');if(page==='chat')chatScroll()})
