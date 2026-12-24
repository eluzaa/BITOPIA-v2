const $=s=>document.querySelector(s), menu=$('#menu'),nav=$('nav')
function toggle(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.onkeydown=e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}}
const paths=[
['Beginner · Game logic','Catch a star','For a child who loves playing games and wants to invent the rules. Start with one action, then decide how the game responds.','Events, coordinates and variables.','A game they can play with you and a scoring rule they can change themselves.','star-catcher','Can you make the fifth star worth two points?','Before adding a point, check whether the player has already caught four stars. If so, add two instead.'],
['Some coding · HTML, CSS & JavaScript','Design a concert page','For a child who likes making things look and feel right. Create a page for a fictional school concert and let visitors switch the stage lighting.','Page structure, styles and click events.','A responsive website they can adapt for another event, from a school fair to a science show.','stage-lights','How could you switch every colour with one click?','Give each theme a CSS class. Change the class on the page when the visitor clicks a colour.'],
['Confident coder · App logic','Build a revision quiz','For a teen who knows the basics and wants to solve a problem. Turn tricky homework questions into a quiz a classmate can test.','Lists, functions, state and feedback from users.','A study tool, a record of what testers found difficult and an improved second version.','quiz-lab','How could the app remember which questions to repeat?','Keep a list of missed questions. Add a question when the answer is wrong, then use that list for a practice round.']]
let current=0
const demo=$('#demo'),hint=$('#hint'),answer=$('#answer')
function render(){
 demo.style.background=''
 if(current===0){
 demo.innerHTML='<span class="score">Stars <b>0 / 5</b></span><span>Tap the glowing star</span><button class="star" aria-label="Catch star">★</button>'
 let star=$('.star'),n=0
 function place(){let [x,y]=[[69,67],[14,34],[80,15],[42,74],[16,63]][n];star.style.left=x+'%';star.style.top=y+'%'}
 place();star.onclick=()=>{n++;$('.score b').textContent=n+' / 5';if(n===5){demo.innerHTML='<h3>Five stars caught!</h3><button>Play again</button>';$('#demo button').onclick=render}else place()}
 }else if(current===1){
 demo.innerHTML='<small>School concert</small><h3>Midnight Frequencies</h3><div><button>Violet</button> <button>Mint</button> <button>Coral</button></div>'
 document.querySelectorAll('#demo button').forEach((el,i)=>el.onclick=()=>{let col=['#823aff','#008977','#d34967'][i];demo.style.background='conic-gradient(from 156deg at 50% -15%,#0d0720,'+col+' 24deg,#0d0720 48deg)';el.parentNode.querySelectorAll('button').forEach(b=>b.style.background=b===el?'#a6ffe4':'')})
 $('#demo button').click()
 }else{
 let q=[['How many bits in a byte?','4','8',1],['What does CSS control?','Styles','Storage',0],['Which repeats a task?','A loop','A name',0]],i=0
 function ask(){let [title,a,b,k]=q[i];demo.innerHTML='<h3>'+title+'</h3><div><button>'+a+'</button> <button>'+b+'</button></div><div role="status">Question '+(i+1)+' of 3</div>'
 demo.querySelectorAll('button').forEach((el,j)=>el.onclick=()=>{if(k===j){demo.innerHTML='<h3>Correct!</h3><button>'+(i===2?'Play again':'Next question')+'</button>';$('#demo button').onclick=()=>{i=(i+1)%3;ask()}}else demo.querySelector('[role]').textContent='Try the other option.'})}
 ask()
 }
}
function select(i){
 current=i;let [level,title,desc,skills,result,file,prompt,tip]=paths[i]
 document.querySelectorAll('.choices button').forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
 $('#path').innerHTML='<small>'+level+'</small><h3>'+title+'</h3><p>'+desc+'</p><p><b>Skills to practise</b><br>'+skills+'</p><p><b>What they could show you</b><br>'+result+'</p>'
 $('#filename').textContent=file;$('#prompt').textContent=prompt;answer.textContent=tip;show(false); render()
}
function show(on){
 answer.setAttribute('aria-hidden',!on)
 hint.textContent=on?'Hide hint':'Pull down or tap for a hint'
 hint.setAttribute('aria-expanded',on)
 hint.style.removeProperty('transform')
 hint.style.removeProperty('background-position')
}
let start=null,dragged=false
hint.onpointerdown=e=>{
 dragged=false
 if(still||hint.getAttribute('aria-expanded')==='true')return
 start=e.clientY;hint.setPointerCapture(e.pointerId)
 hint.classList.add('pull')
}
hint.onpointermove=e=>{
 if(start===null)return
 let y=Math.max(0,Math.min(e.clientY-start,hint.clientHeight-38))
 if(y>6)dragged=true
 hint.style.transform='translateY('+y+'px) skewY('+((e.clientX-hint.getBoundingClientRect().left)/hint.clientWidth-.5)*y*.13+'deg)'
 hint.style.backgroundPosition=y*1.8+'% 50%'
}
hint.onpointerup=e=>{
 if(start===null)return
 hint.classList.remove('pull')
 show(dragged&&e.clientY-start>18);start=null
}
hint.onpointercancel=()=>{start=null;hint.classList.remove('pull');show(false)}
hint.onclick=e=>{
 if(dragged&&e.detail){dragged=false;return}
 show(hint.getAttribute('aria-expanded')==='false')
}
$('#reset').onclick=render
document.querySelectorAll('.choices button').forEach((el,i)=>el.onclick=()=>select(i))
select(0)
let reduced=matchMedia('(prefers-reduced-motion: reduce)'),still=reduced.matches
