'use strict';
// 題目只列評量要求，與教學頁的自評及解題提示分開維護。
const ranks = [
  ['銅級','勇者出發','#f5b282',[
    '按下綠旗，勇者要回到起點，並面向正確的方向。',
    '用方向鍵或 W、A、S、D 控制勇者。按住時能持續移動，放開就停下。',
    '勇者走到舞台的四個邊緣時，不能走出畫面或消失。'
  ]],
  ['銀級','寶物獵人','#d2dfeb',[
    '每次按下綠旗，分數都要歸零，寶物也要重新出現。',
    '勇者碰到寶物時，寶物消失，分數增加 1 分。',
    '即使勇者停在原地，同一件寶物也只能計分一次。'
  ]],
  ['金級','森林探險家','#ffda6a',[
    '在森林中加入障礙物。勇者碰到時，要退回原位或被扣分。',
    '訂出要收集的寶物數量。遊戲開始時看不到出口，達成目標後出口才出現。',
    '勇者碰到已開啟的出口時，顯示勝利訊息並結束遊戲。'
  ]],
  ['鉑金級','森林守護者','#c0bcff',[
    '顯示勇者的生命值。碰到怪物會扣 1 點，接著短暫無敵或被彈開，避免連續扣血。',
    '生命值用完時，顯示失敗畫面，遊戲停止。',
    '遊戲要有開始畫面、遊玩過程和勝利、失敗兩種結局。重新開始時，各項狀態都要還原。'
  ]],
  ['鑽石級','機關破解者','#79e2ff',[
    '使用分身自動產生多個寶物或機關，舞台上不應多出本尊。',
    '設計至少兩種寶物，不同種類要有不同分數。',
    '收集後該分身就消失。重新按綠旗，數量要正確，不能殘留上一輪的分身。'
  ]],
  ['大師級','森林指揮官','#dfa6ff',[
    '使用廣播，讓勇者、怪物和畫面在遊戲開始與結束時同步切換狀態。',
    '至少有一隻怪物會自己在森林中巡邏。',
    '勇者靠近時，怪物會追蹤勇者。轉向時怪物不會上下顛倒。'
  ]],
  ['王者級','勇者試煉','#ffa4ae',[
    '完成至少兩個關卡。下一關的怪物要移動得更快或數量更多。',
    '換關時，分數與生命值要保留，舊關卡的分身要清空，勇者要回到新起點。',
    '用自訂積木整理重複使用的程式，並能說明它負責的工作。'
  ]],
  ['傳說級','森林傳說','#79f8c0',[
    '使用清單管理背包、座標或排行榜，重新按下綠旗時要清空舊資料。',
    '設計一種可以主動發動的技能，例如加速、無敵或瞬移。技能冷卻時不能重複發動，勇者和怪物仍可移動。',
    '向老師說明作品的目標、運作原理，以及你如何避免一個可能發生的錯誤。'
  ]]
];
const el = id => document.getElementById(id);
const number = i => String(i+1).padStart(2,'0');
let current = 0;
function select(i) {
  if (!ranks[i]) return;
  current = i;
  const [name,title,color,tasks] = ranks[i];
  [...el('levels').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  el('rank').textContent = name + '任務';
  el('rank').style.color = color;
  el('count').textContent = number(i) + ' / 08';
  el('task').textContent = title;
  el('tasks').replaceChildren(...tasks.map(t=>{
    const li = document.createElement('li');
    li.textContent = t;
    return li;
  }));
  el('prev').disabled = !i;
  el('next').disabled = i===ranks.length-1;
}
async function setupGallery() {
  try {
    const r = await fetch('./images.json');
    if (!r.ok) throw Error();
    const items = await r.json();
    for (const [i,[label,svg]] of items.entries()) {
      const a = document.createElement('a'), img = document.createElement('img');
      a.href = './images/' + number(i) + '.svg';
      img.src = URL.createObjectURL(new Blob([svg], {type:'image/svg+xml'}));
      a.download = label + '.svg';
      img.alt = '';
      a.append(img, label.replace('_',' · '));
      el('files').append(a);
      if ([0,2,12].includes(i)) document.querySelector('.art').append(img.cloneNode());
    }
  } catch {
    el('files').textContent = '圖檔清單讀取失敗，請先下載全部圖檔。';
  }
}
if (window === top) location.replace('./index.html');
else {
  document.body.hidden = false;
  ranks.forEach(([name,title,color], i)=>{
    const b = document.createElement('button');
    b.style.setProperty('--tier', color);
    b.innerHTML = '<b>'+number(i)+'</b><strong>'+name+'</strong><span>'+title+'</span>';
    b.onclick = () => select(i);
    el('levels').append(b);
  });
  el('prev').onclick = () => select(current-1);
  el('next').onclick = () => select(current+1);
  el('gallery').onclick = () => document.querySelector('dialog').showModal();
  select(0);
  setupGallery();
}
