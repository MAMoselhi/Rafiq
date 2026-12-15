// Guide lives outside the changing screen so re-renders don't restart its timers.
const guide=document.createElement('div')
guide.id='guide'
guide.hidden=true
guide.innerHTML='<div class="hint" hidden><button class="dismiss" data-do="quiet" aria-label="إخفاء الرسالة">×</button><button class="invite" aria-live="polite"></button></div><button class="orb" data-do="chat" aria-label="مساعد رفيق">'+chatBadge+'</button>'
document.body.append(guide)
const orb=guide.querySelector('.orb'),hint=guide.querySelector('.hint'),invite=guide.querySelector('.invite')
let customPosition=false
let tipTimer,fadeTimer,deferTip,scrollTimer,context='',side='left',drag,raised=0
const offered=new Set()
function hideTip(fade=false){
 clearTimeout(tipTimer);clearTimeout(fadeTimer);clearTimeout(deferTip)
 hint.classList.remove('visible')
 if(fade)fadeTimer=setTimeout(()=>hint.hidden=true,300)
 else hint.hidden=true
}
function offer(id,text,action='chat',delay=450){
 if(!tipsEnabled||offered.has(id)||guide.hidden)return
 hideTip()
 deferTip=setTimeout(()=>{
  if(modal.open||guide.hidden||!tipsEnabled||document.hidden||drag)return
  offered.add(id)
  invite.textContent=text
  invite.dataset.do=action
  hint.hidden=false
  void hint.offsetWidth
  hint.classList.add('visible')
  tipTimer=setTimeout(()=>hideTip(true),10600)
 },delay)
}
function launchChat(answer){
 const c=session()
 c.origin=page
 go('chat')
 if(answer&&!c.pending)chatSend(suggestions()[0][1],0)
}
function positionGuide(){
 const bar=main.querySelector('nav,.dock')
 const gap=(bar?.offsetHeight||0)+14
 raised=Math.max(0,Math.min(raised,innerHeight-gap-146))
 const scene=main.querySelector('.passes .scene')
 const alignPhoto=!!scene&&!customPosition&&scrollY<72&&innerHeight>=610
 guide.classList.toggle('onScene',alignPhoto)
 const photoGap=alignPhoto?innerHeight-scene.getBoundingClientRect().bottom+46:0
 guide.style.bottom=Math.max(photoGap,gap+raised)+'px'
 guide.classList.toggle('right',side==='right')
}
const sizeWatch=new ResizeObserver(positionGuide)
function placeGuide(){
 const next=[role,page,page==='detail'||page==='hotel'?pick:'',d.phase].join('/')
 const changed=context!==next
 context=next
 if(changed){hideTip();clearTimeout(scrollTimer)}
 guide.hidden=!main.querySelector('nav')&&!['detail','hotel','saved','compare','academy','timeline'].includes(page)
 if(['chat','exercise','map','sos','help','qr','account','settings'].includes(page))guide.hidden=true
 sizeWatch.disconnect()
 if(guide.hidden)return
 const bar=main.querySelector('nav,.dock')
 if(bar)sizeWatch.observe(bar)
 if(main.querySelector('.scene'))sizeWatch.observe(main.querySelector('section'))
 positionGuide()
 if(!changed||role)return
 if(page==='home'||page==='dashboard'&&!active())offer('welcome','أهلًا بيك! 👋 أنا رفيق سفرك.')
 if(page==='detail')offer('trip'+pick,'تحب أقولك تفاصيل رحلة '+d.trips[pick].name+'؟','guideChat',750)
 if(page==='care')offer('care','تحب تعرف إزاي تسجّل مواعيد الدوا؟','guideChat')
 if(page==='journey'&&active()&&!d.simple)offer('meet','تحب تعرف مكان التجمع الجاي؟','guideChat')
 if(page==='safety')offer('safety',active()?'محتاج توصل للمشرف؟':'تحب تعرف إزاي تطمّن على أهلك؟','guideChat')
}
window.addEventListener('resize',positionGuide)
window.addEventListener('scroll',()=>{
 clearTimeout(scrollTimer)
 if(page==='home'&&!customPosition){
  if(scrollY>=72&&guide.classList.contains('onScene'))hideTip(true)
  positionGuide()
 }
 if(guide.hidden||role||page!=='home'||scrollY<170)return
 scrollTimer=setTimeout(()=>{
  const compare=main.querySelector('[data-do="compare"]')?.getBoundingClientRect()
  if(compare&&compare.top>0&&compare.bottom<innerHeight-86)offer('compare','محتار بين رحلتين؟ اضغط هنا وقارن السعر والإقامة.','compare',100)
 },550)
},{passive:true})
orb.onpointerdown=e=>{
 if(e.button!==0)return
 orb.onclick=null
 drag={x:e.clientX,y:e.clientY,raised:parseFloat(guide.style.bottom)-(main.querySelector('nav,.dock')?.offsetHeight||0)-14,active:false}
 orb.setPointerCapture(e.pointerId)
}
orb.onpointermove=e=>{
 if(!drag||!orb.hasPointerCapture(e.pointerId))return
 if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return
 drag.active=customPosition=true
 guide.classList.add('moving')
 hideTip()
 raised=drag.raised+drag.y-e.clientY
 side=e.clientX>innerWidth/2?'right':'left'
 positionGuide()
}
orb.onpointercancel=()=>{guide.classList.remove('moving');drag=null}
orb.onpointerup=()=>{guide.classList.remove('moving');if(drag?.active)orb.onclick=e=>{e.stopPropagation();orb.onclick=null};drag=null}
