const rack=document.querySelector('.turntable');
const originals=Array.from(rack.children);
const count=originals.length;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const intro=document.querySelector('.prologue');
function enter(){intro.hidden=true}
if(!location.hash&&!reduced.matches){intro.hidden=false;setTimeout(enter,2080)}
document.querySelector('#skip').onclick=enter;

// Three turns keep the edge of the circular shelf outside the viewport.
for(let turn=1;turn<=2;turn++){
 for(const original of originals)rack.append(original.cloneNode(true));
}
const albums=Array.from(rack.children);
let cursor=count,opening=false,drag=null,suppressUntil=0;
function distance(position){
 const length=albums.length;
 return ((position-cursor+length*1.5)%length)-length/2;
}
function render(){
 albums.forEach((album,i)=>{
  const offset=distance(i),n=Math.abs(offset),direction=Math.sign(offset);
  const active=n===0;
  const spread=opening&&n?direction*.68:0;
  const x=direction*(n? .68+(n-1)*.15:0)+spread;
  const yaw=direction*(n?Math.min(81,62+n*3.2):0);
  const previous=Number(album.dataset.offset);
  album.style.transitionDuration=Math.abs(previous-offset)>albums.length/2?'0s':'';
  album.style.setProperty('--x',x);album.style.setProperty('--yaw',yaw+'deg');
  album.style.setProperty('--scale',1-Math.min(n,7)*.012);
  album.style.setProperty('--y',-Math.min(n,6)*.009);
  album.style.setProperty('--z',20-n);album.dataset.offset=offset;
  album.dataset.bank=direction<0?"left":"right";
  album.classList.toggle('active',active);album.tabIndex=n<=2||offset===3?0:-1;
  album.setAttribute('aria-hidden',album.tabIndex<0?'true':'false');
  const work=works[Number(album.dataset.work)];
  album.setAttribute('aria-label',(active?'抽出唱片，查看':'翻看')+work.title);
 });
 const i=cursor%count;
 document.querySelector('#recordname').textContent=works[i].title;
 document.querySelector('#meta').textContent=String(i+1).padStart(2,'0')+' / 06　·　'+works[i].kind;
}
function move(delta){
 if(opening)return;
 enter();cursor=(cursor+delta+albums.length)%albums.length;render();
}
albums.forEach((album,i)=>album.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(opening||performance.now()<suppressUntil)return;
 const offset=distance(i);
 if(offset){move(offset);return}
 enter();opening=true;rack.classList.add('extract');render();
 setTimeout(()=>location.assign(album.href),reduced.matches?0:660);
}));
rack.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);albums[cursor].focus({preventScroll:true})}
});
rack.addEventListener('dragstart',e=>e.preventDefault());
rack.addEventListener('pointerdown',e=>{if(e.isPrimary)drag={x:e.clientX,y:e.clientY}});
rack.addEventListener('pointercancel',()=>drag=null);
rack.addEventListener('pointerup',e=>{
 if(!drag)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
 if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)){suppressUntil=performance.now()+400;move(dx<0?1:-1)}
});
document.querySelector('#prev').onclick=()=>move(-1);
document.querySelector('#next').onclick=()=>move(1);
window.addEventListener('pageshow',()=>{opening=false;rack.classList.remove('extract');render()});
render();
