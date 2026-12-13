const offers=()=>d.offers??=[]
const stages={draft:'مسودة',company:'مراجعة الشركة',pending:'مراجعة الإدارة',returned:'مطلوب تعديل',live:'منشورة'}
let offerIndex=-1,working=null
const canEdit=o=>o&&((role===o.source&&['draft','returned'].includes(o.stage))||(role===3&&o.stage==='company'))
const canRead=o=>o&&(role===4?o.stage!=='draft':role===3?(o.source===3||o.stage!=='draft'):role===2&&o.source===2)
function offerList(){
 const visible=offers().map((o,i)=>({o,i})).filter(({o})=>canRead(o)).sort((a,b)=>Number(b.o.stage===(role===4?'pending':'company'))-Number(a.o.stage===(role===4?'pending':'company'))||b.i-a.i)
 return screen('طلبات النشر',(role!==4?btn(role===2?'اقتراح رحلة جديدة':'إضافة رحلة جديدة','addOffer','btn','plus'):'')+
 (visible.map(({o,i})=>line(o.stage==='live'?'circle-check':'file-text',esc(o.data.name||'مسودة بدون اسم'),stages[o.stage]+' · '+(o.source===2?'المشرف':'الشركة')+' · '+esc(o.data.date||'لم يُحدّد الموعد'),'offer:'+i)).join('')||panel('لا توجد طلبات حالية.','soft'))+
 (role===3?btn('الرحلات المنشورة','publish','btn soft'):role===4?btn('مراقبة الرحلات','monitor','btn soft'):''))
}
function rules(){
 return '<div class="criteria"><h3>'+ic('clipboard-check')+' شروط قبول الرحلة</h3><small>معايير النسخة التجريبية</small><ul><li>اسم ووجهة واضحان، ومغادرة بعد اليوم.</li><li>مدة ومقاعد بأعداد صحيحة موجبة، وسعر للفرد بالجنيه أكبر من صفر.</li><li>تحديد الفندق وتصنيفه من ١ إلى ٥ نجوم والوجبات.</li><li>توضيح الخدمات والبرنامج وشروط الإلغاء والاسترداد.</li></ul><small>استيفاء البيانات يتيح الإرسال. تنشر الإدارة الرحلة بعد المراجعة.</small></div>'
}
function offerEditor(){
 const t=working||{}
 const inputs=draftFields.map(([l,k,type],i)=>{
 const heading={0:'١. بيانات السفر',4:'٢. السعر والسعة',6:'٣. الإقامة والخدمات',10:'٤. البرنامج والشروط'}[i]
 let attrs=type==='date'?'min="'+isoDay(1)+'"':type==='number'?(k==='price'?'min="0.01" step="0.01"':'min="1" step="1" '+(k==='stars'?'max="5"':'')):'maxlength="110"'
 return (heading?'<h3>'+heading+'</h3>':'')+(i>=9?'<label>'+l+'<textarea name="'+k+'" required rows="3" maxlength="900">'+esc(t[k])+'</textarea></label>':inp(k==='price'?l+' بالجنيه':l,k,t[k]??'',type,attrs+' required'))
 }).join('')
 return screen('إعداد رحلة',rules()+(offerIndex<0?btn('تعبئة مثال قابل للتعديل','sampleOffer','btn soft','wand-sparkles'):'')+
 '<form data-form="offerForm" class="offerForm">'+sel('الفئة','category',types.slice(1),t.category)+inputs+
 '<button class="btn" type="submit">'+(role===2?'إرسال للشركة':'إرسال لمراجعة الإدارة')+'</button><button type="submit" class="btn soft" formnovalidate value="draft">حفظ مسودة</button></form>')
}
function offerErrors(t){
 const errors=[]
 if(draftFields.some(([,k])=>!String(t[k]??'').trim())||!types.slice(1).includes(t.category))errors.push('أكمل كل البيانات المطلوبة.')
 if(!/^\d{4}-\d{2}-\d{2}$/.test(t.date)||t.date<=isoDay())errors.push('اختر تاريخًا بعد اليوم.')
 if(!Number.isFinite(+t.price)||+t.price<=0||!['days','seats','stars'].every(k=>Number.isSafeInteger(+t[k])&&+t[k]>=1)||+t.stars>5)errors.push('راجع السعر والمدة والسعة وعدد النجوم.')
 return errors
}
function storeOffer(f,draft){
 const old=offers()[offerIndex]
 if(![2,3].includes(role)||(offerIndex>=0&&!canEdit(old)))return toast('تغيّرت حالة الطلب. راجع قائمة الطلبات.')
 for(const k in f)f[k]=f[k].trim()
 const type=types.indexOf(f.category)
 const t={...f,provider:agency(),score:'جديدة',type,pic:['','mecca','hajj','istanbul'][type]}
 const errors=offerErrors(t)
 if(!draft&&offers().some((x,j)=>j!==offerIndex&&x.stage!=='draft'&&x.data.name===t.name&&x.data.date===t.date&&(old?.target==null||x.liveIndex!==old.target)))errors.push('فيه طلب بنفس الاسم والتاريخ. غيّر الاسم أو الموعد.')
 if(!draft&&errors.length)return warn(errors.join(' '))
 const o={...old,source:old?.source??role,data:t,stage:draft?(old?.stage==='company'?'company':'draft'):role===2?'company':'pending'}
 if(!draft)for(const k of ['days','seats','price','stars'])t[k]=Number(t[k])
 if(offerIndex<0)offerIndex=offers().length
 d.offers[offerIndex]=o
 if(draft)save()
 else notify('طلب نشر • '+t.name,[role===2?3:4],'offer:'+offerIndex)
 working=null;prev=[root()];page='offers';render();scrollTo(0,0);toast(draft?'تم حفظ المسودة':'تم إرسال الرحلة للمراجعة')
}
function offerDetail(){
 const o=offers()[offerIndex]
 if(!canRead(o))return screen('الطلب',btn('الطلبات','offers'))
 const t=o.data
 return screen('مراجعة الرحلة',tag(stages[o.stage])+'<h1 class=offerName>'+esc(t.name||'بدون اسم')+'</h1>'+
 (o.reason?panel('ملاحظة المراجعة الأخيرة • '+esc(o.reason),'warn'):'')+
 line('building-2',esc(t.provider),esc(t.category))+
 line('map-pin',esc(t.city),esc(t.date)+' · '+esc(t.days)+' أيام')+
 line('ticket',money(t.price),esc(t.seats)+' مقاعد')+
 line('bed-double',esc(t.hotel)+' · '+esc(t.stars)+' نجوم',esc(t.meals))+
 line('bus','الخدمات',esc(t.service))+line('calendar-days','البرنامج',esc(t.plan))+line('file-text','الإلغاء والاسترداد',esc(t.policy))+
 (canEdit(o)?btn('تعديل البيانات','reviseOffer'):'')+
 (role===3&&o.stage==='company'?btn('رفع للإدارة','passOffer'):'')+
 (role===4&&o.stage==='pending'?rules()+btn('اعتماد ونشر الرحلة','acceptOffer','btn','check'):'')+
 ((role===4&&o.stage==='pending'||role===3&&o.stage==='company')?btn('إعادة للتعديل','returnOffer','btn soft'):'')+
 (o.stage==='live'?btn('معاينة العرض','previewOffer','btn soft'):'')+
 btn('تبديل الحساب','roles','btn soft','repeat-2'))
}
function offerAction(a,i){
 const o=offers()[offerIndex]
 switch(a){
 case 'addOffer':if(role!==2&&role!==3)return;offerIndex=-1;working={};return go('offerEditor')
 case 'sampleOffer':working={...sampleOffer(),name:'عمرة الربيع',date:isoDay(60)};return render()
 case 'offer':if(!canRead(offers()[i]))return;offerIndex=i;return go('offerDetail')
 case 'previewOffer':if(o?.stage==='live')return sheet('العرض المنشور',draftSummary(d.trips[o.liveIndex])+btn('عرض كمسافر','asTraveler:'+o.liveIndex));return
 case 'asTraveler':switchRole(0);pick=i;return go('detail')
 case 'reviseOffer':if(!canEdit(o))return;working={...o.data};return go('offerEditor')
 case 'passOffer':if(role!==3||o.stage!=='company')return
 if(offerErrors(o.data).length)return warn('راجع بيانات الرحلة والتاريخ.')
 o.stage='pending';notify('مراجعة رحلة '+o.data.name,[4],'offer:'+offerIndex);return rerender('تم رفع الطلب للإدارة')
 case 'returnOffer':return sheet('سبب الإعادة',form('returnOffer',inp('التعديلات المطلوبة','reason','','text','required maxlength=400'),'إرسال الملاحظات'))
 case 'acceptOffer':return confirmAction('نشر الرحلة؟','هتظهر الرحلة لجميع المسافرين في النسخة التجريبية.','publishOffer','اعتماد ونشر')
 case 'publishOffer':
 if(role!==4||o?.stage!=='pending')return
 if(offerErrors(o.data).length)return warn('البيانات ناقصة أو الموعد فات. أعد الطلب للتعديل.')
 if(o.target!=null&&d.trips[o.target]?.lock)return warn('العرض مقفل بعد أول حجز.')
 o.liveIndex=o.target??d.trips.length
 d.trips[o.liveIndex]={...o.data,audited:true}
 o.stage='live';delete o.reason
 notify('تم نشر '+o.data.name,[0],'trip:'+o.liveIndex)
 notify('اعتماد ونشر '+o.data.name,o.source===2?[2,3]:[3],'offer:'+offerIndex)
 return rerender('الرحلة متاحة الآن للمسافرين')
 case 'editListing':
 if(role!==3||!d.trips[i]||d.trips[i].lock)return
 const t=d.trips[i]
 offerIndex=offers().push({target:i,source:3,stage:'draft',data:{...t,category:types[t.type],date:/^\d{4}-/.test(t.date)?t.date:''}})-1
 save();return offerAction('reviseOffer')
 }
}
function returnForChanges(reason){
 const o=offers()[offerIndex]
 if(!reason.trim())return warn('اكتب سبب الإعادة.')
 if(!o||!(role===4&&o.stage==='pending'||role===3&&o.stage==='company'))return
 o.stage='returned';o.reason=reason.trim()
 notify('مطلوب تعديل '+o.data.name,[...new Set([3,o.source])],'offer:'+offerIndex)
 return rerender('تم إرسال الملاحظات')
}
