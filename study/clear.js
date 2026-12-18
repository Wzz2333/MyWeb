(() => {
  const get = id => document.getElementById(id);
  let count, base, index, completed;
  const address = offset => (base + offset).toString(16).toUpperCase() + 'H';

  function showLine(number) {
    const lines = get('program').children;
    for (const line of lines) line.setAttribute('aria-pressed', String(line === lines[number]));
    get('explain').textContent = lines[number].dataset.note;
  }

  function loadExample(external) {
    count = external ? 20 : 8;
    base = external ? 0x2000 : 0x40;
    index = external ? 'i' : 'j';
    const region = external ? 'xdata' : 'data';
    const hex = '0x' + base.toString(16);
    const area = external ? '片外' : '片内';
    for (const id of ['external','internal']) {
      const active = (id === 'external') === external;
      get(id).classList.toggle('active',active);
      get(id).setAttribute('aria-pressed',String(active));
    }
    get('task').textContent = '将' + area + ' RAM 从 ' + address(0) + ' 开始的连续 ' + count + ' 个字节清零。';
    const lines = [
      [region+' unsigned char buffer['+count+'] _at_ '+hex+';',
       region+' 指定'+area+' RAM。unsigned char 占 1 字节，能存 0～255。buffer 是自取的数组名，方括号里是元素个数。_at_ 是 Keil C51 的绝对定位关键字，让第一个元素位于 '+address(0)+'。这行放在函数外，只指定位置，清零靠下面的循环。'],
      ['void main(void)','main 是主函数。前面的 void 表示不返回值，括号里的 void 表示不接收参数。这是教材的 C51 写法。'],
      ['{','主函数从这里开始，里面包含计数变量和整个循环。'],
      ['    unsigned char '+index+';',index+' 是局部计数变量，负责记录当前下标。它只需从 0 数到 '+count+'，用 1 字节就够。它不保存完整地址，名字也可以换，使用时保持一致。'],
      ['    for ('+index+' = 0; '+index+' < '+count+'; '+index+'++)','先把 '+index+' 设为 0，只做一次。每轮先判断它是否小于 '+count+'，成立才进入循环体。写完一个字节再加 1，回去判断。'],
      ['    {','循环体开始。下一行会反复执行。'],
      ['        buffer['+index+'] = 0;','等号表示赋值。把数值 0 写进当前元素。每个元素占 1 字节，因此实际地址等于 '+address(0)+' 加下标。只有这个字节被写入。'],
      ['    }','本轮结束，执行 '+index+'++，再检查循环条件。'],
      ['}','循环结束后到达主函数末尾。']
    ];
    get('program').replaceChildren();
    lines.forEach(([code,note],number) => {
      const button = document.createElement('button');
      button.textContent = code;
      button.dataset.note = note;
      button.onclick = () => showLine(number);
      get('program').append(button);
    });
    render(0);
  }

  function render(n) {
    completed = n;
    get('cells').replaceChildren();
    for (let k=0; k<count; k++) {
      const cell = document.createElement('span');
      const value = document.createElement('strong');
      value.textContent = k < n ? '00' : '?';
      cell.append(address(k),value);
      cell.classList.toggle('done', k < n);
      cell.classList.toggle('latest', k === n-1);
      get('cells').append(cell);
    }
    get('written').textContent = n+' / '+count+' 字节';
    let trace = '从 buffer[0] 开始。第一次将写入 '+address(0)+'。';
    if (n) {
      trace = '第 '+n+' 次，'+index+' = '+(n-1)+'，buffer['+(n-1)+'] 对应 '+address(n-1)+'，写入 00H。';
      trace += n === count ? '随后 '+index+' 加到 '+n+'，条件不成立，循环结束。' : '下一次写 '+address(n)+'。';
    }
    get('trace').textContent = trace;
    get('advance').disabled = get('finish').disabled = n === count;
    showLine(n ? 6 : 0);
  }
  get('external').onclick = () => loadExample(true);
  get('internal').onclick = () => loadExample(false);
  get('advance').onclick = () => render(completed+1);
  get('finish').onclick = () => render(count);
  get('rewind').onclick = () => render(0);
  loadExample(true);
})();
