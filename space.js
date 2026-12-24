const PI=Math.PI,TAU=2*PI,{sin,cos,max,min,sqrt,pow}=Math,clamp=v=>max(0,min(1,v))
const stars=$('#stars'),moon=$('#moon'),earth=$('#earth'),solar=$('.solar'),hero=$('.hero'),motion=$('#motion'),track=$('.track'),hive=$('#hive'),pour=$('#pour'),flow=$('#flow')
let seed=161
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function surface(c,ratio){
 const w=c.clientWidth,h=c.clientHeight
 c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)
 let g=c.getContext('2d');g.setTransform(ratio,0,0,ratio,0,0)
 return [g,w,h]
}
function starfield(){
 seed=161;for(let i=0;i<65536+48400+1350;i++)rand()
 let [g,w,h]=surface(stars,1.35)
 for(let i=0;i<w*h/1270;i++){
 let x=rand()*w,y=rand()*h,r=.25+rand()**5*1.06
 g.globalAlpha=(.16+rand()*.74)*(x<w*.5?.53:1)
 g.fillStyle=i%3?'#d1c9ff':'#ffffff';g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
 if(i%82===0){g.fillRect(x-4,y,8,.65);g.fillRect(x,y-4,.65,8)}
 }
}

function texture(src){
 return new Promise((resolve,reject)=>{
 let img=new Image
 img.onload=()=>{
 let c=document.createElement('canvas');c.width=1536;c.height=768
 let g=c.getContext('2d');g.drawImage(img,0,0,1536,768)
 let data=g.getImageData(0,0,1536,768).data,gray=new Uint8Array(1536*768)
 for(let i=0;i<gray.length;i++)gray[i]=data[i*4]
 resolve(gray)}
 img.onerror=reject;img.src=src+'.webp'
 })
}
let maps,model
function modelEarth(){
 const small=innerWidth<760
 const n=small?520:920
 earth.width=earth.height=n
 moon.width=moon.height=280
 model={n,rows:small?30:46}
}
function binarySphere(canvas,rows,turn,luna){
 const g=canvas.getContext('2d'),n=canvas.width,r=n*.5
 g.fillStyle=luna?'#11121d':'#02091e'
 g.fillRect(0,0,n,n)
 const size=n*1.21/rows
 g.font='bold '+size+'px monospace'
 g.textAlign='center';g.textBaseline='middle'
 for(let j=0;j<rows;j++){
 const phi=((j+.5)/rows-.5)*PI,band=cos(phi),v=sin(phi),count=Math.max(5,Math.round(rows*2.85*band))
 for(let i=0;i<count;i++){
 const u=i/count,angle=(u-turn)*TAU
 const x=band*sin(angle),z=band*cos(angle),y=v*.94+z*.341,depth=z*.94-v*.341
 if(depth<.02)continue
 let light=clamp(.49-.41*x-.42*y+.24*depth)
 const bit=((Math.imul(i+273*j,1597334677)>>>16)^j)&1
 if(luna){
 const c=65+light*171+sin(6*angle+phi*7)*20
 g.fillStyle='rgb('+c+','+(c+3)+','+(c+14)+')'
 }else{
 const k=Math.floor((j+.5)/rows*768)*1536+Math.floor(((u+.5+48/360)%1)*1536)
 const land=clamp((maps[0][k]-14)/31),cloud=maps[1][k]/255,city=maps[2][k]/255
 const b=clamp(land*.88+cloud*.26+city)
 g.fillStyle='rgb('+(14+b*132)+','+(80+b*167)+','+(237+b*18)+')'
 g.globalAlpha=clamp((.34+light*.6)*(.62+b*.75)+.18*(1-depth))
 }
 const px=r+x*r,py=r+y*r
 g.save();g.translate(px,py);g.scale(.4+.6*sqrt(1-x*x),.46+.54*sqrt(1-y*y))
 g.fillText(bit?'1':'0',0,0);g.restore()
 }
 }
 g.globalAlpha=1
}
function paintEarth(turn){
 if(!maps||!model)return
 binarySphere(earth,model.rows,turn,false)
 binarySphere(moon,innerWidth<760?9:13,turn*.72,true)
}
function orbit(t,p){
 let a=2.33+p*TAU*1.18+t*.023,x=cos(a)*.77,y=sin(a)*.23
 let X=x*.866+y*.5,Y=y*.866-x*.5,z=sin(a)
 moon.style.transform='translate('+X*476.19+'%,'+Y*476.19+'%) scale('+(1+z*.15)+')'
 moon.style.zIndex=z>0?'2':'-1'
 $('.world').style.transform='translate('+(-X*4)+'%,'+(-Y*4)+'%)'
 solar.style.translate='0 '+p*(innerWidth<851?45:min(innerHeight*.21,190))+'px'
 $('#home').style.backgroundColor='rgb('+Math.round(8+p*60)+',12,'+Math.round(24+p*105)+')'
}
let H,W
function swarm(t,p){
 if(!H)return
 let [g,w,h]=H;g.clearRect(0,0,w,h)
 g.save();g.translate(w*.45,h*(.34+p*.26));g.rotate(-.38+sin(t*.36)*.18)
 let r=h*.315
 for(let i=0;i<124;i++){
 let a=i/124*TAU+t*.075,bend=sin(3*a+t)*.084
 g.fillStyle=cos(a+t*.23)>.52?'#90fadd':i%4===0?'#b98bff':'#9151ff'
 for(let j=0;j<17;j++){
 let b=j*.24-2+sin(a*2+t*.58)*.76,z=cos(b),R=r*(1+bend+.235*sin(b))
 let x=R*cos(a),y=R*sin(a)*.88+z*r*.08
 g.globalAlpha=.14+.73*(1+z)*.5;g.beginPath();g.arc(x,y,(.84+z*.51)*h/220,0,TAU);g.fill()
 }
 }
 g.restore()
}
function water(t,p){
 if(!W)return
 let [g,w,h]=W,y=(1.09-1.19*p)*h
 g.clearRect(0,0,w,h)
 for(let j=0;j<3;j++){
 let grad=g.createLinearGradient(0,y-40,0,y+h)
 grad.addColorStop(0,['#9bdcff60','#7461ecad','#4020aaaa'][j]);grad.addColorStop(.26,'#28206dca');grad.addColorStop(1,'#100f39')
 g.beginPath()
 for(let x=0;x<=w+6;x+=6){
 let Y=y+sin(x/w*TAU*1.25+t*1.15+j*2)*19+cos(x*.014-t*1.45+j)*7+j*6
 g.lineTo(x,Y)
 }
 g.strokeStyle=['#c4cfff88','#91dfff70','#ceffff99'][j];g.lineWidth=1.4;g.stroke()
 g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fillStyle=grad;g.fill()
 }
 for(let i=1;i<=47;i++){
 let b=h-((i*145.87+t*(i%5+2)*6)%h),a=(i*.618%1)*w+sin(t+i)*9
 if(b<y+33)continue
 g.strokeStyle='#bcdbff40';g.beginPath();g.arc(a,b,i%6+1,0,TAU);g.stroke()
 }
}
let active=new Set(),tick=0,raf,last=0,earthTime=-1,dirty=true
function sync(){
 if(document.body.dataset.view)return
 starfield();modelEarth();H=surface(hive,1.4);W=surface(pour,1);dirty=true;run()
}
function run(){
 cancelAnimationFrame(raf)
 if(document.body.dataset.view)return
 if(still||!active.size){renderFrame();return}
 raf=requestAnimationFrame(loop)
}
function loop(ms){
 if(ms-last>32){
 tick+=min(.06,(ms-last)/1000);last=ms;renderFrame()
 }
 raf=requestAnimationFrame(loop)
}
function renderFrame(){
 let p=still?0:clamp(scrollY/hero.offsetHeight)
 if(active.has(hero)||dirty){
 orbit(tick,p)
 if(dirty||tick-earthTime>.077){
 paintEarth(tick*.0018+p*.29);earthTime=tick
 }
 }
 if(active.has(flow)||dirty){
 let box=$('#mentorship').getBoundingClientRect(),f=still?.55:clamp((-box.top+innerHeight*.16)/(box.height-flow.offsetHeight+innerHeight*.18))
 water(tick,f);$('.track i').style.height=100*f+'%'
 }
 if(active.has(hive)||dirty)swarm(tick,still?.5:clamp((innerHeight-hive.getBoundingClientRect().top)/innerHeight))
 dirty=false
}
function pause(){
 document.documentElement.classList.toggle('still',still)
 motion.title=still?'Play motion':'Pause motion';motion.setAttribute('aria-label',motion.title)
 motion.innerHTML='<svg viewBox="0 0 24 24">'+(still?'<path d="M8 5l11 7-11 7z" fill="currentColor"/>':'<path stroke-width="3" d="M9 6v12m6-12v12"/>')+'</svg>'
 dirty=true;run()
}
motion.onclick=()=>{still=!still;pause()}
reduced.onchange=e=>{still=e.matches;pause()}
const obs=new IntersectionObserver(entries=>{
 for(let e of entries)e.isIntersecting?active.add(e.target):active.delete(e.target)
 dirty=true;run()
})
for(let el of [hero,flow,hive])obs.observe(el)
let timer
window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(sync,130)})
sync();pause()
Promise.all(['color','clouds','nightlights'].map(texture)).then(a=>{maps=a;dirty=true;run()})
