const $=id=>document.getElementById(id)
const icons={
 play:'M6 3L21 12 6 21Z',pause:'M5 3H10V21H5ZM14 3H19V21H14Z',
 next:'M5 5L16 12 5 19ZM18 5H20V19H18Z',prev:'M19 5L8 12 19 19ZM4 5H6V19H4Z',
 box:'M12 2 21 7V17L12 22 3 17V7ZM3 7 12 12 21 7M12 12V22M7.5 4.5 16.5 9.5',
 close:'M5 5 19 19M19 5 5 19',full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 volume:'M2 10V14M6 6V18M10 2V22M14 8V16M18 5V19M22 10V14',
 muted:'M2 10V14M6 6V18M10 9V15M15 9L21 15M15 15L21 9'}
export const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(['play','pause','prev','next'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i))
const a=$('a'),names=['现实','异常','解构','底层','坍缩','重启'],times=[0,25,45,70,95,125]
const stamp=t=>new Date(t*1000).toISOString().slice(14,19)
const chapter=t=>times.findLastIndex(v=>t>=v)
export function sync(){
 const i=chapter(a.currentTime)
 $('now').textContent='0'+(i+1)+'　'+names[i]
 $('seek').style.setProperty('--pct',a.currentTime/1.5+'%')
}
export function setup(refresh,toggleLab,leaveLab){
 const enter=()=>document.body.classList.remove('home')
 function jump(i,play=false){
  enter();a.currentTime=times[(i+6)%6];refresh()
  if(play)a.play()
 }
 times.forEach((t,i)=>{
  const button=document.createElement('button')
  button.innerHTML='<b>0'+(i+1)+'</b>'+names[i]+'<small>'+stamp(t)+'</small>'
  button.onclick=()=>jump(i,true)
  $('chapters').append(button)
 })
 $('play').innerHTML=icon('play')
 $('watch').onclick=()=>jump(0,true)
 $('home').onclick=()=>{a.pause();leaveLab();document.body.classList.add('home')}
 $('explore').onclick=()=>{jump(2);toggleLab()}
 $('close').onclick=leaveLab
 $('prev').onclick=()=>jump(chapter(a.currentTime)-1)
 $('next').onclick=()=>jump(chapter(a.currentTime)+1)
 $('sound').onclick=()=>{
 a.muted=!a.muted
 $('sound').innerHTML=icon(a.muted?'muted':'volume')+'<span>声音'+(a.muted?'关闭':'开启')+'</span>'
 }
 document.addEventListener('keydown',event=>{
 if(event.code==='Space'&&!['BUTTON','SELECT'].includes(event.target.tagName)){
  event.preventDefault();$(document.body.classList.contains('home')?'watch':'play').click()
 }
 if(event.key==='Escape'&&!document.fullscreenElement)leaveLab()
 })
}
