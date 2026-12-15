// Keep the selected role independent of live trip state and of the booking sandbox.
const roleIcons=['luggage','users','headset','building-2','shield-check']
const roleIntents=[
  'استكشف الرحلات وتابع حجزك وبرنامجك',
  'اطمّن على مسافر وتابع مواعيد الدواء',
  'سجّل الحضور وتابع البلاغات والتجمعات',
  'أضف رحلة وراجع الحجوزات وأدر المجموعة',
  'راجع طلبات النشر والتراخيص والشكاوى'
]
function chooseRole(launch=false){
  const items=roles.map((title,id)=>{
    const label=id===3?esc(agency()):esc(contactFor(id).person)
    const current=!launch&&role===id
    return '<button class="pathChoice'+(current?' currentChoice':'')+'" data-do="switch:'+id+'">'+
      '<span class="box">'+ic(roleIcons[id])+'</span><span class=grow><b>'+title+'</b><small>'+
      (launch?roleIntents[id]:label)+'</small></span>'+ic(current?'circle-check':'chevron-left')+'</button>'
  }).join('')
  if(!launch)return sheet('تبديل الحساب',items+btn(inDemo()?'فتح تجربة الحجز المنفصلة':'العودة إلى الرحلة المشتركة','workspace','btn soft','repeat-2'))
  return '<section class="choosePath">'+logo+'<h1>هتستخدم رفيق إزاي؟</h1><p>اختار دورك عشان تفتح الصفحة المناسبة ليك. تقدر تغيّره من «حسابي».</p>'+items+
    '<small>الحسابات والبيانات للتجربة فقط. استخدم بيانات وهمية.</small></section>'
}
function rememberRole(){
  writePref('lastRole',String(role))
  writePref('tour','1')
  if(inDemo()||key==='safar.v5')writePref('workspace',inDemo()?'demo':'booking')
}
function startPage(){
  if(role||d.simple)return root()
  return d.phase&&d.phase<6?'journey':'home'
}
function navHeader(title,top,branded){
  if(page==='account')return '<header><strong>حسابي</strong><div class=flex>'+btn('تبديل الحساب','roles','switchProfile','repeat-2')+round('settings','settings','الإعدادات')+'</div></header>'
  const left=branded?logo:(top?'':round('chevron-right','back','رجوع'))+'<strong>'+title+'</strong>'
  const terminal=!top
  const tools=terminal?round('house','myHome','الصفحة الرئيسية'):
    (branded?themeButton():'')+(role!==1?bell():'')
  return '<header>'+left+'<div class=flex>'+tools+'</div></header>'
}
function heading(icon,title,hint){
  return '<div class="pathTitle">'+ic(icon)+'<div><h2>'+title+'</h2><small>'+hint+'</small></div></div>'
}
function nextTask(icon,title,detail,label,action){
  return '<div class="opsCard focusTask"><small>'+ic(icon)+title+'</small><h2>'+detail+'</h2>'+
    (action?btn(label,action,'opsAction'):('<p>'+label+'</p>'))+'</div>'
}
function moreGroup(title,content,expanded=false){
  return '<details class="moreGroup"'+(expanded?' open':'')+'><summary>'+title+ic('chevron-down')+'</summary>'+content+'</details>'
}
function profileOverview(){
  if(!role&&!d.auth)return screen('حسابي',empty('user-round','بياناتي الشخصية','سجّل الدخول لعرض بياناتك وتعديلها.',btn('تسجيل الدخول','signin')))
  const {person:name,phone,mail}=contactFor()
  const initials=name.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join(' ')
  const info=(i,l,v)=>'<div class="dataRow">'+ic(i)+'<span>'+l+'</span><b dir="auto">'+v+'</b></div>'
  const title='<div class="profileHero"><span aria-hidden="true">'+esc(initials)+'</span><div class=grow><h1 dir="auto">'+esc(name)+'</h1><small>'+roles[role]+(role===3?' · '+esc(agency()):'')+'</small></div>'+btn('تعديل','editContact','editProfile','pencil')+'</div>'
  const contact='<div class="profileData">'+info('mail','البريد الإلكتروني',esc(mail))+info('phone','الموبايل','<bdi dir=ltr>'+esc(phone)+'</bdi>')+
    (!role?info('calendar-days','العمر',esc(d.age)+' سنة'):'')+
    '<div class="dataRow">'+ic('lock-keyhole')+'<span>كلمة المرور</span>'+btn('تغيير','changePassword','link')+'</div></div>'
  let group=''
  if(role===0){
    group='<h2>الصحة والأسرة</h2>'+
      line('heart-pulse','ملفي الصحي',esc(d.condition||'لا توجد حالة مسجلة')+(d.medicine?' · '+esc(d.medicine)+' '+esc(d.time):''),'profile')+
      line('users','الأسرة والمشاركة',linked()||d.phase===3&&d.member===2?familyName()+' · '+(d.deleg?'تفويض الدواء':'متابعة فقط'):d.phase===3?'دعوة أحد أفراد الأسرة':active()?'لا يوجد حساب مرتبط':'متاحة بعد تأكيد الحجز',[3,4].includes(d.phase)?'linkFamily':'safety')+
      '<h2>رحلاتي</h2><div class="profileLinks">'+btn('المحفوظة ('+d.fav.length+')','saved','shortcut','heart')+btn('سجل الرحلات','history','shortcut','history')+'</div>'
  }else if(role===1){
    group='<h2>المسافر المرتبط</h2>'+line('users',d.member&&[3,4].includes(d.phase)?person():'دعوات الأسرة',linked()?esc(trip().name):d.phase===5?'انتهت المتابعة':d.member===1?'دعوة بانتظار الرد':d.member===2?'بانتظار انطلاق الرحلة':'لا توجد دعوات حاليًا','tab:family')+
      (linked()?line('pill','صلاحية الدواء',d.deleg?'تعديل الجدول وتأكيد الجرعة':'المتابعة فقط','med')+line('map-pin','مشاركة الموقع',locationText(),'map'):'')
  }else if(role===2){
    group='<h2>بيانات الإشراف</h2>'+line('building-2',esc(agency()),[3,4].includes(d.phase)?esc(trip().name)+' · المجموعة '+esc(d.group):'لا توجد مجموعة نشطة','tab:group')+
      line('notebook-pen','مقترحات الرحلات','متابعة الطلبات والتعديلات','offers')+
      line('user-check','طلبات اعتماد المشرفين',d.staffName?esc(d.staffName)+(d.approved?' · معتمد':' · قيد المراجعة'):'إرسال طلب للشركة','staffSignup')
  }else if(role===3){
    group='<h2>بيانات الشركة</h2>'+line('building-2',esc(agency()),d.open?'الحجوزات متاحة':'الحجوزات متوقفة','tab:company')+
      line('badge-check','طلبات الترخيص',d.license?esc(d.license.firm)+(d.licenses?' · معتمد':' · قيد المراجعة'):'تقديم طلب جديد','license')+
      line('star','الأداء والتقييمات','آراء المسافرين وسجل الاستجابة','performance')
  }else{
    group='<h2>صلاحيات الإدارة</h2>'+line('clipboard-check','مراجعة الرحلات','الاعتماد والنشر وإعادة الطلبات','offers')+line('badge-check','اعتماد الشركات','مراجعة التراخيص','firms')+line('wallet','المراجعة المالية','التحصيل والتسويات','tab:finance')
  }
  return screen('حسابي','<div class="profileBody">'+title+contact+group+
    (!role?btn('تسجيل الخروج','logout','signout','log-out'):'')+'</div>')
}
function settingsPage(){
  return screen('الإعدادات',(!role?line('accessibility','الواجهة المبسطة',d.simple?'مفعّلة · اضغط للعرض العادي':'تكبير الخط والأزرار','simple'):'')+preferences()+
    moreGroup('المساعدة وعن رفيق',(!role?line('book-open','دليل الأمان','','academy'):'')+
    line('presentation','جولة البداية','','intro')+line('info','عن رفيق','','about')))
}
function travelerJourney(){
  const t=trip(),s=d.phase
  if(!s)return screen('رحلتي',empty('luggage','اختار وجهتك الأولى','قارن الرحلات، وبعد الحجز هتلاقي التفاصيل هنا.',btn('استكشف الرحلات','tab:home'))+line('heart','الرحلات المحفوظة','ارجع لاختياراتك','saved'))
  const hero='<div class=boarding>'+img(t)+tag(status[s])+'<h2>'+esc(t.name)+'</h2>'+nameplate(t)+'</div>'
  const receipt=line('ticket','تفاصيل الحجز',money(d.paid)+' مدفوعة','receipt')
  if(s===4){
    const alert=stateLink()
    return screen('رحلتي',hero+
      '<div class=emergency>'+btn('طلب مساعدة','help','btn soft','hand-heart')+sos()+'</div>'+
      (alert?'<div class="pathAlert">'+alert+'</div>':'')+
      pair('<h2>التجمع القادم</h2>',link('برنامج الرحلة','program'))+
      '<button class=meetcard data-do=rally><span><b>'+esc(d.meet)+'</b><small>'+esc(d.hour)+' · '+lead()+'</small></span><span class=mini>'+ic('map-pin')+'</span></button>'+
      (d.notice&&!d.seen?line('megaphone','تحديث من الشركة',esc(d.notice),'program'):'')+
      (d.medicine?medLine():'')+line('qr-code','بطاقة الطوارئ',d.qr?'عرض الرمز':'راجع أذونات البطاقة',d.qr?'qr':'sharing')+receipt)
  }
  let next=''
  if(s===1)next=nextTask('clock','مراجعة الشركة','تم استلام المقدم','تفاصيل الحجز والمهلة','receipt')
  if(s===2)next=nextTask('wallet','تمت الموافقة','المتبقي '+money(total()-d.paid),'استكمال الدفع','pay')
  if(s===3)next=nextTask('list-checks','قبل السفر',d.checks.length+' من 3 تجهيزات مكتملة','التجهيزات وربط الأسرة','prepare')
  if(s===5)next=stateLink()+btn(d.rating?'عرض تقييمي':'قيّم الرحلة','rating','btn','star')+line('message-square','الشكاوى والردود','','complain')
  if(s===6)next=btn('استكشف رحلات أخرى','tab:home')
  return screen('رحلتي',hero+next+(s===1?'':receipt)+line('history','سجل الرحلات','','history'))
}
function familyJourney(){
  if(!linked()){
    const invite=d.member===1&&d.phase===3
    if(invite)return screen('أسرتي',heading('users','دعوة من '+person(),esc(trip().name))+
      panel('بموافقتك، تقدر تتابع الموقع والحالة الصحية والتنبيهات أثناء الرحلة.'+(d.deleg?' الدعوة تشمل إدارة الجرعات وتأكيدها.':''),'soft')+btn('أوافق على الربط','accept')+btn('رفض الدعوة','decline','btn soft'))
    const waiting=d.member===2&&d.phase===3
    return screen('أسرتي',empty('users',waiting?'تم الربط مع '+person():d.phase===5?'انتهت المتابعة':'لا توجد دعوة نشطة',waiting?'هتظهر بيانات المتابعة لما الشركة تبدأ الرحلة.':d.phase===5?'توقفت مشاركة الموقع والبيانات الصحية عند انتهاء الرحلة.':'بعد تأكيد الحجز، يقدر المسافر يبعتلك دعوة من «الاستعداد للسفر».',btn('عرض التنبيهات','tab:notes','btn soft')))
  }
  return screen('أسرتي','<div class="relativeCard"><div class=pair><span class="initials">'+esc(Array.from(d.person)[0])+'</span><div class=grow><h2>'+person()+'</h2>'+esc(trip().name)+'</div>'+tag(signals[d.signal])+'</div>'+
    '<button class="familyMap" data-do="map">'+ic('map-pin')+'<b>عرض الموقع</b></button><small>'+locationText()+'</small></div>'+
    stateLink()+heading('heart-pulse','متابعة اليوم',d.deleg?'مفوّض بإدارة الدواء وتأكيده':'متابعة الدواء فقط')+
    (d.medicine?medLine():line('pill','لا يوجد دواء مسجّل',''))+meeting()+
    line('heart-pulse','الحالة الصحية',esc(d.condition||'لا توجد حالة مسجلة'))+
    btn('طلب تدخل المشرف','familyHelp','btn soft','hand-heart')+call())
}
function openCases(company=false){
  return d.reports.map((r,i)=>({...r,i})).filter(r=>r.stage<3&&(company?r.escalated:!r.familyOnly))
    .sort((a,b)=>Number(b.critical)-Number(a.critical)||a.t-b.t)
}
function supervisorJourney(){
  const open=openCases(),roster=rosterForLead(),present=d.att.length
  const task=open[0],needsReady=d.phase===3,operating=active()||needsReady
  const remaining=Math.max(0,roster.length-present)
  let hero=''
  if(task)hero=nextTask('siren',task.critical?'بلاغ عاجل':reportStages[task.stage],esc(task.title),['مراجعة البلاغ','متابعة الفحص','توثيق النتيجة'][task.stage],'incident:'+task.i)
  else if(operating)hero=nextTask('users',esc(trip().name)+' · المجموعة '+esc(d.group),needsReady?'تجهيز المجموعة للسفر':esc(d.meet)+' · '+esc(d.hour),needsReady?'مراجعة الجاهزية':'تسجيل الحضور','attendance')
  else hero=nextTask('circle-check','المجموعة',d.phase===5?'اكتملت الرحلة':'لا توجد رحلة نشطة','اقتراح رحلة جديدة','addOffer')
  return screen('مجموعتي',hero+
    (operating?metrics(miniStat('users','<bdi dir=ltr>'+present+' / '+roster.length+'</bdi>','الحضور','attendance'),miniStat('clock',remaining,'الغياب','missingList'),miniStat('flag',open.length,'بلاغات مفتوحة','tab:reports'))+
      (task?line('user-check',needsReady?'التجهيز والحضور':'تسجيل الحضور',esc(d.meet)+' · '+esc(d.hour),'attendance'):'')+
      (active()?(d.request?line('message-circle','طلب '+esc(d.request),person(),'request'):'')+
        line('map-pin','تنظيم التجمع',esc(d.meet)+' · '+d.radius+' متر','organize')+line('heart-pulse','متابعة '+person(),medStatus(),'travelerInfo'):''):'')+
    line('notebook-pen','مقترحات الرحلات','اقتراح رحلة ومتابعة المراجعة','offers')+
    (active()?d.finish?panel('تم تأكيد العودة. إنهاء الرحلة عند الشركة.','soft'):btn('تأكيد عودة المجموعة','finishCheck','btn soft'):''))
}
function attendanceView(absentOnly=false){
  const roster=rosterForLead()
  const listRows=roster.map((name,i)=>{
    const checked=d.att.includes(i)
    if(absentOnly&&checked)return ''
    return '<div class="attendRow">'+btn(ic(checked?'circle-check':'circle')+'<span>'+name+'<small>'+(checked?'حاضر':'لم يحضر بعد')+'</small></span>','att:'+i,'markAttendance'+(checked?' present':''))+
      (!checked?link('متابعة','late:'+i):'')+'</div>'
  }).join('')
  return screen(absentOnly?'الغياب':'الحضور والجاهزية',
    (!absentOnly?moreGroup('تجهيزات '+person()+' · '+d.ready.length+' من 4',list(prep,d.ready,'ready'),d.phase===3):'')+
    pair('<h2>حضور التجمع</h2>',tag(d.att.length+' من '+roster.length))+
    (listRows||panel('اكتمل حضور المجموعة.','soft'))+
    (absentOnly?btn('عرض الكل','attendance','btn soft'):btn('إرسال الجاهزية للشركة','sendReady')))
}
function companyJourney(){
  const review=orders().filter(o=>['للمراجعة',status[1]].includes(o.state)).length
  const pending=offers().filter(o=>o.stage==='company').length
  const escalated=openCases(true).length
  return screen('لوحة الشركة',heading('building-2',esc(agency()),'إدارة الرحلات والحجوزات')+
    btn('إضافة رحلة جديدة','addOffer','btn','plus')+
    metrics(miniStat('tickets',review,'حجوزات للمراجعة','reviewOrders'),miniStat('files',pending,'من المشرفين','offers'),miniStat('siren',escalated,'تصعيد مفتوح','tab:reports'))+
    (d.phase&&d.phase<6?'<div class="tripControl">'+tag(status[d.phase])+'<h2>'+esc(trip().name)+'</h2>'+
     (d.phase===1?btn('مراجعة الحجز','primaryOrder'):d.phase===2?'<p>بانتظار استكمال السداد من المسافر.</p>':d.phase===3?
       (d.ready.length<4?line('list-checks','متابعة الجاهزية',d.ready.length+' من 4 بنود مؤكدة','assignments'):btn('بدء الرحلة','start')):
       active()?btn('تحديث البرنامج','update','btn soft')+(d.finish?btn('إنهاء الرحلة','end','btn danger'):'<small>يمكن إنهاء الرحلة بعد تأكيد المشرف عودة المجموعة.</small>'):btn('عرض الأداء والتقييمات','performance','btn soft'))+'</div>':'')+
    line('files','طلبات النشر',offers().filter(o=>o.stage==='pending').length+' لدى الإدارة · المسودات والتعديلات','offers')+
    line('users','المجموعات والمشرفون',d.staffName&&!d.approved?'طلب اعتماد من '+esc(d.staffName):'التوزيع والجاهزية','assignments')+
    moreGroup('الأداء والتحصيل · '+money(paidAll()),paymentChart()+line('star','الأداء والتقييمات','مراجعة الاستجابة وآراء المسافرين','performance'))+
    line('badge-check','التراخيص',d.license?esc(d.license.firm)+(d.licenses?' · معتمدة':' · قيد المراجعة'):'تقديم طلب','license'))
}
function adminJourney(){
  const waiting=offers().filter(o=>o.stage==='pending'),claims=d.complaints.filter(o=>!o.result).length,license=!!d.license&&!d.licenses
  const total=waiting.length+claims+Number(license)
  const hero=waiting.length?nextTask('clipboard-check','بانتظار المراجعة · '+total,esc(waiting[0].data.name),'مراجعة طلب النشر','offer:'+offers().indexOf(waiting[0])):
    license?nextTask('badge-check','طلب ترخيص',esc(d.license.firm),'مراجعة الترخيص','firms'):
    claims?nextTask('message-square','شكاوى بانتظار الرد',esc(d.complaints.find(x=>!x.result).reason),'مراجعة الشكاوى','tab:complaints'):
    nextTask('circle-check','مركز المراجعة','اكتملت كل المراجعات','عرض الرحلات المنشورة','monitor')
  return screen('إدارة المنصة',hero+
    metrics(miniStat('files',waiting.length,'طلبات النشر','offers'),miniStat('messages-square',claims,'شكاوى مفتوحة','tab:complaints'),miniStat('badge-check',Number(license),'طلبات ترخيص','firms'))+
    line('plane','مراقبة الرحلات',d.trips.length+' رحلات منشورة','monitor')+
    line('flag','المخالفات',d.open?'الحجوزات متاحة':'حجوزات الشركة موقوفة','violation')+
    line('wallet','التحصيل والتسويات',money(paidAll()),'tab:finance'))
}
function paths(){
 switch(page){
  case 'chooseRole':return chooseRole(true)
  case 'editContact':return contactEditor()
  case 'sharing':return screen('أذونات الرحلة',form('permissions',permissions(),'حفظ الأذونات'))
  case 'journey':if(!role)return travelerJourney();break
  case 'family':return familyJourney()
  case 'group':return supervisorJourney()
  case 'attendance':case 'missingList':return [3,4].includes(d.phase)?attendanceView(page==='missingList'):screen('الحضور',empty('users','لا يوجد تجمع نشط','',btn('مجموعتي','tab:group')))
  case 'company':return companyJourney()
  case 'admin':return adminJourney()
 }
}

// Show only the fields for the active step. Save a draft from any step.
const offerSteps=['بيانات السفر','السعر والإقامة','البرنامج والشروط','المراجعة']
let offerStep=0
function stepRail(index,steps){
  return '<div class="stepRail"><div>'+steps.map((_,i)=>'<i class="'+(i<=index?'passed':'')+'"></i>').join('')+'</div><small>الخطوة '+(index+1)+' من '+steps.length+'</small><h2>'+steps[index]+'</h2></div>'
}
function offerEditor(){
  const t=working||{},last=offerStep===3
  const fields=draftFields.slice(...[[0,4],[4,9],[9,12],[12,12]][offerStep]).map(([label,k,type])=>{
    const attrs=type==='date'?'min="'+isoDay(1)+'"':type==='number'?(k==='price'?'min="0.01" step="0.01"':'min="1" step="1" '+(k==='stars'?'max="5"':'')):'maxlength="110"'
    if(offerStep===2)return '<label>'+label+'<textarea name="'+k+'" required rows="3" maxlength="900">'+esc(t[k])+'</textarea></label>'
    return inp(k==='price'?label+' بالجنيه':label,k,t[k]??'',type,attrs+' required')
  }).join('')
  const summary=last?draftSummary(t)+line('star','تصنيف الفندق',esc(t.stars)+' نجوم · '+esc(t.category))+
     '<p>'+(role===2?'الشركة هتراجع الاقتراح قبل إرساله للإدارة.':'بعد الموافقة، الرحلة هتظهر للمسافرين.')+'</p>':''
  return screen('إعداد رحلة',stepRail(offerStep,offerSteps)+
    (offerStep===0?moreGroup('شروط قبول الرحلة',rules())+(offerIndex<0&&!t.name?btn('تعبئة مثال قابل للتعديل','sampleOffer','link','wand-sparkles'):''):'')+
    '<form data-form="offerForm" class="offerForm">'+(offerStep===0?sel('الفئة','category',types.slice(1),t.category):'')+fields+summary+
    '<button class=btn type=submit>'+(last?role===2?'إرسال للشركة':'إرسال لمراجعة الإدارة':'التالي · '+offerSteps[offerStep+1])+'</button>'+
    '<div class=pair>'+(offerStep?link('السابق','previousOffer'):'')+'<button type=submit class=link formnovalidate value="draft">حفظ مسودة</button></div></form>')
}
function advanceOffer(f,draft=false,backward=false){
  working={...working,...f}
  if(draft||!backward&&offerStep===3){
    const data={category:working.category||types[1]}
    for(const [,key] of draftFields)data[key]=String(working[key]??'')
    return storeOffer(data,draft)
  }
  if(!backward&&Object.values(f).some(v=>!v.trim()))return warn('اكتب البيانات المطلوبة قبل المتابعة.')
  offerStep+=backward?-1:1
  render();scrollTo(0,0)
}
function offerProgress(o){
  const labels={draft:'أكمل البيانات وأرسل الطلب للمراجعة.',company:role===3?'راجع الاقتراح وارفعه للإدارة أو أعده للمشرف.':'الخطوة التالية عند شركة السياحة.',pending:role===4?'راجع التفاصيل قبل النشر أو أعد الطلب بملاحظاتك.':'الطلب عند إدارة رفيق للمراجعة.',returned:o.source===role?'عدّل البيانات حسب الملاحظات وأعد الإرسال.':'بانتظار التعديل من صاحب الطلب.',live:'الرحلة متاحة للمسافرين.'}
  return '<p>'+labels[o.stage]+'</p>'
}
function reportFooter(x){
  if(x.stage===3)return panel('تم إغلاق البلاغ وتسجيل النتيجة.','soft')+btn(role===2||role===3?'العودة للبلاغات':'العودة للرئيسية',role===2||role===3?'tab:reports':'myHome','btn soft')
  return ''
}
function eventRoute(e){
  const route=e.route||''
  if(['rally','med','map'].includes(route)&&(!active()||role===1&&!linked()))return ''
  if(route.startsWith('incident:')&&(!d.reports[Number(route.split(':')[1])]||role===1&&!linked()))return ''
  return route
}
function leaveEditor(home){
  const changes=Object.fromEntries(new FormData($('main form')))
  if(!offerStep&&!Object.keys(working||{}).length&&!Object.entries(changes).some(([k,v])=>k!=='category'&&v))return home?go(startPage(),true):back()
  sheet('حفظ مسودة؟','<p>تقدر تكمل تعديل الرحلة بعدين من طلبات النشر.</p>'+btn('حفظ المسودة','saveAndLeave')+btn('خروج بدون حفظ','discardOffer:'+(home?'home':'back'),'btn soft'))
}
