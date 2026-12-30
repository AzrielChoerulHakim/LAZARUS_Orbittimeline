const stops=[...document.querySelectorAll('[data-step]')]
const menu=document.querySelector('details'), links=[...menu.querySelectorAll('a')]
const count=document.querySelector('#count'),root=document.documentElement
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const wide=matchMedia('(min-width:1000px) and (min-height:600px)')
let world,frame,offsets,active=-1,loading=false
function paint(){
  frame=0
  const y=scrollY
  let a=offsets.findLastIndex(x=>x<=y)
  a=Math.max(0,a)
  const t=offsets[a+1]?Math.max(0,(y-offsets[a])/(offsets[a+1]-offsets[a])):0
  const chapter=+stops[a+Math.round(t)].dataset.step
  if(chapter!==active){
    active=chapter
    count.textContent=['I','II','III','IV','V','VI','VII'][chapter]+' / VII'
    links.forEach((el,i)=>i===active?el.setAttribute('aria-current','location'):el.removeAttribute('aria-current'))
  }
  root.style.setProperty('--p',Math.max(0,Math.min(1,y/offsets.at(-1))))
  if(world&&!reduced.matches){
    try{world(a,t,wide.matches)}catch{disable()}
  }
}
function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
function measure(){offsets=stops.map(el=>el.offsetTop);schedule()}
function disable(){root.classList.remove('live');world=null;measure()}
async function init(){
  if(reduced.matches){root.classList.remove('live');measure();return}
  if(loading)return
  loading=true
  try{
    world??=(await import('./world.js')).build(document.querySelector('canvas'))
    root.classList.toggle('live',!reduced.matches)
    measure()
  }catch{disable()}finally{loading=false}
}
document.querySelector('canvas').addEventListener('webglcontextlost',e=>{e.preventDefault();disable()})
document.querySelector('canvas').addEventListener('webglcontextrestored',init)
document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}})
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',measure)
reduced.addEventListener('change',init)
new ResizeObserver(measure).observe(document.querySelector('main'))
measure()
init()