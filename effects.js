const lab=$('.lab'),dialog=$('dialog'),holder=$('.project'),expand=$('#expand'),normal=expand.innerHTML
function restore(){
 holder.append(lab)
 expand.innerHTML=normal;expand.title='Expand project';expand.setAttribute('aria-label',expand.title)
 lab.style.transform='';lab.setAttribute('aria-label','Interactive project. Press Enter to enlarge.')
 expand.focus({preventScroll:true})
}
function enlarge(){
 if(dialog.open){dialog.close();return}
 const r=lab.getBoundingClientRect()
 lab.style.transform='';dialog.append(lab);dialog.showModal()
 expand.title='Close project';expand.setAttribute('aria-label',expand.title)
 lab.setAttribute('aria-label','Interactive project')
 expand.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/></svg>'
 expand.focus({preventScroll:true})
 let b=dialog.getBoundingClientRect()
 if(!still)dialog.animate([{transform:'translate('+(r.left+r.width/2-b.left-b.width/2)+'px,'+(r.top+r.height/2-b.top-b.height/2)+'px) scale('+(r.width/b.width)+') rotateY(-8deg)'},{transform:'none'}],{duration:410,easing:'cubic-bezier(.2,.8,.24,1)'})
}
dialog.onclose=restore
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
expand.onclick=enlarge
lab.addEventListener('click',e=>{if(!e.target.closest('button')&&!dialog.open)enlarge()})
lab.addEventListener('keydown',e=>{if(e.target===lab&&e.key==='Enter')enlarge()})
lab.onpointermove=e=>{
 if(dialog.open||still||e.pointerType==='touch')return
 let r=lab.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
 lab.style.transform='perspective(1050px) rotateX('+(-y*10)+'deg) rotateY('+(x*13)+'deg) translateZ(16px)'
}
lab.onpointerleave=()=>lab.style.transform=''
let rippleTime=-200
function ripple(e){
 if(still||performance.now()-rippleTime<115)return
 rippleTime=performance.now()
 let el=$('#ripples'),r=el.getBoundingClientRect(),o=document.createElement('i')
 o.style.left=e.clientX-r.left-150+'px';o.style.top=e.clientY-r.top-150+'px'
 el.append(o);o.animate([{transform:'scale(.04)',opacity:1},{transform:'scale(1.44)',opacity:0}],{duration:1560,easing:'ease-out'}).onfinish=()=>o.remove()
}
$('#founder').onpointermove=ripple;$('#founder').onpointerdown=ripple

// Capture visible sections only. Each shard holds a clipped copy of the outgoing page.
function capture(){
 let layer=document.createElement('div')
 layer.style.cssText='position:absolute;inset:0;background:#090815;overflow:hidden'
 for(let node of document.querySelectorAll('main>#home,.wrap>section,main>#call,footer')){
 let rect=node.getBoundingClientRect()
 if(rect.bottom<=0||rect.top>=innerHeight||!rect.height)continue
 let copy=node.cloneNode(true);if(document.body.dataset.view&&node.id==='home')copy.querySelector('.hero').remove()
 copy.style.cssText+=';position:absolute;top:'+rect.top+'px;left:'+rect.left+'px;width:'+rect.width+'px;height:'+rect.height+'px;margin:0'
 let canvases=node.querySelectorAll('canvas')
 copy.querySelectorAll('canvas').forEach((c,i)=>{
 let original=canvases[i],img=new Image()
 img.src=original.toDataURL();img.id=c.id
 img.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-1;'+original.style.cssText
 if(c.id==='moon')img.style.cssText+=';width:21%;height:21%;left:39.5%;top:39.5%'
 if(c.id==='earth')img.style.zIndex=0
 c.replaceWith(img)
 })
 layer.append(copy)
 }
 return layer
}
function breakGlass(e){
 if(still||!Element.prototype.animate)return
 let sheet=capture(),veil=document.createElement('div')
 veil.id='veil';veil.setAttribute('aria-hidden','true');veil.inert=true
 let rect=e.target.getBoundingClientRect(),x=e.detail?e.clientX:rect.left+rect.width/2,y=e.detail?e.clientY:rect.top+rect.height/2
 let w=innerWidth,h=innerHeight,rad=Math.hypot(w,h),count=w<700?9:14
 let pts=[],far=[],edges='',pieces=[],scratches=''
 for(let i=0;i<count;i++){
 let ang=TAU*(i+rand()*.48)/count,dist=rad*(.075+rand()*.15)
 pts.push([x+cos(ang)*dist,y+sin(ang)*dist])
 far.push([x+cos(ang)*rad*1.4,y+sin(ang)*rad*1.4])
 }
 for(let i=0;i<count;i++){
 let k=(i+1)%count
 edges+='M'+x+' '+y+'L'+far[i]+'M'+pts[i]+'L'+pts[k]
 pieces.push([[x,y],pts[i],pts[k]],[pts[i],far[i],far[k],pts[k]])
 }
 // Branching fractures radiate from several secondary impact sites.
 for(let n=0;n<13;n++){
 let u=n===0?x:rand()*w,v=n===0?y:rand()*h
 for(let j=0;j<(n===0?17:6);j++){
 let angle=TAU*rand(),a=u,b=v
 scratches+='M'+u+' '+v
 for(let k=0;k<9;k++){
 let step=(.008+rand()*.025)*rad
 angle+=(rand()-.5)*.72
 a+=cos(angle)*step;b+=sin(angle)*step
 scratches+='L'+a+' '+b
 if(rand()<.35)scratches+='l'+cos(angle+.66)*step+' '+sin(angle+.66)*step+'M'+a+' '+b
 }
 }
 }
 for(let poly of pieces){
 let cx=0,cy=0
 for(let [a,b] of poly){cx+=a/poly.length;cy+=b/poly.length}
 let a=Math.atan2(cy-y,cx-x),piece=document.createElement('div')
 piece.style.clipPath='polygon('+poly.map(([u,v])=>u+'px '+v+'px').join(',')+')'
 piece.style.transformOrigin=clamp(cx/w)*100+'% '+clamp(cy/h)*100+'%'
 piece.style.setProperty('--glint',rand()*360+'deg')
 piece.append(sheet.cloneNode(true));veil.append(piece)
 let dx=cos(a)*rad*.31,dy=sin(a)*rad*.18,rot=(rand()-.5)*134
 piece.animate([{transform:'none',opacity:1},{transform:'translate3d('+dx*.16+'px,'+dy*.14+'px,70px) rotateY('+rot*.28+'deg) rotate('+rot*.12+'deg)',opacity:.98,offset:.31},{transform:'translate3d('+dx+'px,'+(dy+h*1.25)+'px,330px) rotateX('+rot+'deg) rotateZ('+rot*.72+'deg)',opacity:0}],{duration:1330+rand()*315,delay:410+rand()*160,easing:'cubic-bezier(.44,.02,.64,1)',fill:'both'})
 }
 veil.insertAdjacentHTML('beforeend','<svg class="crack"><path d="'+edges+'"/><path stroke-width=".54" opacity=".78" d="'+scratches+'"/></svg>')
 veil.lastElementChild.querySelectorAll('path').forEach((line,i)=>{
 line.animate([{strokeDasharray:'0 2000'},{strokeDasharray:'2000 0'}],{duration:i?470:310,fill:'both'})
 })
 veil.lastElementChild.animate([{opacity:.05},{opacity:1,offset:.4},{opacity:0}],{duration:685,fill:'both'})
 document.body.append(veil)
 setTimeout(()=>veil.remove(),2260)
}
function page(){
 let key=location.hash.slice(1)
 if(dialog.open)dialog.close()
 if(key==='call'||key==='paths')document.body.dataset.view=key
 else delete document.body.dataset.view
 document.title=(key==='call'?'Free parent call':key==='paths'?'Learning paths':'1:1 coding for kids and teens')+' | Bitopia'
 if(!document.body.dataset.view)sync()
 run()
 let dest=document.getElementById(key)||$('#home')
 window.scrollTo({top:document.body.dataset.view?0:dest.getBoundingClientRect().top+scrollY,behavior:'instant'})
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]')
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 let special=['#call','#paths'].includes(link.hash)
 if(!special&&!document.body.dataset.view)return
 e.preventDefault()
 if(special&&!$('#veil')){try{breakGlass(e)}catch{$('#veil')?.remove()}}
 if(location.hash!==link.hash)history.pushState(null,'',link.hash)
 page()
})
window.onpopstate=page
history.scrollRestoration='manual'
page()
const headline=$('h1')
hero.addEventListener('pointermove',e=>{
 if(still||e.pointerType!=='mouse')return
 const b=headline.getBoundingClientRect()
 headline.style.transform='perspective(1100px) rotateY('+5*(e.clientX-b.left-b.width/2)/innerWidth+'deg) rotateX('+5*(b.top+b.height/2-e.clientY)/innerHeight+'deg)'
})
hero.addEventListener('pointerleave',()=>headline.style.transform='')

const story=$('#founder'),terminal=$('.terminal'),stage=$('.story-stage')
const storyLines=[...document.querySelectorAll('.story-copy > :not(#ripples)')]
function storyFrame(){
 if(document.body.dataset.view)return
 let offset=story.getBoundingClientRect().top
 const p=still?1:clamp((innerHeight*.35-offset)/Math.max(1,story.offsetHeight-stage.offsetHeight+innerHeight*.35))
 const grow=1-(1-clamp(p/.9))**2
 terminal.style.transform='translateY('+(1-grow)*55+'px) rotateX('+(-21*(1-grow))+'deg) rotateY('+(11*(1-grow))+'deg) scale('+(.46+grow*.54)+')'
 terminal.style.setProperty('--chrome',1-clamp((p-.7)/.26))
 storyLines.forEach((line,i)=>{
 let amount=clamp((p-[0,.065,.22,.43,.6,.63][i])/.16)
 line.style.opacity=i<2?1:amount
 line.style.transform='translateY('+((1-amount)*18)+'px)'
 if(i===2||i===3)line.style.clipPath='inset(0 0 '+(100-amount*100)+'% 0)'
 })
}
for(const name of ['scroll','resize','popstate','hashchange','load'])window.addEventListener(name,storyFrame,{passive:true})
motion.addEventListener('click',storyFrame)
storyFrame()
