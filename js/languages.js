
(()=>{
'use strict';
if(document.getElementById('mmLanguage'))return;
const game=document.getElementById('game'),cover=document.getElementById('cover'),panel=document.getElementById('panel');
const key='maomao.ui.language.v1',zh=document.documentElement.lang||'zh-Hant-TW';
let ko=false,en=false,ja=false,vi=false;
// Detect browser language unless the player has saved a preference.
let pref=null;
try{pref=localStorage.getItem(key)}catch{}

if(!['zh','en','ja','vi','ko'].includes(pref)){
  const langs=navigator.languages?.length
    ?navigator.languages:[navigator.language];

  pref=Array.from(langs||[])
    .map(x=>String(x||'').toLowerCase().split(/[-_]/)[0])
    .find(x=>['zh','en','ja','vi','ko'].includes(x))
    ||'en';
}

ko=pref==='ko';
vi=pref==='vi';
en=pref==='en';
ja=pref==='ja';
const words=Object.fromEntries(`
藥師少女的酒詭|The Apothecary’s Shot Trick
遊戲標題畫面|Title Screen
遊戲封面|Title Screen
繼續酒局|Continue
開始遊戲|Start Game
另開新局|New Game
綠青館|Verdigris House
紙村酒館|The Paper Village
造紙村|The Paper Village
翡翠宮|Jade Pavilion
簡單|Easy
普通|Normal
困難|Hard
清水|Water
淡酒|Light Wine
濁酒|Nigori
米酒|Rice Wine
清酒|Sake
烈酒|Spirits
燒酎|Shochu
解咒|Lift Curse
蜜/毒|Honey / Poison
蜜／毒|Honey / Poison
回魂藥|Resurrection Medicine
髮簪|Hairpin
酒壺|Wine Flask
鏡子|Mirror
酒精|Alcohol
查看一杯的酒種與醉意|Reveal one cup and its tipsiness value
指定一杯變成清水或燒酎，各半機率|Turn one cup into water or shochu (50/50)
指定一杯變成清水或烈酒，各半機率|Turn one cup into water or spirits (50/50)
你的醉意減 5，本局醉意上限減 1|Lose 5 tipsiness and 1 tolerance this match
你跳過這回合，由貓貓選杯|Skip your turn and let Maomao choose
有 50% 機率讓貓貓多喝一杯|50% chance Maomao takes an extra drink
你選兩杯一起喝，剩下一杯給貓貓|Drink two cups and leave one for Maomao
指定一杯，將當前醉意值翻倍|Double the current value of one cup
天香之局|Heavenly Fragrance
佳釀之局|Finest Brew
鴆毒之局|Deadly Venom
只出現米酒、清酒與燒酎|Only rice wine, sake and shochu appear
只出現濁酒與燒酎|Only nigori and shochu appear
必有一杯雙倍醉意的燒酎|One shochu always has double tipsiness
規則已鎖定|Rule Locked
場地專屬酒局，抽中後不可更換|Venue rule: cannot be changed
每次抽取新規則有 5% 機率出現場地專屬酒局，抽中後持續至本局結束，不可更換。換酒仍遵循該規則，出牌不受限制。|Each rule draw has a 5% chance of a venue-exclusive rule. Once drawn, it stays until the match ends. Drink rerolls follow that rule; card effects remain unchanged.
平常酒局|Standard
濃酒之局|Extra Strong
雙倍之局|Double Trouble
銀錢之局|Bonus Round
迷霧之局|In the Mist
回甘之局|Sweet Aftertaste
照酒杯的醉意值結算|Use the values shown
每杯正醉意再加 2|Each positive value gets +2
正醉意加倍|Double all positive values
結算時銀錢獎勵加倍|Earn twice the coins
所有手牌的門檻提高 2 點|All card requirements rise by 2
清水降低的醉意加倍|Water reduces tipsiness twice as much
先看看這三杯。要換一組嗎？|Take a look. Want a different set?
這回的酒，你可看好了？|Had a good look at the drinks?
選定酒組後會打亂順序，再出牌或選杯。|Shuffle, then play a card or pick a cup.
這一組聞起來挺有意思。|Now that smells interesting.
再次換酒需 12 銀錢。|Another reroll costs 12 coins.
順序打亂了。挑一杯吧。|All shuffled. Pick a cup.
貓貓已答應多喝一杯。|Maomao already agreed to an extra drink.
酒壺已生效，須留兩杯給貓貓。|The flask worked. Leave two cups for Maomao.
現在可以選杯，也可以繼續出牌。|Pick a cup or play another card.
醒了？可別以為還能照剛才那樣喝。|Sober now? Mind your new limit.
好啊，剩下的兩杯都給我吧。|Fine. I’ll take the other two.
你打的什麼主意，我可聞得出來。|I can smell what you’re up to.
酒壺生效，貓貓這回合喝兩杯。|It worked! Maomao drinks twice.
貓貓婉拒了，酒壺已消耗。|Maomao declined. Flask spent.
等等！這一壺都歸我，價錢你開！|Wait! I’ll take the whole flask. Name your price!
入口清冽，嚥下去還有回甘。好酒。|Crisp, with a sweet finish. Very nice.
嗯，還聞得到米香。|Hmm. I can still smell the rice.
……也太淡了。|…That’s awfully weak.
……也太難喝了。|…That tastes awful.
……太難喝了。|…That tastes awful.
……這是水吧。|…This is water, isn’t it?
……居然輸給你了。再來一局？|…You beat me. Another round?
哎呀，你已經喝不下了嗎？|Oh? Had enough already?
這回，咱們一起醉倒了。|We both went down this time.
已選|Picked
選一張棄掉|Discard
圖鑑|Guide
手牌已用完，回合結束時補一張。|No cards left. Draw one at the end of the round.
免費換牌|Redraw Hand
免費換酒|Free Reroll
換酒 12 錢|Reroll · 12
就用這組|Keep Set
點桌上的一杯指定目標。|Tap a cup to target it.
知道了|OK
取消|Cancel
選兩杯後確認，才會消耗鏡子。|Pick two cups and confirm to use the mirror.
已選一杯，請再選另一杯。|One selected. Pick one more.
再點已選的杯子可取消選取。|Tap a selected cup again to deselect it.
一起喝|Drink Both
使用手牌|Play Card
貓貓喝兩杯|Maomao takes two cups
選一張棄牌|Choose a Discard
手上有五張了。你要棄哪一張？|Five cards. Which one will you discard?
可改選其他牌。棄牌後進入下一回合。|You can change your pick. Discard to advance.
棄掉此牌|Discard
下一回合|Next Round
揭曉勝負|See Result
換規則 15 錢|Reroll · 15
接受|Accept
你贏了|You Win
貓貓勝|Maomao Wins
平手|Draw
更換場地|Change Venue
再來一局|Play Again
關閉配樂|Mute music
播放配樂|Play music
配樂開啟|Music On
配樂關閉|Music Off
配樂|Music
無法讀取存檔|Cannot load save
瀏覽器無法儲存，請到「存檔」匯出備份。|Storage unavailable. Export a backup in Save & Load.
找不到可用的存檔。|No save found.
已讀取|Loaded
目前無法寫入本機，請匯出備份。|Cannot save locally. Please export a backup.
行動後自動存檔。更換裝置或遊戲檔前，請先匯出進度。|Progress saves automatically after each action. Export it before switching devices or game files.
確定|Confirm
尚無紀錄|Empty
已儲存至|Saved to
覆寫|Overwrite
儲存|Save
讀取後會取代目前進度。|Loading replaces your current progress.
讀取|Load
檔案無法讀取，請選擇本遊戲匯出的 JSON。|Choose a JSON save exported by this game.
匯出進度|Export Save
匯入存檔|Import Save
退出全螢幕|Exit Fullscreen
全螢幕|Fullscreen
可使用系統返回鍵離開全螢幕。|Use Back to exit fullscreen.
瀏覽器不支援全螢幕，已調整為頁面滿版。|Fullscreen unavailable. Using the full page.
存檔與讀檔|Save & Load
自動存檔|Autosave
存檔|Slot
暫停酒局|Paused
選擇場地|Choose Venue
酒局規則|Game Rules
成就列表|Achievements
酒局把戲|Shot Tricks
關閉|Close
配樂暫時無法播放，點下方音符可重試。|Music unavailable. Tap the note to retry.
繼續遊戲|Resume
回到標題畫面|Return to Title
回到封面|Return to Title
開新局會更新自動存檔，手動存檔會保留。|A new match replaces your autosave. Manual saves stay intact.
你的醉意上限為 20，貓貓先醉就算你贏。|Your tolerance is 20. Win by getting Maomao drunk first.
三杯盲選|Three Hidden Cups
你和貓貓各選一杯。貓貓先達醉意上限就算你贏，你先達上限就輸，同回合達上限算平手。|You and Maomao each choose a cup. The first to reach their tolerance loses. If both reach it in the same round, it’s a draw.
選杯與出牌|Cups and Cards
更換規則|Rule Changes
最多留四張。選牌後回桌確認，才能棄牌。|Keep up to four cards. Choose one here and confirm at the table.
達到門檻即可出牌。|Meet a card’s requirement to play it.
開局抽三張，至少一張解咒。第一回合可免費換牌一次。之後依下列機率抽牌。|Start with three cards, including at least one Lift Curse. One free opening-hand redraw. Later draws use these odds.
新牌|New
本回合已用|Played this round:
第一回合結束後會在這裡留下紀錄。|Your history begins after the first round.
返回選單|Back to Menu
回到酒桌|Back to Table
暫停、規則與更換場地|Pause, rules and venues
場地與回合資訊，點擊更換場地|Round details and venues
查看醉意與成就列表|View achievements
酒局把戲，查看全部八張手牌|Shot Tricks: all eight cards
查看全部把戲與抽牌機率|View card effects and draw odds
對話與行動|Dialogue and actions
點擊更換場地|change venue
點擊查看成就列表|view achievements
新抽到的|New: 
醉意需達|Requires
指定|Target 
選擇|Choose 
你未飲酒|You skipped
你喝|You drank 
貓貓喝|Maomao drank 
抽到|Drew 
棄掉|discarded 
成功| (success)
失敗| (failed)
貓貓醉意上限|Maomao’s tolerance
你的醉意|Your tipsiness
上限|Limit
門檻|Req.
醉意|Tipsiness
銀錢|Coins
貓貓|Maomao
你|You
`.trim().split('\n').map(row=>row.split('|')));
const keys=Object.keys(words).sort((a,b)=>b.length-a.length);
const match=new RegExp(keys.join('|'),'g');
const patterns=[
 [/^每回合開始時自動.*$/,'Preview three drinks each round. The first reroll is free, then each costs 12 coins. Keep a set to shuffle the cups, then play cards or pick a cup.'],
 [/^開局隨機抽三張牌.*$/,'Start with three random cards, including at least one Lift Curse. You may redraw all three once for free before keeping the first set of drinks. Draw one card after each round. If you have five, choose one to discard.'],
 [/^點「酒局把戲」.*$/,'See Shot Tricks for effects and draw odds. You can play several cards per round. Meeting a requirement does not spend tipsiness.'],
 [/^酒精會將.*$/,'Alcohol doubles the displayed value, including rule bonuses. A +10 cup becomes +20.'],
 [/^回魂藥一次.*$/,'Resurrection Medicine reduces tipsiness by 5, down to zero. Your tolerance drops by 1 for this match and resets to 20 next match.'],
 [/^使用酒壺後.*$/,'The flask is spent even if Maomao refuses. If she agrees, she takes two cups and you cannot play Mirror this round. Add both cups before checking the result.'],
 [/^貓貓每喝完.*$/,'Every three cups, Maomao proposes a rule. Spend 15 coins to reroll. The rule lasts until the next change.'],
 [/^你的上限為 (\d+)，貓貓的上限為 (\d+)。.*$/,'Tolerance: you $1, Maomao $2. Tap the score to view achievements.'],
 [/^醉意達 (\d+) 才能使用，目前為 (\d+)。.*$/,'Requires $1 tipsiness. You have $2.'],
 [/^醉意門檻 (\d+)，使用後消耗此牌。.*$/,'Requires $1 tipsiness. Single use.'],
 [/^貓貓已喝 (\d+) 杯，銀錢 (\d+)。.*$/,'Cups taken by Maomao: $1. Coins: $2.'],
 [/^匯入(.+?)第 (\d+) 回合並取代目前進度？.*$/,'Replace progress with $1, round $2?'],
 [/^下一輪，改玩「(.+)」吧。.*$/,'How about $1 next?'],
 [/^你用了「(.+)」。.*$/,'You played $1.'],
 [/^第 (\d+) 杯的醉意翻倍了。.*$/,'Cup $1 has been doubled.'],
 [/^第 (\d+) 杯是(.+?)，醉意 (.+)。.*$/,'Cup $1: $2 ($3).'],
 [/^.*太難喝.*$/,'…That tastes awful.'],
 [/第\s*(\d+)\s*回合/g,'Round $1'],[/第 (\d+) 杯/g,'Cup $1'],[/第 (\d+) 張/g,'Card $1'],
 [/回魂藥　醉意/g,'Resurrection Medicine: tipsiness'],[/貓貓醉意 /g,'Maomao '],
 [/已儲存至「(.+)」/,'Saved to $1'],[/覆寫「(.+)」？/,'Overwrite $1?']
];
function translate(raw){
 if(!/[一-鿿]/.test(raw))return raw;
 let t=raw.trim(),quoted=t.startsWith('「')&&t.endsWith('」');
 if(quoted)t=t.slice(1,-1);
 if(!words[t])for(const [re,sub] of patterns)t=t.replace(re,sub);
 t=t.replace(/　·　/g,' · ').replace(match,k=>words[k]).replace(/　/g,' · ').replace(/。/g,'.').replace(/[、，]/g,', ').replace(/｜/g,' — ').replace(/（/g,' (').replace(/）/g,')').replace(/ +/g,' ');
 return quoted?'“'+t+'”':t+(raw.endsWith(' ')?' ':'');
}
const globe='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12h20M4 6.5Q12 10 20 6.5M4 17.5Q12 14 20 17.5"/></svg>';
const jp=Object.fromEntries(`
藥師少女的酒詭|薬屋のショットトリック
遊戲標題畫面|タイトル画面
遊戲封面|タイトル画面
繼續酒局|つづきから
開始遊戲|はじめる
另開新局|最初から
綠青館|緑青館
紙村酒館|紙の村
造紙村|紙の村
翡翠宮|翡翠宮
簡單|やさしい
普通|ふつう
困難|むずかしい
清水|水
淡酒|濁り酒
濁酒|濁り酒
米酒|米酒
清酒|清酒
烈酒|蒸留酒
燒酎|蒸留酒
解咒|呪い解き
蜜/毒|蜜か毒か
蜜／毒|蜜か毒か
回魂藥|蘇りの薬
髮簪|簪
酒壺|酒瓶
鏡子|鏡
酒精|酒精
查看一杯的酒種與醉意|一杯だけ中身と酔いの値を確かめる
指定一杯變成清水或燒酎，各半機率|一杯を水か蒸留酒に変える。確率は半々
指定一杯變成清水或烈酒，各半機率|一杯を水か蒸留酒に変える。確率は半々
你的醉意減 5，本局醉意上限減 1|酔いを5下げる。酒量の上限も1下がる
你跳過這回合，由貓貓選杯|この手番は飲まず、猫猫に杯を選ばせる
有 50% 機率讓貓貓多喝一杯|二分の一の確率で猫猫にもう一杯飲ませる
你選兩杯一起喝，剩下一杯給貓貓|二杯を選んで飲み、残りの一杯を猫猫に渡す
指定一杯，將當前醉意值翻倍|一杯を選び、今の酔いの値を倍にする
天香之局|天香の宴
佳釀之局|美酒の宴
鴆毒之局|鴆毒の宴
只出現米酒、清酒與燒酎|米酒・清酒・蒸留酒のみ出る
只出現濁酒與燒酎|濁り酒と蒸留酒のみ出る
必有一杯雙倍醉意的燒酎|必ず一杯は酔いが倍の蒸留酒
規則已鎖定|変更不可
場地專屬酒局，抽中後不可更換|場所限定の決まり。変更できません
每次抽取新規則有 5% 機率出現場地專屬酒局，抽中後持續至本局結束，不可更換。換酒仍遵循該規則，出牌不受限制。|新しい決まりを引くたびに5%の確率で場所限定の宴が出ます。一度出ると勝負が終わるまで変更できません。酒の交換にも適用され、札の効果は変わりません。
平常酒局|いつもの酒宴
濃酒之局|濃い酒の宴
雙倍之局|倍飲みの宴
銀錢之局|銀貨の宴
迷霧之局|霧の宴
回甘之局|後味の宴
照酒杯的醉意值結算|杯に示された値どおりに計算
每杯正醉意再加 2|酔いが増す杯はさらに＋2
正醉意加倍|酔いの増加量が倍になる
結算時銀錢獎勵加倍|獲得する銀貨が倍になる
所有手牌的門檻提高 2 點|すべての札の使用条件が2上がる
清水降低的醉意加倍|水で下がる酔いが倍になる
先看看這三杯。要換一組嗎？|まずはこの三杯です。取り替えますか？
這回的酒，你可看好了？|今度の三杯、よく見ておきましたか？
選定酒組後會打亂順序，再出牌或選杯。|杯を混ぜた後、札を使うか一杯選びます。
這一組聞起來挺有意思。|……へえ。面白い香りがしますね。
再次換酒需 12 銀錢。|次の交換には銀貨が12枚必要です。
順序打亂了。挑一杯吧。|さて、どの杯にしますか？
貓貓已答應多喝一杯。|猫猫はすでにもう一杯飲むと答えています。
酒壺已生效，須留兩杯給貓貓。|猫猫の分を二杯残してください。
現在可以選杯，也可以繼續出牌。|杯を選ぶか、続けて札を使えます。
醒了？可別以為還能照剛才那樣喝。|酔いはさめましたか？　次は少し控えめに。
好啊，剩下的兩杯都給我吧。|ええ、残りの二杯は私がいただきます。
你打的什麼主意，我可聞得出來。|……何を企んでいるのやら。
酒壺生效，貓貓這回合喝兩杯。|猫猫はこの手番に二杯飲みます。
貓貓婉拒了，酒壺已消耗。|猫猫に断られました。酒瓶は使用済みです。
等等！這一壺都歸我，價錢你開！|待ってください。その酒、瓶ごと買います。おいくらですか？
入口清冽，嚥下去還有回甘。好酒。|すっきりして、後に甘みが残る。いい酒ですね。
嗯，還聞得到米香。|ふむ。米の香りが残ってますね。
……也太淡了。|……ずいぶん薄いですね。
……也太難喝了。|……まずい。
……太難喝了。|……まずい。
……這是水吧。|……これ、水ですよね？
……居然輸給你了。再來一局？|……私の負けですか。もう一勝負、いかがです？
哎呀，你已經喝不下了嗎？|おや、もう飲めませんか？
這回，咱們一起醉倒了。|二人そろって酔い潰れるとは……。
已選|選択中
選一張棄掉|札を捨てる
圖鑑|図鑑
手牌已用完，回合結束時補一張。|手札がありません。手番の終わりに一枚引きます。
免費換牌|手札交換
免費換酒|無料で交換
換酒 12 錢|交換・12枚
就用這組|これで決定
點桌上的一杯指定目標。|杯を一つ選んでください。
知道了|了解
取消|取消
選兩杯後確認，才會消耗鏡子。|二杯を選んで確定すると、鏡を使います。
已選一杯，請再選另一杯。|あと一杯、選んでください。
再點已選的杯子可取消選取。|選んだ杯をもう一度押すと取り消せます。
一起喝|二杯飲む
使用手牌|札を使う
貓貓喝兩杯|猫猫は二杯飲みます
選一張棄牌|捨て札を選ぶ
手上有五張了。你要棄哪一張？|五枚ありますね。どれを捨てますか？
可改選其他牌。棄牌後進入下一回合。|選び直せます。一枚捨てると次の手番です。
棄掉此牌|この札を捨てる
下一回合|次の手番へ
揭曉勝負|結果を見る
換規則 15 錢|再抽選・15枚
接受|受ける
你贏了|あなたの勝ち
貓貓勝|猫猫の勝ち
平手|引き分け
更換場地|場所を変える
再來一局|もう一勝負
關閉配樂|音楽を止める
播放配樂|音楽を流す
配樂開啟|音楽あり
配樂關閉|音楽なし
配樂|音楽
無法讀取存檔|セーブデータを読み込めません
瀏覽器無法儲存，請到「存檔」匯出備份。|保存できません。セーブ画面から書き出してください。
找不到可用的存檔。|読み込める記録がありません。
已讀取|読込完了
目前無法寫入本機，請匯出備份。|本体に保存できません。記録を書き出してください。
行動後自動存檔。更換裝置或遊戲檔前，請先匯出進度。|操作のたびに自動で保存します。端末やゲームファイルを替える前に、記録を書き出してください。
確定|決定
尚無紀錄|記録なし
已儲存至|保存先
覆寫|上書き
儲存|セーブ
讀取後會取代目前進度。|読み込むと今の進行状況が置き換わります。
讀取|ロード
檔案無法讀取，請選擇本遊戲匯出的 JSON。|このゲームから書き出したJSONファイルを選んでください。
匯出進度|書き出す
匯入存檔|取り込む
退出全螢幕|全画面を解除
全螢幕|全画面
可使用系統返回鍵離開全螢幕。|端末の戻るボタンで全画面を解除できます。
瀏覽器不支援全螢幕，已調整為頁面滿版。|全画面に対応していないため、画面に合わせて表示します。
存檔與讀檔|セーブ・ロード
自動存檔|オートセーブ
存檔|記録
暫停酒局|ひと休み
選擇場地|場所を選ぶ
酒局規則|遊び方
成就列表|実績一覧
酒局把戲|酒の仕掛け
關閉|閉じる
配樂暫時無法播放，點下方音符可重試。|音楽を再生できません。音符を押して再試行してください。
繼續遊戲|勝負に戻る
回到標題畫面|タイトルに戻る
回到封面|タイトルに戻る
開新局會更新自動存檔，手動存檔會保留。|新しく始めるとオートセーブが更新されます。手動で保存した記録は残ります。
你的醉意上限為 20，貓貓先醉就算你贏。|あなたの酒量の上限は20。猫猫が先に酔い潰れたら勝ちです。
三杯盲選|三つの杯
你和貓貓各選一杯。貓貓先達醉意上限就算你贏，你先達上限就輸，同回合達上限算平手。|あなたと猫猫が一杯ずつ選びます。酔いが先に酒量の上限に達した方が負け。同じ手番で二人とも上限に達すると引き分けです。
選杯與出牌|杯の選び方と札の使い方
更換規則|決まりの変更
最多留四張。選牌後回桌確認，才能棄牌。|手札は四枚まで。捨てる札を選び、卓に戻って確定します。
達到門檻即可出牌。|条件を満たした札を使えます。
開局抽三張，至少一張解咒。第一回合可免費換牌一次。之後依下列機率抽牌。|最初の三枚には呪い解きが必ず一枚以上入ります。初回のみ手札を無料で引き直せます。以降は下の確率で引きます。
新牌|新札
本回合已用|この手番で使った札
第一回合結束後會在這裡留下紀錄。|最初の手番が終わると、ここに記録が残ります。
返回選單|メニューに戻る
回到酒桌|卓に戻る
暫停、規則與更換場地|一時停止・遊び方・場所の変更
場地與回合資訊，點擊更換場地|場所と手番の情報。押して場所を変更
查看醉意與成就列表|酔いと実績一覧を見る
酒局把戲，查看全部八張手牌|酒の仕掛け。八種類の札を見る
查看全部把戲與抽牌機率|札の効果と引く確率を見る
對話與行動|会話と操作
點擊更換場地|押して場所を変更
點擊查看成就列表|押して実績一覧を見る
新抽到的|引いた札：
醉意需達|必要な酔い
指定|指定：
選擇|選択：
你未飲酒|あなたは飲まず
你喝|あなた：
貓貓喝|猫猫：
抽到|引いた札：
棄掉|捨てた札：
成功|成功
失敗|失敗
貓貓醉意上限|猫猫の酒量
你的醉意|あなたの酔い
上限|上限
門檻|条件
醉意|酔い
銀錢|銀貨
貓貓|猫猫
你|あなた
`.trim().split('\n').map(x=>x.split('|')));
const jpKeys=new RegExp(Object.keys(jp).sort((a,b)=>b.length-a.length).join('|'),'g');
function japan(raw){
 if(!/[一-鿿]/.test(raw))return raw;
 const orig=raw.trim(),quote=orig.startsWith('「')&&orig.endsWith('」');
 let t=quote?orig.slice(1,-1):orig;
 const exact=jp[t];
 if(exact)t=exact;
 else if(t.endsWith('。')&&jp[t.slice(0,-1)])t=jp[t.slice(0,-1)]+'。';
 else if(/^每回合開始時自動/.test(t))t='手番の初めに三杯の中身と酔いの値がわかります。交換は初回無料、二回目からは銀貨12枚。「これで決定」を押すと杯が混ざります。札を使うか、一杯選んでください。';
 else if(/^開局隨機抽三張牌/.test(t))t='最初の手札は三枚で、呪い解きが必ず一枚以上入ります。最初の手番で杯を確定する前に、一度だけ無料で手札をすべて引き直せます。手番を終えると一枚引きます。手札は四枚まで。五枚目を見てから捨てる札を選べます。';
 else if(/^點「酒局把戲」/.test(t))t='「酒の仕掛け」で札の効果と引く確率を確認できます。必要な酔いに達していれば、一度に何枚でも使えます。札を使っても酔いは消費しません。';
 else if(/^酒精會將/.test(t))t='酒精は、その場の決まりを反映した値を倍にします。たとえば濃い酒の宴で蒸留酒が＋10なら、酒精を加えると＋20です。';
 else if(/^回魂藥一次/.test(t))t='蘇りの薬を使うと酔いが5下がります。最低は0です。酒量の上限も1下がり、次の勝負で20に戻ります。';
 else if(/^使用酒壺後/.test(t))t='酒瓶は猫猫に断られても手札からなくなります。成功すると猫猫は二杯飲み、その手番では鏡を使えません。二杯飲むときは合計してから勝敗を決めます。';
 else if(/^貓貓每喝完/.test(t))t='猫猫は三杯飲むごとに新しい決まりを提案します。銀貨15枚で引き直せます。決まりは次の変更まで続きます。';
 else if(/太難喝/.test(t))t='……まずい。';
 else if(/^你的上限為/.test(t))t=t.replace(/^你的上限為 (\d+)，貓貓的上限為 (\d+)。.*$/,'酒量の上限はあなたが$1、猫猫が$2です。酔いの表示を押すと実績一覧を確認できます。');
 else if(/^貓貓已喝/.test(t))t=t.replace(/^貓貓已喝 (\d+) 杯，銀錢 (\d+)。/,'猫猫はこれまでに$1杯。所持金は銀貨$2枚です。');
 else if(/^醉意達 /.test(t))t=t.replace(/^醉意達 (\d+) 才能使用，目前為 (\d+)。/,'必要な酔いは$1。現在は$2です。');
 else if(/^醉意門檻 /.test(t))t=t.replace(/^醉意門檻 (\d+)，使用後消耗此牌。/,'必要な酔いは$1。使うと札はなくなります。');
 else if(/^第 \d+ 杯的醉意翻倍了/.test(t))t=t.replace(/^第 (\d+) 杯的醉意翻倍了。/,'$1杯目の値を倍にしました。');
 else if(/^第 \d+ 杯是/.test(t))t=t.replace(/^第 (\d+) 杯是(.+?)，醉意 (.+)。/,(_,n,d,v)=>n+'杯目は'+(jp[d]||d)+'。酔いは'+v+'です。');
 else if(/^下一輪，/.test(t))t=t.replace(/^下一輪，改玩「(.+)」吧。/,(_,d)=>'次は「'+(jp[d]||d)+'」でいかがです？');
 else if(/^你用了/.test(t))t=t.replace(/^你用了「(.+)」。/,(_,d)=>'「'+(jp[d]||d)+'」を使いました。');
 else if(/^匯入/.test(t))t=t.replace(/^匯入(.+?)第 (\d+) 回合並取代目前進度？/,(_,v,n)=>(jp[v]||v)+'の第'+n+'手を読み込み、今の記録を置き換えますか？');
 else t=t.replace(/^覆寫「(.+)」？/,'「$1」を上書きしますか？').replace(/^已儲存至「(.+)」/,'「$1」に保存しました')
  .replace(/第\s*(\d+)\s*回合/g,'第$1手').replace(/第 (\d+) 杯/g,'$1杯目').replace(/第 (\d+) 張/g,'$1枚目')
  .replace(/貓貓醉意 /g,'猫猫の酔い ').replace(/　·　/g,' ・ ')
  .replace(jpKeys,k=>jp[k]).replace(/，/g,'、');
 return (quote?'「'+t+'」':t)+(raw.endsWith(' ')?' ':'');
}
const mark=cover.querySelector('.herbalWordmark');
if(mark){
 const group=document.createElementNS('http://www.w3.org/2000/svg','g');
 group.id='mmJaMark';
 group.innerHTML=`
 <g fill="#fff9ea" stroke="#bd2637" stroke-width="1.4" paint-order="stroke" style="filter:drop-shadow(0 0 2px #d51d35) drop-shadow(0 0 5px #d63148)">
 <text x="-183" y="584" font-size="51" letter-spacing="-2">薬屋</text></g>
 <g transform="translate(-68 565) rotate(45)"><rect x="-14" y="-14" width="28" height="28" stroke="#fff4d5" fill="#180d0f"/><rect x="-11.5" y="-11.5" width="23" height="23" fill="none" stroke="#eed5b2" stroke-width=".65"/></g>
 <text x="-68" y="572" text-anchor="middle" font-size="20" fill="#fff7ea">の</text>
 <text x="-46" y="577" font-size="28" textLength="228" lengthAdjust="spacingAndGlyphs" fill="#150c0b" stroke="#fff3d6" stroke-width="2.8" paint-order="stroke" style="filter:drop-shadow(0 0 2px #fff5db)">ショットトリック</text>
 <text x="0" text-anchor="middle" y="604" fill="#ffedc6" font-size="11" letter-spacing="2.1" style="font-family:Georgia,serif;font-weight:bold;filter:drop-shadow(0 1px 2px #1c0706)">KUSURIYA NO SHOT TRICK</text>`;
 mark.after(group);
}

const viWords={
 "藥師少女的酒詭": "Dược sư đấu rượu",
 "遊戲標題畫面": "Màn hình tựa đề",
 "遊戲封面": "Màn hình tựa đề",
 "繼續酒局": "Chơi tiếp",
 "開始遊戲": "Bắt đầu",
 "另開新局": "Ván mới",
 "綠青館": "Lục Thanh Quán",
 "紙村酒館": "Quán rượu Làng Giấy",
 "造紙村": "Làng Giấy",
 "翡翠宮": "Cung Phỉ Thúy",
 "簡單": "Dễ",
 "普通": "Vừa",
 "困難": "Khó",
 "清水": "Nước",
 "淡酒": "Rượu nhẹ",
 "濁酒": "Rượu đục",
 "米酒": "Rượu gạo",
 "清酒": "Sake",
 "烈酒": "Rượu mạnh",
 "燒酎": "Shōchū",
 "解咒": "Giải chú",
 "蜜/毒": "Mật / Độc",
 "蜜／毒": "Mật / Độc",
 "回魂藥": "Thuốc hồi hồn",
 "髮簪": "Trâm cài",
 "酒壺": "Bình rượu",
 "鏡子": "Gương",
 "酒精": "Cồn",
 "查看一杯的酒種與醉意": "Xem loại đồ uống và độ say của một chén",
 "指定一杯變成清水或燒酎，各半機率": "Biến một chén thành nước hoặc Shōchū, mỗi loại 50%",
 "指定一杯變成清水或烈酒，各半機率": "Biến một chén thành nước hoặc rượu mạnh, mỗi loại 50%",
 "你的醉意減 5，本局醉意上限減 1": "Giảm 5 độ say và 1 tửu lượng trong ván này",
 "你跳過這回合，由貓貓選杯": "Bỏ lượt để Miêu Miêu chọn chén",
 "有 50% 機率讓貓貓多喝一杯": "Có 50% cơ hội khiến Miêu Miêu uống thêm một chén",
 "你選兩杯一起喝，剩下一杯給貓貓": "Bạn uống hai chén, chừa chén còn lại cho Miêu Miêu",
 "指定一杯，將當前醉意值翻倍": "Nhân đôi độ say hiện tại của một chén",
 "天香之局": "Thiên Hương",
 "佳釀之局": "Mỹ Tửu",
 "鴆毒之局": "Trấm Độc",
 "只出現米酒、清酒與燒酎": "Chỉ có rượu gạo, sake và Shōchū",
 "只出現濁酒與燒酎": "Chỉ có rượu đục và Shōchū",
 "必有一杯雙倍醉意的燒酎": "Luôn có một chén Shōchū có độ say gấp đôi",
 "規則已鎖定": "Đã khóa luật",
 "場地專屬酒局，抽中後不可更換": "Luật riêng của địa điểm, không thể đổi",
 "每次抽取新規則有 5% 機率出現場地專屬酒局，抽中後持續至本局結束，不可更換。換酒仍遵循該規則，出牌不受限制。": "Mỗi lần rút luật có 5% cơ hội gặp luật riêng của địa điểm. Luật này giữ nguyên đến hết ván. Đổi rượu vẫn theo luật đó; hiệu ứng bài không đổi.",
 "平常酒局": "Thường lệ",
 "濃酒之局": "Rượu nồng",
 "雙倍之局": "Gấp đôi",
 "銀錢之局": "Thưởng bạc",
 "迷霧之局": "Sương mù",
 "回甘之局": "Hậu ngọt",
 "照酒杯的醉意值結算": "Tính độ say ghi trên chén",
 "每杯正醉意再加 2": "Chén có độ say dương được cộng thêm 2",
 "正醉意加倍": "Nhân đôi độ say dương",
 "結算時銀錢獎勵加倍": "Nhân đôi tiền thưởng",
 "所有手牌的門檻提高 2 點": "Tăng ngưỡng dùng mọi lá bài thêm 2",
 "清水降低的醉意加倍": "Nước giảm độ say gấp đôi",
 "先看看這三杯。要換一組嗎？": "Xem ba chén này đi. Muốn đổi không?",
 "這回的酒，你可看好了？": "Nhìn kỹ rượu chưa?",
 "選定酒組後會打亂順序，再出牌或選杯。": "Chốt bộ để xáo chén, rồi đánh bài hoặc chọn chén.",
 "這一組聞起來挺有意思。": "Mùi lần này thú vị đấy.",
 "再次換酒需 12 銀錢。": "Đổi tiếp tốn 12 đồng bạc.",
 "順序打亂了。挑一杯吧。": "Xáo xong rồi. Chọn một chén đi.",
 "貓貓已答應多喝一杯。": "Miêu Miêu đồng ý uống thêm một chén.",
 "酒壺已生效，須留兩杯給貓貓。": "Bình rượu đã có tác dụng. Chừa hai chén cho Miêu Miêu.",
 "現在可以選杯，也可以繼續出牌。": "Chọn chén hoặc đánh thêm bài.",
 "醒了？可別以為還能照剛才那樣喝。": "Tỉnh rồi à? Đừng tưởng vẫn uống được như trước nhé.",
 "好啊，剩下的兩杯都給我吧。": "Được thôi, cứ để hai chén kia cho ta.",
 "你打的什麼主意，我可聞得出來。": "Ta ngửi ra mưu của ngươi rồi.",
 "酒壺生效，貓貓這回合喝兩杯。": "Bình rượu có hiệu lực. Miêu Miêu uống hai chén.",
 "貓貓婉拒了，酒壺已消耗。": "Miêu Miêu từ chối. Đã mất lá Bình rượu.",
 "等等！這一壺都歸我，價錢你開！": "Khoan! Để cả bình cho ta, giá nào cũng được!",
 "入口清冽，嚥下去還有回甘。好酒。": "Thanh mát, hậu lại ngọt. Rượu ngon.",
 "嗯，還聞得到米香。": "Ừm, vẫn còn thơm mùi gạo.",
 "……也太淡了。": "…Nhạt quá.",
 "……也太難喝了。": "…Khó uống quá.",
 "……太難喝了。": "…Khó uống quá.",
 "……這是水吧。": "…Nước mà.",
 "……居然輸給你了。再來一局？": "…Ta lại thua rồi. Ván nữa chứ?",
 "哎呀，你已經喝不下了嗎？": "Ơ kìa, hết uống nổi rồi à?",
 "這回，咱們一起醉倒了。": "Lần này cả hai cùng say rồi.",
 "已選": "Đã chọn",
 "選一張棄掉": "Bỏ một lá",
 "圖鑑": "Cẩm nang",
 "手牌已用完，回合結束時補一張。": "Hết bài. Cuối lượt sẽ rút một lá.",
 "免費換牌": "Đổi bài",
 "免費換酒": "Đổi miễn phí",
 "換酒 12 錢": "Đổi · 12 bạc",
 "就用這組": "Chốt bộ",
 "點桌上的一杯指定目標。": "Chạm vào một chén trên bàn.",
 "知道了": "Đã hiểu",
 "取消": "Hủy",
 "選兩杯後確認，才會消耗鏡子。": "Chỉ mất Gương sau khi xác nhận hai chén.",
 "已選一杯，請再選另一杯。": "Đã chọn một chén. Chọn thêm một chén.",
 "再點已選的杯子可取消選取。": "Chạm lại để bỏ chọn.",
 "一起喝": "Uống cả hai",
 "使用手牌": "Dùng bài",
 "貓貓喝兩杯": "Miêu Miêu uống hai chén",
 "選一張棄牌": "Chọn lá bỏ",
 "手上有五張了。你要棄哪一張？": "Năm lá rồi. Ngươi định bỏ lá nào?",
 "可改選其他牌。棄牌後進入下一回合。": "Có thể chọn lại. Bỏ bài để sang lượt sau.",
 "棄掉此牌": "Bỏ lá này",
 "下一回合": "Lượt sau",
 "揭曉勝負": "Xem kết quả",
 "換規則 15 錢": "Đổi luật · 15 bạc",
 "接受": "Đồng ý",
 "你贏了": "Bạn thắng",
 "貓貓勝": "Miêu Miêu thắng",
 "平手": "Hòa",
 "更換場地": "Đổi địa điểm",
 "再來一局": "Chơi lại",
 "關閉配樂": "Tắt nhạc",
 "播放配樂": "Bật nhạc",
 "配樂開啟": "Nhạc bật",
 "配樂關閉": "Nhạc tắt",
 "配樂": "Nhạc",
 "無法讀取存檔": "Không đọc được bản lưu",
 "瀏覽器無法儲存，請到「存檔」匯出備份。": "Không lưu được. Hãy vào mục Lưu để xuất bản sao.",
 "找不到可用的存檔。": "Không có bản lưu khả dụng.",
 "已讀取": "Đã tải",
 "目前無法寫入本機，請匯出備份。": "Không lưu được trên thiết bị. Hãy xuất bản sao.",
 "行動後自動存檔。更換裝置或遊戲檔前，請先匯出進度。": "Tự lưu sau mỗi thao tác. Hãy xuất tiến độ trước khi đổi thiết bị hoặc tệp trò chơi.",
 "確定": "Xác nhận",
 "尚無紀錄": "Chưa có dữ liệu",
 "已儲存至": "Đã lưu vào",
 "覆寫": "Ghi đè",
 "儲存": "Lưu",
 "讀取後會取代目前進度。": "Tải bản lưu sẽ thay thế tiến độ hiện tại.",
 "讀取": "Tải",
 "檔案無法讀取，請選擇本遊戲匯出的 JSON。": "Không đọc được tệp. Hãy chọn tệp JSON do trò chơi xuất ra.",
 "匯出進度": "Xuất tiến độ",
 "匯入存檔": "Nhập bản lưu",
 "退出全螢幕": "Thoát toàn màn hình",
 "全螢幕": "Toàn màn hình",
 "可使用系統返回鍵離開全螢幕。": "Dùng nút quay lại để thoát toàn màn hình.",
 "瀏覽器不支援全螢幕，已調整為頁面滿版。": "Trình duyệt không hỗ trợ toàn màn hình. Đã mở rộng vừa trang.",
 "存檔與讀檔": "Lưu và tải",
 "自動存檔": "Tự lưu",
 "存檔": "Bản lưu",
 "暫停酒局": "Tạm dừng",
 "選擇場地": "Chọn địa điểm",
 "酒局規則": "Luật chơi",
 "成就列表": "Thành tựu",
 "酒局把戲": "Mẹo đấu rượu",
 "關閉": "Đóng",
 "配樂暫時無法播放，點下方音符可重試。": "Không phát được nhạc. Chạm nốt nhạc để thử lại.",
 "繼續遊戲": "Tiếp tục",
 "回到標題畫面": "Về trang đầu",
 "回到封面": "Về trang đầu",
 "開新局會更新自動存檔，手動存檔會保留。": "Ván mới sẽ ghi đè bản tự lưu. Các bản lưu thủ công vẫn được giữ.",
 "你的醉意上限為 20，貓貓先醉就算你贏。": "Tửu lượng của bạn là 20. Miêu Miêu say trước thì bạn thắng.",
 "三杯盲選": "Chọn chén úp",
 "你和貓貓各選一杯。貓貓先達醉意上限就算你贏，你先達上限就輸，同回合達上限算平手。": "Mỗi người chọn một chén. Ai đạt ngưỡng say trước sẽ thua. Nếu cả hai cùng đạt ngưỡng trong một lượt thì hòa.",
 "選杯與出牌": "Chọn chén và đánh bài",
 "更換規則": "Đổi luật",
 "最多留四張。選牌後回桌確認，才能棄牌。": "Giữ tối đa bốn lá. Chọn lá rồi về bàn xác nhận để bỏ.",
 "達到門檻即可出牌。": "Đủ độ say là có thể dùng bài.",
 "開局抽三張，至少一張解咒。第一回合可免費換牌一次。之後依下列機率抽牌。": "Ba lá đầu có ít nhất một lá Giải chú. Được đổi bài miễn phí một lần ở lượt đầu. Các lượt sau rút theo tỉ lệ dưới đây.",
 "新牌": "Lá mới",
 "本回合已用": "Đã dùng lượt này",
 "第一回合結束後會在這裡留下紀錄。": "Lịch sử hiện sau lượt đầu.",
 "返回選單": "Về menu",
 "回到酒桌": "Về bàn rượu",
 "暫停、規則與更換場地": "Tạm dừng, luật và địa điểm",
 "場地與回合資訊，點擊更換場地": "Địa điểm và lượt chơi. Chạm để đổi nơi.",
 "查看醉意與成就列表": "Xem độ say và thành tựu",
 "酒局把戲，查看全部八張手牌": "Xem cả tám lá bài",
 "查看全部把戲與抽牌機率": "Xem các lá bài và tỉ lệ rút",
 "對話與行動": "Hội thoại và thao tác",
 "點擊更換場地": "Chạm để đổi nơi",
 "點擊查看成就列表": "Chạm để xem thành tựu",
 "新抽到的": "Vừa rút",
 "醉意需達": "Cần độ say",
 "指定": "Chỉ định",
 "選擇": "Chọn",
 "你未飲酒": "Bạn không uống",
 "你喝": "Bạn uống ",
 "貓貓喝": "Miêu Miêu uống ",
 "抽到": "Rút ",
 "棄掉": "Bỏ ",
 "成功": "Thành công",
 "失敗": "Thất bại",
 "貓貓醉意上限": "Tửu lượng Miêu Miêu",
 "你的醉意": "Độ say của bạn",
 "上限": "Giới hạn",
 "門檻": "Ngưỡng",
 "醉意": "Độ say",
 "銀錢": "Bạc",
 "貓貓": "Miêu Miêu",
 "你": "Bạn",
 "酒局紀錄": "Lịch sử",
 "查看醉意與酒局紀錄": "Xem độ say và lịch sử",
 "點擊查看酒局紀錄": "Chạm để xem lịch sử",
 "造紙村與花街": "Làng Giấy",
 "酒局記錄": "Lịch sử"
};
const viRe=new RegExp(Object.keys(viWords).sort((a,b)=>b.length-a.length).join('|'),'g');
const viSubs=[
 "Đầu lượt, xem ba chén. Đổi lần đầu miễn phí, sau đó mất 12 đồng bạc mỗi lần. Chốt bộ để xáo chén rồi đánh bài hoặc chọn chén.",
 "Bắt đầu với ba lá ngẫu nhiên, có ít nhất một lá Giải chú. Có thể đổi cả ba lá miễn phí một lần trước khi chốt bộ rượu đầu tiên. Cuối lượt rút một lá. Khi có năm lá, phải bỏ một lá.",
 "Mở Mẹo đấu rượu để xem tác dụng và tỉ lệ rút bài. Có thể đánh nhiều lá mỗi lượt. Dùng bài không trừ độ say.",
 "Cồn nhân đôi số đang hiển thị, kể cả phần cộng theo luật. Chén +10 thành +20.",
 "Thuốc hồi hồn giảm 5 độ say, thấp nhất là 0. Tửu lượng giảm 1 trong ván này và trở lại 20 ở ván sau.",
 "Miêu Miêu từ chối thì vẫn mất Bình rượu. Nếu đồng ý, nàng uống hai chén và bạn không thể dùng Gương lượt này. Cộng cả hai chén rồi mới xét kết quả.",
 "Cứ uống hết ba chén, Miêu Miêu lại đề xuất luật mới. Đổi luật tốn 15 đồng bạc. Luật có hiệu lực đến lần đổi sau.",
 "Tửu lượng của bạn là $1, của Miêu Miêu là $2. Chạm bảng điểm để xem thành tựu.",
 "Cần độ say $1. Hiện có $2.",
 "Cần độ say $1. Chỉ dùng một lần.",
 "Miêu Miêu đã uống $1 chén. Bạc còn $2.",
 "Thay tiến độ hiện tại bằng $1, lượt $2?",
 "Lượt tới chơi theo luật “$1” nhé?",
 "Bạn đã dùng “$1”.",
 "Độ say chén $1 đã tăng gấp đôi.",
 "Chén $1 là $2 ($3).",
 "…Khó uống quá.",
 "Lượt $1",
 "Chén $1",
 "Lá $1",
 "Thuốc hồi hồn · Độ say",
 "Miêu Miêu ",
 "Đã lưu vào $1",
 "Ghi đè $1?"
];
const viRules=patterns.map(([re],i)=>[re,viSubs[i]]);
function viet(raw){
 if(!/[一-鿿]/.test(raw))return raw;
 let t=raw.trim(),q=t.startsWith('「')&&t.endsWith('」');
 if(q)t=t.slice(1,-1);
 if(/^.+　貓貓醉意上限 /.test(t))return t.split('　')[0].replace(viRe,k=>viWords[k])+'\nTửu lượng Miêu Miêu: '+t.split(' ').pop();
 if(!viWords[t])for(const [re,sub] of viRules)if(sub)t=t.replace(re,sub);
 t=t.replace(viRe,k=>viWords[k]).replace(/　·　/g,' · ').replace(/　/g,' · ').replace(/。/g,'.').replace(/[、，]/g,', ').replace(/｜/g,' — ').replace(/（/g,' (').replace(/）/g,')').replace(/ +/g,' ').replace(/！/g,'!').replace(/？/g,'?');
 return (q?'“'+t+'”':t)+(raw.endsWith(' ')?' ':'');
}
if(mark){
 const v=document.createElementNS('http://www.w3.org/2000/svg','g');
 v.id='mmViMark';
 v.innerHTML=`<g text-anchor="middle"
style="filter:drop-shadow(0 1px 2px #390911)
drop-shadow(0 0 5px #ad1935)">
<path d="M-130 535h48m164 0h48" stroke="#efcb86"/>
<use href="#smallFloret" x="-73" y="535"/>
<use href="#smallFloret" x="73" y="535"/>
<text y="543" fill="#ffdf99"
style="font:bold 25px Georgia,serif">Dược sư</text>
<text y="590" fill="#fff4d8"
stroke="#89172b" stroke-width="2"
paint-order="stroke"
style="font:bold 49px Georgia,serif">đấu rượu</text>
</g>`;
mark.after(v);
}

const koWords={
 "藥師少女的酒詭": "약사의 샷 트릭",
 "遊戲標題畫面": "타이틀 화면",
 "遊戲封面": "타이틀 화면",
 "繼續酒局": "이어하기",
 "開始遊戲": "게임 시작",
 "另開新局": "새 게임",
 "綠青館": "녹청관",
 "紙村酒館": "종이 마을 주점",
 "造紙村": "종이 마을",
 "翡翠宮": "비취궁",
 "簡單": "쉬움",
 "普通": "보통",
 "困難": "어려움",
 "清水": "물",
 "淡酒": "약한 술",
 "濁酒": "탁주",
 "米酒": "쌀술",
 "清酒": "청주",
 "烈酒": "독주",
 "燒酎": "소주",
 "解咒": "해주",
 "蜜/毒": "꿀 / 독",
 "蜜／毒": "꿀 / 독",
 "回魂藥": "소생약",
 "髮簪": "비녀",
 "酒壺": "술병",
 "鏡子": "거울",
 "酒精": "알코올",
 "查看一杯的酒種與醉意": "한 잔의 내용물과 취기를 확인합니다",
 "指定一杯變成清水或燒酎，各半機率": "한 잔을 각각 50% 확률로 물이나 소주로 바꿉니다",
 "指定一杯變成清水或烈酒，各半機率": "한 잔을 각각 50% 확률로 물이나 독주로 바꿉니다",
 "你的醉意減 5，本局醉意上限減 1": "취기가 5 줄고 이번 판의 주량이 1 줄어듭니다",
 "你跳過這回合，由貓貓選杯": "이번 턴을 건너뛰고 마오마오가 잔을 고릅니다",
 "有 50% 機率讓貓貓多喝一杯": "50% 확률로 마오마오가 한 잔 더 마십니다",
 "你選兩杯一起喝，剩下一杯給貓貓": "두 잔을 골라 마시고 남은 한 잔은 마오마오에게 줍니다",
 "指定一杯，將當前醉意值翻倍": "한 잔의 현재 취기를 두 배로 만듭니다",
 "天香之局": "천향의 연회",
 "佳釀之局": "미주의 연회",
 "鴆毒之局": "짐독의 연회",
 "只出現米酒、清酒與燒酎": "쌀술, 청주, 소주만 나옵니다",
 "只出現濁酒與燒酎": "탁주와 소주만 나옵니다",
 "必有一杯雙倍醉意的燒酎": "소주 한 잔의 취기는 반드시 두 배입니다",
 "規則已鎖定": "규칙 잠김",
 "場地專屬酒局，抽中後不可更換": "장소 전용 규칙은 변경할 수 없습니다",
 "每次抽取新規則有 5% 機率出現場地專屬酒局，抽中後持續至本局結束，不可更換。換酒仍遵循該規則，出牌不受限制。": "새 규칙을 뽑을 때마다 5% 확률로 장소 전용 규칙이 나옵니다. 한 번 나오면 판이 끝날 때까지 유지됩니다. 술을 교환해도 적용되며 카드 효과는 그대로입니다.",
 "平常酒局": "기본 규칙",
 "濃酒之局": "독한 술",
 "雙倍之局": "취기 두 배",
 "銀錢之局": "은화 두 배",
 "迷霧之局": "안갯속",
 "回甘之局": "달콤한 뒷맛",
 "照酒杯的醉意值結算": "잔에 표시된 취기를 그대로 적용합니다",
 "每杯正醉意再加 2": "취기가 양수인 잔마다 2를 더합니다",
 "正醉意加倍": "양수인 취기가 두 배가 됩니다",
 "結算時銀錢獎勵加倍": "받는 은화가 두 배가 됩니다",
 "所有手牌的門檻提高 2 點": "모든 카드의 사용 조건이 2씩 오릅니다",
 "清水降低的醉意加倍": "물을 마시면 취기가 두 배로 줄어듭니다",
 "先看看這三杯。要換一組嗎？": "세 잔을 잘 보세요. 바꾸시겠어요?",
 "這回的酒，你可看好了？": "이번 술은 잘 살펴보셨나요?",
 "選定酒組後會打亂順序，再出牌或選杯。": "잔을 섞은 뒤 카드를 내거나 잔을 고르세요.",
 "這一組聞起來挺有意思。": "이번엔 향이 꽤 흥미롭네요.",
 "再次換酒需 12 銀錢。": "다시 바꾸려면 은화 12개가 필요합니다.",
 "順序打亂了。挑一杯吧。": "잔을 섞었어요. 하나 고르세요.",
 "貓貓已答應多喝一杯。": "마오마오가 한 잔 더 마시기로 했습니다.",
 "酒壺已生效，須留兩杯給貓貓。": "술병 효과로 마오마오에게 두 잔을 남겨야 합니다.",
 "現在可以選杯，也可以繼續出牌。": "잔을 고르거나 카드를 더 낼 수 있습니다.",
 "醒了？可別以為還能照剛才那樣喝。": "술이 깨셨나요? 아까만큼 마실 수 있을 거라 생각하진 마세요.",
 "好啊，剩下的兩杯都給我吧。": "좋아요. 남은 두 잔은 제가 마시죠.",
 "你打的什麼主意，我可聞得出來。": "무슨 속셈인지 냄새만 맡아도 알겠네요.",
 "酒壺生效，貓貓這回合喝兩杯。": "술병 성공! 이번 턴에 마오마오가 두 잔을 마십니다.",
 "貓貓婉拒了，酒壺已消耗。": "마오마오가 사양했습니다. 술병은 소모됐습니다.",
 "等等！這一壺都歸我，價錢你開！": "잠깐만요! 이 술은 한 병 다 살게요. 얼마면 되죠?",
 "入口清冽，嚥下去還有回甘。好酒。": "첫맛은 맑고 끝맛은 달군요. 좋은 술이에요.",
 "嗯，還聞得到米香。": "음, 쌀 향도 남아 있네요.",
 "……也太淡了。": "……너무 싱거운데요.",
 "……也太難喝了。": "……정말 맛없네요.",
 "……太難喝了。": "……맛없네요.",
 "……這是水吧。": "……이거 물이죠?",
 "……居然輸給你了。再來一局？": "……제가 지다니. 한 판 더 하실래요?",
 "哎呀，你已經喝不下了嗎？": "어머, 벌써 못 마시겠어요?",
 "這回，咱們一起醉倒了。": "이번엔 둘 다 취해 버렸네요.",
 "已選": "선택함",
 "選一張棄掉": "한 장 버리기",
 "圖鑑": "도감",
 "手牌已用完，回合結束時補一張。": "손에 카드가 없습니다. 턴이 끝나면 한 장 뽑습니다.",
 "免費換牌": "패 교환",
 "免費換酒": "무료 교환",
 "換酒 12 錢": "교환 · 은화 12",
 "就用這組": "이대로 진행",
 "點桌上的一杯指定目標。": "탁자 위의 잔 하나를 누르세요.",
 "知道了": "확인",
 "取消": "취소",
 "選兩杯後確認，才會消耗鏡子。": "두 잔을 고르고 확정해야 거울이 소모됩니다.",
 "已選一杯，請再選另一杯。": "한 잔을 골랐습니다. 한 잔 더 고르세요.",
 "再點已選的杯子可取消選取。": "고른 잔을 다시 누르면 선택이 취소됩니다.",
 "一起喝": "두 잔 마시기",
 "使用手牌": "카드 사용",
 "貓貓喝兩杯": "마오마오가 두 잔 마시기",
 "選一張棄牌": "버릴 카드 선택",
 "手上有五張了。你要棄哪一張？": "카드가 다섯 장이네요. 뭘 버리실 건가요?",
 "可改選其他牌。棄牌後進入下一回合。": "다시 고를 수 있습니다. 버리면 다음 턴으로 넘어갑니다.",
 "棄掉此牌": "이 카드 버리기",
 "下一回合": "다음 턴",
 "揭曉勝負": "결과 보기",
 "換規則 15 錢": "규칙 변경 · 은화 15",
 "接受": "수락",
 "你贏了": "승리",
 "貓貓勝": "마오마오 승리",
 "平手": "무승부",
 "更換場地": "장소 변경",
 "再來一局": "한 판 더",
 "關閉配樂": "음악 끄기",
 "播放配樂": "음악 켜기",
 "配樂開啟": "음악 켜짐",
 "配樂關閉": "음악 꺼짐",
 "配樂": "음악",
 "無法讀取存檔": "저장 데이터를 불러올 수 없습니다",
 "瀏覽器無法儲存，請到「存檔」匯出備份。": "저장할 수 없습니다. 저장 메뉴에서 백업을 내보내세요.",
 "找不到可用的存檔。": "불러올 저장 데이터가 없습니다.",
 "已讀取": "불러오기 완료",
 "目前無法寫入本機，請匯出備份。": "기기에 저장할 수 없습니다. 백업을 내보내세요.",
 "行動後自動存檔。更換裝置或遊戲檔前，請先匯出進度。": "행동할 때마다 자동 저장됩니다. 기기나 게임 파일을 바꾸기 전에 진행 상황을 내보내세요.",
 "確定": "확인",
 "尚無紀錄": "기록 없음",
 "已儲存至": "저장 완료",
 "覆寫": "덮어쓰기",
 "儲存": "저장",
 "讀取後會取代目前進度。": "불러오면 현재 진행 상황이 대체됩니다.",
 "讀取": "불러오기",
 "檔案無法讀取，請選擇本遊戲匯出的 JSON。": "이 게임에서 내보낸 JSON 파일을 선택하세요.",
 "匯出進度": "내보내기",
 "匯入存檔": "가져오기",
 "退出全螢幕": "전체 화면 종료",
 "全螢幕": "전체 화면",
 "可使用系統返回鍵離開全螢幕。": "기기의 뒤로 가기 버튼으로 전체 화면을 종료할 수 있습니다.",
 "瀏覽器不支援全螢幕，已調整為頁面滿版。": "전체 화면을 지원하지 않아 창 크기에 맞췄습니다.",
 "存檔與讀檔": "저장 및 불러오기",
 "自動存檔": "자동 저장",
 "存檔": "저장 슬롯",
 "暫停酒局": "일시 정지",
 "選擇場地": "장소 선택",
 "酒局規則": "게임 규칙",
 "成就列表": "업적 목록",
 "酒局把戲": "샷 트릭",
 "關閉": "닫기",
 "配樂暫時無法播放，點下方音符可重試。": "음악을 재생할 수 없습니다. 아래 음표를 눌러 다시 시도하세요.",
 "繼續遊戲": "계속하기",
 "回到標題畫面": "타이틀로",
 "回到封面": "타이틀로",
 "開新局會更新自動存檔，手動存檔會保留。": "새 게임을 시작하면 자동 저장만 덮어씁니다. 직접 저장한 데이터는 유지됩니다.",
 "你的醉意上限為 20，貓貓先醉就算你贏。": "당신의 주량은 20입니다. 마오마오가 먼저 취하면 승리합니다.",
 "三杯盲選": "세 잔 중 하나",
 "你和貓貓各選一杯。貓貓先達醉意上限就算你贏，你先達上限就輸，同回合達上限算平手。": "각자 한 잔씩 고릅니다. 먼저 주량에 도달하면 패배합니다. 같은 턴에 둘 다 도달하면 무승부입니다.",
 "選杯與出牌": "잔 선택과 카드 사용",
 "更換規則": "규칙 변경",
 "最多留四張。選牌後回桌確認，才能棄牌。": "최대 네 장까지 보유합니다. 버릴 카드를 고른 뒤 탁자에서 확정하세요.",
 "達到門檻即可出牌。": "취기 조건을 충족하면 카드를 쓸 수 있습니다.",
 "開局抽三張，至少一張解咒。第一回合可免費換牌一次。之後依下列機率抽牌。": "첫 세 장에는 해주가 한 장 이상 포함됩니다. 첫 턴에 한 번 무료로 패를 교환할 수 있습니다. 이후에는 아래 확률에 따라 뽑습니다.",
 "新牌": "새 카드",
 "本回合已用": "이번 턴에 사용함",
 "第一回合結束後會在這裡留下紀錄。": "첫 턴이 끝나면 기록이 표시됩니다.",
 "返回選單": "메뉴로",
 "回到酒桌": "술자리로",
 "暫停、規則與更換場地": "일시 정지, 규칙 및 장소 변경",
 "場地與回合資訊，點擊更換場地": "장소와 턴 정보. 눌러서 장소 변경",
 "查看醉意與成就列表": "취기 및 업적 목록 보기",
 "酒局把戲，查看全部八張手牌": "샷 트릭 카드 여덟 장 보기",
 "查看全部把戲與抽牌機率": "모든 트릭과 뽑기 확률 보기",
 "對話與行動": "대화와 행동",
 "點擊更換場地": "눌러서 장소 변경",
 "點擊查看成就列表": "눌러서 업적 보기",
 "新抽到的": "새로 뽑은 카드",
 "醉意需達": "필요 취기",
 "指定": "지정",
 "選擇": "선택",
 "你未飲酒": "마시지 않음",
 "你喝": "내가 마신 잔 ",
 "貓貓喝": "마오마오가 마신 잔 ",
 "抽到": "획득 ",
 "棄掉": "버림 ",
 "成功": "성공",
 "失敗": "실패",
 "貓貓醉意上限": "마오마오 주량",
 "你的醉意": "내 취기",
 "上限": "한도",
 "門檻": "조건",
 "醉意": "취기",
 "銀錢": "은화",
 "貓貓": "마오마오",
 "你": "나",
 "酒局紀錄": "대전 기록",
 "查看醉意與酒局紀錄": "취기 및 기록 보기",
 "點擊查看酒局紀錄": "눌러서 기록 보기",
 "造紙村與花街": "종이 마을",
 "酒局記錄": "대전 기록"
};
const koRe=new RegExp(Object.keys(koWords).sort((a,b)=>b.length-a.length).join('|'),'g');
const koSubs=[
 "턴마다 세 잔을 미리 봅니다. 첫 교환은 무료이며 이후에는 은화 12개가 듭니다. 확정하면 잔을 섞습니다. 카드를 내거나 잔을 고르세요.",
 "해주가 한 장 이상 포함된 무작위 카드 세 장으로 시작합니다. 첫 술잔을 확정하기 전에 한 번 무료로 모든 패를 다시 뽑을 수 있습니다. 매 턴이 끝나면 한 장 뽑고, 다섯 장이 되면 한 장을 버립니다.",
 "샷 트릭에서 효과와 뽑기 확률을 확인하세요. 한 턴에 여러 장을 쓸 수 있으며 사용 조건만큼 취기가 줄지는 않습니다.",
 "알코올은 규칙 효과를 포함해 표시된 취기를 두 배로 만듭니다. 예를 들어 +10은 +20이 됩니다.",
 "소생약은 취기를 5 낮춥니다. 0 아래로는 내려가지 않습니다. 이번 판의 주량도 1 줄며 다음 판에는 20으로 돌아옵니다.",
 "마오마오가 거절해도 술병은 소모됩니다. 수락하면 마오마오가 두 잔을 마시며 이번 턴에는 거울을 쓸 수 없습니다. 두 잔을 합산한 뒤 승패를 가립니다.",
 "마오마오는 세 잔을 마실 때마다 새 규칙을 제안합니다. 은화 15개로 규칙을 다시 뽑을 수 있습니다. 다음 변경까지 적용됩니다.",
 "내 주량은 $1, 마오마오의 주량은 $2입니다. 점수판을 누르면 업적을 볼 수 있습니다.",
 "취기가 $1 이상이어야 합니다. 현재 취기는 $2입니다.",
 "필요 취기 $1. 사용하면 사라집니다.",
 "마오마오가 마신 잔 수 $1 · 은화 $2",
 "현재 진행 상황을 $1 $2턴으로 바꿀까요?",
 "다음은 ‘$1’ 규칙으로 할까요?",
 "‘$1’ 카드 사용.",
 "$1번 잔의 취기가 두 배가 됐습니다.",
 "$1번 잔은 $2, 취기는 $3입니다.",
 "……정말 맛없네요.",
 "$1턴",
 "$1번 잔",
 "$1번 카드",
 "소생약 · 취기",
 "마오마오 ",
 "저장 완료 · $1",
 "‘$1’에 덮어쓸까요?"
];
const koRules=patterns.map(([re],i)=>[re,koSubs[i]]);
function korean(raw){
 if(!/[一-鿿]/.test(raw))return raw;
 let t=raw.trim(),q=t.startsWith('「')&&t.endsWith('」');
 if(q)t=t.slice(1,-1);
 if(/^.+　貓貓醉意上限 /.test(t))return t.split('　')[0].replace(koRe,k=>koWords[k])+' · 마오마오 주량 '+t.split(' ').pop();
 if(!koWords[t])for(const [re,sub] of koRules)if(sub)t=t.replace(re,sub);
 t=t.replace(koRe,k=>koWords[k]).replace(/　·　/g,' · ').replace(/　/g,' · ').replace(/。/g,'.').replace(/[、，]/g,', ').replace(/｜/g,' — ').replace(/（/g,' (').replace(/）/g,')').replace(/ +/g,' ').replace(/！/g,'!').replace(/？/g,'?');
 return (q?'“'+t+'”':t)+(raw.endsWith(' ')?' ':'');
}
if(mark){
 const v=document.createElementNS('http://www.w3.org/2000/svg','g');
 v.id='mmKoMark';
 v.innerHTML='<svg x="-183" y="513" width="191" height="94" viewBox="0 0 459 225" overflow="hidden"><image x="0" y="0" width="841" height="225" href="assets/image/3bd50859601e85ff1a57.webp"/></svg><text x="97" y="578" text-anchor="middle" fill="#211314" stroke="#fffaf0" stroke-width="5" paint-order="stroke" style="font:700 48px MMK,serif;letter-spacing:-1px;filter:drop-shadow(0 2px 2px #310710)">샷 트릭</text>';
 mark.after(v);
}
const picker=document.createElement('dialog');
picker.id='mmJaPicker';
const labels={zh:'繁體中文',en:'English',ja:'日本語',vi:'Tiếng Việt',ko:'한국어'};
const langName=()=>ko?'ko':vi?'vi':ja?'ja':en?'en':'zh';
function toggle(){
 picker.setAttribute('aria-label',ko?'언어 선택':vi?'Chọn ngôn ngữ':ja?'言語を選択':en?'Language':'選擇語言');
 picker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===langName())));
 picker.showModal();
 picker.querySelector('[aria-pressed=true]').focus({preventScroll:true});
}
for(const [id,name] of Object.entries(labels)){
 const opt=document.createElement('button');
 opt.type='button';opt.value=id;opt.lang=id==='zh'?zh:id;opt.textContent=name;
 opt.onclick=()=>{
  vi=id==='vi';ko=id==='ko';ja=id==='ja';en=id==='en';
  try{localStorage.setItem(key,id)}catch{}
  picker.close();sync();
 };
 picker.append(opt);
}
picker.onclick=e=>{if(e.target===picker)picker.close()};
game.append(picker);
function language(parent,id){
 let b=document.getElementById(id);
 if(!b){b=document.createElement('button');b.type='button';b.className='mmLang';b.onclick=toggle;b.id=id;parent.append(b)}
 if(b.dataset.lang===langName())return;
 b.dataset.lang=langName();
 b.innerHTML=globe+(parent===cover?'':ko?'언어':vi?'Ngôn ngữ':ja?'言語':en?'Language':'語言');
 b.setAttribute('aria-label',ko?'언어 선택':vi?'Chọn ngôn ngữ':ja?'言語を選択':en?'Choose language':'選擇語言');
}
const saved=new WeakMap();
function swap(el,attr=''){
 const v=attr?el.getAttribute(attr):el.data;
 if(!v)return;
 let cache=saved.get(el);
 if(!cache){cache={};saved.set(el,cache)}
 const old=cache[attr];
 
let original=old&&v===old.out?old.original:v;

if(!attr){
 const box=el.parentElement;

 if(box.matches('#cardBook > span'))
  original='酒局把戲';

 if(box.matches('.stat > b')){
  if(box.parentElement.querySelector('#enemyVal'))
   original='貓貓';

  if(box.parentElement.querySelector('#playerVal'))
   original='你';
 }
}

 let out=original;
 if(ko){
  out=el.id==='portrait'?'마오마오':korean(original);
  if(!attr&&el.parentElement?.matches('#speaker,.cardName'))el.parentElement.classList.remove('mmLong');
 }
 if(vi){
  out=el.id==='portrait'?'Miêu Miêu':viet(original);
  if(!attr&&el.parentElement?.matches('#speaker,.cardName'))el.parentElement.classList.toggle('mmLong',out.length>10);
 }
 if(ja){
   out=(attr==='alt'||attr==='aria-label')&&el.id==='portrait'?'猫猫':japan(original);
   if(!attr&&el.parentElement?.matches('#speech,#detail,#speaker,.cardName'))el.parentElement.classList.remove('mmLong');
 }
 if(en){
   out=(attr==='alt'||attr==='aria-label')&&el.id==='portrait'?'Maomao':translate(original);
   if(!attr&&original==='回魂藥'&&el.parentElement?.matches('#speaker,#hand.five .cardName'))out='Resurrection Medicine';
   if(!attr&&el.parentElement?.matches('.herbalWordmark text'))out='The Apothecary’s Shot Trick';
   
   if(!attr && el.parentElement?.matches('.cardName,#speaker')){
     if(out==='Honey / Poison')
       out='Honey /\nPoison';
     if(out==='Resurrection Medicine')
       out='Resurrection\nMedicine';
   }
   if(!attr && el.parentElement?.matches('.stageChoice small'))
     out=out.replace(/\s*·\s*/, '\n');
   if(!attr&&el.parentElement?.matches('#speaker,.cardName'))el.parentElement.classList.toggle('mmLong',out.length>11);
 }
 if(!attr&&el.parentElement?.id==='speech'&&+el.parentElement.dataset.aside)
   out=mmHiddenTalk.text(+el.parentElement.dataset.aside,document.documentElement.lang);
 out=strawTranslate(original,out);
 cache[attr]={original,out};
 if(v!==out){if(attr)el.setAttribute(attr,out);else el.data=out}
}
const attrs=['title','aria-label','alt'];
const obs=new MutationObserver(sync);
function sync(records){
 obs.disconnect();
 try{
 const lang=ko?'ko':vi?'vi':ja?'ja':en?'en':zh;
 if(document.documentElement.lang!==lang) document.documentElement.lang=lang;
 language(cover,'mmLanguage');
 if(panel.dataset.mode==='pause')language(panel,'mmPauseLanguage');
 const excluded='.mmLang,#mmJaPicker,#mmJaMark,.maPanel,#maToast';
 const textExcluded='style,script,'+excluded;
 const textNode=n=>{
   if(n.parentElement && !n.parentElement.closest(textExcluded)) swap(n);
 };
 const attrNode=(el,attr)=>{
   if(!el.closest(excluded) && el.hasAttribute(attr)) swap(el,attr);
 };
 const scan=root=>{
   if(root.nodeType===3){textNode(root);return;}
   if(root.nodeType!==1) return;
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   for(let n=walker.nextNode();n;n=walker.nextNode()) textNode(n);
   if(root!==game) for(const attr of attrs) attrNode(root,attr);
   for(const el of root.querySelectorAll('[title],[aria-label],[alt]'))
     for(const attr of attrs) attrNode(el,attr);
 };

 // A language selection still refreshes the entire interface.
 if(!Array.isArray(records)) scan(game);
 else{
   const roots=new Set();
   const changed=new Map();

   for(const r of records){
     if(r.type==='childList'){
       for(const n of r.addedNodes) if(game.contains(n)) roots.add(n);
     }else if(r.type==='characterData' && game.contains(r.target)){
       roots.add(r.target);
     }else if(r.type==='attributes' && game.contains(r.target)){
       if(!changed.has(r.target)) changed.set(r.target,new Set());
       changed.get(r.target).add(r.attributeName);
     }
   }

   const covered=n=>{
     for(let p=n.parentNode;p && p!==game;p=p.parentNode)
       if(roots.has(p)) return true;
     return false;
   };

   for(const n of roots) if(!covered(n)) scan(n);
   for(const [el,names] of changed)
     if(!roots.has(el) && !covered(el))
       for(const attr of names) attrNode(el,attr);
 }
 const title=document.querySelector('title');
 if(title?.firstChild)swap(title.firstChild);
 const word=cover.querySelector('.herbalWordmark text');
 if(word){if(en){word.setAttribute('textLength','286');word.setAttribute('lengthAdjust','spacingAndGlyphs')}
 else{word.removeAttribute('textLength');word.removeAttribute('lengthAdjust')}}
 }finally{
 obs.observe(game,{childList:true,subtree:true,characterData:true,attributeFilter:attrs});
 const title=document.querySelector('title');if(title)obs.observe(title,{childList:true,subtree:true,characterData:true});
 }
}
sync();
})();
