// Profile fields belong to one role in the current local scenario.
function contactFor(id=role){
  if(id===0)return {person:d.person,mail:d.mail,phone:d.phone}
  return d.contacts?.[id] || {
    person:id===3?'ليلى منصور':names[id],
    mail:['','ahmed','omar','layla','salma'][id]+'@example.com',
    phone:'0100000000'+id
  }
}
const familyName=()=>esc(contactFor(1).person)
function accountPage(){
  if(!role&&!d.auth)return screen('حسابي',empty('user-round','بياناتي الشخصية','سجّل الدخول لعرض بياناتك وتعديلها.',btn('تسجيل الدخول','signin')))
  const {person,phone,mail}=contactFor()
  const initials=person.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join(' ')
  function field(label,icon,name,type,value,attrs){
    return '<label>'+label+'<span class="contactField">'+ic(icon)+
      '<input required name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></span></label>'
  }
  return screen('حسابي',
    '<div class="contactHeading"><span aria-hidden="true">'+esc(initials)+'</span><h1 dir="auto">'+esc(person)+'</h1></div>'+
    '<form data-form="contact" class="contactForm" novalidate>'+
    field('الاسم بالكامل','user-round','person','text',person,'autocomplete="name" maxlength="70" dir="auto"')+
    field('البريد الإلكتروني','mail','mail','email',mail,'autocomplete="email" maxlength="254" dir="ltr" spellcheck="false"')+
    field('رقم الموبايل','phone','phone','tel',phone,'autocomplete="tel" maxlength="24" dir="ltr"')+
    '<div class="passwordLine"><div>'+ic('lock-keyhole')+'كلمة المرور</div>'+btn('تغيير','changePassword','link')+'</div>'+
    '<p class="contactError" role="alert"></p><button class="btn" disabled>حفظ التغييرات</button></form>')
}
function appSettings(){
  return screen('الإعدادات',
    line('repeat-2','تبديل الحساب','','roles')+
    (!role?line('accessibility','الواجهة المبسطة',d.simple?'مفعّلة · اضغط للعرض العادي':'تكبير الخط والأزرار','simple'):'')+
    preferences()+
    (!role?'<h2>رحلاتي</h2>'+line('heart','الرحلات المحفوظة',d.fav.length+' رحلات','saved')+
      line('history','سجل الرحلات',status[d.phase],'history')+
      (active()?line('wifi','الموقع والاتصال',signals[d.signal],'signals'):''):'')+
    '<h2>المساعدة</h2>'+
    (!role?line('book-open','دليل الأمان','','academy'):'')+
    line('presentation','جولة البداية','','intro')+line('info','عن رفيق','','about')+
    (!role&&d.auth?link('تسجيل الخروج','logout'):''))
}
function localDigits(value){
  return value.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15))
}
function contactError(form,message,field){
  form.querySelector('.contactError').textContent=message
  if(field){field.setAttribute('aria-invalid','true');field.focus()}
}
document.addEventListener('input',e=>{
  const form=e.target.closest('.contactForm')
  if(!form)return
  form.querySelector('.contactError').textContent=''
  form.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'))
  if(form.dataset.form==='contact'){
    form.querySelector('.btn').disabled=!Array.from(form.querySelectorAll('input')).some(i=>i.value.trim()!==i.defaultValue)
  }
})
function storeContact(form,f){
  const person=f.person.trim(),mail=f.mail.trim(),phone=localDigits(f.phone).replace(/[\s()-]/g,'')
  const fail=(field,text)=>contactError(form,text,form.elements[field])
  if(person.length<2||!/[\p{L}]/u.test(person))return fail('person','اكتب اسمك بالكامل.')
  if(form.elements.mail.validity.typeMismatch||!/^\S+@[^@\s]+\.[^@\s.]+$/.test(mail))return fail('mail','راجع عنوان البريد الإلكتروني.')
  if(!/^\+?\d{8,15}$/.test(phone))return fail('phone','اكتب رقم موبايل صحيح من ٨ إلى ١٥ رقم.')
  const data={person,mail,phone}
  if(role===0)Object.assign(d,data)
  else {
    if(role===2){
      const old=contactFor(2).person
      if(d.leader===old)d.leader=person
      for(const group of ['a','b'])if(d.groups?.[group]===old)d.groups[group]=person
      for(const report of d.reports)if(report.stage<3&&report.owner===old)report.owner=person
    }
    d.contacts??={}
    d.contacts[role]=data
  }
  if(!save())return contactError(form,'تعذر حفظ البيانات بشكل دائم. راجع مساحة التخزين وإعدادات المتصفح.')
  render()
  toast('تم حفظ بياناتك')
}

// Demo only. Keep a salted verifier locally and never persist the entered password.
async function demoVerifier(value,salt=crypto.randomUUID()){
  const bytes=new TextEncoder()
  const material=await crypto.subtle.importKey('raw',bytes.encode(value),'PBKDF2',false,['deriveBits'])
  const result=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes.encode(salt),iterations:600000},material,256)
  return {salt,hash:btoa(String.fromCharCode(...new Uint8Array(result)))}
}
async function matchesPassword(value,entry){
  return entry?(await demoVerifier(value,entry.salt)).hash===entry.hash:value==='123456'
}
function editPassword(){
  const field=(label,name)=>'<label for="pw-'+name+'">'+label+'</label><div class="passwordField">'+
    '<input id="pw-'+name+'" name="'+name+'" required type="password" dir="ltr" autocomplete="off" maxlength="128">'+
    '<button type="button" aria-label="إظهار '+label+'" data-reveal="'+name+'">'+ic('eye')+'</button></div>'
  sheet('تغيير كلمة المرور','<form class="contactForm" data-form="password" novalidate>'+
    '<p>استخدم كلمة مرور وهمية للتجربة على الجهاز ده فقط.'+(!d.verifiers?.[role]?' كلمة المرور الحالية هي <b>123456</b>.':'')+'</p>'+
    field('كلمة المرور الحالية','current')+field('كلمة المرور الجديدة','next')+field('تأكيد كلمة المرور الجديدة','confirm')+
    '<p class="contactError" role="alert"></p><button class="btn">حفظ كلمة المرور</button></form>')
  const passwordForm=modal.querySelector('form')
  modal.addEventListener('close',()=>passwordForm.reset(),{once:true})
}
document.addEventListener('click',e=>{
  const toggle=e.target.closest('[data-reveal]')
  if(!toggle)return
  const field=toggle.previousElementSibling,show=field.type==='password'
  field.type=show?'text':'password'
  toggle.setAttribute('aria-label',(show?'إخفاء ':'إظهار ')+field.labels[0].textContent)
  toggle.innerHTML=ic(show?'eye-off':'eye')
  icons()
})
async function storePassword(form,f){
  const fail=(field,text)=>contactError(form,text,form.elements[field])
  if(!f.current)return fail('current','اكتب كلمة المرور الحالية.')
  if(f.next.trim().length<8)return fail('next','استخدم ٨ أحرف على الأقل.')
  if(f.next===f.current)return fail('next','اختار كلمة مرور مختلفة عن الحالية.')
  if(f.next!==f.confirm)return fail('confirm','كلمتا المرور غير متطابقتين.')
  const submit=form.querySelector('.btn'),id=role
  if(submit.disabled)return
  submit.disabled=true
  try {
    if(!await matchesPassword(f.current,d.verifiers?.[id]))return fail('current','كلمة المرور الحالية غير صحيحة.')
    const verifier=await demoVerifier(f.next)
    if(!form.isConnected||!modal.open||id!==role)return
    d.verifiers??={}
    const previous=d.verifiers[id]
    d.verifiers[id]=verifier
    if(!save()){
      d.verifiers[id]=previous
      return contactError(form,'تعذر حفظ كلمة المرور على هذا الجهاز.')
    }
    modal.close()
    toast('تم تغيير كلمة المرور على هذا الجهاز')
  }catch{contactError(form,'تعذر تغيير كلمة المرور على هذا الجهاز.')}
  finally{submit.disabled=false}
}
let pendingDemoAuth=null
async function startDemoAuth(form,f){
  const button=form.querySelector('.btn')
  if(button.disabled)return
  button.disabled=true
  try{
    const {password,...fields}=f
    const registration=page==='register'
    if(!registration&&d.verifiers?.[0]&&(f.mail.toLowerCase()!==d.mail.toLowerCase()||!await matchesPassword(password,d.verifiers[0])))
      return warn('راجع البريد الإلكتروني وكلمة المرور.')
    const verifier=registration?await demoVerifier(password):null
    if(!form.isConnected)return
    pendingDemoAuth={fields,verifier}
    go('verify')
  }catch{warn('تعذر التحقق من البيانات على هذا الجهاز.')}
  finally{button.disabled=false}
}
function completeDemoAuth(){
  if(!pendingDemoAuth)return
  const {fields,verifier,recover}=pendingDemoAuth
  pendingDemoAuth=null
  if(recover){
    if(d.verifiers)delete d.verifiers[0]
    toast('رجعت كلمة المرور التجريبية إلى 123456')
    return
  }
  d.mail=fields.mail
  if(verifier){
    d.verifiers??={}
    d.verifiers[0]=verifier
    Object.assign(d,{person:fields.person,phone:fields.phone,age:fields.age})
  }
}
