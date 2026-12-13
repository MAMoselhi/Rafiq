const systemTheme=matchMedia('(prefers-color-scheme: dark)')
function readPref(k){try{return localStorage.getItem('sc.'+k)}catch{}}
function writePref(k,v){try{localStorage.setItem('sc.'+k,v)}catch{}}
let chosen=readPref('theme'), tipsEnabled=readPref('tips')!=='off'
function applyTheme(){
 const theme=chosen||(systemTheme.matches?'night':'day')
 document.documentElement.dataset.theme=theme
 document.querySelector('meta[name="theme-color"]').content=theme==='night'?'#101f39':'#d6eaff'
}
applyTheme()
systemTheme.addEventListener('change',()=>{if(!chosen){applyTheme();refreshPref()}})
const atNight=()=>document.documentElement.dataset.theme==='night'
function themeButton(){return round(atNight()?'sun':'moon','theme',atNight()?'تفعيل الوضع الفاتح':'تفعيل الوضع الداكن')}
function preferences(){return '<div id=prefs>'+line(atNight()?'sun':'moon','الوضع الداكن',atNight()?'مفعّل · اضغط للوضع الفاتح':'اضغط لتفعيله','theme')+line('message-circle','اقتراحات المساعد',tipsEnabled?'مفعّلة · اضغط لإيقافها':'متوقفة · اضغط لتفعيلها','hints')+'</div>'}
function refreshPref(){
 const panel=document.getElementById('prefs'),btn=document.querySelector('header [data-do=theme]')
 if(panel)panel.outerHTML=preferences()
 if(btn)btn.outerHTML=themeButton()
 icons()
}
function switchTheme(){chosen=atNight()?'day':'night';writePref('theme',chosen);applyTheme();refreshPref()}
function toggleHints(){tipsEnabled=!tipsEnabled;writePref('tips',tipsEnabled?'on':'off');hideTip();refreshPref()}
