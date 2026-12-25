const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const motion=matchMedia('(prefers-reduced-motion: reduce)'), narrow=matchMedia('(max-width:650px)')
function animate(el,frames,duration){
  if(!motion.matches) return el.animate(frames,{duration,easing:'ease-out'})
}
const toggle=$('#toggle'),nav=$('nav')
function openNav(state){
  toggle.setAttribute('aria-expanded',state)
  nav.classList.toggle('show',state)
}
toggle.onclick=()=>openNav(!nav.classList.contains('show'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')openNav(false)})
document.addEventListener('click',e=>{if(!toggle.contains(e.target))openNav(false)})
const dialog=$('dialog')
all('.book').forEach(button=>button.onclick=()=>dialog.showModal())
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
}
const words=['Стейки','Бургеры','Свиные рёбра','Пивной суп','Закуски','Борщ с говядиной','Десерты','Лимонады']
$('.tape div').innerHTML=words.map(w=>'<span>'+w+'</span>').join('').repeat(3)
const rows = $('#rows')

function renderCategory(index) {
  const category = menu[index]
  all('#tabs button').forEach((button, position) => button.setAttribute('aria-pressed', position === index))
  $('#list h3').textContent = category.title
  $('#year').textContent = 'Порция / цена'
  rows.replaceChildren()
  for (const item of category.items) {
    const row = document.createElement('div')
    row.className = 'row'
    const label = document.createElement('span')
    label.textContent = item.name
    if (item.description) {
      const description = document.createElement('small')
      description.className = 'ingredients'
      description.textContent = item.description
      label.append(description)
    }
    const portion = document.createElement('small')
    portion.textContent = item.portion
    const price = document.createElement('b')
    price.textContent = item.price.toLocaleString('ru-RU') + ' ₽'
    row.append(label, portion, price)
    rows.append(row)
  }
  animate(rows, [{opacity: .3, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}], 300)
}

menu.forEach((category, index) => {
  const button = document.createElement('button')
  button.textContent = category.label
  button.onclick = () => renderCategory(index)
  $('#tabs').append(button)
})
renderCategory(0)

let current=0
function slide(n){
  const count=all('.slides img').length
  current=(n+count)%count
  all('.choices button').forEach((b,i)=>b.setAttribute('aria-pressed',current===i))
  all('.slides img').forEach((el,i)=>{
    el.classList.toggle('shown',current===i)
    el.setAttribute('aria-hidden',current!==i)
  })
}
all('.choices button').forEach((b,i)=>b.onclick=()=>slide(i))
slide(0)
let from
$('.slides').addEventListener('touchstart',e=>from=e.touches[0].clientX,{passive:true})
$('.slides').addEventListener('touchend',e=>{
  const dx=from-e.changedTouches[0].clientX
  if(Math.abs(dx)>50)slide(current+Math.sign(dx))
},{passive:true})
const observer=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){
    e.target.classList.remove('waiting')
    observer.unobserve(e.target)
  }})
},{rootMargin:'0px 0px -3% 0px'})
all('.reveal').forEach(el=>{
  el.classList.add('waiting')
  observer.observe(el)
})
const glove=$('#gloves'),hanger=$('.glove-place'),hero=$('.hero'),header=$('header'),links=all('nav a')
let height,busy=false,hit
function draw(){
  busy=false
  const y=window.scrollY,p=Math.min(1,Math.max(0,y/height))
  let active=''
  links.forEach(l=>{if($(l.hash).getBoundingClientRect().top<=header.offsetHeight+110)active=l.hash})
  if(y+innerHeight>=document.documentElement.scrollHeight-4)active='#contacts'
  links.forEach(l=>l.classList.toggle('active',l.hash===active))
  if(motion.matches){hanger.style.transform='';hanger.style.opacity='';return}
  if(narrow.matches){
    hanger.style.transform='translateY('+(-p*85)+'%) rotate('+p*15+'deg)'
    hanger.style.opacity=Math.max(0,1-p*2.7)
    return
  }
  const s=p*p*(3-2*p)
  hanger.style.transform='translateY('+(s*-4)+'%) rotate('+(Math.sin(p*Math.PI)*-8+s*2)+'deg) scale('+(1-.16*s)+')'
  hanger.style.opacity=1
}
function resize(){
  height=hero.offsetHeight
  $('.opening').style.setProperty('--hero',height+'px')
  draw()
}
resize()
new ResizeObserver(resize).observe(hero)
motion.addEventListener('change',resize)
window.addEventListener('resize',resize)
window.addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(draw)}},{passive:true})
glove.onpointerdown=e=>{
  if(motion.matches)return
  const box=glove.getBoundingClientRect(),sign=e.clientX>box.left+box.width/2?1:-1
  hit?.cancel()
  hit=glove.animate(Array.from({length:121},(_,i)=>{
    const t=i/120
    return {transform:'rotate('+(sign*17*Math.sin(5*Math.PI*t)*Math.exp(-3.3*t))+'deg)'}
  }),{duration:2700})
}
