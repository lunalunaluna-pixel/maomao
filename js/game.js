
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
  { name:'造紙村', venue:'village', level:'普通', limit:34, skill:.58 },
  { name:'翡翠宮', venue:'palace', level:'困難', limit:40, skill:.68 }
];
const drinks = [
  { n:'清水', v:-3 }, { n:'濁酒', v:1 }, { n:'米酒', v:3 },
  { n:'清酒', v:5 }, { n:'燒酎', v:8 }
];
const initialLimit = 20;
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
// The three opening cards stay fixed. Each later draw is independent.

/* mmStrawV1 */

let strawReady=()=>false;

cards.exchange.weight=15;
cards.alcohol.weight=20;

Object.defineProperty(cards.mirror,'weight',{
  configurable:true,
  enumerable:true,
  get(){return strawReady()?17:18}
});

cards.straw={
  name:'麥稈',
  min:10,
  target:false,
  blankLabel:true,
  image:'url("assets/image/0fb18ad8d74b1bb7f350.svg")',
  get weight(){return strawReady()?1:0},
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
const rules = [
  { id:'none', name:'平常酒局', desc:'照酒杯的醉意值結算' },
  { id:'strong', name:'濃酒之局', desc:'每杯正醉意再加 2' },
  { id:'double', name:'雙倍之局', desc:'正醉意加倍' },
  { id:'fee', name:'銀錢之局', desc:'結算時銀錢獎勵加倍' },
  { id:'fog', name:'迷霧之局', desc:'所有手牌的門檻提高 2 點' },
  { id:'rest', name:'回甘之局', desc:'清水降低的醉意加倍' }
];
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
  const weak = drinks.slice(0, 3);
  const strong = drinks.slice(3);
  const draw = Math.random();
  const groups = draw < .05 ? [weak,weak,weak] : draw < .5 ? [strong,weak,weak] :
    draw < .95 ? [strong,strong,weak] : [strong,strong,strong];
  return groups.map(group => ({...random(group)}));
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

function threshold(key) {
  return cards[key].min + (state.rule.id === 'fog' ? 2 : 0);
}

const mmBook=(()=>{
const data=[["藥屋的女兒", "The Apothecary’s Daughter", "薬屋の娘", "用解咒發現燒酎 30 次。", "Reveal Shochu 30 times with Lift Curse.", "呪い解きで蒸留酒を30回見つける。", "貓貓從小跟著羅門辨藥。", "Luomen taught Maomao to identify medicines.", "猫猫は幼い頃から羅門に薬を教わった。"], ["這是毒啊！", "It’s Poison!", "これ、毒です！", "用解咒發現燒酎 50 次。", "Reveal Shochu 50 times with Lift Curse.", "呪い解きで蒸留酒を50回見つける。", "園遊會上，嚐到毒的侍女竟笑了。", "The taster smiled at the poisoned soup.", "園遊会で毒を口にした侍女は笑っていた。"], ["銀製的器皿", "Silver Tableware", "銀の器", "翡翠宮單局用解咒至少3次，不喝燒酎並獲勝。", "Win at Jade Pavilion using Lift Curse at least 3 times without drinking Shochu.", "翡翠宮で呪い解きを3回以上使い、蒸留酒を飲まずに勝つ。", "後宮的銀器也藏著線索。", "Even the silver dishes held clues.", "後宮の銀器にも手がかりが残る。"], ["試毒侍女", "The Food Taster", "毒見役", "翡翠宮單局親自喝下至少兩杯經解咒確認的燒酎並獲勝。", "Win at Jade Pavilion after drinking two or more Shochu you inspected.", "翡翠宮で呪い解きで確かめた蒸留酒を二杯以上飲んで勝つ。", "玉葉妃用膳前，總有人先嚐一口。", "Someone tastes Gyokuyou’s meals before she does.", "玉葉妃の食事には毒見役がいる。"], ["梨花的康復", "Lihua’s Recovery", "梨花妃の快復", "在醉意大於 0 時喝下清水，累計 50 杯。", "Drink 50 cups of Water while tipsy.", "酔いがある時に水を計50杯飲む。", "照顧梨花時，貓貓不時餵她喝茶。", "Maomao kept offering Lihua tea as she recovered.", "猫猫は梨花妃に何度も茶を飲ませた。"], ["園遊會的三支髮簪", "Three Hairpins", "園遊会の三本の簪", "同一局累計取得3張髮簪。", "Draw 3 Hairpins in one match.", "一局で簪を計3枚引く。", "三支髮簪，最後都別在腰帶上。", "Maomao tucked all three into her sash.", "三本とも帯に挿すことにした。"], ["李白的髮簪", "Lihaku’s Hairpin", "李白の簪", "翡翠宮最後一回合用髮簪獲勝，下一局前往綠青館。", "Win the final turn at Jade Pavilion with a Hairpin. Start the next match at Verdigris House.", "翡翠宮で最後の手に簪を使って勝ち、次に緑青館で始める。", "李白幫貓貓爭取到返鄉的機會。", "Lihaku helped Maomao visit home.", "李白の助けで猫猫は里帰りした。"], ["小蘭的耳語", "Xiaolan’s Whisper", "小蘭の耳打ち", "翡翠宮同回合先用解咒再用髮簪，累計 5 回。", "At Jade Pavilion, use Lift Curse then Hairpin on the same turn five times.", "翡翠宮で同じ手番に呪い解きの後で簪を使う。計5回。", "髮簪還有另一種用途，小蘭知道。", "Xiaolan knew another use for a hairpin.", "簪の使い道を教えたのは小蘭。"], ["月光仙子", "The Moon Fairy", "月の精", "翡翠宮用鏡子喝兩杯同種的酒，留下燒酎給貓貓，累計 3 回。", "At Jade Pavilion use Mirror to drink matching alcoholic drinks, leaving Shochu to Maomao. Do this three times.", "翡翠宮で鏡を使い、同じ酒を二杯飲んで猫猫に蒸留酒を残す。計3回。", "異國的使節想再見月下的仙子。", "The envoys wished to see the moon fairy again.", "特使たちの願いは月の精との再会。"], ["母親的銅鏡", "Mother’s Bronze Mirror", "母の銅鏡", "在翡翠宮使用鏡子喝下兩杯清水，留下酒給貓貓。", "At Jade Pavilion use Mirror to drink two Waters and leave any alcoholic drink for Maomao.", "翡翠宮で鏡を使い、水を二杯飲んで猫猫に酒を残す。", "里樹在母親的遺物裡見到了熟悉的面容。", "Lishu saw a familiar face in her mother’s keepsake.", "母の形見に懐かしい顔が映る。"], ["風明之蜜", "Fengming’s Honey", "風明の蜂蜜", "用蜜／毒將清水變成燒酎，讓貓貓喝下 10 杯。", "Use Honey / Poison to turn Water into Shochu for Maomao to drink. Ten cups total.", "蜜か毒かで水を蒸留酒に変え、猫猫に計10杯飲ませる。", "風明的娘家以養蜂為業。", "Fengming came from a family of beekeepers.", "風明の実家は養蜂を営んでいた。"], ["里樹的忌口", "Lishu’s Forbidden Bite", "里樹の苦手なもの", "用蜜／毒將燒酎變成清水，自己喝下 10 杯。", "Turn Shochu into Water with Honey / Poison and drink it ten times.", "蜜か毒かで蒸留酒を水に変え、自分で計10杯飲む。", "里樹不吃某些食物，自有她的原因。", "Lishu had a reason to avoid certain foods.", "里樹が口にできない物には理由がある。"], ["阿多的酒壺", "Ah-Duo’s Flask", "阿多の瓢箪", "翡翠宮用酒壺成功，雙方都喝到濁酒，累計3回。", "At Jade Pavilion succeed with Wine Flask and both drink Nigori. Do this 3 times.", "翡翠宮で酒瓶を成功させ、二人とも濁り酒を飲む。計3回。", "城牆上，阿多與貓貓共飲。", "Ah-Duo and Maomao shared a drink on the wall.", "外壁の上で阿多と猫猫が酌み交わす。"], ["翠苓的假死", "Suirei’s Ruse", "翠苓の仮死", "距上限僅1點時使用回魂藥並獲勝，累計3局。", "Win 3 matches after using Resurrection Medicine one point below your limit.", "上限まであと1で蘇りの薬を使って勝つ。計3勝。", "翠苓曾以假死脫身。", "Suirei escaped by feigning death.", "翠苓は死を装って逃れた。"], ["樓蘭的髮簪", "Loulan’s Hairpin", "楼蘭の簪", "距上限僅 1 點時使用髮簪，並贏得該局。", "Use Hairpin one point below your limit, then win the match.", "上限まであと1の時に簪を使い、その勝負に勝つ。", "一支髮簪在危急時刻護住了樓蘭。", "A hairpin saved Loulan in her hour of need.", "一本の簪が楼蘭を守った。"], ["深綠的創傷", "Shenlü’s Scars", "深緑の傷跡", "翡翠宮對同一杯酒連用兩次酒精，自己喝下並在該回合落敗。", "At Jade Pavilion play Alcohol twice in succession on one drink, drink it and lose that turn.", "翡翠宮で同じ酒に続けて二度酒精を使い、自分で飲んでその手に負ける。", "廊下盡頭，殘留著酒精的氣味。", "The scent of alcohol lingered at the end of the hall.", "廊下の先に酒精の匂いが残る。"], ["杏的妒忌", "Shin’s Envy", "杏の嫉妬", "翡翠宮解咒確認清水，用蜜／毒變成燒酎，加酒精再讓貓貓喝下。", "At Jade Pavilion reveal Water with Lift Curse, turn it into Shochu with Honey / Poison, add Alcohol and have Maomao drink it.", "翡翠宮で呪い解きで水を確認し、蜜か毒かで蒸留酒に変え、酒精を加えて猫猫に飲ませる。", "杏始終放不下與梨花的境遇之別。", "Shin resented how differently life had treated Lihua.", "杏は梨花との境遇の違いを恨んだ。"], ["十年份的白米", "Ten Years of Rice", "十年分の米", "在造紙村累計賺取 4,800 銀錢。", "Earn 4,800 coins in total at The Paper Village.", "紙の村で銀貨を計4,800枚稼ぐ。", "貓貓把賭金換成了供應綠青館的米。", "Maomao traded her winnings for rice for Verdigris House.", "猫猫は賭けの取り分を緑青館の米に替えた。"], ["私釀的秘密", "The Secret Brewery", "密造酒の秘密", "造紙村同回合用解咒分別發現濁酒和燒酎，並贏得該局。", "Reveal both Nigori and Shochu on one turn in The Paper Village, then win the match.", "紙の村で同じ手番に呪い解きで濁り酒と蒸留酒を見つけ、その勝負に勝つ。", "地主偏偏不喝當地的濁酒。", "Why did the landlord avoid the local brew?", "地主はなぜ地元の濁り酒を飲まないのか。"], ["消毒酒精", "Disinfectant", "消毒用の酒精", "造紙村讓貓貓喝下醉意值至少 32 的燒酎，在該回合獲勝。", "In The Paper Village win the turn Maomao drinks Shochu worth 32 or more.", "紙の村で猫猫が酔い32以上の蒸留酒を飲んだ手に勝つ。", "地主把小瓶裡剩下的酒精全倒進杯中。", "The landlord emptied the little bottle into his cup.", "地主は小瓶の残りを全部入れた。"], ["地主的賭局", "The Landlord’s Wager", "地主との賭け", "在造紙村以至少 300 銀錢獲勝。", "Win at The Paper Village with at least 300 coins.", "紙の村で銀貨300枚以上を持って勝つ。", "貓貓起初開價銀三百枚。", "Maomao’s opening price was three hundred silver coins.", "猫猫の言い値は銀三百枚。"], ["五十年的房租", "Fifty Years’ Rent", "五十年分の家賃", "綠青館累計獲勝 50 局。", "Win 50 matches at Verdigris House.", "緑青館で計50勝する。", "貓貓盤算這筆人情能抵多少房租。", "How much rent would that favor cover?", "この貸しで何年分の店賃が浮くやら。"], ["梅梅的成全", "Meimei Steps Aside", "梅梅の計らい", "綠青館用鏡子喝兩杯燒酎，貓貓喝清水並在當回合獲勝。", "At Verdigris House use Mirror to drink two Shochu. Maomao must drink Water and win that turn.", "緑青館で鏡を使い蒸留酒を二杯飲む。猫猫が水を飲み、その手で猫猫が勝つ。", "梅梅推開門，歌聲傳了出來。", "Meimei opened the door and a song drifted out.", "梅梅が扉を開けると歌声が聞こえた。"], ["盞中藏機", "A Trick in Each Cup", "盃の仕掛け", "同一回合以蜜／毒或酒精分別改動三杯。", "Use Honey / Poison or Alcohol on each of the three cups in one turn.", "同じ手番に蜜か毒か、または酒精で三杯すべてに手を加える。", "五盞酒裡，三盞另有玄機。", "Of five cups, three held a secret.", "五つの盃のうち三つに仕掛けがあった。"], ["酢醬草", "Wood Sorrel", "片喰", "綠青館回合開始時醉意不超過5，僅喝一杯便落敗。", "At Verdigris House start a turn at 5 or less and lose it after one cup.", "緑青館で手番開始時の酔いが5以下の時、一杯で負ける。", "羅漢擅長算棋，偏偏不勝酒力。", "Lakan could read a board but could not hold his liquor.", "盤上では強い羅漢も酒には弱い。"], ["鳳仙花開", "Balsam in Bloom", "鳳仙花咲く頃", "在綠青館讓貓貓先喝下兩杯燒酎，自己隨後喝下正中央的燒酎並落敗。", "At Verdigris House let Maomao drink two Shochu first. Later lose by drinking the center Shochu.", "緑青館で猫猫が先に蒸留酒を二杯飲んだ後、自分が中央の蒸留酒を飲んで負ける。", "羅漢選中了中間的那一盞。", "Lakan reached for the middle cup.", "羅漢が取ったのは真ん中の盃。"], ["大…青蛙？", "A Big… Frog?", "大きな…蛙？", "酒壺成功，讓貓貓喝下兩杯合計至少 32 點的燒酎，當回合獲勝。", "Succeed with Wine Flask. Win that turn as Maomao drinks two Shochu totaling at least 32.", "酒瓶を成功させ、猫猫に合計32以上の蒸留酒を二杯飲ませてその手で勝つ。", "洞裡的那場誤會，貓貓只想帶過。", "Maomao would rather forget that moment in the cave.", "洞窟での一件は蛙ということにしておこう。"], ["藍色玫瑰", "Blue Roses", "青い薔薇", "同回合用兩張蜜／毒將兩杯清水變成燒酎，讓貓貓喝下其中至少一杯。", "In one turn turn two Waters into Shochu with Honey / Poison and have Maomao drink at least one.", "同じ手番に蜜か毒かで水二杯を蒸留酒に変え、猫猫に一杯以上飲ませる。", "為了園遊會，貓貓讓白花染上了藍色。", "Maomao tinted white roses blue for the garden party.", "園遊会のために猫猫は白い薔薇を青く染めた。"], ["響迂的記憶", "Chou-u’s Memories", "趙迂の記憶", "單局第二次使用回魂藥時醉意歸零，此後不用解咒並獲勝。", "Reach zero on your second Resurrection Medicine and win without using Lift Curse again.", "二度目の蘇りの薬で酔いを0にし、以後呪い解きを使わずに勝つ。", "醒來之後，過去的事卻想不起來了。", "He awoke without his memories.", "目覚めた時、かつての記憶は失われていた。"], ["老鴇的算盤", "The Madam’s Abacus", "やり手婆の算盤", "在綠青館獲勝，且最後一回合發放銀錢前持有 0 銀錢。", "Win at Verdigris House with no coins before the final payout.", "緑青館で最後の報酬を受け取る直前に銀貨0枚で勝つ。", "老鴇連最後一文也記得清清楚楚。", "The madam keeps track of every last coin.", "やり手婆は一文たりとも忘れない。"]];
const key='maomao.achievements.v1', goal={1:30,2:50,5:50,6:3,8:5,9:3,11:10,12:10,13:3,14:3,18:4800,22:50,24:3};

Object.assign(goal,{
 6:1,
 8:5,
 9:1,
 22:50,
 24:5
});

function retired(){}

const target=i=>goal[i]||1;
const maVi={
 "成就列表": "Thành tựu",
 "已解鎖": "Đã mở",
 "成就達成": "Đã mở thành tựu",
 "上一章": "Chương trước",
 "下一章": "Chương sau",
 "秘聞提示": "Gợi ý",
 "取得條件": "Cách mở",
 "典故": "Điển tích",
 "暫時無法儲存，請匯出進度。": "Chưa thể lưu. Hãy xuất tiến độ.",
 "返回列表": "Về danh sách",
 "返回選單": "Về menu",
 "返回": "Quay lại",
 "後宮逸聞": "Giai thoại hậu cung",
 "後宮秘聞": "Bí mật hậu cung",
 "奇藥異聞": "Chuyện kỳ dược",
 "造紙村與花街": "Làng Giấy",
 "造紙村": "Làng Giấy",
 "綠青館": "Lục Thanh Quán",
 "翡翠宮": "Cung Phỉ Thúy",
 "藥屋的女兒": "Con gái nhà thuốc",
 "用解咒發現燒酎 30 次。": "Dùng Giải chú tìm ra Shōchū 30 lần.",
 "貓貓從小跟著羅門辨藥。": "Từ nhỏ, Miêu Miêu đã theo La Môn học cách nhận biết dược liệu.",
 "這是毒啊！": "Đây là độc!",
 "用解咒發現燒酎 50 次。": "Dùng Giải chú tìm ra Shōchū 50 lần.",
 "園遊會上，嚐到毒的侍女竟笑了。": "Trong buổi du viên, cô hầu nếm phải độc lại mỉm cười.",
 "銀製的器皿": "Đồ bạc",
 "翡翠宮單局用解咒至少3次，不喝燒酎並獲勝。": "Thắng một ván ở Cung Phỉ Thúy, dùng Giải chú ít nhất 3 lần và không uống Shōchū.",
 "後宮的銀器也藏著線索。": "Đồ bạc trong hậu cung cũng ẩn chứa manh mối.",
 "試毒侍女": "Thị nữ thử độc",
 "翡翠宮單局親自喝下至少兩杯經解咒確認的燒酎並獲勝。": "Thắng một ván ở Cung Phỉ Thúy sau khi tự uống ít nhất hai chén Shōchū đã xác định bằng Giải chú.",
 "玉葉妃用膳前，總有人先嚐一口。": "Trước mỗi bữa của Ngọc Diệp phi, luôn có người nếm trước một miếng.",
 "梨花的康復": "Lê Hoa bình phục",
 "在醉意大於 0 時喝下清水，累計 50 杯。": "Uống tổng cộng 50 chén nước khi độ say lớn hơn 0.",
 "照顧梨花時，貓貓不時餵她喝茶。": "Khi chăm sóc Lê Hoa, Miêu Miêu thường cho nàng uống trà.",
 "園遊會的三支髮簪": "Ba chiếc trâm hội xuân",
 "同一局累計取得3張髮簪。": "Nhận tổng cộng ba lá Trâm cài trong một ván.",
 "三支髮簪，最後都別在腰帶上。": "Cuối cùng, cả ba chiếc trâm đều được cài vào đai lưng.",
 "李白的髮簪": "Trâm của Lý Bạch",
 "翡翠宮最後一回合用髮簪獲勝，下一局前往綠青館。": "Dùng Trâm cài ở lượt cuối và thắng tại Cung Phỉ Thúy. Ván kế tiếp đến Lục Thanh Quán.",
 "李白幫貓貓爭取到返鄉的機會。": "Nhờ Lý Bạch, Miêu Miêu có dịp về nhà.",
 "小蘭的耳語": "Lời thì thầm của Tiểu Lan",
 "翡翠宮同回合先用解咒再用髮簪，累計 5 回。": "Ở Cung Phỉ Thúy, dùng Giải chú rồi dùng Trâm cài trong cùng lượt. Làm vậy 5 lần.",
 "髮簪還有另一種用途，小蘭知道。": "Tiểu Lan biết trâm cài còn một công dụng khác.",
 "月光仙子": "Tiên nữ dưới trăng",
 "翡翠宮用鏡子喝兩杯同種的酒，留下燒酎給貓貓，累計 3 回。": "Ở Cung Phỉ Thúy, dùng Gương uống hai chén rượu cùng loại, chừa Shōchū cho Miêu Miêu. Làm vậy 3 lần.",
 "異國的使節想再見月下的仙子。": "Sứ giả phương xa mong gặp lại tiên nữ dưới trăng.",
 "母親的銅鏡": "Gương đồng của mẹ",
 "在翡翠宮使用鏡子喝下兩杯清水，留下酒給貓貓。": "Ở Cung Phỉ Thúy, dùng Gương uống hai chén nước, chừa rượu cho Miêu Miêu.",
 "里樹在母親的遺物裡見到了熟悉的面容。": "Trong di vật của mẹ, Lý Thụ nhìn thấy một gương mặt thân quen.",
 "風明之蜜": "Mật của Phong Minh",
 "用蜜／毒將清水變成燒酎，讓貓貓喝下 10 杯。": "Dùng Mật / Độc biến nước thành Shōchū rồi để Miêu Miêu uống, tổng cộng 10 chén.",
 "風明的娘家以養蜂為業。": "Nhà Phong Minh làm nghề nuôi ong.",
 "里樹的忌口": "Món Lý Thụ kiêng",
 "用蜜／毒將燒酎變成清水，自己喝下 10 杯。": "Dùng Mật / Độc biến Shōchū thành nước rồi tự uống, tổng cộng 10 chén.",
 "里樹不吃某些食物，自有她的原因。": "Lý Thụ có lý do riêng để tránh vài món ăn.",
 "阿多的酒壺": "Bình rượu của A Đa",
 "翡翠宮用酒壺成功，雙方都喝到濁酒，累計3回。": "Ở Cung Phỉ Thúy, dùng Bình rượu thành công và cả hai cùng uống rượu đục. Làm vậy 3 lần.",
 "城牆上，阿多與貓貓共飲。": "Trên tường thành, A Đa và Miêu Miêu cùng uống rượu.",
 "翠苓的假死": "Thúy Linh giả chết",
 "距上限僅1點時使用回魂藥並獲勝，累計3局。": "Dùng Thuốc hồi hồn khi chỉ còn cách giới hạn 1 điểm rồi thắng ván đó. Làm vậy 3 ván.",
 "翠苓曾以假死脫身。": "Thúy Linh từng giả chết để thoát thân.",
 "樓蘭的髮簪": "Trâm của Lâu Lan",
 "距上限僅 1 點時使用髮簪，並贏得該局。": "Dùng Trâm cài khi chỉ còn cách giới hạn 1 điểm rồi thắng ván đó.",
 "一支髮簪在危急時刻護住了樓蘭。": "Trong giờ phút nguy nan, một chiếc trâm đã bảo vệ Lâu Lan.",
 "深綠的創傷": "Vết thương của Thâm Lục",
 "翡翠宮對同一杯酒連用兩次酒精，自己喝下並在該回合落敗。": "Ở Cung Phỉ Thúy, dùng Cồn hai lần liên tiếp lên cùng một chén rượu, tự uống rồi thua ngay lượt đó.",
 "廊下盡頭，殘留著酒精的氣味。": "Cuối hành lang vẫn còn vương mùi cồn.",
 "杏的妒忌": "Lòng đố kỵ của Hạnh",
 "翡翠宮解咒確認清水，用蜜／毒變成燒酎，加酒精再讓貓貓喝下。": "Ở Cung Phỉ Thúy, dùng Giải chú tìm nước, dùng Mật / Độc biến thành Shōchū rồi thêm Cồn và để Miêu Miêu uống.",
 "杏始終放不下與梨花的境遇之別。": "Hạnh mãi không nguôi khi so cảnh ngộ của mình với Lê Hoa.",
 "十年份的白米": "Gạo trắng mười năm",
 "在造紙村累計賺取 4,800 銀錢。": "Kiếm tổng cộng 4.800 đồng bạc tại Làng Giấy.",
 "貓貓把賭金換成了供應綠青館的米。": "Miêu Miêu đổi tiền cược lấy gạo cho Lục Thanh Quán.",
 "私釀的秘密": "Bí mật nấu rượu lậu",
 "造紙村同回合用解咒分別發現濁酒和燒酎，並贏得該局。": "Tại Làng Giấy, dùng Giải chú tìm cả rượu đục lẫn Shōchū trong cùng một lượt rồi thắng ván đó.",
 "地主偏偏不喝當地的濁酒。": "Riêng địa chủ lại không uống rượu đục của làng.",
 "消毒酒精": "Cồn sát trùng",
 "造紙村讓貓貓喝下醉意值至少 32 的燒酎，在該回合獲勝。": "Tại Làng Giấy, để Miêu Miêu uống Shōchū có độ say ít nhất 32 và thắng ngay lượt đó.",
 "地主把小瓶裡剩下的酒精全倒進杯中。": "Địa chủ đổ hết chỗ cồn còn lại trong lọ vào chén.",
 "地主的賭局": "Ván cược của địa chủ",
 "在造紙村以至少 300 銀錢獲勝。": "Thắng tại Làng Giấy với ít nhất 300 đồng bạc.",
 "貓貓起初開價銀三百枚。": "Ban đầu Miêu Miêu ra giá ba trăm đồng bạc.",
 "五十年的房租": "Tiền trọ năm mươi năm",
 "綠青館累計獲勝 50 局。": "Thắng tổng cộng 50 ván ở Lục Thanh Quán.",
 "貓貓盤算這筆人情能抵多少房租。": "Miêu Miêu tính xem ân tình này bù được mấy năm tiền trọ.",
 "梅梅的成全": "Mai Mai tác thành",
 "綠青館用鏡子喝兩杯燒酎，貓貓喝清水並在當回合獲勝。": "Ở Lục Thanh Quán, dùng Gương uống hai chén Shōchū, để Miêu Miêu uống nước và thắng ngay lượt ấy.",
 "梅梅推開門，歌聲傳了出來。": "Mai Mai đẩy cửa, tiếng hát vọng ra.",
 "盞中藏機": "Bí mật trong chén",
 "同一回合以蜜／毒或酒精分別改動三杯。": "Trong một lượt, dùng Mật / Độc hoặc Cồn làm thay đổi cả ba chén.",
 "五盞酒裡，三盞另有玄機。": "Trong năm chén rượu, có ba chén giấu điều bí ẩn.",
 "酢醬草": "Cỏ chua me đất",
 "綠青館回合開始時醉意不超過5，僅喝一杯便落敗。": "Ở Lục Thanh Quán, bắt đầu lượt với độ say tối đa 5 rồi thua sau đúng một chén.",
 "羅漢擅長算棋，偏偏不勝酒力。": "La Hán giỏi tính nước cờ nhưng tửu lượng lại kém.",
 "鳳仙花開": "Phượng tiên nở",
 "在綠青館讓貓貓先喝下兩杯燒酎，自己隨後喝下正中央的燒酎並落敗。": "Ở Lục Thanh Quán, để Miêu Miêu uống hai chén Shōchū trước, sau đó tự uống chén Shōchū ở giữa và thua.",
 "羅漢選中了中間的那一盞。": "La Hán đã chọn chén ở giữa.",
 "大…青蛙？": "Ếch… to thế?",
 "酒壺成功，讓貓貓喝下兩杯合計至少 32 點的燒酎，當回合獲勝。": "Dùng Bình rượu thành công để Miêu Miêu uống hai chén Shōchū có tổng độ say ít nhất 32 rồi thắng ngay lượt đó.",
 "洞裡的那場誤會，貓貓只想帶過。": "Miêu Miêu chỉ muốn lờ đi chuyện hiểu lầm trong hang.",
 "藍色玫瑰": "Hoa hồng xanh",
 "同回合用兩張蜜／毒將兩杯清水變成燒酎，讓貓貓喝下其中至少一杯。": "Trong một lượt, dùng hai lá Mật / Độc biến hai chén nước thành Shōchū và để Miêu Miêu uống ít nhất một chén ấy.",
 "為了園遊會，貓貓讓白花染上了藍色。": "Để chuẩn bị cho buổi du viên, Miêu Miêu nhuộm những bông hoa trắng thành màu xanh.",
 "響迂的記憶": "Ký ức của Hưởng Vu",
 "單局第二次使用回魂藥時醉意歸零，此後不用解咒並獲勝。": "Đưa độ say về 0 ở lần dùng Thuốc hồi hồn thứ hai trong ván. Sau đó thắng mà không dùng thêm Giải chú.",
 "醒來之後，過去的事卻想不起來了。": "Tỉnh lại rồi mà chẳng thể nhớ nổi chuyện xưa.",
 "老鴇的算盤": "Bàn tính của tú bà",
 "在綠青館獲勝，且最後一回合發放銀錢前持有 0 銀錢。": "Thắng ở Lục Thanh Quán với đúng 0 đồng bạc trước khi nhận thưởng lượt cuối.",
 "老鴇連最後一文也記得清清楚楚。": "Tú bà nhớ rõ đến tận đồng cuối cùng.",
 "翡翠宮單局使用解咒至少 5 次，不喝燒酎並獲勝。": "Thắng tại Cung Phỉ Thúy, dùng Giải chú ít nhất 5 lần và không uống Shōchū.",
 "同時持有 3 張髮簪。": "Có ba lá Trâm cài cùng lúc.",
 "翡翠宮用鏡子喝左右兩杯清水，讓貓貓喝正中的燒酎，並贏得這一局。": "Tại Cung Phỉ Thúy, dùng Gương uống nước hai bên, để Miêu Miêu uống Shōchū ở giữa và thắng ván đó.",
 "翡翠宮用酒壺成功，與貓貓分飲三杯濁酒。": "Ở Cung Phỉ Thúy, dùng Bình rượu thành công và cùng Miêu Miêu uống ba chén rượu đục.",
 "同一局兩次在距醉意上限僅 1 點時使用回魂藥，並獲勝。": "Trong một ván, hai lần dùng Thuốc hồi hồn khi chỉ còn cách giới hạn 1 điểm rồi thắng.​​",
 "翡翠宮解咒確認清水，用蜜／毒變成燒酎再加酒精，讓貓貓喝下並當回合獲勝。": "Ở Cung Phỉ Thúy, dùng Giải chú tìm nước, dùng Mật / Độc biến thành Shōchū rồi thêm Cồn và để Miêu Miêu uống và thắng ngay lượt đó.",
 "綠青館單回合從醉意 0 開始，只喝一杯便落敗。": "Ở Lục Thanh Quán, bắt đầu lượt với độ say bằng 0 rồi thua sau đúng một chén.",
 "同回合用兩張蜜／毒把兩杯清水變成燒酎，酒壺成功讓貓貓喝下兩杯，自己喝清水。": "Trong một lượt, dùng hai lá Mật / Độc biến hai chén nước thành Shōchū, dùng Bình rượu để Miêu Miêu uống cả hai, còn bạn uống nước.",
 "單局第三次使用回魂藥時醉意歸零，此後不用解咒並獲勝。": "Đưa độ say về 0 ở lần dùng Thuốc hồi hồn thứ ba trong ván. Sau đó thắng mà không dùng thêm Giải chú.",
 "月下對飲，三杯同樣混濁。": "Ba chén đục dưới trăng.",
 "兩度命懸一線，兩度起死回生。": "Hai lần bên bờ vực, hai lần hồi sinh.",
 "只差一點，一支髮簪救了命。": "Chỉ còn một điểm, một chiếc trâm cứu mạng.",
 "宮裡，那股氣味重了兩次。": "Trong cung, tăng gấp đôi hai lần cùng một chén.",
 "村裡的兩種酒，要一起查。": "Tìm hai loại rượu của làng trong cùng lượt.",
 "綠青館裡，將唯一的清水留給她。": "Ở Lục Thanh Quán, nhường nàng chén nước duy nhất.",
 "綠青館裡，清醒到醉倒只隔一杯。": "Ở Lục Thanh Quán, từ tỉnh táo đến gục ngã chỉ một chén.",
 "綠青館裡，她先飲兩杯烈的，你再取中間那盞。": "Ở Lục Thanh Quán, nàng uống hai chén Shōchū trước, bạn gục vì chén giữa.",
 "酒壺一傾，兩杯燒酎合計三十二。": "Một bình, hai chén Shōchū, ba mươi hai điểm.",
 "備好兩張蜜／毒和酒壺，等三杯清水。": "Chờ ba chén nước với hai lá Mật / Độc và một Bình rượu.",
 "第三次服藥，從零開始。此後別再探看。": "Về 0 sau liều thứ ba. Đừng nhìn trộm nữa.",
 "月下共飲濁酒，三回相聚。": "Ba lần cùng uống rượu đục dưới trăng.",
 "差一點倒下，服藥逆轉三局。": "Còn một điểm. Ba lần hồi phục, ba lần thắng.",
 "醉意五點以內，一杯倒。": "Tối đa năm điểm, một chén là gục.",
 "兩杯清水染了色，至少一杯留給她。": "Đổi màu hai chén nước, để nàng ít nhất một chén.",
 "第二次服藥歸零，此後不再探看。": "Về 0 sau liều thứ hai. Đừng nhìn trộm nữa."
};
const maKo={
 "成就列表": "업적 목록",
 "已解鎖": "달성",
 "成就達成": "업적 달성",
 "上一章": "이전 장",
 "下一章": "다음 장",
 "秘聞提示": "단서",
 "取得條件": "달성 조건",
 "典故": "이야기",
 "暫時無法儲存，請匯出進度。": "저장할 수 없습니다. 진행 상황을 내보내세요.",
 "返回列表": "목록으로",
 "返回選單": "메뉴로",
 "返回": "뒤로",
 "後宮逸聞": "후궁의 일화",
 "後宮秘聞": "후궁의 비밀",
 "奇藥異聞": "기묘한 약 이야기",
 "造紙村與花街": "종이 마을",
 "造紙村": "종이 마을",
 "綠青館": "녹청관",
 "翡翠宮": "비취궁",
 "藥屋的女兒": "약사의 딸",
 "用解咒發現燒酎 30 次。": "해주로 소주를 30번 찾아낸다.",
 "貓貓從小跟著羅門辨藥。": "마오마오는 어릴 적부터 뤄먼에게 약재 구별법을 배웠다.",
 "這是毒啊！": "이거, 독이에요!",
 "用解咒發現燒酎 50 次。": "해주로 소주를 50번 찾아낸다.",
 "園遊會上，嚐到毒的侍女竟笑了。": "원유회에서 독을 맛본 시녀는 오히려 미소를 지었다.",
 "銀製的器皿": "은그릇",
 "翡翠宮單局用解咒至少3次，不喝燒酎並獲勝。": "비취궁에서 한 판에 해주를 3번 이상 쓰고 소주를 마시지 않고 이긴다.",
 "後宮的銀器也藏著線索。": "후궁의 은그릇에도 단서가 숨어 있다.",
 "試毒侍女": "독을 맛보는 시녀",
 "翡翠宮單局親自喝下至少兩杯經解咒確認的燒酎並獲勝。": "비취궁에서 해주로 확인한 소주를 한 판에 직접 두 잔 이상 마시고 이긴다.",
 "玉葉妃用膳前，總有人先嚐一口。": "교쿠요 비가 식사하기 전에는 늘 누군가 먼저 한입 맛을 보았다.",
 "梨花的康復": "리화의 회복",
 "在醉意大於 0 時喝下清水，累計 50 杯。": "취기가 0보다 높을 때 물을 총 50잔 마신다.",
 "照顧梨花時，貓貓不時餵她喝茶。": "마오마오는 리화를 돌보며 수시로 차를 마시게 했다.",
 "園遊會的三支髮簪": "원유회의 비녀 세 개",
 "同一局累計取得3張髮簪。": "한 판에서 비녀 카드를 총 3장 얻는다.",
 "三支髮簪，最後都別在腰帶上。": "비녀 세 개는 결국 모두 허리띠에 꽂혔다.",
 "李白的髮簪": "리하쿠의 비녀",
 "翡翠宮最後一回合用髮簪獲勝，下一局前往綠青館。": "비취궁에서 마지막 턴에 비녀를 써서 이긴 뒤 다음 판에 녹청관으로 간다.",
 "李白幫貓貓爭取到返鄉的機會。": "리하쿠 덕분에 마오마오는 고향에 다녀올 기회를 얻었다.",
 "小蘭的耳語": "샤오란의 귓속말",
 "翡翠宮同回合先用解咒再用髮簪，累計 5 回。": "비취궁에서 한 턴에 해주를 쓴 다음 비녀를 쓴다. 총 5회 달성한다.",
 "髮簪還有另一種用途，小蘭知道。": "샤오란은 비녀의 또 다른 쓰임새를 알고 있었다.",
 "月光仙子": "달빛 아래의 선녀",
 "翡翠宮用鏡子喝兩杯同種的酒，留下燒酎給貓貓，累計 3 回。": "비취궁에서 거울로 같은 종류의 술 두 잔을 마시고 마오마오에게 소주를 남긴다. 총 3회 달성한다.",
 "異國的使節想再見月下的仙子。": "이국의 사절들은 달빛 아래에서 본 선녀를 다시 만나고 싶어 했다.",
 "母親的銅鏡": "어머니의 동경",
 "在翡翠宮使用鏡子喝下兩杯清水，留下酒給貓貓。": "비취궁에서 거울로 물 두 잔을 마시고 마오마오에게 술을 남긴다.",
 "里樹在母親的遺物裡見到了熟悉的面容。": "리슈는 어머니의 유품에서 낯익은 얼굴을 보았다.",
 "風明之蜜": "펑밍의 꿀",
 "用蜜／毒將清水變成燒酎，讓貓貓喝下 10 杯。": "꿀 / 독으로 물을 소주로 바꿔 마오마오가 총 10잔 마시게 한다.",
 "風明的娘家以養蜂為業。": "펑밍의 친정은 양봉을 생업으로 삼았다.",
 "里樹的忌口": "리슈가 꺼리는 음식",
 "用蜜／毒將燒酎變成清水，自己喝下 10 杯。": "꿀 / 독으로 소주를 물로 바꿔 직접 총 10잔 마신다.",
 "里樹不吃某些食物，自有她的原因。": "리슈가 특정 음식을 피하는 데는 이유가 있었다.",
 "阿多的酒壺": "아둬의 술병",
 "翡翠宮用酒壺成功，雙方都喝到濁酒，累計3回。": "비취궁에서 술병 사용에 성공하고 두 사람 모두 탁주를 마신다. 총 3회 달성한다.",
 "城牆上，阿多與貓貓共飲。": "성벽 위에서 아둬와 마오마오는 술잔을 나눴다.",
 "翠苓的假死": "스이레이의 위장 죽음",
 "距上限僅1點時使用回魂藥並獲勝，累計3局。": "주량까지 1점만 남았을 때 소생약을 쓰고 이긴다. 총 3판 달성한다.",
 "翠苓曾以假死脫身。": "스이레이는 죽은 것처럼 꾸며 그 자리를 빠져나갔다.",
 "樓蘭的髮簪": "러우란의 비녀",
 "距上限僅 1 點時使用髮簪，並贏得該局。": "주량까지 1점만 남았을 때 비녀를 쓰고 그 판에서 이긴다.",
 "一支髮簪在危急時刻護住了樓蘭。": "위기의 순간에 비녀 하나가 러우란을 지켰다.",
 "深綠的創傷": "셴뤼의 상처",
 "翡翠宮對同一杯酒連用兩次酒精，自己喝下並在該回合落敗。": "비취궁에서 같은 술잔에 알코올을 연달아 두 번 쓰고 직접 마셔 그 턴에 패배한다.",
 "廊下盡頭，殘留著酒精的氣味。": "복도 끝에는 알코올 냄새가 남아 있었다.",
 "杏的妒忌": "싱의 질투",
 "翡翠宮解咒確認清水，用蜜／毒變成燒酎，加酒精再讓貓貓喝下。": "비취궁에서 해주로 물을 확인하고 꿀 / 독으로 소주로 바꾼 뒤 알코올을 더해 마오마오가 마시게 한다.",
 "杏始終放不下與梨花的境遇之別。": "싱은 자신과 리화의 처지가 다르다는 사실을 끝내 떨쳐 내지 못했다.",
 "十年份的白米": "십 년 치 흰쌀",
 "在造紙村累計賺取 4,800 銀錢。": "종이 마을에서 은화를 총 4,800개 번다.",
 "貓貓把賭金換成了供應綠青館的米。": "마오마오는 내기에서 딴 돈을 녹청관에 댈 쌀로 바꿨다.",
 "私釀的秘密": "밀주의 비밀",
 "造紙村同回合用解咒分別發現濁酒和燒酎，並贏得該局。": "종이 마을에서 한 턴에 해주로 탁주와 소주를 모두 찾아낸 뒤 그 판에서 이긴다.",
 "地主偏偏不喝當地的濁酒。": "정작 지주는 마을에서 빚은 탁주를 마시지 않았다.",
 "消毒酒精": "소독용 알코올",
 "造紙村讓貓貓喝下醉意值至少 32 的燒酎，在該回合獲勝。": "종이 마을에서 마오마오가 취기 32 이상의 소주를 마시게 하고 그 턴에 이긴다.",
 "地主把小瓶裡剩下的酒精全倒進杯中。": "지주는 작은 병에 남은 알코올을 모조리 잔에 부었다.",
 "地主的賭局": "지주의 내기",
 "在造紙村以至少 300 銀錢獲勝。": "종이 마을에서 은화 300개 이상을 가진 채 이긴다.",
 "貓貓起初開價銀三百枚。": "마오마오가 처음 부른 값은 은화 삼백 개였다.",
 "五十年的房租": "오십 년 치 방세",
 "綠青館累計獲勝 50 局。": "녹청관에서 총 50판 이긴다.",
 "貓貓盤算這筆人情能抵多少房租。": "마오마오는 이 빚으로 몇 년 치 방세를 대신할 수 있을지 셈해 보았다.",
 "梅梅的成全": "메이메이의 배려",
 "綠青館用鏡子喝兩杯燒酎，貓貓喝清水並在當回合獲勝。": "녹청관에서 거울로 소주 두 잔을 마시고 마오마오가 물을 마신 그 턴에 이긴다.",
 "梅梅推開門，歌聲傳了出來。": "메이메이가 문을 열자 노랫소리가 흘러나왔다.",
 "盞中藏機": "잔 속의 비밀",
 "同一回合以蜜／毒或酒精分別改動三杯。": "한 턴에 꿀 / 독이나 알코올로 세 잔을 각각 바꾼다.",
 "五盞酒裡，三盞另有玄機。": "술 다섯 잔 중 세 잔에는 비밀이 숨겨져 있었다.",
 "酢醬草": "괭이밥",
 "綠青館回合開始時醉意不超過5，僅喝一杯便落敗。": "녹청관에서 취기 5 이하로 턴을 시작해 딱 한 잔만 마시고 패배한다.",
 "羅漢擅長算棋，偏偏不勝酒力。": "라칸은 수를 읽는 데는 능했지만 술에는 약했다.",
 "鳳仙花開": "봉선화가 피다",
 "在綠青館讓貓貓先喝下兩杯燒酎，自己隨後喝下正中央的燒酎並落敗。": "녹청관에서 마오마오가 먼저 소주 두 잔을 마신 뒤 직접 가운데 소주를 마시고 패배한다.",
 "羅漢選中了中間的那一盞。": "라칸이 고른 것은 가운데 잔이었다.",
 "大…青蛙？": "커다란… 개구리?",
 "酒壺成功，讓貓貓喝下兩杯合計至少 32 點的燒酎，當回合獲勝。": "술병 사용에 성공해 마오마오가 취기 합계 32 이상인 소주 두 잔을 마시게 하고 그 턴에 이긴다.",
 "洞裡的那場誤會，貓貓只想帶過。": "동굴에서 생긴 오해는 마오마오도 그냥 넘기고 싶었다.",
 "藍色玫瑰": "푸른 장미",
 "同回合用兩張蜜／毒將兩杯清水變成燒酎，讓貓貓喝下其中至少一杯。": "한 턴에 꿀 / 독 두 장으로 물 두 잔을 소주로 바꿔 마오마오가 그중 한 잔 이상 마시게 한다.",
 "為了園遊會，貓貓讓白花染上了藍色。": "원유회를 위해 마오마오는 하얀 꽃을 푸르게 물들였다.",
 "響迂的記憶": "쿄우의 기억",
 "單局第二次使用回魂藥時醉意歸零，此後不用解咒並獲勝。": "한 판에서 두 번째로 소생약을 쓸 때 취기를 0으로 만든 뒤 해주를 더 쓰지 않고 이긴다.",
 "醒來之後，過去的事卻想不起來了。": "눈을 떴지만 지난 일은 기억나지 않았다.",
 "老鴇的算盤": "포주의 주판",
 "在綠青館獲勝，且最後一回合發放銀錢前持有 0 銀錢。": "녹청관에서 마지막 턴의 보상을 받기 직전에 은화가 0개인 상태로 이긴다.",
 "老鴇連最後一文也記得清清楚楚。": "포주는 마지막 한 푼까지도 정확히 기억했다.",
 "翡翠宮單局使用解咒至少 5 次，不喝燒酎並獲勝。": "비취궁에서 한 판에 해주를 5번 이상 쓰고 소주를 마시지 않고 이긴다.",
 "同時持有 3 張髮簪。": "비녀를 동시에 세 장 보유한다.",
 "翡翠宮用鏡子喝左右兩杯清水，讓貓貓喝正中的燒酎，並贏得這一局。": "비취궁에서 거울로 양쪽 물을 마시고 마오마오에게 가운데 소주를 마시게 한 뒤 이긴다.",
 "翡翠宮用酒壺成功，與貓貓分飲三杯濁酒。": "비취궁에서 술병 사용에 성공해 마오마오와 탁주 세 잔을 나눠 마신다.",
 "同一局兩次在距醉意上限僅 1 點時使用回魂藥，並獲勝。": "한 판에서 주량까지 1점 남았을 때 소생약을 쓰는 일을 두 번 하고 이긴다.",
 "翡翠宮解咒確認清水，用蜜／毒變成燒酎再加酒精，讓貓貓喝下並當回合獲勝。": "비취궁에서 해주로 물을 확인하고 꿀 / 독으로 소주로 바꾼 뒤 알코올을 더해 마오마오가 마시게 하고 그 턴에 이긴다.",
 "綠青館單回合從醉意 0 開始，只喝一杯便落敗。": "녹청관에서 취기 0으로 턴을 시작해 딱 한 잔만 마시고 패배한다.",
 "同回合用兩張蜜／毒把兩杯清水變成燒酎，酒壺成功讓貓貓喝下兩杯，自己喝清水。": "한 턴에 꿀 / 독 두 장으로 물 두 잔을 소주로 바꾸고 술병으로 마오마오에게 두 잔 모두 마시게 한 뒤 직접 물을 마신다.",
 "單局第三次使用回魂藥時醉意歸零，此後不用解咒並獲勝。": "한 판에서 세 번째로 소생약을 쓸 때 취기를 0으로 만든 뒤 해주를 더 쓰지 않고 이긴다.",
 "月下對飲，三杯同樣混濁。": "달 아래서 나누는 탁주 세 잔.",
 "兩度命懸一線，兩度起死回生。": "두 번의 위기, 두 번의 소생.",
 "只差一點，一支髮簪救了命。": "딱 1점이 남았을 때 목숨을 구한 비녀.",
 "宮裡，那股氣味重了兩次。": "궁에서 같은 잔을 두 번 더 독하게.",
 "村裡的兩種酒，要一起查。": "마을의 두 술을 한꺼번에 조사하자.",
 "綠青館裡，將唯一的清水留給她。": "녹청관에서 하나뿐인 물을 그녀에게.",
 "綠青館裡，清醒到醉倒只隔一杯。": "녹청관에서 맨정신으로 단 한 잔에 쓰러진다.",
 "綠青館裡，她先飲兩杯烈的，你再取中間那盞。": "녹청관에서 그녀가 먼저 소주 두 잔을, 마지막엔 내가 가운데 잔을.",
 "酒壺一傾，兩杯燒酎合計三十二。": "술병 하나, 소주 두 잔, 취기 합계 32.",
 "備好兩張蜜／毒和酒壺，等三杯清水。": "꿀 / 독 두 장과 술병을 들고 물 세 잔을 기다리자.",
 "第三次服藥，從零開始。此後別再探看。": "세 번째 약으로 0이 된 뒤에는 엿보지 말자.",
 "月下共飲濁酒，三回相聚。": "달빛 아래 탁주를 나누길 세 번.",
 "差一點倒下，服藥逆轉三局。": "1점 남은 순간 약으로 역전하길 세 번.",
 "醉意五點以內，一杯倒。": "취기 5 이하에서 단 한 잔에 쓰러진다.",
 "兩杯清水染了色，至少一杯留給她。": "물 두 잔을 물들이고 한 잔 이상 그녀에게 남기자.",
 "第二次服藥歸零，此後不再探看。": "두 번째 약으로 0이 된 뒤에는 엿보지 말자."
};

const revised=new Map();

for(const row of [[4, 3, "翡翠宮單局讓貓貓喝下至少兩杯經解咒確認的燒酎並獲勝。", "Win at Jade Pavilion after Maomao drinks at least two Shochu revealed by Lift Curse in one match.", "翡翠宮で呪い解きで確認した蒸留酒を猫猫に二杯以上飲ませ、その勝負に勝利する。", "Thắng tại Cung Phỉ Thúy sau khi để Miêu Miêu uống ít nhất hai chén Shōchū đã xác định bằng Giải chú trong một ván.", "비취궁에서 해주로 확인한 소주를 마오마오에게 두 잔 이상 마시게 하고 그 판에서 승리한다."], [6, 0, "三支髮簪", "Three Hairpins", "三本の簪", "Ba chiếc trâm", "비녀 세 개"], [6, 3, "手牌同時持有三支髮簪並獲勝。", "Win while holding three Hairpins.", "簪を手札に三枚以上持ったまま勝利する。", "Thắng khi đang giữ ít nhất ba lá Trâm cài.", "비녀 카드 세 장 이상을 손에 든 채 승리한다."], [8, 3, "同一回合使用蜜／毒、酒精或酒壺後，再使用髮簪，累計5回。", "Play Hairpin after Honey / Poison, Alcohol or Flask in the same round, five times.", "同じ回に蜜か毒か、アルコール、酒瓶のいずれかを使った後に簪を使う。累計5回。", "Dùng Trâm cài sau Mật / Độc, Cồn hoặc Bình rượu trong cùng một lượt, tổng cộng 5 lần.", "같은 턴에 꿀 / 독, 알코올 또는 술병을 쓴 뒤 비녀를 사용한다. 총 5회."], [9, 3, "使用鏡子喝下兩杯同種的酒。", "Use Mirror to drink two cups of the same alcoholic drink.", "鏡を使い、同じ種類の酒を二杯飲む。", "Dùng Gương uống hai chén rượu cùng loại.", "거울을 사용해 같은 종류의 술 두 잔을 마신다."], [22, 3, "完成「十年份的白米」後，在綠青館連續獲勝50局。", "After unlocking Ten Years of Rice, win 50 consecutive matches at Verdigris House.", "「十年分の白米」を達成後、緑青館で50連勝する。", "Sau khi mở khóa Gạo trắng mười năm, thắng liên tiếp 50 ván tại Lục Thanh Quán.", "십 년 치 흰쌀을 달성한 뒤 녹청관에서 50연승한다."], [24, 3, "同一回合以酒精分別改動三杯，累計5回。", "Use Alcohol on all three cups in the same round, five times.", "同じ回に三杯すべてにアルコールを使う。累計5回。", "Dùng Cồn lên cả ba chén trong cùng một lượt, tổng cộng 5 lần.", "같은 턴에 세 잔 모두에 알코올을 사용한다. 총 5회."]]){
 const [id,start,...values]=row;
 revised.set(data[id-1][start],values);
}

const tr=t=>{
 const values=revised.get(t[0]);
 if(values){
  const lang=document.documentElement.lang.slice(0,2);
  const index=['zh','en','ja','vi','ko'].indexOf(lang);
  return values[index]||values[0];
 }
 return legacyText(t);
};

const legacyText=t=>document.documentElement.lang==='ko'?(maKo[t[0]]||t[1]):document.documentElement.lang==='vi'?(maVi[t[0]]||t[1]):t[document.documentElement.lang==='ja'?2:document.documentElement.lang==='en'?1:0];
const title=i=>tr(data[i-1]);
const valid=x=>typeof x==='string'&&/^[a-z0-9-]{6,55}$/.test(x);
const num=x=>Number.isSafeInteger(x)&&x>=0?x:0;
const newId=()=>Date.now().toString(36)+'-'+Array.from(crypto.getRandomValues(new Uint32Array(3)),x=>x.toString(36)).join('-');
let book={p:[],marks:{},li:''},dirty=false,volatile=false;
book.rev=2; 
book.sixRules=1;

function merge(b){
 if(Array.isArray(b?.p)){
  b={...b,p:b.p.slice()};
  if(b.p[22]<50&&(
   !b.sixRules||
   book.p[22]!=null||
   !(b.p[18]>=4800)
  ))b.p[22]=0;
 }

 if(Array.isArray(b?.p)&&!b.sixRules){
  b={
   ...b,
   p:b.p.slice(),
   marks:{...b.marks}
  };

  b.p[6]=b.p[6]>=3?1:0;
  b.p[24]=b.p[24]>=3?5:0;
  b.p[8]=b.p[8]>=5?5:0;

  for(const k in b.marks)
   if(/:(6|8|22|24)$/.test(k))
    delete b.marks[k];
 }

 if(!Array.isArray(b?.p))return;
 for(let i=1;i<=30;i++)book.p[i]=Math.min(target(i),Math.max(book.p[i]||0,(!b.rev&&[13,14].includes(i)&&b.p[i]===1?3:num(b.p[i]))));
 for(const [k,v] of Object.entries(b.marks||{}))if(/^r[a-z0-9-]{6,55}:[0-9]+:[0-9]+$/.test(k)&&num(v))
   book.marks[k]=Math.max(book.marks[k]||0,v);
}
try {const saved=JSON.parse(localStorage.getItem(key));merge(saved);if(valid(saved?.li))book.li=saved.li}catch{}
function save(){
 if(!dirty)return;
 try{localStorage.setItem(key,JSON.stringify(book));dirty=false;volatile=false}
 catch{volatile=true}
}
const done=i=>book.p[i]>=target(i);
let queue=[],timer;
function toast(){
 if(!queue.length){timer=0;return}
 const i=queue.shift(), el=document.getElementById('maToast');
 el.innerHTML=art(i)+'<span><small>'+tr(['成就達成','Unlocked','実績解除'])+'</small>'+title(i)+'</span>';
 el.hidden=false;
 timer=setTimeout(()=>{el.hidden=true;toast()},2450);
}
function put(i,v=1){
 if(done(i)||!(v>(book.p[i]||0)))return;
 book.p[i]=Math.min(target(i),v);dirty=true;
 if(done(i)){
   queue.push(i);
   if(!timer)toast();
   for(const k in book.marks)if(k.endsWith(':'+i))delete book.marks[k];
 }
}
function add(i,count){
 if(!count||done(i))return;
 const tag='r'+state.ma.id+':'+(i===22||i===14?0:state.round)+':'+i;
 const old=book.marks[tag]||0;
 if(count>old){book.marks[tag]=count;put(i,(book.p[i]||0)+count-old)}
}
function fresh(){return {id:newId(),inspect:0,shots:0,tasted:0,enemyShots:0,rest:0,near:0,memory:false,mirror:false,pair:false,hair:false}}
function round(){return {n:state.round,c:[{},{},{}],found:0,water:0,liquor:0,checks:0,last:-1}}
function ensure(){
 if(!valid(state.ma?.id))state.ma=fresh();
 const m=state.ma;
 if(m.t?.n!==state.round||!Array.isArray(m.t.c)||m.t.c.length!==3||!m.t.c.every(x=>x&&typeof x==='object'))m.t=round();
 return m;
}
function startMatch(){
 state.ma=fresh();
 if(book.li){if(state.stage===0)put(7);book.li='';dirty=true;save()}
}

function card(k,j){
 const r=ensure().t;

 if(k==='alcohol'){
  r.alcMask=(r.alcMask||0)|(1<<j);
 }

 if(r.alcMask===7)add(24,1);

 if(['exchange','alcohol','urge'].includes(k)){
  r.combo=true;
 }

 if(k==='skip'&&r.combo)add(8,1);

 const m=ensure(),t=m.t,d=t.c[j],v=state.cups[j]?.v;
 if(k==='inspect'){
   m.inspect++;m.memory=false;t.checks++;
   d.seen=true;
   if(v===8){t.liquor=1;t.found++;add(1,t.found);add(2,t.found)}
   if(v===1)t.water=1;
   if(t.water&&t.liquor)m.pair=true;
 }
 if(k==='exchange'){
   t.c[j]={mut:true,from:v,known:d.seen===true};
 }
 if(k==='alcohol'){
   d.mut=true;d.boost=true;
   if(t.last===j)d.twice=true;
 }
 t.last=k==='alcohol'?j:-1;
 if(k==='rest'){
   m.rest++;
   if(state.player===state.playerLimit-1)m.near++;
   if(m.rest===2)m.memory=state.player>0&&state.player<=5;
 }
 if(k==='skip'){
   t.skip=true;
   if(t.checks&&state.stage===2)retired(8,1);
   if(state.player===state.playerLimit-1)m.hair=true;
 }
 if(k==='mirror')t.mirror=true;
 retired(24,t.c.filter(x=>x.mut).length);
 save();
}

function finish(own,theirs,before,cash){

 const z=ensure();
 const cups=state.cups;

 // 五十年的房租
 if(state.stage===0&&
    state.result&&
    done(18)&&
    !done(22)){

  const tag='r'+z.id+':0:22';

  if(!book.marks[tag]){
   book.marks[tag]=1;
   dirty=true;

   if(state.result==='win'){
    put(22,(book.p[22]||0)+1);
   }else{
    book.p[22]=0;
   }
  }
 }

 // 試毒侍女
 z.tested=(z.tested||0)+
  theirs.filter(i=>
   z.t.c[i].seen&&cups[i].v===8
  ).length;

 if(state.result==='win'){

  if(state.stage===2&&z.tested>=2)
   put(4);

  // 三支髮簪
  if(state.hand.filter(
   k=>k==='skip'
  ).length>=3)
   put(6);
 }

 // 月光仙子
 if(own.length===2&&
    cups[own[0]].v>0&&
    cups[own[0]].n===cups[own[1]].n)
  put(9);

 const s=state,m=ensure(),t=m.t,p=s.stage===2,h=s.stage===0,v=s.stage===1,
 a=i=>s.cups[i].v,d=i=>t.c[i],win=s.result==='win',lose=s.result==='lose',
 water=i=>a(i)===-3,hot=i=>a(i)===8,changed=i=>hot(i)&&d(i).from===-3;
 const mine=own.filter(hot), enemy=theirs.filter(hot);
 if(before>0)add(5,own.filter(water).length);
 retired(6,s.hand.filter(k=>k==='skip').length);
 m.shots+=mine.length;m.tasted+=mine.filter(i=>d(i).seen).length;
 if(p&&win){
   if(m.inspect>=3&&!m.shots)put(3);
   if(m.tasted>=2)retired(4);
   if(t.skip&&!done(7)){book.li=m.id;dirty=true}
 }
 if(p&&t.mirror&&enemy.length){
   if(a(own[0])>0&&a(own[0])===a(own[1]))retired(9,1);
   
 }
 if(p&&t.mirror&&own.length===2&&own.every(water)&&theirs.some(i=>a(i)>0))put(10);
 add(11,theirs.filter(changed).length);
 add(12,own.filter(i=>water(i)&&d(i).from===8).length);
 if(p&&s.urge&&own.some(i=>a(i)===1)&&theirs.some(i=>a(i)===1))add(13,1);
 if(win&&m.near>=1)add(14,1);
 if(win&&m.hair)put(15);
 if(p&&lose&&own.some(i=>d(i).twice&&a(i)>0))put(16);
 if(p&&theirs.some(i=>changed(i)&&d(i).known&&d(i).boost))put(17);
 if(v){
   add(18,Math.max(0,s.coins-cash));
   if(win&&m.pair)put(19);
   if(win&&enemy.some(i=>valueOfDrink(s.cups[i])>=32))put(20);
   if(win&&s.coins>=300)put(21);
 }
 if(h){
   if(win){retired(22,1);if(cash===0)put(30)}
   if(lose&&t.mirror&&mine.length===2&&theirs.every(water))put(23);
   if(lose&&t.open<=5&&own.length===1)put(25);
   if(lose&&m.enemyShots>=2&&mine.includes(1))put(26);
 }
 m.enemyShots+=enemy.length;
 if(s.urge&&enemy.length===2&&win&&enemy.reduce((n,i)=>n+valueOfDrink(s.cups[i]),0)>=32)put(27);
 if([0,1,2].filter(changed).length>=2&&theirs.some(changed))put(28);
 if(win&&m.memory)put(29);
 save();
}
function resume(entry){
 if(entry.album){merge(entry.album);dirty=true;save()}
 if(!valid(state.ma?.id)) {
   state.ma=fresh();state.ma.id='legacy-'+num(entry.time);
 }
 const m=ensure();
 if(m.t.open===undefined)m.t.open=state.player;
 m.pins=Math.max(num(m.pins),state.hand.filter(k=>k==='skip').length);retired(6,m.pins);save();
}
const pages=[
 [[1,2,3,4,5],'翡翠宮','Jade Pavilion','翡翠宮'],
 [[6,7,8,9,10],'後宮逸聞','Palace Tales','後宮の逸話'],
 [[11,12,13,16,17],'後宮秘聞','Palace Secrets','後宮の秘密'],
 [[14,15,27,28,29],'奇藥異聞','Strange Remedies','薬の奇譚'],
 [[21,19,20,18,22],'造紙村','The Paper Village','紙の村'],
 [[30,23,24,25,26],'綠青館','Verdigris House','緑青館']
];
const hints={
 13:["月下共飲濁酒，三回相聚。", "Share Nigori under the moon three times.", "月下で三度、濁り酒を共に。"],
 14:["差一點倒下，服藥逆轉三局。", "One point left. Three recoveries, three wins.", "あと1から薬で逆転、三勝。"],
 15:['只差一點，一支髮簪救了命。','One point left. One hairpin.','あと一つ、命を守る簪。'],
 16:['宮裡，那股氣味重了兩次。','At court, double the strength twice.','宮中で同じ酒を二度、濃くする。'],
 19:['村裡的兩種酒，要一起查。','Inspect both village brews together.','村の二種の酒を一度に調べる。'],
 23:['綠青館裡，將唯一的清水留給她。','At the House, leave her the only Water.','緑青館で唯一の水を譲る。'],
 25:["醉意五點以內，一杯倒。", "Five or less. One cup too many.", "酔い5以下から一杯で倒れる。"],
 26:['綠青館裡，她先飲兩杯烈的，你再取中間那盞。','At the House she drinks two Shochu before you fall to the middle one.','緑青館で彼女に蒸留酒を二杯。最後は中央の一杯。'],
 27:['酒壺一傾，兩杯燒酎合計三十二。','One flask, two Shochu, thirty-two points.','酒瓶一つ、蒸留酒二杯で三十二。'],
 28:["兩杯清水染了色，至少一杯留給她。", "Tint two Waters and leave her at least one.", "水二杯を染め、一杯は彼女に。"],
 29:["第二次服藥歸零，此後不再探看。", "Zero on the second dose. No more peeking.", "二度目の薬で零に。もう覗かない。"]
};
function art(i){
 i=({16:17,17:30,20:16,21:20,30:21})[i]||i;
 const col=(i-1)%5,row=Math.floor((i-1)/5);
 const x=Math.max(0,col*229+(row===3&&col===1?-6:col>=3?-9:0));
 const y=row*229+[10,9,3,0,-6,-9][row];
 return '<i class="maArt" aria-hidden="true" style="background-position:'+100*x/916+'% '+100*y/1145+'%"></i>';
}
const label=()=>tr(['成就列表','Achievements','実績一覧']);
const pageLabel=()=>tr(pages[page].slice(1));
let page=0;
const progress=i=>Math.min(target(i),book.p[i]||0);
function bar(n,d){return '<span class="maBar"><i style="width:'+100*n/d+'%"></i></span>'}
function renderBook(head,content,opts,details=0){
 const total=data.filter((_,n)=>done(n+1)).length;
 const hide=i=>hints[i]&&!done(i);
 const names=i=>hide(i)?'？？？':title(i);
 const seal='<span class="maSeal" aria-label="'+tr(['已解鎖','Unlocked','達成'])+'">✓</span>';
 const lock='<svg viewBox="0 0 24 24" class="tool" aria-hidden="true"><path d="M7 10V7a5 5 0 0110 0v3M5 10h14v11H5zM12 14v3"/></svg>';
 const med=i=>hide(i)?'<i class="maArt maLock">'+lock+'</i>':art(i);
 const ni=pages[page][0];
 const go=n=>{page=(page+n+6)%6;renderBook(head,content,opts);};
 head.innerHTML='<h2 id="panelTitle">'+label()+'</h2><div class="maTotal">'+tr(['已解鎖','Unlocked','達成'])+'　'+total+' / 30</div>'+bar(total,30)+
 '<nav><button aria-label="'+tr(['上一章','Previous','前へ'])+'">‹</button><b aria-live="polite">'+pageLabel()+'</b><button aria-label="'+tr(['下一章','Next','次へ'])+'">›</button></nav>';
 head.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>go(j?1:-1));
 content.innerHTML='';
 const draw=id=>{renderBook(head,content,opts,id);$('panel').focus({preventScroll:true})};
 if(details){
   const i=details;
   content.innerHTML='<section class="maDetail">'+med(i)+'<strong>'+names(i)+'</strong><em>'+
   (hide(i)?tr(['秘聞提示','Hint','手がかり']):tr(['取得條件','How to unlock','達成条件']))+'</em><p>'+
   (hide(i)?tr(hints[i]):tr(data[i-1].slice(3)))+'</p>'+
   (hide(i)?'':(target(i)>1?'<div>'+progress(i)+' / '+target(i)+'</div>':'')+'<em>'+tr(['典故','Story','由来'])+'</em><p>'+tr(data[i-1].slice(6))+'</p>')+
   (done(i)?seal:'')+'</section>';
 }else for(const i of ni){
   const b=document.createElement('button');b.className='maRow';
   b.innerHTML=med(i)+'<span>'+names(i)+'</span><span class="maVal">'+(done(i)?seal:hide(i)&&!progress(i)?lock:target(i)>1?progress(i)+' / '+target(i)+bar(progress(i),target(i)):'›')+'</span>';
   b.onclick=()=>draw(i);content.append(b);
 }
 if(volatile)content.append(tr(['暫時無法儲存，請匯出進度。','Storage unavailable. Export your progress.','保存できません。書き出してください。']));
 content.scrollTop=0;
 let xy;
 content.ontouchstart=e=>{const t=e.touches[0];xy=[t.clientX,t.clientY]};
 content.ontouchend=e=>{if(!xy)return;const t=e.changedTouches[0],dx=t.clientX-xy[0];if(Math.abs(dx)>44&&Math.abs(dx)>1.6*Math.abs(t.clientY-xy[1]))go(dx>0?-1:1);xy=null};
 opts.innerHTML='<div class="maDots">'+pages.map((_,k)=>k===page?'◆':'◇').join(' ')+'</div><button class="subtle">←　'+(details?tr(['返回列表','Back to list','一覧へ']):backToPause?tr(['返回選單','Back to menu','メニューへ']):tr(['返回','Back','戻る']))+'</button>';
 opts.querySelector('button').onclick=details?()=>draw(0):backPanel;
}
return {pin(){const m=ensure();m.pins=(m.pins||0)+1;retired(6,m.pins);save()},startMatch,card,finish,resume,renderBook,label,book,begin(){ensure().t.open=state.player}};
})();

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
    hand:['inspect','exchange','rest'], rule:rules[0],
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

function lockGroup() {
  if (panelMode || state.phase !== 'preview') return;
  state.canPreview = false;
  state.cups = shuffled(state.preview).map(drink => ({...drink}));
  state.phase = 'choose';
  state.line = '順序打亂了。挑一杯吧。';
  mmHiddenTalk.get().id=0;
  state.notice = '';
  state.mood = 'standing';
  render();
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
function nextRound() {
  if (state.phase !== 'result' || overLimit() || panelMode) return;
  const mark = Math.floor(state.enemyDrinks / 3);
  if (mark <= state.ruleMark) return beginRound();
  state.ruleMark = mark;
  state.pending = random(rules.filter(rule => rule.id !== state.rule.id));
  state.phase = 'rule';
  mmHiddenTalk.get().spent=0;mmHiddenTalk.get().id=0;
  state.mood = 'stars';
  render();
}

function reroll() {
  if (state.phase !== 'rule' || state.coins < 15) return;
  state.coins -= 15;
  mmHiddenTalk.spend(15);
  state.pending = random(rules.filter(rule => rule !== state.pending && rule !== state.rule));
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
      img.onload = ()=>resolve(img);
      img.onerror = ()=>reject(new Error('Portrait load failed'));
      img.src = src;
    });
    job.catch(()=>{ if(mmFrames.get(src)===job) mmFrames.delete(src); });
  }
  mmFrames.set(src,job);
  if(mmFrames.size>3) mmFrames.delete(mmFrames.keys().next().value);
  return job;
}
function mmCrop(canvas,img,box) {
  const [x,y,w,h]=box || [0,0,img.naturalWidth,img.naturalHeight];
  canvas.width=w;
  canvas.height=h;
  const ctx=canvas.getContext('2d');
  if(!ctx || ctx.isContextLost?.()) throw new Error('Portrait canvas unavailable');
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
  hand.replaceChildren();
  const picking = overLimit();
  hand.classList.toggle('four', state.hand.length === handLimit);
  hand.classList.toggle('five', picking);
  $('handSize').textContent = state.hand.length + ' / ' + handLimit;
  $('handSize').classList.toggle('excess',picking);
  $('handHint').textContent = picking ? '選一張棄掉' : '圖鑑';
  $('handHint').classList.toggle('excess',picking);
  if (state.hand.length === 0) {
    hand.textContent = '手牌已用完，回合結束時補一張。';
    return;
  }
  state.hand.forEach((key, index) => {
    const card = cards[key];
    const button = document.createElement('button');
    const selected = (picking ? state.discardIndex : state.active) === index;
    button.className = selected ? 'card selected' : 'card';
    button.setAttribute('aria-pressed', String(selected));
    button.disabled = !picking && state.phase !== 'choose';
    const isNew = state.phase === 'result' && state.drawn && index === state.hand.length - 1;
    if (isNew) button.classList.add('dealt');
    button.title = (isNew ? '新抽到的' : '') + card.name + '，醉意需達 ' + threshold(key) + '，' + card.desc;
    button.setAttribute('aria-label', button.title);
    button.append(cardImage(card));
    button.onclick = () => picking ? selectDiscard(index) : inspectCard(index);
    hand.append(button);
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
  if (state.phase === 'preview') {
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
    action('換規則 15 錢', reroll, true, state.coins < 15);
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
   if(state.phase==='rule')note=state.pending.name+'　'+state.pending.desc;
   if(state.phase==='choose'&&[5,8,9,11,12,18].includes(talkId))note=state.line;
   $('copy').scrollTop=0;
  }
  $('speech').textContent = talkId?mmHiddenTalk.text(talkId,document.documentElement.lang):speaker === '貓貓' ? '「' + line + '」' : line;
  $('detail').textContent = note;
  $('copy').classList.toggle('long', !!note);
  pose(mood);
}

function render() {
  renderStatus();
  renderCups();
  renderHand();
  renderDialogue();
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
    (d.factor===undefined || [1,2,4,8,16].includes(d.factor)));
  const rule=r=>rules.find(x=>x.id===r?.id);
  const phase=['choose','preview','result','rule','end','lastSip'];
  const active=Number.isInteger(s?.active);
  if(!s || !num(s.stage)||!stages[s.stage]||!phase.includes(s.phase)||
     ![s.round,s.enemy,s.enemyDrinks,s.player,s.playerLimit,s.ruleMark,s.coins].every(num)||
     s.round<1||s.playerLimit<1||s.playerLimit>initialLimit||
     !cups(s.cups)||!cups(s.preview)||!rule(s.rule)||
     ![null,'win','lose','draw'].includes(s.result) ||
     (['lastSip','end'].includes(s.phase)!==!!s.result)||
     (s.phase==='rule'&&!rule(s.pending))||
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
    localStorage.setItem(saveKey+id,raw);
    if(localStorage.getItem(saveKey+id)!==raw)throw Error();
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
      '<p>開局有解咒、蜜/毒、回魂藥各一張。每回合結束抽一張，最多保留四張。若抽到第五張，你可以看過新牌再決定棄哪張。</p>'+
      '<p>點「酒局把戲」可查閱效果和抽牌機率。出牌需要醉意達到門檻，門檻不扣醉意，同一回合可用多張。</p>'+
      '<p>酒精會將當前醉意值翻倍，包含酒局加成。例如濃酒之局的燒酎為 +10，使用酒精後變成 +20。</p>'+
      '<p>回魂藥一次減 5 點醉意，最低為 0。本局上限同時減 1，新局恢復為 20。</p>'+
      '<p>使用酒壺後，無論成敗都會耗牌。若成功，貓貓要喝兩杯，該回合無法再用鏡子。喝兩杯時先算合計，再判定勝負。</p>'+
      '<h3>更換規則</h3><p>貓貓每喝完三杯，就提出新規則，可花 15 錢重抽。新規則持續到下次更換。</p>';
  } else if (mode==='book' || mode==='discard') {
    const discard = mode==='discard';
    content.innerHTML=discard?'<p class="note">最多留四張。選牌後回桌確認，才能棄牌。</p>':
      '<p class="note">醉意 '+state.player+' / '+state.playerLimit+'　達到門檻即可出牌。<br>開局固定三張，之後依下列機率抽牌。</p>';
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

