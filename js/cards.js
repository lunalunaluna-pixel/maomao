'use strict';

const handLimit = 4;
// Each illustrated strip contains three 724px square cards.
const cards = {
  inspect: { weight:21, name:'解咒', min:0, desc:'查看一杯的酒種與醉意', target:true, image:'var(--remedies)', column:0 },
  exchange: { weight:20, name:'蜜/毒', min:2, desc:'指定一杯變成清水或燒酎，各半機率', target:true, image:'var(--honey)' },
  rest: { weight:6, name:'回魂藥', min:3, desc:'你的醉意減 5，本局醉意上限減 1', image:'var(--medicine)', blankLabel:true },
  skip: { weight:8, name:'髮簪', min:5, desc:'你跳過這回合，由貓貓選杯', image:'var(--tokens)', column:0 },
  urge: { weight:12, name:'酒壺', min:4, desc:'有 50% 機率讓貓貓多喝一杯', image:'var(--tokens)', column:1 },
  mirror: { weight:18, name:'鏡子', min:0, desc:'你選兩杯一起喝，剩下一杯給貓貓', target:true, image:'var(--tokens)', column:2 },
  alcohol: { weight:15, name:'酒精', min:3, desc:'指定一杯，將當前醉意值翻倍', target:true, image:'var(--alcohol)' }
};
// The three opening cards and later draws use the same weighted pool.

/* mmStrawV1 */

let strawReady=()=>false;

cards.exchange.weight=15;
cards.alcohol.weight=20;

Object.defineProperty(cards.mirror,'weight',{
  configurable:true,
  enumerable:true,
  get(){return strawReady()?15:18}
});

cards.straw={
  name:'麥稈',
  min:9,
  target:false,
  blankLabel:true,
  image:'url("assets/image/0fb18ad8d74b1bb7f350.svg")',
  get weight(){return strawReady()?3:0},
  get desc(){
    return strawReady()
      ?'本回合你所飲用的酒，其醉意值全部由貓貓承受'
      :'達成「藥屋的女兒」後解鎖'
  }
};

const strawWords=[
 ['麥稈','Wheat Straw','麦わら','Ống rơm','밀짚'],
 ['本回合你所飲用的酒，其醉意值全部由貓貓承受',
  'Maomao takes all the intoxication from your drinks this round',
  'この回にあなたが飲んだ分の酔いを、すべて猫猫が引き受ける',
  'Miêu Miêu chịu toàn bộ độ say từ những chén bạn uống trong lượt này',
  '이번 턴에 당신이 마신 술의 취기를 마오마오가 모두 떠안습니다'],
 ['達成「藥屋的女兒」後解鎖',
  'Unlock The Apothecary’s Daughter',
  '「薬屋の娘」達成で解放',
  'Mở khóa khi đạt thành tựu Con gái nhà thuốc',
  '「약사의 딸」 달성 시 해금'],
 ['麥稈已經生效。',
  'The straw is already active.',
  '麦わらはすでに使用中です。',
  'Ống rơm đã có hiệu lực.',
  '이미 밀짚을 사용했습니다.'],
 ['使用麥稈後不能使用髮簪。',
  'You cannot use a Hairpin after the straw.',
  '麦わらを使った後は簪を使えません。',
  'Không thể dùng trâm sau khi dùng ống rơm.',
  '밀짚을 사용한 뒤에는 비녀를 쓸 수 없습니다.']
];

function strawTranslate(original,out){
  const i=({en:1,ja:2,vi:3,ko:4})[
    document.documentElement.lang
  ]||0;
  if(!i||typeof original!=='string')return out;
  for(const row of strawWords){
    if(original===row[0])return row[i];
    if(original===row[0]+'。')
      return row[i]+(i===2?'。':'.');
  }
  if(typeof out==='string'){
    for(const row of strawWords.slice(1))
      out=out.split(row[0]).join(row[i]);
    out=out.split('麥稈').join(strawWords[0][i]);
  }
  return out;
}

const pool = Object.keys(cards).sort((a,b) => cards[b].weight - cards[a].weight);
const poolTotal = pool.reduce((total,key)=>total+cards[key].weight,0);
function drawCard() {
  let ticket = Math.floor(Math.random() * poolTotal);
  for (const key of pool) {
    ticket -= cards[key].weight;
    if (ticket < 0) return key;
  }
  return pool[pool.length-1];
}

function openingHand() {
  const hand = [drawCard(), drawCard(), drawCard()];
  if (!hand.includes('inspect')) {
    hand[Math.floor(Math.random() * hand.length)] = 'inspect';
  }
  return hand;
}

function threshold(key) {
  return cards[key].min + (state.rule.id === 'fog' ? 2 : 0);
}


function cardBlock(key) {
  if(key==='straw'&&!strawReady())
    return '達成「藥屋的女兒」後解鎖';
  if(key==='straw'&&state.straw)
    return '麥稈已經生效。';
  if(key==='skip'&&state.straw)
    return '使用麥稈後不能使用髮簪。';
  const needed = threshold(key);
  if (state.player < needed) return '醉意達 ' + needed + ' 才能使用，目前為 ' + state.player + '。';
  if (key === 'urge' && state.urge) return '貓貓已答應多喝一杯。';
  if (key === 'mirror' && state.urge) return '酒壺已生效，須留兩杯給貓貓。';
  return '';
}

function inspectCard(index) {
  if (state.phase !== 'choose' || panelMode || !cards[state.hand[index]]) return;
  state.mirrorPicks = [];
  state.active = state.active === index ? null : index;
  render();
}

function cancelCard() {
  state.mirrorPicks = [];
  state.active = null;
  render();
}

function playCard(cupIndex) {
  const index = state.active;
  if (state.phase !== 'choose' || index === null || panelMode) return;
  const key = state.hand[index];
  if (cardBlock(key)) return;
  const card = cards[key];
  if (key === 'mirror') {
    if (state.mirrorPicks.length !== 2 || new Set(state.mirrorPicks).size !== 2 ||
        state.mirrorPicks.some(i => !state.cups[i])) return;
  } else if (card.target && !state.cups[cupIndex]) return;
  state.hand.splice(index, 1);
  mmBook.card(key,cupIndex);
  mmHiddenTalk.card(key,cupIndex);
  state.plays.push(card.name);
  state.active = null;
  state.canPreview = false;
  state.line = '你用了「' + card.name + '」。';
  state.notice = '';
  state.mood = 'standing';
  switch (key) {
    case 'straw':
      state.straw=true;
      state.mood='glare';
      state.line='……這招，我好像在哪裡見過。';
      state.notice='';
      mmHiddenTalk.get().id=19;
      break;

    case 'exchange':
    case 'inspect': {
      
if(key==='exchange'){
 const beforeMix=state.cups[cupIndex].n;
 state.cups[cupIndex]={
  ...random([drinks[0],drinks[4]])
 };
 mmHiddenTalk.mixed(cupIndex,beforeMix);
}

      state.revealed[cupIndex] = true;
      const cup = state.cups[cupIndex];
      state.line = '第 ' + (cupIndex + 1) + ' 杯是' + cup.n + '，醉意 ' + amount(valueOfDrink(cup)) + '。';
      state.notice = '現在可以選杯，也可以繼續出牌。';
      break;
    }
    case 'alcohol': {
      const cup = state.cups[cupIndex];
      const before = valueOfDrink(cup);
      cup.factor = (cup.factor ?? 1) * 2;
      state.line = '第 ' + (cupIndex + 1) + ' 杯的醉意翻倍了。';
      if (state.revealed[cupIndex]) {
        state.notice = '酒精　' + amount(before) + ' → ' + amount(valueOfDrink(cup));
      }
      break;
    }
    case 'rest': {
      const healed = Math.min(5, state.player);
      state.player -= healed;
      state.playerLimit -= 1;
      state.line = '醒了？可別以為還能照剛才那樣喝。';
      state.notice = '回魂藥　醉意 −' + healed + '　上限 ' + (state.playerLimit + 1) + ' → ' + state.playerLimit;
      state.plays[state.plays.length-1] += '（醉意 −' + healed + '，上限 −1）';
      break;
    }
    case 'urge': {
      state.urge = Math.random() < 0.5; mmHiddenTalk.flask();
      state.mood = state.urge ? 'grin' : 'glare';
      state.line = state.urge ? '好啊，剩下的兩杯都給我吧。' : '你打的什麼主意，我可聞得出來。';
      state.notice = state.urge ? '酒壺生效，貓貓這回合喝兩杯。' : '貓貓婉拒了，酒壺已消耗。';
      state.plays[state.plays.length-1] += state.urge ? '成功' : '失敗';
      break;
    }
    case 'mirror': {
      const pair = state.mirrorPicks;
      state.mirrorPicks = [];
      settle(pair);
      return;
    }
    case 'skip':
      settle(-1);
      return;
  }
  render();
}

function chooseCup(index) {
  if (state.phase !== 'choose' || panelMode || !state.cups[index]) return;
  if (state.active !== null) {
    const key = state.hand[state.active];
    if (cardBlock(key)) return;
    if (key === 'mirror') {
      const pair = state.mirrorPicks;
      if (pair.includes(index)) pair.splice(pair.indexOf(index), 1);
      else if (pair.length < 2) pair.push(index);
      render();
    } else if (cards[key].target) playCard(index);
    return;
  }
  settle(index);
}


function overLimit() {
  return state.phase === 'result' && state.hand.length > handLimit;
}
function selectDiscard(index) {
  if (panelMode || !overLimit() || !state.hand[index]) return;
  state.discardIndex = state.discardIndex === index ? null : index;
  renderHand();
  renderDialogue();
  writeSlot(0);
}
function confirmDiscard() {
  const index = state.discardIndex;
  if (panelMode || !overLimit() || index === null || !state.hand[index]) return;
  const key = state.hand.splice(index,1)[0];
  state.discardIndex = null;
  state.drawn = null;
  state.history[0].discard = cards[key].name;
  state.history[0].summary += '，棄掉' + cards[key].name;
  nextRound();
}

function cardImage(card) {
  const face = document.createElement('span');
  face.className = 'picture';
  face.setAttribute('aria-hidden','true');
  face.style.backgroundImage = card.image;
  if (card.column !== undefined) {
    face.style.backgroundSize = '300% 100%';
    face.style.backgroundPosition = (card.column * 50) + '% center';
  }
  // Show current names, using the blank parchment at the edge of each printed card.
  const caption=document.createElement('span');
  caption.className=card.blankLabel?'cardName plain':'cardName';
  caption.textContent=card.name;
  const panels = card.column===undefined ? 1 : 3;
  caption.style.setProperty('--paperTile',card.image);
  caption.style.setProperty('--tileWidth',(panels*1250)+'%');
  caption.style.setProperty('--tileLeft',(100*((card.column||0)+.114)/(panels-.08))+'%');
  face.append(caption);
  return face;
}

function renderHand() {
  const hand = $('hand');
  const reuse=hand.children.length===state.hand.length &&
    state.hand.every((key,index)=>hand.children[index].dataset.mmCard===key);
  const picking = overLimit();
  hand.classList.toggle('four', state.hand.length === handLimit);
  hand.classList.toggle('five', picking);
  const size=state.hand.length+' / '+handLimit;
  if($('handSize').textContent!==size) $('handSize').textContent=size;
  $('handSize').classList.toggle('excess',picking);
  const hint=picking?'選一張棄掉':'圖鑑';
  if($('handHint').dataset.mmHint!==hint){
    $('handHint').dataset.mmHint=hint;
    $('handHint').textContent=hint;
  }
  $('handHint').classList.toggle('excess',picking);
  if (state.hand.length === 0) {
    if(!hand.dataset.mmEmpty){
      hand.dataset.mmEmpty='1';
      hand.textContent='手牌已用完，回合結束時補一張。';
    }
    return;
  }
  delete hand.dataset.mmEmpty;
  if(!reuse) hand.replaceChildren();
  state.hand.forEach((key, index) => {
    const card = cards[key];
    const button = reuse ? hand.children[index] : document.createElement('button');
    if(!reuse){
      button.className='card';
      button.dataset.mmCard=key;
      button.append(cardImage(card));
    }
    const selected = (picking ? state.discardIndex : state.active) === index;
    button.classList.toggle('selected',selected);
    button.setAttribute('aria-pressed', String(selected));
    button.disabled = !picking && state.phase !== 'choose';
    const isNew = state.phase === 'result' && state.drawn && index === state.hand.length - 1;
    button.classList.toggle('dealt',!!isNew);
    const label=(isNew?'新抽到的':'')+card.name+'，醉意需達 '+threshold(key)+'，'+card.desc;
    if(button.dataset.mmLabel!==label){
      button.dataset.mmLabel=label;
      button.title=label;
      button.setAttribute('aria-label',label);
    }
    button.onclick = () => picking ? selectDiscard(index) : inspectCard(index);
    if(!reuse) hand.append(button);
  });
}

