// The five demo identities share one local scenario, separate from the booking sandbox.
const demoKey='safar.showcase.1',routes=['traveler','family','supervisor','company','admin']
const inDemo=()=>key===demoKey
function isoDay(offset=0){
 const dt=new Date();dt.setDate(dt.getDate()+offset)
 return [dt.getFullYear(),String(dt.getMonth()+1).padStart(2,'0'),String(dt.getDate()).padStart(2,'0')].join('-')
}
function sampleOffer(){
 return {category:'عمرة',name:'عمرة النور',city:'مكة المكرمة والمدينة',date:isoDay(45),days:9,price:34600,seats:24,hotel:'دار الإيمان',stars:4,meals:'إفطار وعشاء',service:'طيران ذهاب وعودة وانتقالات وحافلة للمزارات',plan:'٥ أيام في مكة ثم ٤ أيام في المدينة وزيارة مسجد قباء',policy:'استرداد كامل حتى ٢١ يومًا قبل السفر، ثم خصم ٢٠٪ حتى موعد المغادرة.',pic:'medina',provider:agency(),type:1,score:'جديدة'}
}
const stamp24=t=>new Date(t).toTimeString().slice(0,5)
function buildDemo(simple){
 const x=initial(),time=now()
 Object.assign(x,{simple,phase:4,member:2,people:2,auth:true,total:77000,paid:77000,ready:[0,1,2,3],att:[0,1,2,3,4,6],deleg:true,checked:true,
   condition:'حالة مستقرة • متابعة دورية',risk:'عادية',time:stamp24(time-3600000),taken:'حسن محمود',takenAt:time-3600000,
   staffName:'مريم سمير',fav:[1,2],compare:[0,1],notice:'التحرك من بهو الفندق بعد اكتمال الحضور. حافلة المجموعة أ رقم ٣.',request:'تجول حر',
   archive:[{name:'إسطنبول في الربيع',phase:5,paid:24800},{name:'عمرة شعبان',phase:5,paid:31700}],
   others:['ريم عادل','طارق جمال','نادية سعيد','يوسف سامي','هبة علي'],
   staffReviews:[['عمرة شعبان','تنظيم التجمع كان ممتازًا',5],['رحلة المدينة','محتاجين وقت أطول للزيارات',4]],
   license:{firm:'دروب للسياحة',number:'EG-25871',expiry:isoDay(360)},
   complaints:[{reason:'الخدمة',body:'لم يصلني رقم الحافلة في رسالة الحجز.'},{reason:'تأخر التواصل',body:'طلبت تأكيد موعد الانتقال للفندق.',result:'تم إرسال الموعد وبيانات المشرف.'}],
   reports:[{title:'تغيير نقطة ركوب الحافلة',stage:1,owner:x.leader,where:'بهو الفندق',critical:false,escalated:true,t:time-720000,ack:time-630000,history:['طلب من المسافر لمراجعة نقطة الركوب','صُعّد للشركة بعد دقيقة','استلم عمر عادل الطلب']},
   {title:'مساعدة في العثور على حقيبة',stage:3,owner:x.leader,where:'منطقة الوصول',critical:false,escalated:false,t:time-7500000,ack:time-7470000,history:['تم الاستلام','تسلّم المسافر الحقيبة وأُغلق الطلب']}],
   events:[
    ['استلم المشرف طلب مراجعة نقطة الركوب',[0,1,2,3],'incident:0',10],
    ['تجمع المجموعة أ في ساحة الفندق • 16:30',[0,1,2],'rally',22],
    ['رحلة بانتظار قرار الإدارة • عمرة النور',[3,4],'offers',38],
    ['تأكيد موعد دواء الصباح بواسطة حسن',[0,1],'med',60],
    ['طلب اعتماد المشرفة مريم سمير',[3],'assignments',93],
    ['شكوى جديدة بخصوص رقم الحافلة',[4],'complaints',112],
    ['طلب ترخيص دروب للسياحة',[4],'firms',140]
   ].map(([title,to,route,m])=>({title,to,route,t:time-m*60000})),
   orders:[
    ['منى إبراهيم',0,1,38500,38500,'مؤكد',1],['ريم عادل',0,2,77000,77000,'مؤكد',2],
    ['يوسف سامي',0,1,38500,38500,'مؤكد',3],['نادية سعيد',0,2,77000,77000,'مؤكد',3],
    ['سارة علي',3,2,372000,18600,'للمراجعة',0],['محمود هشام',3,1,186000,9300,'بانتظار السداد',5],
    ['كريم عاطف',3,1,186000,9300,'للمراجعة',6]
   ].map(([name,tripIndex,count,sum,paid,state,age],i)=>({name,tripIndex,count,sum,paid,state,day:isoDay(-age),code:'SC-'+(2049+i)})),
   orderDay:isoDay(-4)
 })
 x.trips[0].lock=x.trips[3].lock=true
 x.trips[0].seats-=8;x.trips[3].seats-=4
 x.trips[0].date=new Date().toLocaleDateString('ar-EG',{day:'numeric',month:'long',numberingSystem:'latn'})
 return x
}
function useDemo(){
 const simple=d.simple;key=demoKey
 let saved
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 d=saved||buildDemo(simple)
 if(!saved){d.offers=[{data:sampleOffer(),stage:'pending',source:3}];save()}
}
function openProfiles(){
 const copy=['الحجز والبرنامج والمحفوظات','الموقع وتأكيد الدواء','الحضور والتجمعات والبلاغات','الحجوزات وإضافة الرحلات','اعتماد الرحلات والتراخيص']
 sheet('تبديل الحساب','<p>بيانات تجريبية مترابطة على الجهاز ده.</p>'+roles.map((r,j)=>line(['user','users','headset','building-2','shield-check'][j],r+' · '+(j===0?person():j===3?esc(agency()):esc(contactFor(j).person)),copy[j],'switch:'+j)).join('')+
 btn(inDemo()?'العودة لتجربة الحجز المنفصلة':'فتح الرحلة التجريبية بالأدوار الخمسة','workspace','btn soft','repeat-2'))
}
function swapWorkspace(){
 if(inDemo()){
  key='safar.v5';try{d=JSON.parse(localStorage.getItem(key))||initial()}catch{d=initial()}
  writePref('workspace','booking')
 }else{useDemo();writePref('workspace','demo')}
 chatSessions.forEach(s=>clearTimeout(s.timer));chatSessions.clear()
 q='';cat=sort=limit=pick=0;role=0;ret='';history.replaceState(null,'',location.pathname+location.search)
 go(d.phase&&!d.simple?'journey':root(),true)
}
const roleBadge=()=>'<button class="roleBadge" data-do="roles">'+ic('repeat-2')+('تبديل الحساب')+'</button>'
function identity(title,desc,icon){
 return '<div class="identity"><span>'+ic(icon)+'</span><div class=grow><small>'+title+(inDemo()?' · تجريبي':'')+'</small><b>'+desc+'</b></div>'+roleBadge()+'</div>'
}
const miniStat=(icon,val,label,action)=>btn('<span>'+ic(icon)+'</span><strong>'+val+'</strong><small>'+label+'</small>',action,'miniStat')
const metrics=(...items)=>'<div class="metrics">'+items.join('')+'</div>'
function familyHome(){
 return screen('أسرتي',identity('حساب الأسرة',esc(contactFor(1).person),'users')+
 '<div class="relativeCard"><div class=pair><span class="initials">'+person().slice(0,1)+'</span><div class=grow><h2>'+person()+'</h2>'+esc(trip().name)+'</div>'+tag(signals[d.signal])+'</div>'+
 '<button class="familyMap" data-do="map">'+ic('map-pin')+'<b>عرض الموقع</b></button><small>'+locationText()+'</small></div>'+
 stateLink()+medLine()+meeting()+line('heart-pulse',esc(d.condition||'الملف الصحي'),d.deleg?'مفوّض بتأكيد الدواء':'متابعة فقط','med')+
 line('bell','تنبيهات الأسرة',events().length+' إشعارات','notes')+btn('طلب تدخل المشرف','familyHelp','btn soft','hand-heart')+call())
}
function supervisorHome(){
 const roster=rosterForLead(),open=d.reports.filter(x=>!x.familyOnly&&x.stage<3)
 return screen('مجموعتي',identity('مشرف المجموعة '+esc(d.group),esc(contactFor(2).person),'headset')+
 '<div class="opsCard"><small>'+esc(trip().name)+' · '+esc(agency())+'</small><h2>'+esc(d.meet)+' · '+esc(d.hour)+'</h2>'+
 pair('<b>حضور التجمع</b>',d.att.length+' من '+roster.length)+'<progress value="'+d.att.length+'" max="'+roster.length+'"></progress>'+btn('تسجيل الحضور','attendance','opsAction','user-check')+'</div>'+
 metrics(miniStat('users',roster.length,'المسافرون','attendance'),miniStat('clock',roster.length-d.att.length,'لم يحضروا','attendance'),miniStat('flag',open.length,'بلاغات مفتوحة','reports'))+
 '<h2 class=opsHeading>متابعة المجموعة</h2>'+(d.request?line('message-circle','طلب '+esc(d.request),person(),'request'):'')+
 line('map-pin','تنظيم التجمع',esc(d.meet)+' · '+d.radius+' متر','organize')+line('heart-pulse','متابعة '+person(),medStatus(),'travelerInfo')+
 line('notebook-pen','اقتراح رحلة للشركة','إعداد مسودة ومتابعة المراجعة','offers')+
 line('user-check','اعتماد المشرف',d.approved?'تم الاعتماد':'طلب حساب مشرف جديد','staffSignup')+
 btn(d.finish?'تم تأكيد العودة':'تأكيد عودة المجموعة','finishCheck','btn soft'))
}
function orders(){
 const list=(d.orders||[]).map((o,i)=>({...o,action:'order:'+i}))
 if(d.phase)list.unshift({name:d.person,tripIndex:d.book,count:d.people,paid:d.paid,sum:total(),state:status[d.phase],code:'SC-2048',day:d.orderDay||isoDay(),action:'primaryOrder'})
 return list
}
function paidAll(){return orders().reduce((n,o)=>n+o.paid,0)}
function ordersView(){
 const all=orders()
 return screen('الحجوزات',pair('<h2>'+all.length+' حجوزات</h2>',tag(money(paidAll())+' محصّلة'))+
 tabs(['الكل','للمراجعة','غير مكتملة السداد'],orderFilter,'orderFilter')+
 (all.filter(o=>!orderFilter||(orderFilter===1?['للمراجعة',status[1]].includes(o.state):o.paid<o.sum)).map(o=>line('ticket',esc(o.name)+' · '+o.code,esc(d.trips[o.tripIndex].name)+' · عدد المسافرين '+o.count+'<br>'+o.state+' · '+money(o.paid),o.action)).join('')||panel('لا توجد حجوزات مطابقة للفلتر.','soft')))
}
function orderSheet(i){
 const o=d.orders[i]
 sheet(o.code,'<h2>'+esc(o.name)+'</h2>'+line('plane',esc(d.trips[o.tripIndex].name),o.state+' · عدد المسافرين '+o.count)+panel(pair('القيمة',money(o.sum))+pair('المدفوع',money(o.paid))+pair('المتبقي',money(o.sum-o.paid)),'soft')+
 (o.state==='للمراجعة'?btn('تأكيد المراجعة','orderApprove:'+i):o.paid<o.sum?btn('محاكاة سداد المتبقي','orderPaid:'+i):btn('تم','close')))
}
function paymentChart(){
 const points=Array.from({length:7},(_,i)=>{const day=isoDay(i-6),sum=orders().filter(o=>o.day===day).reduce((s,o)=>s+o.paid,0)
 return {day,sum}})
 const max=Math.max(1,...points.map(p=>p.sum))
 return '<div class="opsCard sales"><small>المدفوع على حجوزات آخر ٧ أيام</small><h2>'+money(points.reduce((s,p)=>s+p.sum,0))+'</h2><div class="salesChart">'+points.map(({day,sum})=>'<button data-do="bar:'+day+'" aria-label="'+day+' · '+money(sum)+'"><i style="height:'+Math.max(3,Math.round(sum/max*62))+'px"></i>'+day.slice(-2)+'</button>').join('')+'</div></div>'
}
let orderFilter=0
function companyHome(){
 const pending=offers().filter(o=>o.stage==='company').length,open=d.reports.filter(r=>r.stage<3&&r.escalated).length
 return screen('لوحة الشركة',identity('شركة السياحة',esc(agency()),'building-2')+paymentChart()+
 metrics(miniStat('ticket',orders().length,'الحجوزات','bookings'),miniStat('plane',d.trips.filter(t=>agency(t)===agency()).length,'رحلات منشورة','publish'),miniStat('siren',open,'تصعيد مفتوح','reports'))+
 btn('إضافة رحلة جديدة','addOffer','btn','plus')+
 pair('<h2 class=opsHeading>إدارة الرحلات</h2>',link('كل الطلبات','offers'))+
 line('files','طلبات النشر',pending+' من المشرفين · '+offers().filter(o=>o.stage==='pending').length+' لدى الإدارة','offers')+
 line('users','التوزيع والجاهزية',lead()+(d.staffName&&!d.approved?' · طلب اعتماد جديد':''),'assignments')+
 line('chart-no-axes-combined','الأداء والتقييمات','الاستجابة للبلاغات وآراء المسافرين','performance')+
 line('badge-check','التراخيص',d.license?esc(d.license.firm)+(d.licenses?' · معتمدة':' · للمراجعة'):'تقديم طلب','license')+
 (d.phase?line('luggage',esc(trip().name),status[d.phase],'bookings'):'')+
 (d.phase===3?btn('بدء الرحلة','start'):active()?btn('تحديث البرنامج','update','btn soft')+btn('إنهاء الرحلة','end','btn danger'):''))
}
function adminHome(){
 const waiting=offers().filter(o=>o.stage==='pending'),complaints=d.complaints.filter(o=>!o.result).length
 return screen('إدارة المنصة',identity('مسؤولة المنصة',esc(contactFor(4).person),'shield-check')+
 '<div class="opsCard"><small>مركز المراجعة</small><h2>'+(waiting.length+complaints+Number(!!d.license&&!d.licenses))+' طلبات مفتوحة</h2>'+
 btn('مراجعة طلبات النشر','offers','opsAction','clipboard-check')+'</div>'+
 metrics(miniStat('plane',waiting.length,'بانتظار القبول','offers'),miniStat('messages-square',complaints,'شكاوى مفتوحة','complaints'),miniStat('building-2',new Set(agencies).size+Number(!!d.licenses),'شركات معتمدة','firms'))+
 '<h2 class=opsHeading>قائمة المراجعة</h2>'+
 waiting.slice(0,2).map(o=>line('ticket',esc(o.data.name),esc(o.data.provider)+' · '+money(o.data.price),'offer:'+offers().indexOf(o))).join('')+
 line('badge-check','الشركات والتراخيص',d.license&&!d.licenses?esc(d.license.firm)+' · طلب جديد':'مراجعة الشركات المعتمدة','firms')+
 line('plane','مراقبة الرحلات',d.trips.length+' رحلات منشورة','monitor')+line('flag','المخالفات',d.open?'الحجوزات متاحة':'حجوزات الشركة موقوفة','violation')+
 line('wallet','إجمالي التحصيل',money(paidAll()),'finance'))
}
function deskScreens(){
 switch(page){
 case 'offerEditor':return offerEditor()
 case 'offerDetail':return offerDetail()
 case 'offers':return offerList()
 case 'family':if(linked())return familyHome();break
 case 'group':if(active())return supervisorHome();break
 case 'company':return companyHome()
 case 'admin':return adminHome()
 case 'bookings':if(d.orders)return ordersView();break
 case 'publish':return screen('رحلات الشركة',btn('إضافة رحلة جديدة','addOffer','btn','plus')+line('files','طلبات النشر','المسودات وملاحظات الإدارة','offers')+
 d.trips.map((t,i)=>agency(t)!==agency()?'':line('plane',esc(t.name),esc(t.date)+' · '+money(t.price)+(t.lock?' · مقفل بعد الحجز':' · تعديل'),t.lock?'auditListing:'+i:'editListing:'+i)).join(''))
 }
}
function deskAction(a,v,i){
 switch(a){
 case 'roles':return openProfiles()
 case 'workspace':return swapWorkspace()
 case 'tryBooking':{
  const t=d.trips[pick],provider=agency(t)
  swapWorkspace()
  if(d.phase>0&&d.phase<5)return toast('فيه حجز قائم في تجربة الحجز المنفصلة')
  pick=d.trips.findIndex(x=>x.name===t.name&&x.date===t.date&&agency(x)===provider&&x.price===t.price)
  if(pick===-1){pick=d.trips.push({...t,provider,lock:false})-1;save()}
  return go('detail')
 }
 case 'auditListing':return sheet('العرض المنشور',draftSummary(d.trips[i])+btn('إغلاق','close'))
 case 'order':return orderSheet(i)
 case 'orderFilter':orderFilter=i;return render()
 case 'orderApprove':case 'orderPaid':{
  const o=d.orders[i]
  if(a==='orderPaid')o.paid=o.sum
  o.state=o.paid===o.sum?'مؤكد':'بانتظار السداد'
  notify('تحديث الحجز '+o.code+' · '+o.state,[3],'order:'+i)
  return rerender('تم تحديث الحجز')
 }
 case 'bar':{
  const list=orders().filter(o=>o.day===v)
  return sheet('حجوزات '+v,list.map(o=>line('ticket',esc(o.name),o.code+' · '+money(o.paid),o.action)).join('')||panel('لا توجد حجوزات في اليوم ده.','soft'))
 }
 default:return offerAction(a,i)
 }
}
// Direct links can also be opened from a tab already showing the app.
window.addEventListener('hashchange',()=>{
 const index=routes.indexOf(location.hash.slice(1))
 if(index<0)return
 if(!inDemo())useDemo()
 switchRole(index)
})
