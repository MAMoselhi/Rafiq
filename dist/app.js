const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog'),now=()=>Date.now(),stamp=t=>new Date(t).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit',numberingSystem:'latn'}),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),money=n=>Number(n).toLocaleString('en-US')+' ج.م',img=t=>'<img alt="" src="'+t.pic+'.jpg">',ic=i=>i?'<i data-lucide="'+i+'"></i>':'',btn=(l,a,c='btn',i='')=>'<button type=button class="'+c+'" data-do="'+a+'">'+ic(i)+l+'</button>',round=(i,a,l,c='')=>btn('<span hidden>'+l+'</span>',a,'round '+c,i).replace('<button','<button aria-label="'+l+'"'),link=(l,a)=>btn(l,a,'link'),pair=(a,b)=>'<div class=pair>'+a+b+'</div>',panel=(x,c='')=>'<div class="panel '+c+'">'+x+'</div>',tag=(l,c='')=>'<span class="tag '+c+'">'+l+'</span>',line=(i,l,s='',a='')=>'<'+(a?'button type=button data-do="'+a+'"':'div')+' class=line><span class=box>'+ic(i)+'</span><div><b>'+l+'</b><small>'+s+'</small></div>'+(a?ic('chevron-left'):'')+'</'+(a?'button':'div')+'>',empty=(i,l,s='',b='')=>'<div class=center><div class=box>'+ic(i)+'</div><h2>'+l+'</h2><p>'+s+'</p>'+b+'</div>',dock=x=>'<div class=dock>'+x+'</div>',form=(id,x,l)=>'<form data-form="'+id+'">'+x+'<button class=btn>'+l+'</button></form>',inp=(l,k,v='',type='text',attrs='required')=>'<label>'+l+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+attrs+'></label>',sel=(l,k,a,v)=>'<label>'+l+'<select name="'+k+'">'+a.map(x=>'<option '+(v==x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>',check=(l,k,v=false,req=false)=>'<label class=flex><input type=checkbox name="'+k+'" '+(v?'checked':'')+(req?' required':'')+'>'+l+'</label>',tabs=(arr,active,act)=>'<div class=scroll>'+arr.map((x,i)=>btn(x,act+':'+i,'chip '+(i==active?'active':''))).join('')+'</div>',logo='<div class=logo>'+emblem+'<span lang="ar">رفيق</span></div>'
const roles=['المسافر','الأسرة','مشرف الرحلة','شركة السياحة','إدارة رفيق'],names=['حسن محمود','أحمد حسن','عمر عادل','آفاق للسياحة','سلمى يونس'],status=['لم تحجز بعد','بانتظار مراجعة الشركة','بانتظار استكمال الدفع','حجز مؤكد','الرحلة جارية','انتهت الرحلة','الحجز ملغي'],types=['الكل','عمرة','حج','سياحة'],signals=['متصل','موقع تقريبي','إذن مرفوض','انقطاع 10 دقائق','بطارية 20%','بطارية 10%','بطارية 5%','دون إنترنت'],reportStages=['بانتظار الاستلام','تم الاستلام','جارٍ الفحص','تم الإغلاق'],rooms=['رباعية','ثلاثية','ثنائية','فردية'],conditions='الاسترداد حسب الشروط والتكاليف الفعلية. المقدم غير مسترد في الحالات المعلنة.',initial=()=>({trips:[['عمرة السكينة','مكة المكرمة والمدينة','mecca',38500,10,'12 يناير',1,'أبراج الصفوة',4.9,12],['عمرة المدينة أولًا','المدينة المنورة ومكة','medina',32800,8,'25 يناير',1,'روضة طيبة',4.8,8],['إسطنبول والبوسفور','إسطنبول، تركيا','istanbul',26400,7,'3 فبراير',3,'جولدن هورن',4.7,16],['حج التيسير','مكة المكرمة ومنى','hajj',186000,15,'8 مايو',2,'أجياد',4.9,5]].map(([name,city,pic,price,days,date,type,hotel,score,seats])=>({name,city,pic,price,days,date,type,hotel,score,seats,stars:5,meals:'إفطار وعشاء',service:'طيران • انتقالات • إشراف مرافق',policy:conditions,plan:type==3?'جولة البوسفور':'زيارة الحرم'})),fav:[],compare:[],events:[],reports:[],phase:0,member:0,book:0,people:1,room:0,paid:0,person:names[0],phone:'01000000000',mail:'hassan@example.com',age:66,condition:'حالة مزمنة مسجّلة',medicine:'دواء الصباح',dose:'حسب الخطة المسجلة',time:'08:00',risk:'عادية',instructions:'اتصل بالمرافق للتأكد',loc:true,qr:true,health:true,signal:0,last:now(),checks:[],att:[],ready:[],group:'أ',leader:'عمر عادل',meet:'ساحة الفندق',hour:'16:30',radius:180,grace:10,complaints:[],read:{},deleg:false,open:true,planMode:'عمولة',licenses:false})
let key='safar.v5',d,role=0,page='home',prev=[],pick=0,cat=0,q='',limit=0,sort=0,filter=0,report=0,marker=0,zoom=1,ret='',timer,slide=0,mode=0,editing=false,memberIndex=0,choice=0
try{d=JSON.parse(localStorage.getItem(key))}catch{}d||=initial()
const save=()=>{try{localStorage.setItem(key,JSON.stringify(d))}catch{}},notify=(title,to,route='')=>{d.events.unshift({title,to,route,t:now()});save()},toast=x=>{clearTimeout(timer);$('aside').textContent=x;$('aside').style.display='block';timer=setTimeout(()=>$('aside').style.display='none',2800)},trip=()=>d.trips[d.book],active=()=>d.phase===4,linked=()=>d.member===2&&active(),ongoing=()=>d.reports.some(x=>x.stage<3),allowed=()=>active()||d.phase===5&&ongoing(),total=()=>d.total||0,lead=()=>esc(d.leader),person=()=>esc(d.person),events=()=>d.events.filter(e=>e.to.includes(role)),adults=()=>[person(),...(d.companions?.length?d.companions.map(c=>esc(c.name)):['أحمد حسن']),'منى إبراهيم',...(d.others||[]).map(esc)],go=(p,reset=false)=>{if(reset)prev=[];else if(p!==page)prev.push(page);page=p;render();scrollTo(0,0)},back=()=>{page=prev.pop()||root();render();scrollTo(0,0)},root=()=>[d.simple?'dashboard':'home','family','group','company','admin'][role],bell=()=>round('bell','notes','الإشعارات',events().some(x=>x.t>(d.read[role]||0))?'dot':''),icons=()=>lucide.createIcons(),sheet=(l,x)=>{modal.innerHTML=pair('<h2>'+l+'</h2>',round('x','close','إغلاق'))+x;modal.showModal();icons()},confirmAction=(l,s,a,label='تأكيد',c='')=>sheet(l,'<p>'+s+'</p>'+btn(label,a,'btn '+c)+btn('تراجع','close','btn soft')),rate=t=>'<span class=rate><span class=star>★</span> '+t.score+'</span>',favorite=i=>round('heart','fav:'+i,'حفظ الرحلة',d.fav.includes(i)?'liked':''),row=i=>ticket(i),hero=i=>{let t=d.trips[i];return '<article class=hero data-do="trip:'+i+'">'+img(t)+pair(rate(t),favorite(i))+'<button style="color:white;text-align:right;width:100%" data-do="trip:'+i+'"><small>'+ic('map-pin')+' '+esc(t.city)+'</small><h2>'+esc(t.name)+'</h2>'+pair('<span>'+t.days+' أيام <span style="opacity:.6"> | </span> '+esc(t.date)+'</span>','<b>'+money(t.price)+'</b>')+'</button></article>'}
const navs=[[['compass','استكشف','home'],['luggage','رحلتي','journey'],['shield-check','الأمان','safety'],['heart-pulse','صحتي','care'],['user-round','حسابي','account']],[['users','أسرتي','family'],['map','الخريطة','map'],['bell','تنبيهات','notes'],['user-round','حسابي','account']],[['users','مجموعتي','group'],['map','الخريطة','map'],['siren','البلاغات','reports'],['user-round','حسابي','account']],[['building-2','الشركة','company'],['tickets','الحجوزات','bookings'],['siren','التصعيد','reports'],['user-round','حسابي','account']],[['shield-check','المنصة','admin'],['messages-square','الشكاوى','complaints'],['wallet','المالية','finance'],['user-round','حسابي','account']]]
function screen(title,x,no=false,cover=false){let n=navs[role],simple=d.simple&&role===0,
 nav=simple?[['house','الرئيسية','dashboard'],['pill','أدويتي',active()?'med':'care'],['user-round','حسابي','account']]:n,
 top=nav.some(t=>t[2]===page),branded=page==='home'||page==='dashboard',
 showNav=top||(simple&&['home','journey','care','safety','med'].includes(page))
 ;return (cover?'':'<header>'+(branded?logo:top?'<strong>'+title+'</strong>':round('chevron-right','back','رجوع')+'<strong>'+title+'</strong>')+'<div class=flex>'+(top&&!['family','company','admin','group'].includes(page)&&!(page==='journey'&&inDemo()&&active()&&!simple)?round('repeat-2','roles','تبديل الحساب'):'')+(branded?themeButton():'')+(page==='notes'?round('user','account','الحساب'):bell())+'</div></header>')+'<section>'+((!role&&d.signal===7&&active())?panel('لا يوجد إنترنت • آخر تحديث '+stamp(d.last),'warn'):'')+x+'</section>'+(!no&&showNav?'<nav>'+nav.map(([i,l,a])=>btn(l,'tab:'+a,page===a?'active':'',i)).join('')+'</nav>':'')}
function matches(){return d.trips.map((t,i)=>i).filter(i=>{let t=d.trips[i];return (!cat||t.type===cat)&&(!limit||t.price<=limit)&&[t.name,t.city,t.hotel,agency(t),types[t.type]].join(' ').includes(q.trim())}).sort((a,b)=>sort?d.trips[a].price-d.trips[b].price:0)}
const categories=()=>tabs(types.map((t,i)=>ic(['layout-grid','moon-star','tent-tree','plane'][i])+' '+t),cat,'cat'),searchbar=f=>'<div class=search>'+ic('search')+(f?'<input id=query aria-label="بحث" placeholder="رحلة أو فندق أو شركة" value="'+esc(q)+'">':'<button style="flex:1;text-align:right;color:inherit;background:none;min-height:44px" data-do=search>ابحث عن رحلة أو وجهة</button>')+round('sliders-horizontal','filters','تصفية')+'</div>',results=()=>matches().map(row).join('')||empty('search-x','لا توجد رحلات مطابقة','جرّب وجهة أخرى أو غيّر الميزانية.',btn('مسح الفلاتر','clear','btn soft'))
const info=t=>line('plane',esc(t.date)+' • '+t.days+' أيام',esc(t.city)+' • '+t.seats+' مقاعد متاحة')+line('utensils',esc(t.meals),esc(t.service))+line('calendar-days','برنامج الرحلة','الوصول • '+esc(t.plan)+' • العودة')
const quote=()=> (Number(d.trips[pick].price)+[0,1500,3000,5500][choice])*mode,healthForm=(o={},prefix='')=>sel('الحالة الصحية',prefix+'kind',['لا توجد حالة معروفة','حالة مسجلة'],o.condition?'حالة مسجلة':'لا توجد حالة معروفة')+'<div class=medical '+(!o.condition?'hidden':'')+'>'+[['الحالة','condition'],['الدواء','medicine'],['الجرعة','dose'],['الموعد','time','time'],['تعليمات الطبيب','instructions']].map(([l,k,t])=>inp(l,prefix+k,o[k],t,'')).join('')+sel('الخطورة حسب الطبيب',prefix+'risk',['عادية','عالية'],o.risk)+inp('المهلة المسجّلة بالدقائق للحالة عالية الخطورة',prefix+'wait',o.wait,'number','min=1')+'</div>'
const agree=()=>check('راجعت البيانات وأقر بصحتها حسب علمي وتعليمات الطبيب.','agree',false,true)
function booking(){let t=d.trips[pick],s=d.phase,booked=trip(),sum=total(),dep=sum*.05
switch(page){
case 'rooms':return screen('تخصيص الحجز',tag('١ من ٣ • الإقامة')+'<h1>'+esc(t.name)+'</h1>'+nameplate(t)+pair('<b>عدد المسافرين</b>','<div class=flex>'+round('minus','less','تقليل')+mode+round('plus','more','زيادة')+'</div>')+'<p>لكل مسافر حساب مستقل، حتى في الحجز العائلي.</p><h2>نوع الغرفة</h2>'+rooms.map((r,i)=>line(i===choice?'circle-check':'circle',r,money(+t.price+[0,1500,3000,5500][i])+' للفرد','room:'+i)).join('')+panel(pair('الإجمالي',money(quote()))+pair('المقدم 5%',money(quote()*.05)),'soft')+dock(btn('متابعة','continue')))
case 'login':case 'register':{let reg=page==='register';return screen(reg?'حساب جديد':'تسجيل الدخول','<h1>'+(reg?'عرّفنا بنفسك':'أهلًا بعودتك')+'</h1><p>استخدم بيانات تجريبية فقط.</p>'+form('auth',(reg?inp('الاسم','person',d.person)+inp('العمر','age',d.age,'number','min=1 required')+inp('الهاتف','phone',d.phone,'tel','required pattern="[+0-9]{8,15}"'):'')+inp('البريد الإلكتروني','mail',d.mail,'email')+inp('كلمة المرور التجريبية','password','123456','password','required minlength=6'),reg?'إنشاء الحساب':'دخول')+btn(reg?'لدي حساب':'إنشاء حساب جديد',reg?'login':'register','btn soft')+link('استعادة الحساب','recover'))}
case 'verify':return screen('التحقق',empty('shield-check','تحقق من هويتك','رمز التجربة لكل وسيلة هو 1234')+form('otp',inp('رمز الهاتف','sms','','text','required inputmode=numeric maxlength=4')+inp('رمز البريد','email','','text','required inputmode=numeric maxlength=4'),'تحقق')+link('إعادة إرسال الرمزين','resend'))
case 'view':return screen('طريقة العرض',empty('accessibility','كيف تفضل استخدام التطبيق؟','تقدر تغيّر اختيارك من حسابي في أي وقت.')+btn('العرض العادي','normal')+btn('واجهة مبسطة بخط كبير','easy','btn soft'))
case 'profile':case 'review':return screen(page==='review'?'مراجعة المسافرين':'الملف الشخصي', (page==='review'?tag('٢ من ٣ • مراجعة البيانات')+panel('راجع الحالة الصحية ومواعيد الدواء لكل مسافر. ربط الأسرة وأذونات الموقع متاحة بعد تأكيد الحجز.','soft'):'')+form('profile',inp('اسم المسافر','person',d.person)+inp('العمر','age',d.age,'number','min=1 required')+inp('الهاتف','phone',d.phone,'tel','required pattern="[+0-9]{8,15}"')+healthForm(d)+(page==='review'?Array.from({length:mode-1},(_,i)=>panel('<h3>المسافر '+(i+2)+'</h3>'+inp('الاسم','name'+i,i?'':'أحمد حسن')+inp('بريد الحساب المستقل','mail'+i,i?'':'ahmed@example.com','email')+inp('العمر','age'+i,i?'':32,'number','required min=1')+healthForm({},'m'+i))).join(''):'')+agree(),page==='review'?'مراجعة الدفع':'حفظ البيانات'))
case 'pay':{let final=s===2,amount=final?sum-dep:quote()*.05;return screen('الدفع الآمن',tag(final?'استكمال الدفع':'٣ من ٣ • المقدم')+'<h1>'+money(amount)+'</h1>'+panel('<h2>'+esc((final?booked:t).name)+'</h2>'+nameplate(final?booked:t)+pair('عدد المسافرين',final?d.people:mode)+pair('الغرفة',rooms[final?d.room:choice])+pair('إجمالي الحجز',money(final?sum:quote()))+pair('المقدم 5%',money(final?dep:amount)),'soft')+'<p>'+esc((final?booked:t).policy)+'</p>'+form('pay',sel('بطاقة تجريبية • دون خصم حقيقي','method',['بطاقة مقبولة • 4242','بطاقة مرفوضة • 0002'])+(final?check('راجعت التفاصيل المتفق عليها مع الشركة','ack',false,true):check('أوافق على شروط عدم استرداد المقدم في الحالات المعلنة','ack',false,true)),'دفع '+money(amount)))}
case 'failed':return screen('الدفع',empty('credit-card','تعذّر الدفع','لم يتم خصم أي مبلغ. راجع البطاقة وحاول مجددًا.',btn('إعادة المحاولة','retry')))
case 'receipt':return screen('تفاصيل الحجز',tag('SC-2048')+'<h1>'+status[s]+'</h1>'+row(d.book)+panel(pair('المدفوع',money(d.paid))+pair('المتبقي',money(s===6?0:sum-d.paid))+pair(rooms[d.room],d.people+' مسافر'),'soft')+(s===1?panel('تتواصل الشركة معك خلال 24 ساعة من دفع المقدم. آخر موعد '+date(d.depositAt+86400000),'warn')+btn('متابعة مراجعة الشركة','switch:3','btn soft'):s===2?panel('أكّدت الشركة التفاصيل. أكمل الدفع خلال 48 ساعة، قبل '+date(d.confirmAt+172800000),'warn')+btn('استكمال الدفع','pay'):s===3?btn('الاستعداد وربط الأسرة','prepare'):s===6?panel(esc(d.cancelReason||'تُراجع المستحقات حسب الشروط والتكاليف الفعلية.'),'warn'):'')+(d.change&&!d.response?panel('تغيير اضطراري من الشركة'+btn('طلب بديل','alternative')+btn('طلب استرداد','refund','btn soft')):'')+(d.response?panel(esc(d.response),'soft'):'')+line('message-square','تقديم شكوى','','complain')+([1,2,3].includes(s)?link('إلغاء الحجز','cancel'):'')+btn('العودة لرحلتي','tab:journey','btn soft'))
}}
const date=t=>new Date(t).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short',numberingSystem:'latn'})

const call=(name='المشرف',num='+966000000000')=>'<a class="btn soft" style="text-decoration:none" href="tel:'+num+'">'+ic('phone')+'اتصال بـ'+name+'</a>',sos=()=>btn('استغاثة SOS','sos','btn red','siren'),prep=['باقة الإنترنت','شحن الهاتف','الأدوية','الحضور'],list=(items,arr,a)=>items.map((l,i)=>line(arr.includes(i)?'check-circle':'circle',l,arr.includes(i)?'تم التحقق':'لم يُؤكد',a+':'+i)).join(''),openReport=()=>d.reports.findIndex(x=>x.stage<3),stateLink=()=>openReport()>=0?line('siren','بلاغ مفتوح',reportStages[d.reports[openReport()].stage],'incident:'+openReport()):'',medStatus=()=>!d.medicine?'لا يوجد جدول':d.taken?'أكّد '+esc(d.taken)+' • '+stamp(d.takenAt):d.missed?'لم يتم تأكيد الجرعة':'بانتظار التأكيد',medLine=()=>line('pill',esc(d.medicine||'الأدوية'),(d.time||'')+' • '+medStatus(),'med'),meeting=()=>line('map-pin',esc(d.meet)+' • '+d.hour,(d.free?'تجول حر حتى '+d.free:'تنقل جماعي')+' • '+lead(),'map'),permissions=()=>check('مشاركة الموقع أثناء الرحلة','loc',d.loc)+check('إتاحة بطاقة الطوارئ والاتصال بالمشرف','qr',d.qr)+check('إظهار الحالة والجرعة والتعليمات في البطاقة','health',d.health),unavailable=()=>empty('lock','المتابعة غير متاحة','المتابعة متاحة أثناء الرحلة للمشاركين المصرّح لهم فقط.'),familyLink=()=>line('users','ربط الأسرة',['دعوة أحمد حسن','في انتظار موافقة أحمد','تم الربط بموافقة الطرفين'][d.member],'linkFamily')
function traveler(){let s=d.phase,t=trip(),ended=s===5,sen=d.simple&&role===0,own=role===0
switch(page){
case 'dashboard':
 if(!active())return simpleHome()
 // An active trip brings the next meeting and help controls to the front.
case 'journey':return screen('رحلتي',!s?empty('luggage','رحلتك تبدأ من هنا','احجز مقعدك في رحلة جماعية.',btn('استكشف الرحلات','tab:home')):active()? (sen?'<h1>أهلًا، '+person()+'</h1>'+panel('<b>التجمع القادم • '+d.hour+'</b><br>'+esc(d.meet),'soft')+btn('أدويتي','med','btn','pill')+btn('أحتاج مساعدة','help','btn soft','hand-heart')+sos()+stateLink()+btn('موقع التجمع','map','btn soft','map-pin')+btn('بطاقة الطوارئ','qr','btn soft','qr-code')+link('برنامج الرحلة','program'):panel(tag('الرحلة جارية')+'<h2 style="margin-top:15px">'+esc(t.name)+'</h2><p>التجمع القادم • '+d.hour+'</p>'+pair('<h2>'+esc(d.meet)+'</h2>',round('map','map','الخريطة')),'dark')+stateLink()+sos()+medLine()+line('calendar-days','برنامج اليوم',d.free?'تجول حر':'تنقل جماعي','program')+line('hand-heart','طلب مساعدة',lead(),'help')+line('qr-code','بطاقة الطوارئ','','qr')+line('users','الأسرة والمتابعة',d.member===2?'أحمد حسن':'غير مرتبط','linkFamily')+line('ticket','تفاصيل الحجز','','receipt')):hero(d.book)+nameplate(t)+line('ticket',status[s],money(d.paid),'receipt')+(s===3?btn('الاستعداد وربط الأسرة','prepare'):ended?btn(d.rating?'عرض تقييمي':'قيّم تجربتك','rating')+btn('تقديم شكوى','complain','btn soft')+stateLink():s===6?btn('استكشف الرحلات','tab:home'):btn(s===2?'دفع المتبقي':'متابعة الحجز',s===2?'pay':'receipt')))
case 'prepare':return screen('الاستعداد للسفر','<h1>جاهز للانطلاق؟</h1>'+list(prep.slice(0,3),d.checks,'prepareTick')+familyLink()+form('permissions',permissions(),'حفظ التفضيلات')+btn('متابعة مع المشرف','switch:2','btn soft'))
case 'program':return screen('برنامج الرحلة',panel('<h2>'+esc(t.name)+'</h2>'+esc(t.date)+' • '+t.days+' أيام','soft')+line('plane-landing','الوصول',esc(t.hotel))+line('sun',esc(t.plan),esc(t.service))+meeting()+line('plane-takeoff','العودة','اليوم '+t.days)+(d.notice?panel(esc(d.notice)+(d.seen?' • تم الاطلاع':btn('تأكيد الاطلاع','seen')),'warn'):'')+btn(d.walk?'العودة للمجموعة':d.free?'بدء التجول الحر':'طلب تجول حر','walk','btn soft')+link('طلب مغادرة مبكرة','leave'))
case 'care':return screen('صحتي',active()?medLine()+line('qr-code','بطاقة الطوارئ','بيانات المساعدة المصرّح بها','qr')+line('heart-pulse','الملف الصحي',esc(d.condition),'profile')+sos():empty('heart-pulse','ملفك الصحي','راجع بياناتك قبل السفر. تبدأ التذكيرات مع انطلاق الرحلة.',btn('مراجعة الملف',d.auth?'profile':'login')))
case 'med':return screen('الأدوية',!active()||!own&&!linked()?unavailable():!d.medicine?empty('pill','لا توجد أدوية مسجلة'):panel('<small>موعد الجرعة</small><h1 dir=ltr style="text-align:right">'+d.time+'</h1><h2>'+esc(d.medicine)+'</h2><p>'+esc(d.dose)+' • '+esc(d.instructions)+'</p>'+tag(medStatus(),d.missed&&!d.taken?'warn':''),'soft')+(d.missed&&!d.taken?panel('لم يصل تأكيد. تحقّق من المسافر مباشرة.'+(linked()?' أُخطرت الأسرة.':'')+(d.risk==='عالية'&&d.wait?(d.auto?' أُرسل طلب تحقق عاجل للمشرف.':' التصعيد للمشرف بعد '+esc(d.wait)+' دقائق حسب المهلة المسجّلة.'):''),'warn'):'')+(!d.taken&&(own||d.deleg)?btn(own?'تناولت الجرعة':'تأكيد بعد التحقق الفعلي','take','btn','check'):!own&&!d.deleg?panel('يلزم تفويض لتأكيد الجرعة أو تعديل الجدول.','warn'):'')+(own?btn('الدواء غير متوفر','missing','btn soft'):'')+(own||d.deleg?link('مراجعة الجدول','editMed'):'')+dosePath()+stateLink()+(own?sos():call()))
case 'editMed':return screen('تحديث الجدول',form('med',(role===1?inp('الدواء','medicine',d.medicine)+inp('الجرعة المسجلة','dose',d.dose)+inp('الموعد','time',d.time,'time'):healthForm(d))+agree(),'تحديث وإخطار المشرف'))
case 'help':return screen('طلب مساعدة',call()+line('navigation','انفصلت عن المجموعة','إرسال آخر موقع متاح بإذن منك','lost')+line('pill','الدواء غير متوفر','','missing')+form('help',inp('ماذا تحتاج؟','detail'),'إرسال للمشرف')+sos())
case 'linkFamily':return screen('مشاركة الأسرة',![3,4].includes(s)?unavailable():line('user-round','أحمد حسن',esc(t.name)+' • حساب مستقل')+(d.member===0&&s===3?form('invite',check('أوافق على مشاركة الموقع والملف الصحي والتنبيهات مع أحمد أثناء الرحلة.','agree',false,true)+check('تفويض إدارة الجرعات وتأكيدها بعد التحقق','deleg',d.deleg),'إرسال الدعوة'):d.member===1?panel('الدعوة بانتظار موافقة أحمد')+btn('الدخول بحساب أحمد','switch:1'):d.member===2?panel('الحسابان مرتبطان • '+(d.deleg?'تم تفويض الأدوية':'دون تفويض للأدوية'),'soft')+(s===3?btn(d.deleg?'إزالة تفويض الدواء':'منح تفويض الدواء','delegate'):''):empty('users','لا يوجد ارتباط مسبق')))
case 'family':return screen('أسرتي',d.member===1&&s===3?panel('<h2>دعوة من '+person()+'</h2><p>'+esc(t.name)+' • مشاركة الموقع والصحة خلال الرحلة '+(d.deleg?'مع تفويض الدواء':'')+'</p>'+btn('أوافق على الربط','accept')+btn('رفض','decline','btn soft')):linked()?panel(tag('الرحلة نفسها')+'<h1>'+person()+'</h1>'+esc(t.name)+' • '+signals[d.signal],'soft')+stateLink()+line('map-pin','آخر موقع • '+person(),locationText(),'map')+medLine()+line('heart-pulse',esc(d.condition||'لا حالة معروفة'),d.deleg?'تفويض نشط':'متابعة فقط')+call()+btn('طلب تدخل المشرف','familyHelp','btn soft'):empty('users',d.member===2&&s===3?'تم الربط بنجاح':ended?'انتهت المتابعة':'لا توجد دعوة نشطة','تبدأ المتابعة بعد الربط بموافقة الطرفين وانطلاق الرحلة.'))
case 'rating':return screen('تقييم التجربة',d.rating?Object.entries(d.rating).map(([k,v])=>line('star',k,esc(v))).join(''):form('rate',['الرحلة','المشرف','الشركة'].map(k=>sel(k,k,['5 ★','4 ★','3 ★','2 ★','1 ★'])).join('')+inp('تعليق','تعليق','','text',''),'إرسال التقييم'))
case 'complain':return screen('شكوى للمنصة',form('complaint',sel('السبب','reason',['تأخر التواصل','مشكلة دفع','الخدمة','طلب استرداد'])+'<textarea required name=body placeholder="اكتب التفاصيل"></textarea>','إرسال الشكوى')+complaintRows())
}}
const locationText=()=>!d.loc||d.signal===2?'الإذن غير متاح':(d.signal===1?'تقريبي • ':d.signal===3||d.signal===7?'آخر موقع معروف • ':'دقة 15 م • ')+stamp(d.last),locOk=()=>d.loc&&d.signal!==2
let dx=0,dy=0
function mapView(){let hotel=page==='hotelMap',staff=role===2,t=hotel?d.trips[pick]:trip(),pts=[[esc(t.hotel),260,402,'bed-double'],[esc(d.meet),398,286,'flag'],[lead(),460,373,'user-round'],[role?person():'موقعي',329,365,'locate-fixed']],m=hotel?0:marker;if(linked()&&role!==2&&!hotel)pts.push([role===1?'موقعي':'أحمد حسن',299,274,'users']);if(!pts[m])m=1;if(!hotel&&(!active()||role===1&&!linked()))return screen('الخريطة',unavailable());if(!locOk()&&m===3)m=1
return screen('الخريطة',(hotel?'':mapTools(pts,m))+'<small>خريطة توضيحية • اسحب للتنقل</small><div class=map><div class="world '+((hotel?d.trips[pick]:trip()).type===3?"turkey":"")+'" style="transform:translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale('+zoom+')">'+(!hotel?'<div class=ring style="width:'+d.radius*1.4+'px;height:'+d.radius*1.4+'px"></div>':'')+(d.route&&locOk()&&!hotel?'<svg style="position:absolute;width:720px;height:700px"><path d="M329 365 L300 384 L260 402" fill="none" stroke="#235bdb" stroke-width="6" stroke-dasharray="9 5"/></svg>':'')+pts.map(([l,x,y,i],j)=>hotel&&j||j===3&&!locOk()?'':btn(j===m?l:'','point:'+j,'marker '+(j===m?'active':''),i).replace('<button','<button aria-label="'+l+'" style="left:'+x+'px;top:'+y+'px"')).join('')+'</div><div class=zoom>'+round('plus','zoomIn','تكبير')+round('minus','zoomOut','تصغير')+round('crosshair','center','توسيط')+'</div></div>'+line(pts[m][3],pts[m][0],['موقع الفندق','التجمع • '+d.hour,'مشرف المجموعة',locationText(),'تحديث تجريبي • '+stamp(d.last)][m])+(hotel||m===0?btn('الاتجاهات إلى الفندق','directions','btn soft','navigation'):'')+(!hotel?line('radio',signals[d.signal],locationText())+(staff?btn('ضبط النطاق والتجمع','organize'):!role?btn('حالة الموقع والاتصال','signals','btn soft')+(!locOk()?btn('منح إذن الموقع','enable'):d.signal===1?btn('تأكيد موقعي','enable'):'')+sos():call()):''))}
function issue(title,critical=false,familyOnly=false){if(!active())return;if(d.signal===7&&!role){sheet('لم يُرسل البلاغ','لا يوجد اتصال بالإنترنت. تواصل مباشرة مع المشرف أو الطوارئ المحلية.'+call()+btn('إعادة الاتصال','enable'));return}
let ix=d.reports.findIndex(x=>x.stage<3&&(critical&&x.critical||x.title===title));if(ix<0){ix=d.reports.length;d.reports.push({title,critical,familyOnly,t:now(),stage:0,owner:d.leader,history:[],where:locOk()?locationText():'دون موقع'})}
report=ix;notify(title,[0,...(linked()?[1]:[]),...(familyOnly?[]:[2])],'incident:'+ix);go('incident')}
function tick(){let change=false
if(d.endedAt&&now()-d.endedAt>86400000&&!ongoing()&&d.last){d.last=0;d.reports.forEach(x=>x.where='انتهت مدة الاحتفاظ');save()}
if(active()){
let clock=new Date(),minute=clock.toTimeString().slice(0,5),day=clock.toDateString()
if(d.meetDay!==day&&minute===d.hour){d.meetDay=day;notify('حان موعد التجمع • '+d.meet,[0,2,...(linked()?[1]:[])]);change=true}
if(d.medDay!==day&&d.medicine&&minute===d.time){d.medDay=day;d.taken='';d.auto=false;d.missed=0;d.auto=false;notify('حان موعد الجرعة المسجلة',[0],'med');change=true}
if(d.signal===0&&d.loc&&now()-d.last>60000){d.last=now();save();change=page==='map'}
}
if(d.phase===2&&now()-d.confirmAt>=172800000){d.phase=6;trip().seats+=d.people;d.cancelReason='انتهت مهلة الدفع';notify('أُلغي الحجز لانتهاء مهلة السداد',[0,3]);change=true}
if(d.phase===1&&!d.late&&now()-d.depositAt>=86400000){d.late=true;d.complaints.push({reason:'تأخر التواصل',body:'مرّت 24 ساعة دون تأكيد'});notify('شكوى تأخر التواصل',[0,4]);change=true}
d.reports.forEach((x,i)=>{if(!x.stage&&!x.escalated&&!x.familyOnly&&now()-x.t>=60000){x.escalated=true;notify('تصعيد لعدم الاستجابة خلال دقيقة',[2,3],'incident:'+i);change=true}})
if(active()&&d.missed&&!d.taken&&!d.auto&&d.risk==='عالية'&&+d.wait&&now()-d.missed>=d.wait*60000&&d.signal!==7){d.auto=true;issue('تحقق عاجل من جرعة غير مؤكدة',true);if(!role&&d.qr)go('qr')}
if(change&&!modal.open&&!$('main form'))render()}
function incidents(){let x=d.reports[report],staff=role===2,comp=role===3
if(page==='reports'){let a=d.reports.map((r,i)=>({...r,i})).filter(r=>(comp?r.escalated:!r.familyOnly)&&(filter===2?r.stage===3:r.stage!==3&&(!filter||r.critical))).sort((a,b)=>b.critical-a.critical||a.t-b.t)
return screen(comp?'التصعيد':'البلاغات',tabs(['مفتوحة','حرجة','مغلقة'],filter,'filter')+(a.map(r=>line(r.critical?'siren':'hand-heart',esc(r.title),(r.critical?'عاجل • ':'')+reportStages[r.stage]+' • '+stamp(r.t),'incident:'+r.i)).join('')||empty('shield-check','لا توجد بلاغات هنا')))}
if(!x||comp&&!x.escalated||staff&&x.familyOnly||role===1&&!linked())return screen('البلاغ',unavailable())
return screen('متابعة البلاغ',panel(tag('SC-'+(240+report))+'<h1>'+esc(x.title)+'</h1>'+reportStages[x.stage]+' • '+stamp(x.t),x.critical&&x.stage<3?'danger':'soft')+(x.escalated?panel('تم التصعيد لإدارة الشركة','warn'):'')+line('user-round',person(),x.familyOnly?'الأسرة':esc(x.owner))+(!comp?line('map-pin','الموقع عند الإرسال',x.where,active()?'map':''):'')+x.history.map(h=>line('check-check',esc(h))).join('')+(x.stage===3?'':staff?(!x.stage?btn('استلام البلاغ','ack'):x.stage===1?btn('بدء الفحص','inspect'):form('resolve',inp('وثّق نتيجة التحقق','note')+check('تحققت فعليًا من سلامة المسافر','ok',false,true),'إغلاق البلاغ'))+btn('طلب مساندة مشرف','support','btn soft')+call('المسافر',esc(d.phone)):comp?btn('تكليف مشرف بديل','assign')+call():call()+(role===1&&x.familyOnly?btn('تصعيد للمشرف','forward'):'')+(!role||d.deleg?btn('تأكيد السلامة بعد التحقق','safe','btn soft'):'')+(!role&&d.qr&&active()?btn('بطاقة الطوارئ','qr','btn soft'):'')+(!role?link('متابعة مع المشرف','switch:2'):'')))}
function complaintRows(){return d.complaints.map((x,i)=>line('message-square',esc(x.reason)+' • '+(x.result?'تم الرد':'قيد المراجعة'),esc(x.body)+' '+esc(x.result||''),role===4&&!x.result?'handle:'+i:'')).join('')}

const rosterForLead=()=>adults().filter((n,j)=>!d.groups||d.groups['g'+j]===d.group)
const draftFields=[['اسم الرحلة','name'],['الوجهة','city'],['تاريخ المغادرة','date','date'],['المدة بالأيام','days','number'],['سعر الفرد','price','number'],['المقاعد','seats','number'],['الفندق','hotel'],['عدد النجوم','stars','number'],['الوجبات','meals'],['الخدمات','service'],['البرنامج','plan'],['شروط الإلغاء','policy']],draftSummary=t=>t?panel('<h2>'+esc(t.name)+'</h2>'+info(t)+line('bed',esc(t.hotel),esc(t.policy))+pair('الغرف',rooms.join(' • '))+pair('السعر',money(t.price))):empty('notebook','لا توجد مسودة للمراجعة'),stageBox=()=>panel(tag(status[d.phase])+'<h2 style="margin-top:14px">'+esc(trip().name)+'</h2><p>مجموعة '+esc(d.group)+' • '+lead()+'</p>جاهزية المسافر '+d.ready.length+' / 4','dark')
function work(){let s=d.phase,staff=role===2,co=role===3,roster=rosterForLead(),x=d.draft
switch(page){
case 'group':return screen('مجموعتي',stageBox()+(s===3||active()?line('list-checks','الجاهزية والحضور',d.att.length+' من '+roster.length+' حاضر','attendance')+(active()?meeting()+line('radar','النطاق والتجمع',d.radius+' م','organize')+line('siren','بلاغات المجموعة',d.reports.filter(r=>r.stage<3&&!r.familyOnly).length+' مفتوحة','reports')+line('heart-pulse','بيانات المسافر',person()+' • '+medStatus(),'travelerInfo')+(d.request?btn('مراجعة طلب '+esc(d.request),'request'):'')+btn(d.finish?'تم إرسال تأكيد العودة':'تأكيد عودة المجموعة','finishCheck','btn soft'):''):s===5?line('siren','متابعة الحالات المفتوحة','','reports'):empty('users','لا توجد مجموعة نشطة'))+line('notebook-pen','إعداد رحلة جديدة','اقتراح ومراجعة الطلبات','offers')+line('user-check','اعتماد المشرف',d.approved?'تم الاعتماد':'طلب حساب مشرف جديد','staffSignup'))
case 'attendance':return screen('الحضور والجاهزية','<h2>'+person()+'</h2><p>تحقق بنفسك من كل بند قبل التأكيد.</p>'+list(prep,d.ready,'ready')+pair('<h2>حضور التجمع</h2>',tag(d.hour))+list(roster,d.att,'att')+roster.map((l,i)=>d.att.includes(i)?'':line('clock',l,'لم يُسجل • مهلة '+d.grace+' دقائق','late:'+i)).join('')+btn('إرسال الجاهزية للشركة','sendReady'))
case 'travelerInfo':return screen('بيانات المسافر',active()?line('user-round',person(),locationText())+line('heart-pulse',esc(d.condition),esc(d.instructions))+line('pill',esc(d.medicine),medStatus())+form('record',inp('واقعة تستدعي إخطار المسافر','note'),'تسجيل وإخطار')+call('المسافر',esc(d.phone)):unavailable())
case 'organize':return screen('تنظيم المجموعة',form('meet',sel('نوع التجمع','kind',['انتقال','العودة للسكن'],d.kind)+inp('نقطة التجمع','meet',d.meet)+inp('الموعد','hour',d.hour,'time')+inp('مهلة الانتقال بالدقائق','grace',d.grace,'number','min=0 max=10 required')+inp('آخر موعد للعودة للسكن','hotelTime',d.hotelTime||'21:00','time')+inp('النطاق بالمتر','radius',d.radius,'number','min=1 required')+inp('تجول حر حتى • اتركه فارغًا للتنقل الجماعي','free',d.free,'time',''),'حفظ وإخطار المجموعة'))
case 'team':return screen('توزيع المسافرين',form('team',adults().map((n,j)=>sel(n,'g'+j,['أ','ب'],d.groups?.['g'+j]||d.group)).join('')+sel('مشرف أ','a',['عمر عادل','نور محمد'],d.groups?.a)+sel('مشرف ب','b',['نور محمد','عمر عادل'],d.groups?.b),'حفظ المجموعات'))

case 'staffSignup':return screen('انضمام مشرف',form('staff',inp('اسم المشرف','staffName',d.staffName||'مريم سمير')+inp('البريد','staffEmail','maryam@example.com','email'),'تقديم طلب للشركة'))

case 'primaryOrder':case 'bookings':return screen('الحجوزات',s?stageBox()+line('user',person(),esc(d.phone)+' • '+d.people+' مسافر • '+rooms[d.room])+panel(pair('المدفوع',money(d.paid))+pair('إجمالي الحجز',money(total()))+pair('المستندات',d.checked?'اكتملت المراجعة':'للمراجعة'))+(s===1?call('المسافر',esc(d.phone))+form('approveBooking',agree()+check('تواصلنا وأكدنا التفاصيل وتوافر الأماكن','ok',false,true),'تأكيد التفاصيل وبدء مهلة 48 ساعة'):s===2?btn('متابعة السداد كمسافر','switch:0'):s===3?btn('توزيع المجموعة','assignments'):'')+(s<4?btn('تغيير اضطراري أو إلغاء','change','btn danger'):'')+(d.response?panel(esc(d.response)):''):empty('ticket','لا توجد حجوزات'))
case 'assignments':return screen('المجموعات',stageBox()+line('users','توزيع جميع المسافرين','المجموعتان أ و ب','team')+form('assign',sel('مجموعة المسافر','group',['أ','ب'],d.group)+sel('المشرف','leader',['عمر عادل','نور محمد',...(d.approved?[d.staffName]:[])],d.leader),'حفظ التوزيع')+line('check-check','تحقق المشرف',d.ready.map(i=>prep[i]).join('، ')||'لم يبدأ')+(d.staffName?line('user-check',esc(d.staffName),d.approved?'معتمد':'طلب اعتماد',d.approved?'':'approveStaff'):'')+btn('الدخول كمشرف','switch:2','btn soft'))

case 'performance':return screen('الأداء',(d.staffReviews||[]).map(([name,note,n])=>line('star',name+' · '+n+' / 5',note)).join('')+panel(pair('البلاغات',d.reports.length)+pair('المغلقة',d.reports.filter(r=>r.stage===3).length)+pair('المصعّدة',d.reports.filter(r=>r.escalated).length),'soft')+d.reports.map(r=>line('timer','زمن الاستلام',r.ack?Math.floor((r.ack-r.t)/1000)+' ثانية':'لم يُستلم')).join('')+(d.rating?Object.entries(d.rating).map(([k,v])=>line('star',k,esc(v))).join(''):d.staffReviews?'':empty('star','لم تصل تقييمات بعد')))
case 'license':return screen('طلب اعتماد شركة',form('license',inp('الشركة','firm','دروب للسياحة')+inp('رقم الترخيص','number','EG-25871')+inp('صالح حتى','expiry','2028-10-01','date'),'إرسال للمنصة'))

case 'firms':return screen('اعتماد الشركات',[...new Set(agencies)].map(x=>line('badge-check',x,'معتمدة')).join('')+(d.license?panel('<h2>'+esc(d.license.firm)+'</h2>'+esc(d.license.number)+' • '+esc(d.license.expiry)+(d.licenses?tag('معتمد'):btn('تحققت من الترخيص • اعتماد','approveFirm')+btn('إعادة للمراجعة','rejectFirm','btn soft'))):empty('files','لا توجد طلبات جديدة')))
case 'monitor':return screen('مراقبة الرحلات',line('activity',esc(trip().name),status[s])+d.trips.map((t,i)=>line('clipboard-check',esc(t.name),t.audited?'تم فحص الاكتمال':'فحص التفاصيل','audit:'+i)).join(''))
case 'complaints':return screen('الشكاوى',complaintRows()||empty('message-circle','لا توجد شكاوى'))
case 'violation':return screen('مخالفات '+esc(agency()),panel('إيقاف الحجوزات الجديدة لا يؤثر على الحجوزات السابقة أو الرحلات الجارية.','warn')+form('violation',inp('المخالفة ونتيجة التحقق','violation',d.violation)+check('تم التحقق من الواقعة','verified',false,true),d.open?'إيقاف الحجوزات الجديدة':'إعادة إتاحة الحجوزات'))
case 'finance':return screen('المالية',panel('<small>تحصيل رفيق</small><h1>'+money(paidAll())+'</h1>'+pair(esc(agency()),d.planMode)+(d.planMode==='عمولة'?pair('عمولة 10% من إجمالي الحجوزات',money(orders().reduce((n,o)=>n+o.sum,0)*.1)):'')+pair('التسوية',d.settle||'لم تُراجع'),'soft')+line('receipt','مراجعة التسوية','المبالغ المستردة والتوقيت يخضعان للمراجعة','settle')+line('calendar','الاشتراك الشهري',d.pendingPlan?'الإلغاء في نهاية الشهر المدفوع':'إدارة الخطة','plan'))
}}
function publicCard(data){return '<section>'+logo+(!data?empty('shield-x','البطاقة غير متاحة','الرمز غير صالح أو انتهت الرحلة.'):panel(tag('بطاقة طوارئ • Emergency')+'<h1>'+esc(data.name)+'</h1>'+(data.condition?line('heart-pulse',esc(data.condition),esc(data.instructions))+line('pill',esc(data.medicine),esc(data.dose)):'')+'<p>تواصل مع المسؤول أو الطوارئ المحلية عند الحاجة. لا تقدم علاجًا إن لم تكن مؤهلًا.</p>'+call()+ (data.family?call('الأسرة','+201000000000'):'')+'<small>بيانات وأرقام افتراضية للتجربة</small>'))+'</section>'}
const payload=()=>d.qr&&active()?{name:d.person,family:d.member===2,...(d.health?{condition:d.condition,medicine:d.medicine,dose:d.dose,instructions:d.instructions}:{})}:null
function extras(){switch(page){
case 'history':return screen('سجل الرحلات',(d.phase?line('luggage',esc(trip().name),status[d.phase]+' • '+money(d.paid),'journey'):'')+(d.archive||[]).map(x=>line('history',esc(x.name),status[x.phase]+' • '+money(x.paid))).join('')+(!d.phase?empty('luggage','لا يوجد سجل بعد'):''))
case 'account':return screen('حسابي',line('repeat-2','تبديل الحساب',inDemo()?'بيانات تجريبية · ٥ أدوار':'حسابات التجربة','roles')+panel(tag(roles[role])+'<h2 style="margin-top:10px">'+(!role&&!d.auth?'زائر':!role?person():role===2?lead():role===3?esc(agency()):names[role])+'</h2>','soft')+(!role?(!d.auth?btn('تسجيل الدخول','signin'):line('user','ملفي الشخصي','البيانات والحالة الصحية','profile'))+line('accessibility','الواجهة المبسطة',d.simple?'مفعّلة · اضغط للعرض العادي':'تكبير الخط والأزرار','simple')+line('heart','الرحلات المحفوظة',d.fav.length+' رحلات','saved')+line('history','سجل الرحلات',status[d.phase],'history')+(active()?line('wifi','الموقع والاتصال',signals[d.signal],'signals'):''):'')+preferences()+line('messages-square','مساعد رفيق','اسأل عن خدمات السفر','chat')+line('bell','الإشعارات','','notes')+(!role?line('book-open','دليل الأمان','تجارب قصيرة مع حسن وأحمد','academy'):'')+line('presentation','جولة البداية','تعرّف على رفيق','intro')+line('info','عن رفيق','فكرة التطبيق ومصادر الصور','about')+(!role&&d.auth?link('تسجيل الخروج','logout'):''))
case 'notes':return screen('الإشعارات',events().map(e=>line('bell',esc(e.title),stamp(e.t),e.route)).join('')||empty('bell','لا توجد إشعارات','ستظهر تحديثات الرحلة هنا.'))

case 'search':return screen('البحث',searchbar(true)+categories()+pair('<h2>نتائج البحث</h2>',link('المقارنة','compare'))+'<div id=results>'+results()+'</div>')
case 'saved':return screen('المحفوظات',d.fav.map(row).join('')||empty('heart','احفظ رحلاتك المفضلة','اضغط على القلب للعودة إلى الرحلة لاحقًا.',btn('استكشف الرحلات','tab:home')))
case 'compare':return screen('مقارنة الرحلات','<p>اختر الرحلات لمقارنة السعر والإقامة والخدمات.</p>'+d.trips.map((t,i)=>line(d.compare.includes(i)?'check-circle':'circle',esc(t.name),esc(agency(t))+' • '+money(t.price),'cmp:'+i)).join('')+(d.compare.length>1?'<div class=scroll>'+d.compare.map(i=>{let t=d.trips[i];return '<div style="min-width:68%">'+panel('<h3>'+esc(t.name)+'</h3>'+nameplate(t)+price(t)+info(t)+line('bed',esc(t.hotel),t.stars+' نجوم')+btn('التفاصيل','trip:'+i))+'</div>'}).join('')+'</div>':''))

case 'hotel':return screen('الإقامة','<div class=cover>'+img({pic:'hotel'})+'</div><h1>'+esc(d.trips[pick].hotel)+'</h1>'+line('star',d.trips[pick].stars+' نجوم',esc(d.trips[pick].meals))+line('map-pin',esc(d.trips[pick].city),'الموقع والاتجاهات','hotelMap'))
case 'hotelMap':case 'map':return mapView()
case 'reports':case 'incident':return incidents()
case 'qr':return screen('بطاقة الطوارئ',payload()?panel('<div class=center style="padding:8px"><h2>امسح للمساعدة</h2>Scan and Help<div id=qr></div>'+person()+'</div>'+btn('عرض صفحة المساعد','helper','btn soft')+'<small style="color:white">رمز محلي للتجربة • افتح صفحة المساعد من هذا المتصفح</small>','red'):unavailable())
case 'helper':return publicCard(payload())+dock(btn('رجوع','back'))
case 'about':return screen('عن رفيق',logo+'<p>نموذج تفاعلي ببيانات تجريبية. الاتصالات والأدوية والموقع والمدفوعات للمحاكاة فقط. لا تستخدمه لطلب النجدة.</p><a href="credits.txt">مصادر الصور</a>'+btn('جولة البداية','intro','btn soft'))
case 'intro':return tourView()
case 'recover':return screen('استعادة الحساب',form('recover',inp('بريد الحساب','mail',d.mail,'email'),'إرسال رمز التحقق'))
}}
function available(t){return d.open||agency(t)!==(d.suspended||agency())}
function render(){if(modal.open)modal.close();document.body.className=d.simple&&!role?'big':'';if(page==='notes'){d.read[role]=now();save()}
main.dataset.page=page;main.innerHTML=page==='chat'?chatView():deskScreens()||newScreens()||extras()||booking()||traveler()||work()||landing();placeGuide();icons();if(page==='chat')chatScroll()
if($('#qr')){let token=d.cardToken||(d.cardToken=crypto.randomUUID());save();let url=location.href.split('#')[0]+'#emergency='+token;try{new QRCode($('#qr'),{text:url,width:204,height:204,correctLevel:QRCode.CorrectLevel.L})}catch{$('#qr').textContent='تعذر إنشاء الرمز'}}
if($('.map')){let a,b,m=$('.map');m.onpointerdown=e=>{if(e.target.closest('button'))return;a=e.clientX-dx;b=e.clientY-dy;m.setPointerCapture(e.pointerId)};m.onpointermove=e=>{if(m.hasPointerCapture(e.pointerId)){dx=Math.max(-230,Math.min(230,e.clientX-a));dy=Math.max(-220,Math.min(220,e.clientY-b));$('.world').style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale('+zoom+')'}}}}

function toggle(a,i){a.includes(i)?a.splice(a.indexOf(i),1):a.push(i)}
function switchRole(i){
 if(inDemo()&&(!location.hash||routes.includes(location.hash.slice(1))))history.replaceState(null,'',location.pathname+location.search+'#'+routes[i])
 orderFilter=0;offerIndex=-1;working=null;role=i;marker=3;filter=0;ret='';if(!role)d.auth=true;save();go(!role&&!d.simple&&d.phase?'journey':root(),true)}
const rerender=msg=>{save();render();if(msg)toast(msg)},showFilters=()=>sheet('فلترة الرحلات',form('filters',inp('أقصى سعر للفرد بالجنيه','limit',limit||'','number','min=1')+sel('الترتيب','sort',['المقترحة','السعر الأقل'],sort?'السعر الأقل':'المقترحة'),'عرض النتائج')+btn('مسح الكل','clear','btn soft'))
function reportUpdate(stage,note){let r=d.reports[report];r.stage=stage;if(stage===1)r.ack=now();r.history.push(note+' • '+(role===2?r.owner:role===0?d.person:names[role])+' • '+stamp(now()));notify(note,[0,...(linked()?[1]:[]),...(r.familyOnly?[]:[2]),...(r.escalated?[3]:[])],'incident:'+report);rerender()}
function act(action){let [a,v]=action.split(':'),i=+v,r=d.reports[report],t=d.trips[pick];modal.close()
switch(a){
case 'lesson':case 'advance':case 'demoAck':case 'demoTaken':case 'demoPrivate':return practiceAction(a,i)
case 'healthLogin':case 'medLogin':ret=a==='medLogin'?'medicineForm':'profile';return go(d.auth?ret:'login')
case 'academy':if(page==='exercise'){prev.pop();page='academy';render();scrollTo(0,0);return}return go('academy')
case 'theme':return switchTheme()
case 'hints':return toggleHints()
case 'quiet':return hideTip()
case 'guideChat':return launchChat(true)
case 'chat':return launchChat(false)
case 'chatHotel':pick=i;return go('hotel')
case 'quick':return chatSend(suggestions()[i][1],i)
case 'chatMenu':return chatMenu()
case 'chatClear':if(!session().items.length&&!session().draft)return toast('المحادثة فارغة بالفعل');return confirmAction('بدء محادثة جديدة؟','سيتم مسح رسائل التجربة الحالية.','chatReset','بدء محادثة')
case 'chatReset':clearTimeout(session().timer);{const origin=session().origin;chatSessions.delete(role);session().origin=origin}return render()
case 'close':return
case 'back':return back()
case 'tab':if(v==='bookings')orderFilter=0;if(v==='map'){marker=3;dx=dy=0;zoom=1;d.route=false}return go(v,true)
case 'switch':return switchRole(i)
case 'roles':case 'tryBooking':case 'workspace':case 'bar':case 'order':case 'orderFilter':case 'orderApprove':case 'orderPaid':case 'auditListing':
case 'addOffer':case 'sampleOffer':case 'offer':case 'reviseOffer':case 'passOffer':case 'returnOffer':case 'acceptOffer':case 'publishOffer':case 'previewOffer':case 'asTraveler':case 'editListing':return deskAction(a,v,i)
case 'simple':d.simple=!d.simple;save();return go(root(),true)
case 'logout':clearTimeout(session().timer);chatSessions.delete(role);d.auth=false;d.simple=false;ret='account';save();return go('login',true)
case 'signin':ret='account';return go('login')
case 'resend':return toast('أُعيد إرسال رمز التجربة 1234')
case 'normal':case 'easy':d.simple=a==='easy';save();if(ret==='review'){prev=['home','detail','rooms'];page='review';render();scrollTo(0,0);return}if(ret==='medicineForm'||ret==='profile'){prev=['care'];page=ret;render();scrollTo(0,0);return}return go(root(),true)
case 'intro':slide=0;return go('intro')
case 'tourSlide':return changeSlide(i)
case 'tourEnd':return finishTour()
case 'search':go('search');$('#query').focus();return
case 'filters':return showFilters()
case 'clear':cat=limit=sort=0;q='';break
case 'cat':cat=i;break
case 'fav':toggle(d.fav,i);save();document.querySelectorAll('[data-do="fav:'+i+'"]').forEach(b=>b.classList.toggle('liked',d.fav.includes(i)));return toast(d.fav.includes(i)?'حُفظت الرحلة':'أزيلت من المحفوظات')
case 'cmp':toggle(d.compare,i);break
case 'addCompare':if(!d.compare.includes(pick))d.compare.push(pick);save();return go('compare')
case 'trip':pick=i;return go('detail')
case 'bookNow':if(ongoing()&&d.phase===5)return go('journey');if(inDemo()&&active()&&pick!==d.book)return sheet('تجربة الحجز','عندك رحلة تجريبية جارية. تقدر تفتح تجربة حجز منفصلة من غير ما تفقد بيانات الأدوار.'+btn('فتح تجربة الحجز','tryBooking')+btn('متابعة رحلتي','journey','btn soft'));if(d.phase&&d.phase<5)return go('journey');if(!available(t))return toast('الحجوزات الجديدة موقوفة لهذه الشركة');if(d.phase&&d.phase<5)return go('journey');mode=1;choice=0;return go('rooms')
case 'less':mode=Math.max(1,mode-1);break
case 'more':if(mode>=t.seats)return toast('لا توجد مقاعد إضافية');mode++;break
case 'room':choice=i;break
case 'continue':ret='review';return go(d.auth?'review':'login')
case 'retry':prev.pop();page='pay';render();return
case 'cancel':return confirmAction('إلغاء الحجز؟',trip().policy,'cancelYes','تأكيد الإلغاء','red')
case 'cancelYes':d.phase=6;trip().seats+=d.people;notify('تم إلغاء الحجز ومراجعة المستحقات مطلوبة',[0,3]);return go('receipt',true)
case 'change':return confirmAction('طلب تغيير اضطراري','يُخطر المسافر وتُتاح له مراجعة البديل أو طلب الاسترداد.','changeYes')
case 'changeYes':d.change=true;notify('تغيير اضطراري • اختر بديلًا أو استردادًا',[0,4]);return rerender('تم إرسال الطلب')
case 'alternative':case 'refund':d.response=a==='refund'?'طلب استرداد قيد المراجعة':'طلب بديل قيد المراجعة';d.complaints.push({reason:d.response,body:'تغيير اضطراري'});notify(d.response,[3,4]);break
case 'prepareTick':toggle(d.checks,i);break
case 'ready':toggle(d.ready,i);if(i===3&&d.ready.includes(3)!==d.att.includes(0))toggle(d.att,0);break
case 'att':toggle(d.att,i);if(!i&&d.ready.includes(3)!==d.att.includes(0))toggle(d.ready,3);break
case 'sendReady':notify('تحديث الجاهزية • '+d.ready.length+' من 4',[3]);return sheet('تم إرسال الجاهزية',btn('متابعة كشركة','switch:3'))
case 'late':return sheet(rosterForLead()[i],'<p>راجع الحضور وتواصل بعد المهلة المحددة.</p>'+(i===0&&active()?line('map-pin',locationText(),medStatus(),'map'):'')+call('المسافر',i?'+201000000000':esc(d.phone)))
case 'start':if(d.ready.length<4)return sheet('راجع الجاهزية','بعض بنود التحقق لم تكتمل.'+btn('مراجعة كمشرف','switch:2'));return confirmAction('بدء الرحلة','ستبدأ المتابعة والتذكيرات حسب الموافقات.','startYes')
case 'startYes':d.phase=4;d.last=now();d.cardToken=crypto.randomUUID();notify('انطلقت الرحلة',[0,2,...(linked()?[1]:[])]);return sheet('الرحلة جارية',btn('الدخول كمسافر','switch:0')+btn('إدارة الرحلة','company','btn soft'))
case 'finishCheck':d.finish=true;notify('أكد المشرف عودة المجموعة',[3]);return sheet('تم إبلاغ الشركة',btn('الدخول كشركة','switch:3'))
case 'end':if(!d.finish)return sheet('بانتظار تأكيد العودة',btn('متابعة كمشرف','switch:2'));return confirmAction('إنهاء الرحلة؟','ستنتهي صلاحيات الرعاية والموقع والبطاقة. تُتابع البلاغات المفتوحة فقط.','endYes')
case 'endYes':d.phase=5;d.endedAt=now();notify('انتهت الرحلة',[0,1,2,3]);return go('company',true)
case 'accept':case 'decline':d.member=a==='accept'?2:0;notify(d.member?'وافق أحمد على الربط':'لم يُقبل الربط',[0]);break
case 'delegate':d.deleg=!d.deleg;notify('تم تحديث تفويض الدواء',[1]);break
case 'take':return confirmAction('تأكيد تناول الجرعة',role?'أكّد فقط بعد التحقق الفعلي من تناول الجرعة.':'هل تناولت الجرعة المسجلة بالفعل؟','takeYes','نعم، تم التناول')
case 'takeYes':if(!active()||d.taken||role&&(!linked()||!d.deleg))return;d.taken=role?names[1]:d.person;d.takenAt=now();notify('تم تأكيد الجرعة بواسطة '+d.taken,[0,...(linked()?[1]:[])]);break
case 'sos':return confirmAction('إرسال استغاثة؟','سيُخطر المشرف والأسرة المرتبطة مع آخر موقع مسموح. يمكنك التراجع الآن. لا يغني عن الطوارئ المحلية.','sendSOS','إرسال الآن','red')
case 'sendSOS':return issue('استغاثة المسافر',true)
case 'missing':return issue('الدواء غير متوفر',d.risk==='عالية',linked()&&d.risk!=='عالية')
case 'lost':return issue('انفصال عن المجموعة')
case 'familyHelp':return issue('طلب تحقق من الأسرة')
case 'incident':report=i;return go('incident')
case 'filter':filter=i;break
case 'ack':return reportUpdate(1,'تم الاستلام')
case 'inspect':return reportUpdate(2,'بدأ الفحص')
case 'safe':return confirmAction('تأكيد السلامة','تم التحقق من سلامة المسافر فعليًا؟','safeYes')
case 'safeYes':return reportUpdate(3,'تم الإغلاق بعد تأكيد السلامة')
case 'forward':r.familyOnly=false;r.t=now();notify('الأسرة تطلب مساعدة المشرف',[2]);break
case 'support':case 'assign':return sheet('التعاون الميداني',form('transfer',sel('المشرف البديل','owner',['نور محمد','عمر عادل'].filter(x=>x!==r.owner))+inp('سبب الإسناد','reason'),'إسناد وإبلاغ الشركة'))
case 'seen':d.seen=true;notify('تم الاطلاع على التعديل',[2,3]);break
case 'walk':if(d.walk||d.free){d.walk=!d.walk;notify(d.walk?'بدأ التجول الحر':'عاد المسافر',[2])}else{d.request='تجول حر';notify('طلب تجول حر',[2]);toast('تم إرسال الطلب')}break
case 'leave':return confirmAction('طلب مغادرة مبكرة','تكاليف العودة الشخصية على المسافر حسب الشروط. لا تنتظر الموافقة في حالة الطوارئ.','leaveYes')
case 'leaveYes':d.request='مغادرة مبكرة';notify(d.request,[2]);return toast('أُرسل الطلب')
case 'request':return sheet(esc(d.request),btn('موافقة وتوثيق','grant')+btn('طلب تواصل','contact','btn soft'))
case 'grant':case 'contact':notify((a==='grant'?'موافقة على ':'تواصل مع المشرف بخصوص ')+d.request,[0,3]);if(a==='grant'&&d.request==='تجول حر')d.walk=true;d.request='';break
case 'signals':return sheet('حالة الجهاز التجريبي',signals.map((l,j)=>line('radio',l,j===d.signal?'الحالية':'','signal:'+j)).join('')+btn('محاكاة جرعة غير مؤكدة','missed','btn soft'))
case 'missed':if(!d.medicine)return toast('لا يوجد جدول');d.taken='';d.missed=now();d.auto=false;notify('لم يصل تأكيد الجرعة. يرجى التحقق.',[0,...(linked()?[1]:[])]);return go('med')
case 'enable':d.loc=true;i=0
case 'signal':d.signal=i;if(i!==3&&i!==7)d.last=now();else d.last=now()-600000;notify(signals[i],[0,...(linked()?[1]:[]),...([3,5,6].includes(i)?[2]:[])]);break
case 'map':case 'familyMap':case 'rally':case 'hotelMap':
marker=a==='rally'?1:a==='familyMap'&&linked()&&!role?4:a==='hotelMap'?0:3;dx=dy=0;zoom=1;d.route=false;return go(a==='hotelMap'?a:'map')
case 'point':marker=i;dx=0;dy=0;zoom=1;break
case 'zoomIn':zoom=Math.min(2,zoom+.2);break
case 'zoomOut':zoom=Math.max(.75,zoom-.2);break
case 'center':dx=dy=0;zoom=1;break
case 'directions':if(page==='hotelMap'||trip().type===3)return sheet('مسار توضيحي','نقطة الوصول • '+esc(page==='hotelMap'?t.hotel:trip().hotel)+line('navigation','من نقطة التجمع','اتبع مسار المجموعة إلى بهو الفندق'));if(!locOk())return toast('يلزم إذن الموقع');d.route=true;marker=0;break
case 'approveStaff':d.approved=true;notify('تم اعتماد حساب المشرف',[2]);break



case 'update':return sheet('تغيير البرنامج',form('notice',inp('تحديث تنظيمي دون تغيير العرض','notice'),'إبلاغ المشاركين'))
case 'approveFirm':d.licenses=true;notify('تم اعتماد الترخيص',[3]);break
case 'rejectFirm':d.license=null;notify('راجع مستندات الترخيص',[3]);break
case 'audit':return sheet('مراجعة الاكتمال',draftSummary(d.trips[i])+btn('تأكيد المراجعة','audited:'+i))
case 'audited':d.trips[i].audited=true;break
case 'handle':memberIndex=i;return sheet('مراجعة الشكوى',form('answer',inp('نتيجة المراجعة','result'),'إرسال الرد'))
case 'settle':return sheet('تسوية '+esc(agency()),form('settle',inp('ملاحظات المراجعة المالية','settle'),'تسجيل المراجعة'))
case 'plan':return sheet('اشتراك '+esc(agency()),'<p>لم تعتمد قيمة الباقة والعملة بعد. يستمر الاشتراك الملغى إلى نهاية الشهر المدفوع ثم تعود العمولة.</p>'+btn(d.planMode==='عمولة'?'عرض حالة اشتراك تجريبي':'إلغاء التجديد','planChange'))
case 'planChange':if(d.planMode==='عمولة')d.planMode='اشتراك';else d.pendingPlan=true;break
default:return go(a)}
rerender()}
document.onclick=e=>{let b=e.target.closest('[data-do]');if(b){e.preventDefault();act(b.dataset.do)}}
document.oninput=e=>{let x=e.target;if(x.id==='query'){q=x.value;$('#results').innerHTML=results();icons()}if(x.name?.endsWith('kind')&&x.closest('label')?.nextElementSibling?.matches('.medical'))x.closest('label').nextElementSibling.hidden=x.value==='لا توجد حالة معروفة'}
function health(f,p=''){let o={};for(let k of ['condition','medicine','dose','time','instructions','risk','wait']){o[k]=f[p+'kind']==='حالة مسجلة'?f[p+k].trim():'';if(f[p+'kind']==='حالة مسجلة'&&!o[k]&&(k!=='wait'||o.risk==='عالية'))return null}return o}
function warn(l){sheet('راجع البيانات','<p>'+l+'</p>'+btn('رجوع للنموذج','close'))}
document.onsubmit=e=>{e.preventDefault();let f=Object.fromEntries(new FormData(e.target)),id=e.target.dataset.form,s=d.phase;modal.close()
switch(id){
case 'offerForm':return storeOffer(f,e.submitter?.value==='draft')
case 'returnOffer':return returnForChanges(f.reason)
case 'chat':return chatSend(f.message)
case 'practice':guideTime=f.time;guideMed=f.med;return practiceAction('advance')
case 'auth':d.mail=f.mail;if(f.person){d.person=f.person;d.phone=f.phone;d.age=f.age}return go('verify')
case 'recover':ret='account';return go('verify')
case 'otp':if(f.sms!=='1234'||f.email!=='1234')return warn('رمز التحقق غير صحيح');d.auth=true;save();return go('view')
case 'filters':limit=+f.limit;sort=+(f.sort==='السعر الأقل');return go('search')
case 'profile':case 'med':{let o=role===1&&linked()&&d.deleg?{medicine:f.medicine,dose:f.dose,time:f.time}:health(f);if(!o)return warn('أكمل جدول الدواء وتعليمات الطبيب والمهلة للحالات عالية الخطورة.');if(page==='review'){let companions=[];for(let j=0;j<mode-1;j++){let h=health(f,'m'+j);if(!h||[d.mail,...companions.map(z=>z.mail)].includes(f['mail'+j]))return warn('راجع بيانات المرافق. يلزم حساب مستقل وجدول مكتمل للحالة المسجلة.');companions.push({...h,name:f['name'+j],mail:f['mail'+j],age:f['age'+j]})}d.companions=companions;d.relative=f.name0}
if(f.person)Object.assign(d,{person:f.person,age:f.age,phone:f.phone});Object.assign(d,o);if(active())notify('تحديث الملف حسب تعليمات الطبيب',[0,2]);save();return page==='review'?go('pay'):back()}
case 'pay':if(s!==2&&s>0&&s<5)return go('journey',true);if(f.method.includes('مرفوضة'))return go('failed');if(s===2){if(now()-d.confirmAt>=172800000){tick();return go('receipt',true)}d.phase=3;d.paid=total();notify('تم تأكيد الحجز',[0,3])}else{if(!available(d.trips[pick])||mode>d.trips[pick].seats)return warn('الحجز غير متاح الآن');if(s>=5)(d.archive??=[]).unshift({name:trip().name,phase:s,paid:d.paid,rating:d.rating});delete d.others;delete d.groups;d.orderDay=isoDay();let a=initial();for(let k of ['reports','member','deleg','ready','att','checks','signal','read'])d[k]=a[k];for(let k of ['cardToken','rating','change','response','finish','taken','missed','auto','cancelReason','late','free','notice','walk','checked','endedAt','request'])delete d[k];Object.assign(d,{book:pick,phase:1,people:mode,room:choice,total:quote(),paid:quote()*.05,depositAt:now()});trip().seats-=mode;trip().lock=true;notify('استُلم المقدم • مراجعة خلال 24 ساعة',[0,3])}return go('receipt',true)
case 'approveBooking':d.phase=2;d.checked=true;d.confirmAt=now();notify('تأكدت التفاصيل • أكمل الدفع خلال 48 ساعة',[0],'receipt');return go('bookings',true)
case 'permissions':for(let k of ['loc','qr','health'])d[k]=!!f[k];break
case 'invite':d.member=1;d.deleg=!!f.deleg;notify('دعوة للربط من '+d.person,[1]);break
case 'rate':d.rating=f;notify('تقييم جديد للرحلة',[3]);break
case 'complaint':d.complaints.push(f);notify('شكوى جديدة',[4]);break
case 'answer':d.complaints[memberIndex].result=f.result;notify('رد على شكواك',[0],'complain');break
case 'help':return issue(f.detail)
case 'resolve':return reportUpdate(3,'إغلاق • '+f.note)
case 'transfer':d.reports[report].owner=f.owner;notify('إسناد البلاغ إلى '+f.owner,[3,2]);return reportUpdate(d.reports[report].stage,'نقل • '+f.reason)
case 'record':notify(f.note,[0]);return back()
case 'meet':Object.assign(d,f);d.att=[];notify('تجمع • '+f.meet+' '+f.hour,[0,...(linked()?[1]:[])]);return go('group',true)
case 'team':d.groups=f;d.group=f.g0;d.leader=f.g0==='أ'?f.a:f.b;d.att=[];notify('تحديث توزيع المسافرين',[0,2]);return back()
case 'assign':d.groups=null;d.att=[];Object.assign(d,f);notify('تحديث إسناد المجموعة',[0,2]);break
case 'staff':d.staffName=f.staffName;d.approved=false;notify('طلب مشرف جديد',[3]);return back()

case 'notice':d.notice=f.notice;d.seen=false;notify('تحديث للبرنامج',[0,2]);break
case 'license':d.license=f;d.licenses=false;notify('طلب اعتماد شركة',[4]);return back()
case 'violation':d.violation=f.violation;d.open=!d.open;d.suspended=d.open?'':agency();notify('تغيرت حالة استقبال الحجوزات',[3]);return go('admin',true)
case 'settle':d.settle=f.settle;break
}rerender('تم الحفظ')}
function seed(){d=initial();Object.assign(d,{phase:4,member:2,people:2,auth:true,total:77000,paid:77000,ready:[0,1,2,3],att:[0,1],deleg:true,risk:'عالية',wait:10});trip().lock=true;trip().seats-=2;notify('موعد التجمع في ساحة الفندق 16:30',[0,1,2]);page='journey'}
window.addEventListener('storage',e=>{if(e.key!==key||!e.newValue||location.hash.startsWith('#emergency='))return;d=JSON.parse(e.newValue);if(!modal.open&&!$('main form')&&page!=='notes')render()})
function init(){let h=location.hash.slice(1);if(h.startsWith('emergency=')){try{let token=h.slice(10),demo=JSON.parse(localStorage.getItem('safar.live'));if(demo?.cardToken===token)d=demo;const scenario=JSON.parse(localStorage.getItem(demoKey));if(scenario?.cardToken===token)d=scenario;main.innerHTML=publicCard(token&&token===d.cardToken?payload():null);icons()}catch{main.innerHTML=publicCard(null)}return}
const requested=routes.indexOf(h)
if(requested>=0){useDemo();role=requested;page=role===0&&!d.simple?'journey':root();render();setInterval(tick,1000);return}
if((!h||['welcome','chat','guide','care'].includes(h))&&(!d.phase||readPref('workspace')==='demo')&&readPref('workspace')!=='booking')useDemo()
if(!d.offers&&d.draft){d.offers=[{data:d.draft,source:2,stage:'company',target:d.editIndex}];save()}
if(h==='live'||h==='easy'||h==='safety'){key='safar.live';try{d=JSON.parse(localStorage.getItem(key))}catch{}if(!d||!active())seed();d.simple=h==='easy';page=h==='safety'?'safety':d.simple?'dashboard':'journey'}
if(h==='chat')page='chat'
if(h==='guide')page='academy'
if(h==='care')page='care'
if(!h||h==='welcome'){
 page=h==='welcome'||((!active()||inDemo())&&readPref('tour')!=='1')?'intro':root()
 if(active()&&page!=='intro')page=d.simple?'dashboard':'journey'
 if(page!=='intro'&&!active())showBrand()
}
render();setInterval(tick,1000)}
init()
