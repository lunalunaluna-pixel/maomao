
'use strict';

const $ = id => document.getElementById(id);
const looks = [
  { standing:$('portrait').src, poses:'assets/image/e828d105cb409e7f9918.webp' },
  { standing:'assets/image/e5dfab0cc3c689b9721b.png', poses:'assets/image/5231866754b2be131aad.webp' },
  { standing:'assets/image/bc72d000d2fd20b9dd49.webp', poses:'assets/image/c5bd13fa30f89bf339dc.webp', closeups:'assets/image/ca2b491b6902a048031f.webp' }
];
const PAIR_HEIGHT=1086, SHEET_HEIGHT=1536;
const jadeFrames={
  standing:[0,0,676,1065],strongDrink:[21,0,684,1066], kerchief:[745,0,684,1066],
  normal:[12,0,316,502],glare:[341,0,316,502],mild:[671,0,316,502],
  appraise:[18,512,316,502],toast:[348,512,316,502],shock:[683,512,325,502],
  stars:[25,1024,316,502],grin:[349,1024,316,502],tears:[681,1024,316,502]
};
const strongPoses = 'assets/image/6f698f7bad4b1f23f451.webp';
// In both costume sheets the three rows share horizontal cut lines at the hips.
const expressions = {
  normal:  { row:0, center:179, alt:'貓貓閉眼抱臂，微微仰著下巴' },
  glare:   { row:0, center:510, alt:'貓貓皺起眉，抬袖遮嘴，嫌棄地斜瞪' },
  mild:    { row:0, center:834, alt:'貓貓半垂著眼，一臉淡漠' },
  appraise:{ row:1, center:176, alt:'貓貓低頭嗅著杯裡的酒香' },
  toast:   { row:1, center:510, alt:'貓貓捧杯閉眼，臉頰泛紅' },
  shock:   { row:1, center:838, alt:'貓貓瞪大雙眼，嚇得往後縮' },
  stars:   { row:2, center:188, alt:'貓貓兩眼發亮，興奮地舉起雙手' },
  grin:    { row:2, center:517, alt:'貓貓偏頭露出狡黠的笑容' },
  tears:   { row:2, center:839, alt:'貓貓垂下貓耳，委屈地掉淚' }
};
const stages = [
  { name:'綠青館', venue:'hall', level:'簡單', limit:28, skill:.15 },
  { name:'造紙村', venue:'village', level:'普通', limit:36, skill:.58 },
  { name:'翡翠宮', venue:'palace', level:'困難', limit:44, skill:.68 }
];
const drinks = [
  { n:'清水', v:-3 }, { n:'濁酒', v:1 }, { n:'米酒', v:3 },
  { n:'清酒', v:5 }, { n:'燒酎', v:8 }
];
const initialLimit = 20;
const rules = [
  { id:'none', name:'平常酒局', desc:'照酒杯的醉意值結算' },
  { id:'strong', name:'濃酒之局', desc:'每杯正醉意再加 2' },
  { id:'double', name:'雙倍之局', desc:'正醉意加倍' },
  { id:'fee', name:'銀錢之局', desc:'結算時銀錢獎勵加倍' },
  { id:'fog', name:'迷霧之局', desc:'所有手牌的門檻提高 2 點' },
  { id:'rest', name:'回甘之局', desc:'清水降低的醉意加倍' },
  { id:'heavenly', name:'天香之局', desc:'只出現米酒、清酒與燒酎', venue:0 },
  { id:'brew', name:'佳釀之局', desc:'只出現濁酒與燒酎', venue:1 },
  { id:'venom', name:'鴆毒之局', desc:'必有一杯雙倍醉意的燒酎', venue:2 }
];
const isVenueRule = r => Number.isInteger(r?.venue);
function drawRule(previous=null) {
  if (Math.random() < .05)
    return rules.find(r => r.venue === state.stage);
  return random(rules.filter(r => !isVenueRule(r) &&
    r.id !== state.rule.id && r.id !== previous?.id));
}
const random = list => list[Math.floor(Math.random() * list.length)];
const amount = value => value > 0 ? '+' + value : String(value);
const audio = $('bgm');
let state;
const musicKey='maomao.music';
let musicEnabled=true;
try{musicEnabled=localStorage.getItem(musicKey)!=='off'}catch{}
let panelMode = '';
let focusBeforePanel;
let audioFailed = false;

function shuffled(list) {
  const result = list.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function combination() {
  if (state.rule.id === 'heavenly')
    return Array.from({length:3}, () => ({...random(drinks.slice(2))}));
  if (state.rule.id === 'brew')
    return Array.from({length:3}, () => ({...random([drinks[1],drinks[4]])}));
  const weak = drinks.slice(0, 3);
  const strong = drinks.slice(3);
  const draw = Math.random();
  const groups = draw < .05 ? [weak,weak,weak] : draw < .5 ? [strong,weak,weak] :
    draw < .95 ? [strong,strong,weak] : [strong,strong,strong];
  const cups = groups.map(group => ({...random(group)}));
  if (state.rule.id === 'venom')
    cups[Math.floor(Math.random()*3)] = {...drinks[4], factor:2};
  return cups;
}

function ruleValue(value) {
  const rule = state.rule.id;
  if (rule === 'strong' && value > 0) return value + 2;
  if (rule === 'double' && value > 0) return value * 2;
  if (rule === 'rest' && value < 0) return value * 2;
  return value;
}

// A cup is worth exactly its displayed value, including the round bonus.
function valueOfDrink(drink) {
  return Math.min(99, ruleValue(drink.v) * (drink.factor ?? 1));
}

const mmBook=createAchievements();

const mmHiddenTalk=(()=>{
 const lines=[null,...[
 [
  "您是來喝酒的，還是來解毒的？",
  "Did you come here to drink or to take an antidote?",
  "お酒を飲みに来たんですか？　それとも毒抜きに？",
  "Ngài đến uống rượu hay giải độc vậy?",
  "술을 마시러 오셨어요, 해독하러 오셨어요?"
 ],
 [
  "這些錢……應該能買不少珍稀藥材。",
  "All that silver… Think of the rare herbs I could buy.",
  "それだけあれば……珍しい薬草がずいぶん買えますね。",
  "Chừng ấy bạc… mua được khối dược liệu quý đấy.",
  "그 돈이면…… 귀한 약재를 꽤 살 수 있겠네요."
 ],
 [
  "您倒是很適合當試藥的人呢。",
  "You’d make a fine test subject for my medicines.",
  "新薬の試し役にぴったりですね。",
  "Ngài hợp làm người thử thuốc lắm đấy.",
  "약을 시험하기에 딱 좋은 분이시네요."
 ],
 [
  "這個濃度……拿來消毒也綽綽有餘了吧。",
  "This strong… It’d be more than enough to disinfect a wound.",
  "この濃さなら……消毒にも十分すぎますね。",
  "Nồng thế này… dư sức sát trùng rồi nhỉ.",
  "이 농도라면…… 소독용으로도 충분하겠네요."
 ],
 [
  "自己下的毒，還得自己驗嗎？",
  "Testing your own poison, are you?",
  "ご自分で盛った毒を、ご自分で毒見なさるんですか？",
  "Tự tay bỏ độc rồi còn phải tự thử sao?",
  "직접 넣은 독을 직접 확인하시는 건가요?"
 ],
 [
  "又是髮簪……腰帶都快掛不下了。",
  "Another hairpin… I’m running out of room on my sash.",
  "また簪ですか……もう帯に挿すところがありませんよ。",
  "Lại là trâm… Thắt lưng sắp hết chỗ cài rồi.",
  "또 비녀인가요…… 허리띠에 꽂을 자리도 없겠어요."
 ],
 [
  "原來還有這種耍賴的方法。",
  "So that’s another way to cheat.",
  "なるほど、そんなずるい手もあるんですね。",
  "Ra là còn có cách chơi ăn gian thế này.",
  "이런 식으로도 반칙을 할 수 있군요."
 ],
 [
  "三杯都動過手腳？倒是有點意思。",
  "You tampered with all three? Now that’s interesting.",
  "三杯とも細工を？　それは面白いですね。",
  "Cả ba chén đều bị giở trò à? Thú vị đấy.",
  "세 잔 다 손을 쓰셨다고요? 제법 재밌네요."
 ],
 [
  "玉葉妃娘娘對您想必很感興趣。",
  "I imagine Lady Gyokuyou would find you quite interesting.",
  "玉葉妃もさぞご興味をお持ちになるでしょうね。",
  "Hẳn Ngọc Diệp phi sẽ rất hứng thú với ngài.",
  "교쿠요 비께서 무척 흥미를 보이시겠네요."
 ],
 [
  "……我們究竟在比什麼？",
  "…What exactly are we competing at?",
  "……私たち、いったい何を競ってるんでしょうね。",
  "…Rốt cuộc chúng ta đang thi gì vậy?",
  "……우리 대체 뭘 겨루고 있는 거죠?"
 ]
]];
 
 lines[19]=[
  '……這招，我好像在哪裡見過。',
  '…I feel like I’ve seen this trick somewhere before.',
  '……この手、どこかで見たような。',
  '…Hình như ta từng thấy chiêu này ở đâu rồi.',
  '……이 수법, 어디선가 본 것 같은데요.'
 ];

 lines[20]=[
  '等等，怎麼三杯都是我喝？',
  'Wait. Why am I drinking all three?',
  'ちょっと、どうして三杯とも私が飲むんですか？',
  'Khoan đã, sao cả ba chén đều đến lượt ta uống vậy?',
  '잠깐만요. 왜 세 잔 다 제가 마시는 거죠?'
 ];

 lines[21]=[
  '多謝款待。正好有些口渴了。',
  'Thank you. I was getting a little thirsty.',
  'ごちそうさまです。ちょうど喉が渇いていたので。',
  'Đa tạ. Ta cũng đang hơi khát.',
  '잘 마셨습니다. 마침 목이 좀 말랐거든요.'
 ];

 function get(){
  let m=state.hiddenTalk;
  if(!m||m.version!==1||!['seen','water','pins','med','found','spent','changed','id'].every(k=>Number.isSafeInteger(m[k])&&m[k]>=0&&m[k]<1000000))
   m=state.hiddenTalk={version:1,seen:0,water:0,pins:0,med:0,found:0,spent:0,changed:0,id:0};
  return m;
 }
 function say(id){
  const m=get();
  if(m.id||(id!==6&&(m.seen&(1<<id))))return;
  m.seen|=1<<id;m.id=id;
 }
 function begin(){
  const m=get();
  m.changed=m.id=0;
  if(state.phase!=='rule')m.spent=0;
 }
 function spend(fee){
  const m=get();m.id=0;
  m.spent+=fee;
  if(m.spent>=150)say(2);
 }

 lines.push(...[["費了這麼大的工夫，總算調回原味了。", "All that trouble… and it tastes just as it did before.", "ずいぶん手間をかけて、ようやく元の味に戻りましたね。", "Mất bao công sức, cuối cùng cũng pha lại được vị ban đầu.", "그렇게 공을 들여서 겨우 원래 맛으로 돌려놓으셨네요."], ["跟上回一樣呢。您是怕我沒看清楚嗎？", "Same as last time. Afraid I missed it the first time?", "さっきと同じですね。私が見逃したとでも？", "Y như lần trước. Ngài sợ ta nhìn không rõ à?", "아까랑 똑같네요. 제가 못 봤을까 봐 그러셨어요?"], ["原來有牛黃啊，怎麼不早說？", "You had an ox bezoar? Why didn’t you say so sooner?", "牛黄があるなら、どうして早く言ってくださらないんですか？", "Có ngưu hoàng sao? Sao ngài không nói sớm?", "우황이 있었어요? 왜 진작 말씀 안 하셨어요?"], ["換了個酒壺，就以為我會答應嗎？", "Did you think a different flask would change my mind?", "徳利を替えれば、私が飲むとでも？", "Ngài tưởng đổi bình là ta sẽ chịu uống à?", "술병만 바꾸면 제가 마실 줄 아셨어요?"], ["難得能挑兩杯，您倒挑中了最烈的那杯。", "You got to pick two and still took the strongest one.", "せっかく二杯選べるのに、よりによって一番強いお酒を。", "Được chọn hai chén mà ngài lại chọn trúng chén nặng nhất.", "모처럼 두 잔이나 고르시더니 하필 제일 독한 걸 고르셨네요."], ["你很有成為藥師的資質。", "You’d make a fine apothecary.", "薬屋の素質がありますね。", "Ngài có tố chất làm dược sư đấy.", "약사가 될 자질이 있으시네요."], ["……老爹教我配醒酒藥時，可沒說光靠水就行了。", "…When Pops taught me to make a hangover cure, he never said water alone would do.", "……親父に酔い覚ましの作り方を教わりましたが、水だけでいいとは初耳です。", "…Lúc dạy ta pha thuốc giải rượu, lão cha đâu có bảo chỉ cần nước là đủ.", "……아버지가 술 깨는 약을 가르쳐 주실 때 물만 있으면 된다는 말씀은 없었는데요."], ["最後一杯還用驗？您跟那位庸醫一定很合得來。", "You checked the last cup too? You and that quack would get along nicely.", "最後の一杯まで調べるとは。あのやぶ医者と気が合いそうですね。", "Chén cuối cũng phải thử sao? Ngài hẳn hợp với ông lang băm kia lắm.", "마지막 잔까지 확인하시다니. 그 돌팔이 의원과 잘 통하시겠네요."]]);

 function talkExtra(){
  const m=get();
  if(m.ext?.round!==state.round)
   m.ext={
    round:state.round,
    mix:[null,null,null],
    tries:0,
    mask:0
   };
  return m.ext;
 }

 function mixed(i,before){
  const x=talkExtra();
  const prev=x.mix[i];
  const now=state.cups[i].n;

  if(prev){
   if(prev[1]===now)say(12);
   else if(prev[0]===now)say(11);
  }

  x.mix[i]=[before,now];
 }

 function flask(){
  if(++talkExtra().tries===2)
   say(state.urge?13:14);
 }

 function card(key,i){
  const m=get();m.id=0;
  if(key==='rest'&&++m.med>=3)say(3);
  if(key==='exchange'||key==='alcohol'){
   m.changed|=1<<i;
   if(m.changed===7)say(8);
  }
  if(key==='inspect'){
   
   const bit=1<<i;
   if((talkExtra().mask|=bit)===7)say(18);

   if(state.cups[i].n===drinks[4].n){
    
    if(++m.found===5)say(9);
   }
   if(m.changed&bit)say(5);
  }
 }
 function finish(own,theirs){
  const m=get();m.id=0;
  m.water=own.some(i=>state.cups[i].n===drinks[0].n)?m.water+1:0;
  if(!own.length&&++m.pins>=3)say(6);
  
  const v=state.cups.map(valueOfDrink);
  const hi=Math.max(...v);

  const water=Math.min(
    ...own.filter(i=>state.cups[i].n===drinks[0].n)
    .map(i=>v[i])
  );

  if(water<=-24)say(17);
  else if(water<=-12)say(16);

  if(own.length===2&&
     hi>0&&
     v.indexOf(hi)===v.lastIndexOf(hi)&&
     own.includes(v.indexOf(hi)))say(15);

  if(theirs.some(i=>state.cups[i].n===drinks[4].n&&valueOfDrink(state.cups[i])>=32))say(4);
  if(own.length===2&&own.every(i=>valueOfDrink(state.cups[i])<valueOfDrink(state.cups[theirs[0]])))say(7);
  if(m.water>=3)say(1);
  if(state.phase==='end')verdict();
 }
 function verdict(){
  const m=get();
  if(state.result==='draw'&&state.urge){m.id=0;say(10)}
 }
 function visible(){
  if((state.phase==='choose'&&state.active!==null)||(overLimit()&&state.discardIndex!==null))return 0;
  const id=get().id;return lines[id]?id:0;
 }
 function text(id,lang){
  const row=lines[id];if(!row)return '';
  const i=({en:1,ja:2,vi:3,ko:4})[lang]||0;
  return (i===0||i===2?'「':'“')+row[i]+(i===0||i===2?'」':'”');
 }
 return {get,begin,spend,card,mixed,flask,finish,verdict,visible,text};
})();

strawReady=()=>Number(mmBook.book.p[1]||0)>=30;

function start(stage) {
  $('message').hidden=true;
  hideCover();
  closePanel();
  $('table').inert = false;
  $('table').hidden = false;
  document.body.dataset.venue = stages[stage].venue;
  document.title = '藥師少女的酒詭｜' + stages[stage].name;
  $('table').setAttribute('aria-label', stages[stage].name);
  state = {
    stage, round:0, player:0, playerLimit:initialLimit, enemy:0, coins:100,
    hand:openingHand(), freeHand:true, rule:rules[0],
    enemyDrinks:0, ruleMark:0, history:[], result:null
  };
  mmBook.startMatch();
  beginRound();
}

// One preview per round. Only the confirmation step shuffles the selected set.
function startPreview(s,group) {
  s.phase='preview';
  s.canPreview=true;
  s.cups=s.preview=group;
  s.mood='standing';
  s.line=s.round===1 ? '先看看這三杯。要換一組嗎？' : '這回的酒，你可看好了？';
  s.notice='選定酒組後會打亂順序，再出牌或選杯。';
}
function beginRound() {
  state.straw=false;
  mmHiddenTalk.begin();
  Object.assign(state, {
    discardIndex:null, drawn:null, round:state.round + 1,
    free:true, active:null, revealed:[], owners:[],
    urge:false, pending:null, mirrorPicks:[], plays:[]
  });
  mmBook.begin();
  startPreview(state,combination());
  render();
}

function changeGroup() {
  const fee = state.free ? 0 : 12;
  if (panelMode || state.phase !== 'preview' || state.coins < fee) return;
  state.coins -= fee;
  mmHiddenTalk.spend(fee);
  state.free = false;
  state.cups = state.preview = combination();
  state.mood = 'stars';
  state.line = '這一組聞起來挺有意思。';
  state.notice = '再次換酒需 12 銀錢。';
  render();
}

function changeOpeningHand() {
  if (!state || panelMode || state.round !== 1 ||
      state.phase !== 'preview' || state.freeHand !== true) return;
  state.hand = openingHand();
  state.freeHand = false;
  render();
}

function lockGroup() {
  if (panelMode || state.phase !== 'preview') return;
  state.freeHand = false;
  state.canPreview = false;
  state.cups = shuffled(state.preview).map(drink => ({...drink}));
  state.phase = 'choose';
  state.line = '順序打亂了。挑一杯吧。';
  mmHiddenTalk.get().id=0;
  state.notice = '';
  state.mood = 'standing';
  render();
}

function enemyChoice(indices) {
  if (Math.random() >= stages[state.stage].skill) return random(indices);
  return indices.reduce((best, i) =>
    valueOfDrink(state.cups[i]) < valueOfDrink(state.cups[best]) ? i : best);
}

const waterMood = 'mild';
function reaction(cups) {
  // Use the strongest drink's identity even when a card has changed its points.
  const names = cups.map(cup => cup.n);
  if (names.includes('燒酎')) return ['strongDrink','等等！這一壺都歸我，價錢你開！'];
  if (names.includes('清酒')) return ['toast','入口清冽，嚥下去還有回甘。好酒。'];
  if (names.includes('米酒')) return ['appraise','嗯，還聞得到米香。'];
  if (names.includes('濁酒')) return ['glare','……也太難喝了。'];
  return [waterMood,'……這是水吧。'];
}

function settle(mine) {
  if (state.phase !== 'choose') return;
  const own = Array.isArray(mine) ? mine : mine < 0 ? [] : [mine];
  const available = [0,1,2].filter(i => !own.includes(i));
  if (available.length < (state.urge ? 2 : 1)) return;
  const theirs = [available.length === 1 ? available[0] : enemyChoice(available)];
  if (state.urge) theirs.push(random(available.filter(i => i !== theirs[0])));
  for (const i of own) state.owners[i] = '你';
  for (const i of theirs) state.owners[i] = '貓貓';

  const maCash=state.coins;
  const playerBefore = state.player;
  const enemyBefore = state.enemy;
  const drunk = theirs.map(i => state.cups[i]);
  const ownDrinks = own.map(i => state.cups[i]);
  // Sum the two cups before applying the floor, independent of tap order.
  const total = cups => cups.reduce((sum, cup) => sum + valueOfDrink(cup), 0);
  state.player = Math.min(99, Math.max(0, playerBefore + (state.straw?0:total(ownDrinks))));
  state.enemy = Math.min(99, Math.max(0, enemyBefore + total(drunk) + (state.straw?total(ownDrinks):0)));
  state.enemyDrinks += theirs.length;
  const bonus = state.cups.filter(cup => cup.v * (cup.factor ?? 1) >= 5).length * 3;
  const rewardBase = (5 + bonus) * (state.rule.id === 'fee' ? 2 : 1);
  const gain = Math.min(rewardBase, 999 - state.coins);
  state.coins += gain;
  state.phase = 'result';
  [state.mood, state.line] = reaction(drunk);
  const playerFull = state.player >= state.playerLimit;
  const enemyFull = state.enemy >= stages[state.stage].limit;
  if (playerFull || enemyFull) {
    state.result = playerFull && enemyFull ? 'draw' : enemyFull ? 'win' : 'lose';
    // Keep the tasting line on screen until the player asks for the verdict.
    if (state.mood === 'toast' || state.mood === 'strongDrink') state.phase = 'lastSip';
    else showVerdict();
  }
  // Resolve the last sip before dealing. A finished game needs no discard.
  if (!state.result) {
    state.drawn = drawCard();
    state.hand.push(state.drawn);
  if(state.drawn==='skip')mmBook.pin();
  }
  const change = '你 ' + amount(state.player - playerBefore) + '　貓貓 ' + amount(state.enemy - enemyBefore);
  const reward = '銀錢 +' + gain + (state.drawn ? '　抽到' + cards[state.drawn].name : '');
  state.notice = change + '　' + reward;
  mmBook.finish(own,theirs,playerBefore,maCash);
  mmHiddenTalk.finish(own,theirs);
  if(state.straw){
    if(own.length===2){
      mmHiddenTalk.get().id=20;
      state.mood='shock';
    }else if(ownDrinks.some(c=>c.n===drinks[0].n)){
      mmHiddenTalk.get().id=21;
      state.mood='grin';
    }
  }
  state.history.unshift({
    round:state.round, rule:state.rule.name,
    plays:state.plays.join('、'),
    drinks:(!own.length ? '你未飲酒' : '你喝' + ownDrinks.map(cup => cup.n).join('、')) +
      '，貓貓喝' + drunk.map(cup => cup.n).join('、'),
    summary:state.notice
  });
  render();
}

function showVerdict() {
  state.phase = 'end';
  state.mood = {win:'tears',lose:'grin',draw:waterMood}[state.result];
  state.line = {
    win:'……居然輸給你了。再來一局？',
    lose:'哎呀，你已經喝不下了嗎？',
    draw:'這回，咱們一起醉倒了。'
  }[state.result];
}

function nextRound() {
  if (state.phase !== 'result' || overLimit() || panelMode) return;
  const mark = Math.floor(state.enemyDrinks / 3);
  if (mark <= state.ruleMark || isVenueRule(state.rule)) return beginRound();
  state.ruleMark = mark;
  state.pending = drawRule();
  state.phase = 'rule';
  mmHiddenTalk.get().spent=0;mmHiddenTalk.get().id=0;
  state.mood = 'stars';
  render();
}

function reroll() {
  if (state.phase !== 'rule' || panelMode || state.coins < 15 || isVenueRule(state.pending) || isVenueRule(state.rule)) return;
  state.coins -= 15;
  mmHiddenTalk.spend(15);
  state.pending = drawRule(state.pending);
  render();
}

function agree() {
  if (state.phase!=='rule' || !state.pending || panelMode) return;
  state.rule = state.pending;
  beginRound();
}


// mmSingleFrame: a sprite sheet is decoded offscreen, never displayed.
const mmFrames = new Map();
function mmLoadSheet(src) {
  let job = mmFrames.get(src);
  if (job) mmFrames.delete(src);
  else {
    job = new Promise((resolve,reject)=>{
      const img = new Image();
      img.decoding = 'async';
      img.onload = ()=>{
        Promise.resolve().then(()=>{
          if(typeof img.decode==='function') return img.decode();
        }).catch(()=>{}).then(()=>resolve(img));
      };
      img.onerror = ()=>reject(new Error('Portrait load failed'));
      img.src = src;
    });
    job.catch(()=>{ if(mmFrames.get(src)===job) mmFrames.delete(src); });
  }
  mmFrames.set(src,job);
  if(mmFrames.size>3) mmFrames.delete(mmFrames.keys().next().value);
  return job;
}
// Only the active venue is warmed, one sheet at a time.
let mmWarmState=null;
function mmWarmStage(){
  if(!state || mmWarmState===state || !$('cover').hidden || document.hidden) return;
  const match=state, costume=looks[match.stage];
  mmWarmState=match;
  const idle=fn=>typeof window.requestIdleCallback==='function'
    ?window.requestIdleCallback(fn,{timeout:700}):setTimeout(fn,120);
  const valid=()=>state===match && $('cover').hidden && !document.hidden;
  const urls=[costume.poses,match.stage===2?costume.closeups:strongPoses];
  const next=()=>{
    if(!valid()){
      if(mmWarmState===match) mmWarmState=null;
      return;
    }
    const src=urls.shift();
    if(src) mmLoadSheet(src).catch(()=>{}).then(()=>{
      if(urls.length) idle(next);
    });
  };
  idle(next);
}
function mmCrop(canvas,img,box) {
  const [x,y,w,h]=box || [0,0,img.naturalWidth,img.naturalHeight];
  if(canvas.width!==w) canvas.width=w;
  if(canvas.height!==h) canvas.height=h;
  const ctx=canvas.getContext('2d');
  if(!ctx || ctx.isContextLost?.()) throw new Error('Portrait canvas unavailable');
  ctx.clearRect(0,0,w,h);
  ctx.drawImage(img,x,y,w,h,0,0,w,h);
}
let mmTicket=0, mmLast='';
function pose(name, retry=0) {
  const actor=$('actor'), stage=state.stage, costume=looks[stage];
  const key=stage+'-'+name, frame=expressions[name];
  if(!retry && mmLast===key) return;
  mmLast=key;
  const ticket=++mmTicket;
  let src, box, desc, height, top;
  if(stage===2){
    const closeup=name==='strongDrink'||name==='kerchief';
    box=jadeFrames[name];
    src=closeup?costume.closeups:name==='standing'?costume.standing:costume.poses;
    desc='翡翠宮的貓貓，雙髻金飾、紅色眼尾與粉衣。' +
      (frame ? frame.alt : name==='strongDrink' ? '雙手捧著白瓷杯，眼底泛著水光，雙唇微微張開' :
       name==='kerchief' ? '垂眼微笑，拿著淺色手帕掩住嘴角' : '微微一笑');
    height=closeup?76.4:79;
    top=102-height;
  }else if(name==='strongDrink'){
    src=strongPoses;
    box=[(stage===0?382:1070)-256,0,512,1086];
    desc='貓貓兩頰泛紅，半瞇著水亮的眼睛，一手托腮，一手捧杯';
    height=88; top=24.3;
  }else if(frame){
    src=costume.poses;
    box=[frame.center-170,frame.row*512,340,512];
    desc=frame.alt;
    height=76.5; top=26.3;
  }else{
    src=costume.standing;
    desc=state.stage === 0 ? '綠衣貓貓' : '紅衣貓貓';
    height=142; top=25.7;
  }
  if(actor.dataset.stage!==String(stage)) {
    actor.style.visibility='hidden';
    actor.dataset.stage=stage;
  }
  mmLoadSheet(src).then(img=>{
    if(ticket!==mmTicket) return;
    let canvas=$('portrait');
    if(canvas.tagName!=='CANVAS'){
      canvas=document.createElement('canvas');
      canvas.id='portrait';
      canvas.setAttribute('role','img');
      canvas.addEventListener('contextrestored',mmRefreshFrame);
    }
    mmCrop(canvas,img,box);
    canvas.setAttribute('aria-label',desc);
    actor.className='mmSingleFrame';
    actor.style.cssText='height:'+height+'%;top:'+top+'%;';
    if(canvas.parentNode!==actor) actor.replaceChildren(canvas);
    actor.dataset.pose=key;
  }).catch(err=>{
    if(ticket!==mmTicket) return;
    mmFrames.delete(src);
    if(retry<1) setTimeout(()=>{if(ticket===mmTicket) pose(name,1);},120);
    else {
      mmLast='';
      console.warn('Portrait:',err);
      if(name!=='standing') pose('standing');
      else if(stage!==2){
        const still=new Image();
        still.id='portrait'; still.alt=desc; still.src=src;
        actor.className='mmSingleFrame';
        actor.style.cssText='height:142%;top:25.7%';
        actor.replaceChildren(still);
      }
    }
  });
}
function mmRefreshFrame(){
  if(state && mmLast) pose(mmLast.slice(mmLast.indexOf('-')+1),1);
}
window.addEventListener('pageshow',e=>{if(e.persisted) mmRefreshFrame();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden) mmRefreshFrame();});


function renderStatus() {
  const stage = stages[state.stage];
  $('stage').textContent = stage.name;
  $('stageInfo').setAttribute('aria-label', stage.name + '，第 ' + state.round + ' 回合，' + state.rule.name + '，點擊更換場地');
  $('round').textContent = '第 ' + state.round + ' 回合';
  $('rule').textContent = state.rule.name;
  if (isVenueRule(state.rule)) $('rule').title='場地專屬酒局，抽中後不可更換';
  else $('rule').removeAttribute('title');
  $('coins').textContent = state.coins;
  $('limit').textContent = stage.limit;
  $('enemyVal').textContent = state.enemy;
  $('playerVal').textContent = state.player;
  $('playerLimit').textContent = state.playerLimit;
  $('playerLimit').classList.toggle('lowered', state.playerLimit < initialLimit);
  $('playerBar').style.height = Math.min(100, 100 * state.player / state.playerLimit) + '%';
  $('enemyBar').style.height = Math.min(100, 100 * state.enemy / stage.limit) + '%';
  $('score').setAttribute('aria-label', '貓貓醉意 ' + state.enemy + '/' + stage.limit +
    '，你的醉意 ' + state.player + '/' + state.playerLimit + '，點擊查看成就列表');
}

function renderCups() {
  const active = state.hand[state.active];
  const targeting = active && cards[active].target && !cardBlock(active);
  const mirroring = targeting && active === 'mirror';
  const visibleSet = state.phase === 'preview' ? state.preview : state.cups;
  $('cups').replaceChildren();
  visibleSet.forEach((drink, index) => {
    const cup = document.createElement('button');
    cup.className = targeting ? 'cup target' : 'cup';
    const marked = mirroring && state.mirrorPicks.includes(index);
    cup.disabled = state.phase !== 'choose' || !!(active && !targeting) ||
      !!(mirroring && !marked && state.mirrorPicks.length === 2);
    if (mirroring) cup.setAttribute('aria-pressed', String(marked));
    const visible = state.phase !== 'choose' || state.revealed[index];
    const owner = state.owners[index];
    const value = valueOfDrink(drink);
    const label = '第 ' + (index + 1) + ' 杯';
    cup.setAttribute('aria-label', (cup.disabled ? '' : targeting ? '指定' : '選擇') + label +
      (visible ? ' ' + drink.n + ' 醉意' + amount(value) : ''));
    if (visible) {
      cup.innerHTML = '<span class="answer">' + drink.n + '<b class="' +
        (value < 0 ? 'fresh' : '') + '">' + amount(value) + '</b></span>';
    } else {
      cup.innerHTML = '<span class="query" style="--delay:-' + index * .53 + 's">?</span>';
    }
    if (owner || marked) {
      const tag = document.createElement('span');
      tag.className = 'owner' + (owner === '貓貓' ? ' them' : marked ? ' marked' : '');
      tag.textContent = marked ? '已選' : owner;
      cup.append(tag);
    }
    cup.onclick = () => chooseCup(index);
    $('cups').append(cup);
  });
}

function action(label, handler, alt = false, disabled = false) {
  const button = document.createElement('button');
  button.className = 'action' + (alt ? ' alt' : '');
  button.textContent = label;
  button.disabled = disabled;
  button.onclick = handler;
  $('actions').append(button);
}

function renderDialogue() {
  let speaker = '貓貓';
  let line = state.line;
  let note = state.notice;
  let mood = state.mood;
  $('actions').replaceChildren();
  const canRedrawHand = state.phase === 'preview' &&
    state.round === 1 && state.freeHand === true;
  $('actions').classList.toggle('mmOpeningHand', canRedrawHand);
  if (state.phase === 'preview') {
    if (canRedrawHand) action('免費換牌', changeOpeningHand, true);
    action(state.free ? '免費換酒' : '換酒 12 錢', changeGroup, true, !state.free && state.coins < 12);
    action('就用這組', lockGroup);
  } else if (state.phase === 'choose' && state.active !== null) {
    const key = state.hand[state.active];
    const card = cards[key];
    const reason = cardBlock(key);
    speaker = card.name;
    line = card.desc + '。';
    note = reason || (card.target ? '點桌上的一杯指定目標。' : '醉意門檻 ' + threshold(key) + '，使用後消耗此牌。');
    action(reason ? '知道了' : '取消', cancelCard, true);
    if (!reason && key === 'mirror') {
      const n = state.mirrorPicks.length;
      note = ['選兩杯後確認，才會消耗鏡子。','已選一杯，請再選另一杯。','再點已選的杯子可取消選取。'][n];
      action('一起喝', () => playCard(), false, n !== 2);
    } else if (!reason && !card.target) action('使用手牌', () => playCard());
    if (!reason && card.target) mood = 'shock';
  } else if (state.phase === 'choose') {
    if (state.urge && !note) note = '貓貓喝兩杯';
    if (!note && state.rule.id !== 'none') note = state.rule.desc;
  } else if (overLimit()) {
    const id = state.discardIndex;
    if (id === null) {
      action('選一張棄牌', () => openPanel('discard'));
      line = '手上有五張了。你要棄哪一張？';
    } else {
      const card = cards[state.hand[id]];
      speaker = card.name;
      line = card.desc + '。';
      note = '可改選其他牌。棄牌後進入下一回合。';
      action('取消', () => selectDiscard(id), true);
      action('棄掉此牌', confirmDiscard);
    }
  } else if (state.phase === 'result') {
    action('下一回合', nextRound);
  } else if (state.phase === 'lastSip') {
    action('揭曉勝負', () => {
      showVerdict();
      mmHiddenTalk.get().id=0;mmHiddenTalk.verdict();
      render();
    });
  } else if (state.phase === 'rule') {
    if(state.stage===2) mood='kerchief';
    line = '下一輪，改玩「' + state.pending.name + '」吧。';
    note = state.pending.desc + '。';
    if (isVenueRule(state.pending)) {
      note = state.pending.desc + '。 場地專屬酒局，抽中後不可更換。';
      action('規則已鎖定', reroll, true, true);
    } else action('換規則 15 錢', reroll, true, state.coins < 15);
    action('接受', agree);
  } else if (state.phase === 'end') {
    speaker = {win:'你贏了',lose:'貓貓勝',draw:'平手'}[state.result];
    if (state.stage < stages.length-1 && state.result === 'win') action(stages[state.stage+1].name, () => start(state.stage+1), true);
    else action('更換場地', () => openPanel('stages'), true);
    action('再來一局', () => start(state.stage));
  }
  $('speaker').textContent = speaker;
  const talkId=mmHiddenTalk.visible();
  $('copy').classList.toggle('mmAside',!!talkId);
  $('speech').dataset.aside=String(talkId); $('speech').classList.toggle('extraLine',talkId>10);
  if(talkId){
   if(state.phase==='rule')note=state.pending.name+'　'+state.pending.desc+(isVenueRule(state.pending)?'。 場地專屬酒局，抽中後不可更換。':'');
   if(state.phase==='choose'&&[5,8,9,11,12,18].includes(talkId))note=state.line;
   $('copy').scrollTop=0;
  }
  $('speech').textContent = talkId?mmHiddenTalk.text(talkId,document.documentElement.lang):speaker === '貓貓' ? '「' + line + '」' : line;
  $('detail').textContent = note;
  $('copy').classList.toggle('long', !!note);
  $('copy').classList.toggle('mmVenueRule', state.phase==='rule' && isVenueRule(state.pending));
  pose(mood);
}

function render() {
  renderStatus();
  renderCups();
  renderHand();
  renderDialogue();
  mmWarmStage();
  writeSlot(0);
}

// A single looping element follows the listener's preference, independent of scenes and saves.
function musicStatus(){
  const playing=musicEnabled && !audio.paused;
  const label=playing?'關閉配樂':'播放配樂';
  for(const b of document.querySelectorAll('[data-music]')){
    b.setAttribute('aria-pressed',String(playing));
    b.setAttribute('aria-label',label);
    b.title=label;
    if(b.id==='pauseMusic') b.querySelector('span').textContent=playing?'配樂開啟':'配樂關閉';
  }
}
let musicPageAway=false;
function playWhenAllowed(){
  if(document.hidden || musicPageAway) return;
  if(!musicEnabled || !audio.paused) return;
  audio.play().then(()=>{
    if(document.hidden || musicPageAway){
      audio.pause();
      return;
    }
    audioFailed=false;
    musicStatus();
  }).catch(err=>{
    // A denied autoplay request is retried on the first tap, without changing the preference.
    if(err.name==='AbortError'||!musicEnabled||!audio.paused) return;
    audioFailed=err.name!=='NotAllowedError';
    musicStatus();
  });
}
function toggleMusic(){
  musicEnabled=audio.paused || !musicEnabled;
  try{localStorage.setItem(musicKey,musicEnabled?'on':'off')}catch{}
  if(musicEnabled) playWhenAllowed();
  else audio.pause();
  musicStatus();
}
function startMusic(){
  audio.volume=.42;
  audio.onplaying=audio.onplay=()=>{
    if(document.hidden || musicPageAway) audio.pause();
    musicStatus();
  };
  audio.onpause=musicStatus;
  $('music').onclick=$('coverMusic').onclick=toggleMusic;
  const gesture=e=>{
    if(!e.target.closest?.('[data-music]')) playWhenAllowed();
  };
  document.addEventListener('click',gesture,true);
  document.addEventListener('pointerup',gesture,true);
  document.addEventListener('keydown',gesture,true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) audio.pause();
    else playWhenAllowed();
  });
  window.addEventListener('pagehide',()=>{
    musicPageAway=true;
    audio.pause();
  });
  window.addEventListener('pageshow',()=>{
    musicPageAway=false;
    playWhenAllowed();
  });
  window.addEventListener('focus',playWhenAllowed);
  musicStatus();
  playWhenAllowed();
}

// The automatic checkpoint and three manual slots are independent. Imported JSON is always
// validated and rule objects are rebound to this version's tables before entering play.
const saveKey='maomao.jade.1.';
const fileTag='maomao.jade';
let storageWarning=false;
let mmLastAuto=null;
window.addEventListener('storage',e=>{
  if(e.key===null || e.key===saveKey+0) mmLastAuto=null;
});
let messageTimer;
function flash(message) {
  $('message').textContent=message;
  $('message').hidden=false;
  clearTimeout(messageTimer);
  messageTimer=setTimeout(()=>$('message').hidden=true,3000);
}
function snapshot() {
  return {game:fileTag,version:1,time:Date.now(),music:musicEnabled,state};
}
function checked(payload) {
  const invalid=()=>{throw Error('無法讀取存檔')};
  if(!payload || payload.game!==fileTag || payload.version!==1 ||
     !Number.isSafeInteger(payload.time) || !Number.isFinite(new Date(payload.time).getTime())) invalid();
  const s=payload.state;
  const num=n=>Number.isSafeInteger(n)&&n>=0;
  const tx=t=>typeof t==='string'&&t.length<2048&&!/[<>]/.test(t);
  const cups=a=>Array.isArray(a)&&a.length===3&&a.every(d=>d&&drinks.some(x=>x.n===d.n)&&Number.isSafeInteger(d.v)&&Math.abs(d.v)<100000 &&
    (d.factor===undefined || [1,2,4,8,16].includes(d.factor) || (s.rule?.id==='venom'&&d.factor===32)));
  const rule=r=>rules.find(x=>x.id===r?.id&&(!isVenueRule(x)||x.venue===s?.stage));
  const phase=['choose','preview','result','rule','end','lastSip'];
  const active=Number.isInteger(s?.active);
  if(!s || !num(s.stage)||!stages[s.stage]||!phase.includes(s.phase)||
     ![s.round,s.enemy,s.enemyDrinks,s.player,s.playerLimit,s.ruleMark,s.coins].every(num)||
     s.round<1||s.playerLimit<1||s.playerLimit>initialLimit||
     !cups(s.cups)||!cups(s.preview)||!rule(s.rule)||
     ![null,'win','lose','draw'].includes(s.result) ||
     (['lastSip','end'].includes(s.phase)!==!!s.result)||
     (s.phase==='rule'&&(!rule(s.pending)||isVenueRule(rule(s.rule))))||
     !['standing','strongDrink',...Object.keys(expressions)].includes(s.mood)||
     ![s.free,s.urge,s.canPreview].every(v=>typeof v==='boolean')||
     !tx(s.line)||!tx(s.notice)||
     !Array.isArray(s.hand)||s.hand.length>(s.phase==='result'?handLimit+1:handLimit)||
     !s.hand.every(k=>typeof k==='string'&&Object.hasOwn(cards,k))||
     (s.active!==null&&(!active || !s.hand[s.active] || s.phase!=='choose'))||
     (s.discardIndex!==null&&(!num(s.discardIndex)||!s.hand[s.discardIndex]||s.hand.length!==5))||
     !Array.isArray(s.mirrorPicks)||s.mirrorPicks.length>2||!s.mirrorPicks.every(v=>[0,1,2].includes(v))||
     new Set(s.mirrorPicks).size!==s.mirrorPicks.length||
     !Array.isArray(s.owners)||s.owners.length>3||!s.owners.every(v=>[null,'你','貓貓'].includes(v))||
     !Array.isArray(s.revealed)||s.revealed.length>3||!s.revealed.every(v=>[null,true,false].includes(v))||
     !Array.isArray(s.plays)||!s.plays.every(tx)||!Array.isArray(s.history)||
     (s.phase==='result'&&s.history.length===0)||
     !s.history.every(h=>h&&num(h.round)&&[h.rule,h.plays,h.drinks,h.summary].every(tx))) invalid();
  // Older saves baked alcohol into the base. Recalculate only an unconsumed cup,
  // leaving completed rounds and their history intact.
  if (s.phase==='choose' && s.plays.includes(cards.alcohol.name)) {
    for (const cup of s.cups) {
      if (cup.factor!==undefined) continue;
      const base = drinks.find(d => d.n===cup.n).v;
      const factor = cup.v / base;
      if ([2,4,8,16].includes(factor)) {
        cup.v = base;
        cup.factor = factor;
      }
    }
    const last = s.line.match(/^你用了酒精，第 ([123]) 杯的基礎醉意加倍了。$/);
    if (last) s.line = '第 ' + last[1] + ' 杯的醉意翻倍了。';
  }
  // An older game may have saved before the optional first preview.
  // Preserve a locked table or any in-progress card selection exactly as saved.
  if(s.phase==='choose' && s.canPreview && s.active===null && !s.plays.length &&
      !s.mirrorPicks.length && !s.revealed.some(Boolean) && !s.owners.some(Boolean)){
    startPreview(s,s.preview);
  }
  s.canPreview=s.phase==='preview';
  s.freeHand=s.freeHand===true && s.round===1 && s.phase==='preview';
  // Migrate old draw verdicts without changing an unfinished final tasting.
  if(s.phase==='end' && s.result==='draw') s.mood=waterMood;
  // Normalize the old displayed names without changing the stable card ids.
  const names=t=>t.replaceAll('掉包',cards.exchange.name).replaceAll('勸酒',cards.urge.name).replaceAll('返魂藥',cards.rest.name);
  s.line=names(s.line);
  s.notice=names(s.notice);
  s.player = Math.min(99, s.player);
  s.enemy = Math.min(99, s.enemy);
  s.coins = Math.min(999, s.coins);
  s.plays=s.plays.map(names);
  s.history.forEach(h=>{
    h.plays=names(h.plays);h.summary=names(h.summary);
    if(typeof h.discard==='string') h.discard=names(h.discard);
  });
  s.rule=rule(s.rule);
  s.pending=rule(s.pending)||null;
  return payload;
}
function readSlot(id){
  try{const raw=localStorage.getItem(saveKey+id);return raw?checked(JSON.parse(raw)):null;}
  catch{return null;}
}
function writeSlot(id){
  if(!state) return false;
  try{
    const raw=JSON.stringify(snapshot());
    const signature=id===0?raw.replace(/"time":\d+,/,''):null;
    // Keep real gameplay checkpoints synchronous.
    if(id===0 && !storageWarning && mmLastAuto===signature) return true;
    localStorage.setItem(saveKey+id,raw);
    if(localStorage.getItem(saveKey+id)!==raw)throw Error();
    if(id===0) mmLastAuto=signature;
    storageWarning=false;
    return true;
  }catch{
    if(!storageWarning||id!==0) flash('瀏覽器無法儲存，請到「存檔」匯出備份。');
    storageWarning=true;
    return false;
  }
}
function restore(entry){
  if(!entry){flash('找不到可用的存檔。');return;}
  state=entry.state;
  mmBook.resume(entry);
  hideCover();
  closePanel();
  document.body.dataset.venue=stages[state.stage].venue;
  $('table').hidden=false;
  $('table').inert=false;
  $('table').setAttribute('aria-label',stages[state.stage].name);
  render();
  flash('已讀取 '+stages[state.stage].name+' · 第 '+state.round+' 回合');
}
function exportGame(){
  const data=state?snapshot():readSlot(0);
  if(!data)return;
  data.album=mmBook.book;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  link.download='酒詭-'+stages[data.state.stage].name+'-第'+data.state.round+'回合-'+Date.now()+'.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),45000);
}
function storagePanel(content){
  const hint=document.createElement('p');
  hint.className='note';
  hint.textContent=storageWarning?'目前無法寫入本機，請匯出備份。':'行動後自動存檔。更換裝置或遊戲檔前，請先匯出進度。';
  content.append(hint);
  const confirm=document.createElement('div');
  confirm.className='ask';
  confirm.hidden=true;
  content.append(confirm);
  function small(target,label,fn,accent=false){
    const b=document.createElement('button');
    b.textContent=label;
    b.className=accent?'action':'action alt';
    b.onclick=fn;
    target.append(b);
    return b;
  }
  function ask(title,fn){
    confirm.innerHTML='';
    const text=document.createElement('span');
    text.textContent=title;
    confirm.append(text);
    small(confirm,'取消',()=>{confirm.hidden=true});
    small(confirm,'確定',()=>{confirm.hidden=true;fn()},true);
    confirm.hidden=false;
    content.scrollTop=0;
  }
  for(let i=0;i<=3;i++){
    const data=readSlot(i), game=data?.state;
    const item=document.createElement('div');
    item.className='slot';
    const title=i?'存檔 '+i:'自動存檔';
    let info='';
    if(data){
      const d=new Date(data.time);
      info=stages[game.stage].name+' · 第 '+game.round+' 回合<br>'+d.toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
    }
    item.innerHTML='<div><b>'+title+'</b><div class="note">'+(info||'尚無紀錄')+'</div></div>';
    if(i && state){
      const save=()=>{ if(writeSlot(i)){storagePanelRefresh();flash('已儲存至「'+title+'」');} };
      small(item,data?'覆寫':'儲存',()=>data?ask('覆寫「'+title+'」？',save):save());
    }
    if(data) small(item,'讀取',()=>state?ask('讀取後會取代目前進度。',()=>restore(data)):restore(data),true);
    content.append(item);
  }
  function storagePanelRefresh(){content.replaceChildren();storagePanel(content)}
  const buttons=document.createElement('div');
  buttons.className='transfer';
  const input=document.createElement('input');
  input.type='file';
  input.accept='application/json,.json';
  input.hidden=true;
  input.onchange=async()=>{
    try{
      const file=input.files[0];
      if(!file)return;
      if(file.size>2000000)throw Error();
      const data=checked(JSON.parse(await file.text()));
      ask('匯入'+stages[data.state.stage].name+'第 '+data.state.round+' 回合並取代目前進度？',()=>restore(data));
    }catch{flash('檔案無法讀取，請選擇本遊戲匯出的 JSON。')}
    finally{input.value=''}
  };
  buttons.append(input);
  small(buttons,'匯出進度',exportGame,true).disabled=!(state||readSlot(0));
  small(buttons,'匯入存檔',()=>input.click());
  content.append(buttons);
}
function fullElement(){return document.fullscreenElement||document.webkitFullscreenElement}
function updateFull(){
  const active=!!fullElement()||document.body.classList.contains('inPage');
  document.body.classList.toggle('expanded',active);
  for(const btn of document.querySelectorAll('.fullToggle')){
    const text=active?'退出全螢幕':'全螢幕';
    btn.innerHTML=icon(active?'shrink':'expand')+(btn.id==='coverFull'?'':'<span>'+text+'</span>');
    btn.ariaLabel=text;
    btn.setAttribute('aria-pressed',String(active));
  }
}
async function toggleFull(){
  const root=document.documentElement;
  if(fullElement()){
    const exit=document.exitFullscreen || document.webkitExitFullscreen;
    try{await exit.call(document);}catch{flash('可使用系統返回鍵離開全螢幕。')}
  } else if(document.body.classList.contains('inPage'))document.body.classList.remove('inPage');
  else {
    const enter=root.requestFullscreen||root.webkitRequestFullscreen;
    try{
      if(!enter)throw Error();
      await enter.call(root,{navigationUI:'hide'});
    }catch{
      document.body.classList.add('inPage');
      flash('瀏覽器不支援全螢幕，已調整為頁面滿版。');
    }
  }
  updateFull();
}
document.addEventListener('fullscreenchange',updateFull);
document.addEventListener('webkitfullscreenchange',updateFull);
$('coverFull').onclick=toggleFull;
$('coverSave').onclick=()=>openPanel('saves');
updateFull();

// Panels share a single focus trap. Opening a guide while paused preserves the previous screen.
let backToPause = false;
function showCover() {
  $('message').hidden=true;
  closePanel();
  $('cover').hidden = false;
  $('table').inert = true;
  const resumable = !!state || !!readSlot(0);
  $('resumeGame').hidden = !resumable;
  $('newGame').textContent = resumable ? '另開新局' : '開始遊戲';
  document.body.classList.add('front');
  document.title = '藥師少女的酒詭';
  if(resumable) $('resumeGame').focus({preventScroll:true});
}
function hideCover() {
  $('cover').hidden = true;
  document.body.classList.remove('front');
  $('table').inert = !!panelMode;
  if(state) document.title = '藥師少女的酒詭｜' + stages[state.stage].name;
}
function closePanel() {
  if (!panelMode) return;
  $('veil').hidden = true;
  $('cover').inert = false;
  $('table').inert = !$('cover').hidden;
  panelMode = '';
  backToPause = false;
  if(focusBeforePanel && focusBeforePanel.isConnected) focusBeforePanel.focus({preventScroll:true});
}
function backPanel(){
  if (backToPause) openPanel('pause');
  else closePanel();
}
function icon(id){
  return '<svg aria-hidden="true" class="tool" viewBox="0 0 24 24"><use href="#i-'+id+'"/></svg>';
}
function medallion(index) {
  const face=document.createElement('span');
  face.className='profile look'+index;
  const portrait = new Image();
  if(index===2){
    const tile=document.createElement('canvas');
    tile.setAttribute('aria-hidden','true');
    face.append(tile);
    mmLoadSheet(looks[2].standing).then(img=>mmCrop(tile,img,jadeFrames.standing))
      .catch(()=>{portrait.src=looks[2].standing;portrait.alt='';tile.replaceWith(portrait);});
    return face;
  }
  portrait.src = looks[index].standing;
  portrait.alt = '';
  face.append(portrait);
  return face;
}
function openPanel(mode) {
  if (!state && mode !== 'stages' && mode !== 'saves' && mode !== 'record') return;
  if (!panelMode) focusBeforePanel = document.activeElement;
  backToPause = panelMode === 'pause' && mode !== 'pause';
  panelMode = mode;
  $('table').inert = $('cover').inert = true;
  $('veil').hidden = false;
  const panel = $('panel');
  panel.dataset.mode = mode;
  panel.classList.toggle('maPanel',mode==='record');
  const stage = state && stages[state.stage];
  const titles = {saves:'存檔與讀檔',pause:'暫停酒局',stages:'選擇場地',help:'酒局規則',record:'成就列表',book:'酒局把戲',discard:'選一張棄牌'};
  panel.replaceChildren();
  const header = document.createElement('header');
  header.innerHTML='<h2 id="panelTitle">'+titles[mode]+'</h2>';
  const exit=document.createElement('button');
  exit.className='exit';
  exit.innerHTML=icon('close');
  exit.ariaLabel='關閉';
  exit.onclick=backPanel;
  panel.append(exit);
  const content = document.createElement('div');
  content.className = 'info';
  const options = document.createElement('div');
  options.className = 'options';
  function add(label, handler, type='mainAction', symbol) {
    const button=document.createElement('button');
    button.className=type;
    button.innerHTML=(symbol?icon(symbol):'')+'<span>'+label+'</span>';
    button.onclick=handler;
    options.append(button);
    return button;
  }
  if (mode==='pause'){
    header.prepend(medallion(state.stage));
    header.insertAdjacentHTML('beforeend','<p>'+stage.name+'　·　第 '+state.round+' 回合</p>');
    content.innerHTML='<div class="tally"><span>貓貓 <b>'+state.enemy+'</b> / '+stage.limit+'</span><em>'+state.rule.name+'</em><span>你 <b>'+state.player+'</b> / '+state.playerLimit+'</span></div>';
    if(audioFailed) content.innerHTML+='<p class="note">配樂暫時無法播放，點下方音符可重試。</p>';
    add('繼續遊戲',closePanel,'mainAction','play');
    add('酒局規則',()=>openPanel('help'),'menuItem','rules');
    add('酒局把戲',()=>openPanel('book'),'menuItem','deck');
    const maBtn=add('成就列表',()=>openPanel('record'),'menuItem maEntry');maBtn.insertAdjacentHTML('afterbegin','<svg class="tool" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="9" r="6.6"/><path d="M8 14 6 22l6-3 6 3-2-8M12 5.8 13 8l2.3 1-2.3 1-1 2.2-1-2.2-2.3-1L11 8Z"/></svg>');
    add('更換場地',()=>openPanel('stages'),'menuItem','stage');
    add('存檔與讀檔',()=>openPanel('saves'),'menuItem','save');
    add('回到標題畫面',showCover,'menuItem','home');
    const sound = add('',toggleMusic,'subtle','note');
    sound.id='pauseMusic';
    sound.dataset.music='';
    add('全螢幕',toggleFull,'subtle fullToggle','expand');
  } else if(mode==='saves'){
    storagePanel(content);
  } else if(mode==='stages'){
    content.innerHTML='<p class="note">'+((state || readSlot(0)) ? '開新局會更新自動存檔，手動存檔會保留。' : '你的醉意上限為 20，貓貓先醉就算你贏。')+'</p>';
    stages.forEach((item,i)=>{
      const button=document.createElement('button');
      button.className='stageChoice scene'+i;
      button.innerHTML='<span><strong>'+item.name+'</strong><small>'+item.level+'　貓貓醉意上限 '+item.limit+'</small></span>'+icon('next');
      button.prepend(medallion(i));
      button.onclick=()=>start(i);
      options.append(button);
    });
  } else if (mode==='help'){
    content.innerHTML='<h3>三杯盲選</h3><p>你和貓貓各選一杯。貓貓先達醉意上限就算你贏，你先達上限就輸，同回合達上限算平手。</p>'+
      '<p>你的上限為 '+state.playerLimit+'，貓貓的上限為 '+stage.limit+'。點醉意表可查看成就列表。</p>'+
      '<div class="wine">'+drinks.map(d=>'<span>'+d.n+'<b>'+amount(d.v)+'</b></span>').join('')+'</div>'+
      '<h3>選杯與出牌</h3><p>每回合開始時自動顯示三杯的酒種與醉意。第一次換酒免費，之後每次 12 錢。點「就用這組」打亂順序後，就能出牌或選杯。</p>'+
      '<p>開局隨機抽三張牌，至少一張解咒。第一回合選定酒組前可免費重抽全部手牌一次。每回合結束抽一張，最多保留四張。若抽到第五張，你可以看過新牌再決定棄哪張。</p>'+
      '<p>點「酒局把戲」可查閱效果和抽牌機率。出牌需要醉意達到門檻，門檻不扣醉意，同一回合可用多張。</p>'+
      '<p>酒精會將當前醉意值翻倍，包含酒局加成。例如濃酒之局的燒酎為 +10，使用酒精後變成 +20。</p>'+
      '<p>回魂藥一次減 5 點醉意，最低為 0。本局上限同時減 1，新局恢復為 20。</p>'+
      '<p>使用酒壺後，無論成敗都會耗牌。若成功，貓貓要喝兩杯，該回合無法再用鏡子。喝兩杯時先算合計，再判定勝負。</p>'+
      '<h3>更換規則</h3><p>貓貓每喝完三杯，就提出新規則，可花 15 錢重抽。新規則持續到下次更換。</p>'+'<p>每次抽取新規則有 5% 機率出現場地專屬酒局，抽中後持續至本局結束，不可更換。換酒仍遵循該規則，出牌不受限制。</p>'+rules.filter(isVenueRule).map(r=>'<p><b>'+stages[r.venue].name+' · '+r.name+'</b>：'+r.desc+'。</p>').join('');
  } else if (mode==='book' || mode==='discard') {
    const discard = mode==='discard';
    content.innerHTML=discard?'<p class="note">最多留四張。選牌後回桌確認，才能棄牌。</p>':
      '<p class="note">醉意 '+state.player+' / '+state.playerLimit+'　達到門檻即可出牌。<br>開局抽三張，至少一張解咒。第一回合可免費換牌一次。之後依下列機率抽牌。</p>';
    const entries=discard?state.hand:pool;
    entries.forEach((key,index)=>{
      const card=cards[key];
      const row = document.createElement(discard?'button':'div');
      row.className='cardInfo';
      row.innerHTML='<div><b>'+card.name+'</b>　<em>門檻 '+threshold(key)+'</em><span class="rate">'+(discard?(index===4?'新牌':'第 '+(index+1)+' 張'):(card.weight+'%'))+'</span><div class="note">'+card.desc+'</div></div>';
      row.prepend(cardImage(card));

      if(key==='straw'){
        row.classList.add('mmStrawRow');

        if(!discard&&!strawReady()){
          const rate=row.querySelector('.rate');

          if(rate){
            rate.classList.add('mmStrawLock');

            const labels={
              en:'Locked',
              ja:'未解放',
              vi:'Chưa mở khóa',
              ko:'잠김'
            };

            const label=labels[
              document.documentElement.lang
            ]||'尚未解鎖';

            rate.setAttribute('role','img');
            rate.setAttribute('aria-label',label);
            rate.setAttribute('title',label);

            rate.innerHTML=`
            <svg viewBox="0 0 32 32"
                 xmlns="http://www.w3.org/2000/svg"
                 aria-hidden="true">
              <defs>
                <linearGradient id="mmLockGold"
                  x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#96601f"/>
                  <stop offset="35%" stop-color="#e3bc62"/>
                  <stop offset="65%" stop-color="#b88636"/>
                  <stop offset="100%" stop-color="#80501d"/>
                </linearGradient>
              </defs>

              <path d="M9 14V10
                       A7 7 0 0 1 23 10V14"
                    fill="none"
                    stroke="#83521f"
                    stroke-width="3"
                    stroke-linecap="round"/>

              <path d="M9 14V10
                       A7 7 0 0 1 23 10V14"
                    fill="none"
                    stroke="url(#mmLockGold)"
                    stroke-width="2"
                    stroke-linecap="round"/>

              <rect x="5" y="13"
                    width="22" height="16"
                    rx="3"
                    fill="none"
                    stroke="url(#mmLockGold)"
                    stroke-width="2.4"/>

              <path d="M8 16H24M8 26H24"
                    stroke="#d6ad59"
                    stroke-width=".8"
                    fill="none"/>

              <circle cx="16" cy="20"
                      r="2.2"
                      fill="#986423"/>

              <path d="M16 21V24"
                    stroke="#986423"
                    stroke-width="2"
                    stroke-linecap="round"/>
            </svg>`;
          }
        }
      }

      if (discard) row.onclick=()=>{closePanel();selectDiscard(index)};
      content.append(row);
    });
  } else if(mode==='record'){
    mmBook.renderBook(header,content,options);
    exit.ariaLabel=document.documentElement.lang==='ko'?'닫기':document.documentElement.lang==='vi'?'Đóng':document.documentElement.lang==='ja'?'閉じる':document.documentElement.lang==='en'?'Close':'關閉';
  }
  if(mode!=='pause' && mode!=='record') add(backToPause?'返回選單':$('cover').hidden?'回到酒桌':'回到標題畫面',backPanel,mode==='stages'?'subtle':'mainAction',mode==='stages'?'back':'');
  panel.append(header,content,options);
  if(mode==='pause') musicStatus();
  updateFull();
  panel.scrollTop = 0;
  panel.focus({preventScroll:true});
}

$('stageInfo').onclick = () => openPanel('stages');
$('maCover').onclick=()=>openPanel('record');
$('score').onclick = () => openPanel('record');
$('cardBook').onclick = () => openPanel('book');
$('handHint').onclick = () => openPanel(overLimit() ? 'discard' : 'book');
$('pause').onclick = () => openPanel('pause');
$('veil').onclick = event => { if (event.target === $('veil')) backPanel(); };
$('newGame').onclick = () => openPanel('stages');
$('resumeGame').onclick = () => state ? hideCover() : restore(readSlot(0));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (panelMode) backPanel();
  else if (!$('cover').hidden) {
    if (state) hideCover();
  } else if (overLimit() && state.discardIndex !== null) selectDiscard(state.discardIndex);
  else if (state.active !== null) cancelCard();
  else openPanel('pause');
});

startMusic();
showCover();

