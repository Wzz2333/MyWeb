(()=>{
const el=id=>document.getElementById(id);
let n=0,timer;
function draw(){
 const bits=(255^(1<<n)).toString(2).padStart(8,'0');
 el('bits').innerHTML=bits.replace('0','<b>0</b>');
 el('readout').textContent='P1 = 0x'+parseInt(bits,2).toString(16).toUpperCase()+'　LED'+n+' 亮 → 下一盏 LED'+((n+1)%8);
 Array.from(el('pins').children).forEach((b,i)=>{
 b.className=i===n?'on':'';
 b.setAttribute('aria-pressed',String(i===n));
 b.innerHTML='<i></i> LED'+i+' <span>P1.'+i+'</span> '+(i===n?'0 · 亮':'1 · 灭');
 });
}
function stop(){clearInterval(timer);timer=null;el('play').textContent='播放'}
function next(){n=(n+1)%8;draw()}
for(let i=0;i<8;i++){
 const b=document.createElement('button');
 b.onclick=()=>{stop();n=i;draw()};el('pins').append(b)
}
el('play').onclick=()=>{if(timer)return stop();timer=setInterval(next,800);el('play').textContent='暂停'};
el('step').onclick=()=>{stop();next()};
el('back0').onclick=()=>{stop();n=0;draw()};
window.addEventListener('hashchange',stop);draw()
})();
