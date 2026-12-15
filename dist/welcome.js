// The simplified home is distinct from the trip catalogue, including for guests.
function simpleHome(){
 const booked=d.phase>0&&d.phase<=5
 const title=d.auth?'أهلًا، '+person():'أهلًا بيك'
 const summary=booked?
   tag(status[d.phase])+'<h2>'+esc(trip().name)+'</h2><span>'+ic('calendar-days')+' '+esc(trip().date)+' · '+duration(trip())+'</span>':
   '<h2>رحلتك مع رفيق</h2><span>هنا هتلاقي تفاصيل رحلتك بعد الحجز.</span>'
 return screen('الرئيسية','<h1>'+title+'</h1><div class="simpleCard">'+summary+'</div>'+
   (booked?btn(d.phase===5?'التقييم وتفاصيل الرحلة':'متابعة رحلتي','journey','btn','luggage'):'')+
   line('shield-check','الأمان والأسرة',d.phase===3?'ربط الأسرة قبل السفر':'المتابعة والمساعدة','safety')+
   line('heart','رحلاتي المحفوظة',d.fav.length?'عرض المحفوظات':'احفظ الرحلات اللي عجبتك','saved')+
   line('compass','استكشف الرحلات','البحث والمقارنة','home')+
   (d.phase>=5?line('history','سجل الرحلات',status[d.phase],'history'):''))
}
const tourSlides=[
 ['اختار رحلتك براحتك','قارن السعر والفندق وبرنامج الرحلة، واختار اللي يناسبك ويناسب أهلك.','istanbul','plane','استكشف الرحلات'],
 ['خلي أهلك قريبين','اربط حسابك بحد من أهلك في نفس الرحلة. بموافقتكم، تقدروا تشوفوا مكان بعض وقت السفر.','medina','map-pin','مشاركة الموقع'],
 ['مواعيدك معاك','سجّل مواعيد الدوا قبل السفر، وتابع التذكيرات ومكان التجمع وقت الرحلة.','mecca','bell-ring','تذكير الدواء']
]
function tourView(){
 const [title,copy,photo,icon,caption]=tourSlides[slide],last=slide===tourSlides.length-1
 return '<div class="tour" data-step="'+slide+'"><div class="tourBar">'+logo+
  btn('تخطّي','tourEnd','skip')+'</div>'+
  '<div class="tourArt" aria-hidden="true"><div class="porthole"><img src="'+photo+'.jpg" alt=""></div>'+
  (slide===0?'<img class="tourPlane" src="flight.svg" alt="">':slide===1?'<div class="tourMap"><i></i><b>'+ic('users')+'</b>'+ic('map-pin')+'</div>':'<div class="tourClock">'+ic('pill')+'<b dir="ltr">08:00</b></div>')+
  '<div class="tourChip">'+ic(icon)+caption+'</div></div>'+
  '<div class="tourCopy"><div class="tourProgress" role="group" aria-label="صفحات الجولة">'+
  tourSlides.map(([name],i)=>'<button aria-label="'+name+'" aria-current="'+(i===slide?'step':'false')+'" data-do="tourSlide:'+i+'"></button>').join('')+
  '</div><div aria-live="polite"><h1 tabindex="-1">'+title+'</h1><p>'+copy+'</p></div></div>'+
  '<div class="tourActions">'+(slide?round('arrow-right','tourSlide:'+(slide-1),'السابق'):'')+btn((last?'اختار حسابك':'التالي')+ic('arrow-left'),last?'tourEnd':'tourSlide:'+(slide+1),'btn')+'</div></div>'
}
function changeSlide(i){
 if(page!=='intro'||i<0||i>=tourSlides.length||i===slide)return
 slide=i;render();scrollTo(0,0);main.querySelector('h1').focus({preventScroll:true})
}
function finishTour(){
 writePref('tour','1')
 if(location.hash==='#welcome')history.replaceState(null,'',location.pathname+location.search)
 slide=0
 if(prev.length)return back()
 go('chooseRole',true)
}
let swipeStart
document.addEventListener('touchstart',e=>{
 swipeStart=e.touches.length===1&&e.target.closest('.tourArt,.tourCopy')?e.touches[0]:null
},{passive:true})
document.addEventListener('touchend',e=>{
 if(!swipeStart)return
 const end=e.changedTouches[0],dx=end.clientX-swipeStart.clientX,dy=end.clientY-swipeStart.clientY
 swipeStart=null
 if(Math.abs(dx)>55&&Math.abs(dy)<Math.abs(dx)/2)changeSlide(slide+Math.sign(dx))
},{passive:true})
function showBrand(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const splash=document.createElement('div')
 splash.className='brandIntro'
 splash.setAttribute('aria-hidden','true')
 splash.innerHTML=logo
 document.body.append(splash)
 splash.addEventListener('click',()=>splash.remove())
 setTimeout(()=>splash.remove(),1000)
}
