(()=>{
const $=id=>document.getElementById(id);
function btn(box,label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;$(box).append(b);return b}
function mix(a){a=a.slice();for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pins=['VSS','VDD','VEE','RS','R/W','E',...Array.from({length:8},(_,i)=>'D'+i)];
const ports=['GND','+5 V','RV1 滑端','P3.0','P3.1','P3.2',...Array.from({length:8},(_,i)=>'P2.'+i)];
let group=0;
function start(g){
group=g;
const a=pins.map((_,i)=>i).filter(i=>g===2||(g===0?i<6:i>=6)),b=mix(a),pairs=new Map();
let pick=null;
$('left59').replaceChildren();$('right59').replaceChildren();
Array.from($('sets59').children).forEach((e,i)=>e.className=g===i?'pick':'');
const left=a.map(i=>btn('left59',(i+1)+' · '+pins[i],()=>{pick=pick===i?null:i;draw()}));
const right=b.map(j=>btn('right59',ports[j],()=>{
if(pick===null){$('note59').textContent='先点左侧的 LCD 引脚';return}
for(const [k,v] of pairs)if(v===j)pairs.delete(k);
pairs.set(pick,j);pick=null;draw()}));
function draw(check=false){
const svg=document.querySelector('#board59 svg');
svg.style.height=47*a.length+'px';svg.setAttribute('viewBox','0 0 100 '+(47*a.length));svg.setAttribute('preserveAspectRatio','none');
svg.innerHTML='';let score=0,errors=[];
a.forEach((i,k)=>{
const j=pairs.get(i),ok=i===j;
if(ok)score++;
if(!ok)errors.push(pins[i]+' → '+ports[i]);
left[k].className=i===pick?'pick':check?(ok?'yes':'no'):'';
right[k].className='';
if(j===undefined)return;
const y=23.5+47*k,z=23.5+47*b.indexOf(j);
svg.innerHTML+='<path d="M0 '+y+' C40 '+y+' 60 '+z+' 100 '+z+'" fill="none" stroke="'+(check?(ok?'#158155':'#db4354'):pick===i?'#ff8412':'#7966cb')+'" stroke-width="2" vector-effect="non-scaling-stroke"/>';
});
$('note59').textContent=(check?'答对 '+score:'已连 '+pairs.size)+' / '+a.length+(pick!==null?' · 已选 '+pins[pick]:'');
$('wrong59').textContent=check?(errors.length?'待改正　'+errors.join('， '):'全部正确！'):'';
}
$('grade59').onclick=()=>{pick=null;draw(true)};draw()
}
['电源与控制','数据线','全图 14 脚'].forEach((s,i)=>btn('sets59',s,()=>start(i)));
$('new59').onclick=()=>start(group);start(0);
const codes=['FF FF','03 F0','FF FB','FF FD','FF FE','7F FF'];
let q=1;
function quiz(){
$('rows58').innerHTML='<div><b>P0 · 左 8 列</b><b>P2 · 右 8 列</b></div>';$('choices58').replaceChildren();$('why58').textContent='';
codes.slice(0,q+1).forEach((s,i)=>{
const row=document.createElement('div');row.textContent=i+1+' ';
for(const x of s.split(' '))for(let k=0;k<8;k++){let dot=document.createElement('i');if(!(parseInt(x,16)&(1<<k)))dot.className='lit';row.append(dot)}
row.innerHTML+='<span>'+(q===i?'?? ??':s)+'</span>';$('rows58').append(row)});
$('ask58').textContent='橙色为亮。第 '+(q+1)+' 行的 P0、P2 列码是哪一组？';
const ans=codes[q],rev=ans.split(' ').reverse().join(' ');
mix([ans,rev,...mix(codes.filter(x=>x!==ans&&x!==rev)).slice(0,2)]).forEach(s=>{
const e=btn('choices58',s,()=>{e.className=s===ans?'yes':'no';$('why58').textContent=s===ans?'正确！'+(q===1?'第 3～12 列亮。左组低两位为 1，右组高四位为 1。':'第 '+(13-q)+' 列亮。'+(q===5?'跨到左半屏，P0 最高位为 0。':'右半屏从左数第 '+(5-q)+' 颗灯，对应 P2.'+(4-q)+'（bit '+(4-q)+'），该位为 0。')):'再试一次。先分左右两组，各组从左数第一颗对应 bit 0。'})})
}
$('more58').onclick=()=>{q=q%5+1;quiz()};quiz();
const tpl=`void main(){
 uchar i,j,n;
 while(@){
  for(j=0;j<@;j++)
   for(n=0;n<@;n++)
    for(i=0;i<@;i++){
     out1=@;
     out0=string[@];
     out2=string[@];
     delay(4);
     out0=@;
     out2=@;
    }
 }
}`;
const keys=['1','4','40','16','i%16','i*2+j*32','i*2+1+j*32','0xff','0xff'];
let index=0;$('key58').textContent=tpl.replace(/@/g,()=>keys[index++]);
let fields=[];
tpl.split('@').forEach((s,i)=>{$('prog58').append(s);if(i<keys.length){let f=document.createElement('input');f.style.width=(keys[i].length+2)+'ch';f.setAttribute('aria-label','第'+(i+1)+'空');$('prog58').append(f);fields.push(f)}});
function norm(s){return s.replace(/\s/g,'').replace(/0[Xx][fF]{2}/g,'255').split('+').map(x=>x.split('*').sort().join('*')).sort().join('+')}
$('mark58').onclick=()=>{let n=0;fields.forEach((f,i)=>{let v=norm(f.value),ok=v===norm(keys[i])||(i===4&&v==='i');f.className=ok?'yes':'no';if(ok)n++});$('msg58').textContent='按课本写法答对 '+n+' / 9。其他等价写法可展开对照。'};
$('retry58').onclick=()=>{fields.forEach(f=>f.value=f.className='');$('msg58').textContent='';$('key58').parentElement.open=false}
})();
