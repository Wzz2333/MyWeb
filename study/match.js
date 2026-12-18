const memoryPairs = [
  ['DATA','片内 RAM 直接寻址区，位于低 128 字节'],
  ['BDATA','片内 RAM 位寻址区，位于 20H～2FH'],
  ['IDATA','片内 RAM 的 256 字节，使用间接寻址'],
  ['XDATA','片外 64 KB RAM，使用 @DPTR 间接寻址'],
  ['PDATA','片外 RAM 的 256 字节，使用 @Ri 间接寻址'],
  ['CODE','程序存储区，使用 DPTR 寻址']
];
const headerPairs = [
  ['reg51.h','8051 的特殊功能寄存器及其位定义','reg 是 register。P1 = 0xFF; 会把 P1 口锁存器的八位都写成 1。'],
  ['reg52.h','8052 的特殊功能寄存器及其位定义','8052 在 8051 基础上增加了定时器 2 等资源。看到 T2CON 就联想 52。'],
  ['absacc.h','通过宏访问存储空间的绝对地址','absolute access 表示按指定地址访问。XBYTE 访问片外 RAM，DBYTE 访问片内直接寻址区。'],
  ['stdio.h','标准输入、输出流函数','std 是标准，io 是输入输出。printf 用于格式化输出。教材默认走串口，改用 LCD 可重定向 putchar。'],
  ['stdlib.h','动态内存分配函数','malloc 运行时申请空间，free 释放。例 3-4 的数组长度和起始地址都已确定，所以用不到它。'],
  ['string.h','字符串和缓冲区的复制、移动、比较等操作','strcpy 复制字符串，strcmp 比较字符串，memmove 移动数据，memset 按字节填充。']
];
let pairs;
const board = document.querySelector('#board');
const canvas = board.querySelector('canvas');
const score = document.querySelector('#score');
const grade = document.querySelector('#grade');
const mistakes = document.querySelector('#mistakes');
const colors = ['#5940ba','#007c86','#b94976','#a25b0b','#2362bb','#607621'];
const links = new Map();
let selected = null;
let graded = false;

function shuffled() {
  const order = Array.from(pairs.keys());
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i],order[j]] = [order[j],order[i]];
  }
  return order;
}

function choose(item) {
  if (selected === item) selected = null;
  else if (!selected || selected.parentNode === item.parentNode) selected = item;
  else {
    const [left,right] = item.parentNode.id === 'types' ? [item,selected] : [selected,item];
    const remove = links.get(left) === right;
    for (const [key,value] of links) {
      if (value === right || key === left) links.delete(key);
    }
    if (!remove) links.set(left,right);
    selected = null;
  }
  paint();
}

function paint() {
  const box = board.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = box.width * ratio;
  canvas.height = box.height * ratio;
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio,ratio);
  let correct = 0;
  for (const button of board.querySelectorAll('button')) {
    button.disabled = graded;
    button.setAttribute('aria-pressed',String(selected === button));
    button.classList.remove('paired');
    button.style.removeProperty('--wire');
    button.lastChild.textContent = '';
  }
  for (const [left,right] of links) {
    const good = left.dataset.key === right.dataset.key;
    if (good) correct++;
    const row = [...left.parentNode.children].indexOf(left);
    const color = graded ? (good ? '#087557' : '#be3046') : colors[row];
    for (const button of [left,right]) {
      button.classList.add('paired');
      button.style.setProperty('--wire',color);
      button.lastChild.textContent = graded ? (good ? '✓' : '×') : row+1;
    }
    const a = left.getBoundingClientRect();
    const b = right.getBoundingClientRect();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(a.right-box.left,a.top+a.height/2-box.top);
    ctx.lineTo(b.left-box.left,b.top+b.height/2-box.top);
    ctx.stroke();
  }
  score.textContent = graded ? '答对 '+correct+' / 6' : '已连 '+links.size+' / 6';
  grade.disabled = !graded && links.size !== pairs.length;
  grade.textContent = graded ? '再练一轮' : '交卷';
}

function startRound() {
  document.querySelector('#notes').open = false;
  graded = false;
  selected = null;
  links.clear();
  mistakes.replaceChildren();
  for (const column of board.querySelectorAll('div')) {
    column.replaceChildren();
    for (const key of shuffled()) {
      const [name,description] = pairs[key];
      const button = document.createElement('button');
      button.dataset.key = key;
      if (column.id === 'types') {
        const keyword = document.createElement('small');
        keyword.textContent = name.toLowerCase();
        button.append(name);
        if (pairs === memoryPairs) button.append(keyword);
      } else button.textContent = description;
      button.append(document.createElement('b'));
      button.onclick = () => choose(button);
      column.append(button);
    }
  }
  paint();
}

grade.onclick = () => {
  if (graded) return startRound();
  graded = true;
  selected = null;
  for (const [left,right] of links) {
    if (left.dataset.key === right.dataset.key) continue;
    const [name,description] = pairs[left.dataset.key];
    const line = document.createElement('p');
    line.textContent = name+' 应连「'+description+'」';
    mistakes.append(line);
  }
  if (!mistakes.children.length) mistakes.textContent = '全对！六组都连对了。';
  paint();
};
document.querySelector('#shuffle').onclick = startRound;
new ResizeObserver(paint).observe(board);

function selectExercise() {
  const headers = location.hash === '#headers';
  const next = headers ? headerPairs : memoryPairs;
  if (pairs === next) return;
  pairs = next;
  const panel = document.querySelector('#match');
  panel.classList.toggle('headers', headers);
  panel.querySelector('h2').textContent = headers ? '库函数与头文件连线' : 'C51 存储区连线';
  panel.querySelector('.term').textContent = headers ? '3.3.7 · 第 04 题' : '表 3-2 · 第 02 题';
  document.querySelector('#notes').hidden = !headers;
  startRound();
}
for (const [name, description, note] of headerPairs) {
  const heading = document.createElement('h3');
  heading.textContent = name + ' · ' + description;
  const paragraph = document.createElement('p');
  paragraph.textContent = note;
  document.querySelector('#glossary').append(heading,paragraph);
}
window.addEventListener('hashchange', selectExercise);
selectExercise();
