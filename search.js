/* 하하가족여행 — 찾기 엔진 (2026-12-10)
 * 꼭 맞는 낱말이 아니어도 찾게: ① 글자 그대로 ② 소리로(도톤보리 = 돗톤보리 = どうとんぼり) ③ 한두 글자 틀려도 ④ 초성(ㅎㅈㅅ) ⑤ 같은 뜻 낱말(지하철 = 전철)
 * 한국어 → 일본어는 여행 낱말 사전(인터넷 없이도) 먼저, 사전에 없으면 앱이 서버 번역을 불러 add()로 넘겨 줌. 화면은 app.js searchPage */
window.HFIND = (() => {
'use strict';
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
/* 비슷한 소리를 한 글자로 — 일본말을 한글로 적을 때 사람마다 다른 것(쓰·츠, 가·카, 도·토, 신·싱, 교·쿄) */
const C2 = { ㄲ: 'ㄱ', ㅋ: 'ㄱ', ㄸ: 'ㄷ', ㅌ: 'ㄷ', ㅃ: 'ㅂ', ㅍ: 'ㅂ', ㅉ: 'ㅈ', ㅊ: 'ㅈ' };
const V2 = { ㅐ: 'ㅔ', ㅒ: 'ㅔ', ㅖ: 'ㅔ', ㅙ: 'ㅔ', ㅚ: 'ㅔ', ㅞ: 'ㅔ', ㅑ: 'ㅏ', ㅕ: 'ㅓ', ㅛ: 'ㅗ', ㅠ: 'ㅜ', ㅡ: 'ㅜ', ㅘ: 'ㅏ', ㅝ: 'ㅓ', ㅢ: 'ㅣ', ㅟ: 'ㅣ' };
const J2 = { ㄲ: 'ㄱ', ㅋ: 'ㄱ', ㄳ: 'ㄱ', ㄺ: 'ㄱ', ㅁ: 'ㄴ', ㅇ: 'ㄴ', ㄵ: 'ㄴ', ㄶ: 'ㄴ', ㄻ: 'ㄴ', ㅍ: 'ㅂ', ㅄ: 'ㅂ', ㄼ: 'ㄹ', ㄽ: 'ㄹ', ㄾ: 'ㄹ', ㄿ: 'ㄹ', ㅀ: 'ㄹ', ㄷ: 'ㅅ', ㅆ: 'ㅅ', ㅈ: 'ㅅ', ㅊ: 'ㅅ', ㅌ: 'ㅅ', ㅎ: 'ㅅ' };
const HAN = /[가-힣]/, KANA = /[ぁ-ゖァ-ヺ]/, JA = /[ぁ-ゖァ-ヺ一-龯々]/;
const syl = (c, v, j) => String.fromCharCode(0xAC00 + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(j || ''));

/* 가나 → 한글 소리 */
const KMAP = (() => {
  const m = {}, V = ['ㅏ', 'ㅣ', 'ㅜ', 'ㅔ', 'ㅗ'];
  const row = (kana, c) => [...kana].forEach((k, i) => { if (k !== '　') m[k] = [c, V[i]]; });
  row('あいうえお', 'ㅇ'); row('かきくけこ', 'ㅋ'); row('がぎぐげご', 'ㄱ'); row('さしすせそ', 'ㅅ'); row('ざじずぜぞ', 'ㅈ'); row('たちつてと', 'ㅌ'); row('だぢづでど', 'ㄷ'); row('なにぬねの', 'ㄴ'); row('はひふへほ', 'ㅎ'); row('ばびぶべぼ', 'ㅂ'); row('ぱぴぷぺぽ', 'ㅍ'); row('まみむめも', 'ㅁ'); row('らりるれろ', 'ㄹ'); row('ぁぃぅぇぉ', 'ㅇ');
  m['ち'] = ['ㅊ', 'ㅣ']; m['つ'] = ['ㅊ', 'ㅡ']; m['ぢ'] = ['ㅈ', 'ㅣ']; m['づ'] = ['ㅈ', 'ㅡ']; m['す'] = ['ㅅ', 'ㅡ']; m['ず'] = ['ㅈ', 'ㅡ'];
  m['や'] = ['ㅇ', 'ㅑ']; m['ゆ'] = ['ㅇ', 'ㅠ']; m['よ'] = ['ㅇ', 'ㅛ']; m['わ'] = ['ㅇ', 'ㅘ']; m['を'] = ['ㅇ', 'ㅗ']; m['ゔ'] = ['ㅂ', 'ㅜ'];
  return m;
})();
const SMALL = { 'ゃ': 'ㅑ', 'ゅ': 'ㅠ', 'ょ': 'ㅛ', 'ぁ': 'ㅏ', 'ぃ': 'ㅣ', 'ぇ': 'ㅔ', 'ぉ': 'ㅗ' };
function kana(s) {
  const h = [...String(s)].map(c => { const n = c.charCodeAt(0); return n >= 0x30A1 && n <= 0x30F6 ? String.fromCharCode(n - 0x60) : c; });
  const out = []; // [초성,중성,종성] 또는 글자
  h.forEach(c => {
    const p = out[out.length - 1];
    if (SMALL[c] && Array.isArray(p) && !p[2]) { p[1] = SMALL[c]; return; }
    if (c === 'ん' && Array.isArray(p) && !p[2]) { p[2] = 'ㄴ'; return; }
    if (c === 'っ' && Array.isArray(p) && !p[2]) { p[2] = 'ㅅ'; return; }
    if (c === 'ー') return;
    out.push(KMAP[c] ? [KMAP[c][0], KMAP[c][1], ''] : c === 'ん' ? '응' : c === 'っ' ? '' : c);
  });
  return out.map(x => Array.isArray(x) ? syl(x[0], x[1], x[2]) : x).join('');
}
/* 낱자(ㄷㅌ)는 NFKC가 다른 글자로 바꿔 버려서 빼고 정리 */
const nk = s => String(s == null ? '' : s).normalize('NFC').replace(/[^ㄱ-ㅣ]+/g, x => x.normalize('NFKC'));
const clean = s => nk(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
/** 소리 열쇠 — 한글은 비슷한 소리로 풀고, 가나는 한글로 바꾼 뒤 풂 */
function sound(s) {
  let out = '', pv = '';
  for (const ch of kana(clean(s))) {
    const n = ch.charCodeAt(0) - 0xAC00;
    if (n < 0 || n > 11171) { out += ch; pv = ''; continue; }
    const c = CHO[Math.floor(n / 588)], v0 = JUNG[Math.floor(n % 588 / 28)], j = JONG[n % 28];
    const v = V2[v0] || v0, c2 = C2[c] || (c === 'ㅆ' ? 'ㅅ' : c);
    const tsu = (c === 'ㅆ' || c === 'ㅉ' || c === 'ㅊ') && v0 === 'ㅡ'; // 쓰·쯔·츠는 모두 つ
    if (c === 'ㅇ' && !j && pv && (v === pv || (pv === 'ㅗ' && v === 'ㅜ') || (pv === 'ㅔ' && v === 'ㅣ'))) { continue; } // 긴소리(오오사카·도우톤보리)
    out += (tsu ? 'ㅈ' : c2 === 'ㅇ' ? 'ㅇ' : c2) + v + (j ? (J2[j] || j) : '');
    pv = j ? '' : v;
  }
  return out;
}
const chosung = s => [...clean(s)].map(ch => { const n = ch.charCodeAt(0) - 0xAC00; return n >= 0 && n <= 11171 ? CHO[Math.floor(n / 588)] : ch; }).join('');
const isCho = s => /^[ㄱ-ㅎ]{2,}$/.test(s);
/** 글 안에서 가장 비슷한 조각까지 몇 글자 다른가 (Sellers) */
function near(q, t) { // t의 맨 앞에서부터만 견줌(낱말 가운데 걸친 소리는 우연이 많음)
  const m = q.length; if (!m) return 0; if (!t) return m;
  let prev = new Array(m + 1), cur = new Array(m + 1), best = m;
  for (let i = 0; i <= m; i++) prev[i] = i;
  for (let j = 0; j < t.length && j < m + 3; j++) {
    cur[0] = j + 1;
    for (let i = 1; i <= m; i++) cur[i] = Math.min(prev[i - 1] + (q[i - 1] === t[j] ? 0 : 1), prev[i] + 1, cur[i - 1] + 1);
    if (cur[m] < best) best = cur[m];
    const x = prev; prev = cur; cur = x;
  }
  return best;
}

/* ---------- 여행 낱말 사전: 한국어|같은 말(쉼표)|일본어|읽는 법 ---------- */
const DICT = `
화장실|변소,토일렛,토이레,toilet,restroom,wc|トイレ|토이레
편의점|콘비니,컨비니,로손,세븐일레븐,패밀리마트,convenience|コンビニ|콘비니
약국|약방,드럭스토어,드러그스토어,약|薬局|얏쿄쿠
드러그스토어|드럭스토어,마쓰모토키요시,화장품|ドラッグストア|도랏구스토아
병원|의원,응급실|病院|뵤인
지하철|전철,메트로,subway,metro|地下鉄|치카테츠
전철|기차,열차,지하철,train,jr,난카이,한큐,게이한|電車|덴샤
역|정거장,station|駅|에키
버스|셔틀,bus|バス|바스
버스 정류장|정류장|バス停|바스테이
택시|taxi|タクシー|타쿠시
출구|나가는 곳,exit|出口|데구치
입구|들어가는 곳|入口|이리구치
개찰구|개표구|改札口|카이사츠구치
승강장|플랫폼,타는 곳|ホーム|호무
표|티켓,입장권,ticket,바우처,큐알,qr|チケット|치켓토
교통카드|이코카,icoca,스이카|ICカード|아이시 카도
이코카|icoca,교통카드|ICOCA|이코카
충전|차지,교통카드 충전|チャージ|차지
보관함|코인로커,코인라커,락커,짐 보관,물품 보관|コインロッカー|코인롯카
짐|가방,캐리어,수하물,여행 가방|荷物|니모츠
엘리베이터|승강기|エレベーター|에레베타
에스컬레이터||エスカレーター|에스카레타
공항|간사이공항,인천공항,airport|空港|쿠코
비행기|항공,항공권,항공편,탑승권,제주항공,flight|飛行機|히코키
환전|돈 바꾸기,환율,엔화,exchange|両替|료가에
은행|bank|銀行|긴코
현금 인출기|atm,에이티엠,현금인출|ATM|에이티에무
현금|돈,엔,cash|現金|겐킨
카드|신용카드,트래블카드|クレジットカード|쿠레짓토 카도
계산|계산서,영수증,결제|お会計|오카이케이
영수증|계산서,receipt|レシート|레시토
면세|텍스프리,택스프리,tax free,환급,세금|免税|멘제이
여권|패스포트,passport|パスポート|파스포토
호텔|숙소,숙박,hotel|ホテル|호테루
숙소|호텔,숙박,촨하우스,체크인|宿|야도
체크인|입실|チェックイン|첵쿠인
체크아웃|퇴실|チェックアウト|첵쿠아우토
와이파이|wifi,인터넷|Wi-Fi|와이화이
콘센트|플러그,전원|コンセント|콘센토
충전기|케이블|充電器|주덴키
보조배터리|배터리|モバイルバッテリー|모바이루 밧테리
동전 세탁소|빨래방,코인세탁,세탁|コインランドリー|코인란도리
우산|우비|傘|카사
핫팩|손난로|カイロ|카이로
마스크||マスク|마스쿠
물|생수,water|水|미즈
우유||牛乳|규뉴
커피|카페,coffee|コーヒー|코히
카페|커피,커피숍,스타벅스,cafe|カフェ|카훼
스타벅스|스벅,starbucks|スターバックス|스타밧쿠스
맥도날드|맥날,햄버거|マクドナルド|마쿠도나루도
식당|음식점,밥집,맛집,레스토랑,restaurant|レストラン|레스토란
맛집|식당,음식점,밥집,먹을 곳|グルメ|구루메
점심|런치,lunch|ランチ|란치
저녁|저녁 식사,디너|夕食|유쇼쿠
아침|조식,아침 식사|朝食|초쇼쿠
간식|군것질,과자|おやつ|오야츠
과자|간식|お菓子|오카시
라면|라멘,ramen|ラーメン|라멘
라멘|라면,ramen,무겐,이치란|ラーメン|라멘
우동|udon|うどん|우동
소바|메밀국수,국수|そば|소바
초밥|스시,sushi,회전초밥,겐로쿠|寿司|스시
회전초밥|초밥,스시,겐로쿠|回転寿司|카이텐즈시
회|사시미|刺身|사시미
타코야키|다코야키,문어빵,문어볼|たこ焼き|타코야키
오코노미야키|부침개,빈대떡,철판|お好み焼き|오코노미야키
네기야키|파전,후쿠타로|ねぎ焼き|네기야키
꼬치튀김|쿠시카츠,구시카쓰,다루마|串カツ|쿠시카츠
돈가스|돈까스,돈카츠|とんかつ|톤카츠
튀김|덴푸라,텐푸라|天ぷら|텐푸라
덮밥|돈부리,규동|丼|돈부리
우설|규탄,소 혀,리큐|牛タン|규탄
소고기|와규,고기,스키야키|和牛|와규
고깃집|야키니쿠,고기구이,불고기|焼肉|야키니쿠
카레|curry|カレー|카레
빵집|빵,베이커리|パン屋|팡야
아이스크림|소프트아이스크림|アイスクリーム|아이스쿠리무
치즈케이크|리쿠로,케이크|チーズケーキ|치즈케키
푸딩||プリン|푸린
떡|모찌|お餅|오모치
당고|경단|団子|단고
말차|녹차,맛차|抹茶|맛차
삼각김밥|오니기리,주먹밥,김밥|おにぎり|오니기리
도시락|벤토|弁当|벤토
버터비어|버터맥주|バタービール|바타비루
호라이 551|551,찐빵,만두,돼지만두|551蓬莱|고고이치 호라이
쇼핑|장보기,사기|買い物|카이모노
백화점||デパート|데파토
슈퍼|마트,슈퍼마켓|スーパー|스파
시장||市場|이치바
상점가|쇼핑 거리|商店街|쇼텐가이
돈키호테|동키호테,돈키,donki|ドン・キホーテ|동 키호테
다이소|백엔샵,백엔숍,100엔|100円ショップ|햐쿠엔 숍푸
유니클로|옷가게,옷|ユニクロ|유니쿠로
무인양품|무지|無印良品|무지루시 료힌
기념품|선물,오미야게|お土産|오미야게
선물|기념품,오미야게|お土産|오미야게
인형|피규어,굿즈|ぬいぐるみ|누이구루미
포켓몬|포켓몬센터|ポケモンセンター|포케몬 센타
게임 센터|오락실,뽑기,인형 뽑기|ゲームセンター|게무 센타
뽑기|가챠,가샤폰|ガチャガチャ|가챠가챠
서점|책방|本屋|홍야
온천|목욕,목욕탕,스파,찜질방,스파월드|温泉|온센
전망대|전망,야경|展望台|텐보다이
야경|네온,일루미네이션,불빛,밤 풍경|夜景|야케이
일루미네이션|야경,불빛,빛 축제,조명|イルミネーション|이루미네숀
공원|정원|公園|코엔
정원|공원|庭園|테이엔
성|오사카성,천수각|お城|오시로
신사|도리이|神社|진자
절|사찰|お寺|오테라
박물관|미술관|博物館|하쿠부츠칸
수족관|아쿠아리움|水族館|스이조쿠칸
동물원||動物園|도부츠엔
놀이공원|테마파크,유니버설,놀이기구|遊園地|유엔치
다리|교량|橋|하시
강|강가|川|카와
유람선|크루즈,배,리버크루즈|クルーズ|쿠루즈
대나무숲|죽림,치쿠린|竹林|치쿠린
사진|포토,촬영,인증샷|写真|샤신
관광 안내소|안내소,인포메이션|観光案内所|칸코 안나이조
지도|맵|地図|치즈
길|길찾기,가는 길|道|미치
주차장|주차,차,파킹|駐車場|주샤조
흡연실|담배|喫煙所|키츠엔조
쉬는 곳|벤치,휴게실,쉼터|休憩所|큐케이조
수유실|기저귀|授乳室|주뉴시츠
유모차||ベビーカー|베비카
경찰서|경찰,파출소|交番|코방
소방서|119|消防署|쇼보쇼
구급차|앰뷸런스,응급|救急車|큐큐샤
분실물|잃어버린 물건,분실,유실물|忘れ物|와스레모노
영사관|대사관|領事館|료지칸
진통제|두통약,아스피린,이브|痛み止め|이타미도메
감기약|감기|風邪薬|카제구스리
소화제|배탈약,위장약|胃薬|이구스리
해열제|열|解熱剤|게네츠자이
멀미약|멀미|酔い止め|요이도메
파스|동전파스|湿布|십푸
반창고|밴드,대일밴드|絆創膏|반소코
안약|인공눈물|目薬|메구스리
알레르기|알러지|アレルギー|아레루기
새우||えび|에비
추천|추천 메뉴,인기|おすすめ|오스스메
메뉴판|메뉴|メニュー|메뉴
예약|예약한|予約|요야쿠
할인|쿠폰,세일|割引|와리비키
영업시간|문 여는 시간,몇 시까지|営業時間|에이교 지칸
휴무|쉬는 날,휴일|定休日|테이큐비
새해|설날,정월,1월 1일|お正月|오쇼가츠
날씨|기온,비|天気|텐키
오사카|osaka|大阪|오사카
교토|kyoto|京都|쿄토
난바|남바,namba|難波|난바
도톤보리|도돈보리,dotonbori|道頓堀|도톤보리
글리코|글리코 간판,달리는 사람,에비스바시|グリコサイン|구리코 사인
신사이바시|신사이바시스지|心斎橋|신사이바시
우메다|umeda|梅田|우메다
신세카이|신세계|新世界|신세카이
쓰텐카쿠|츠텐카쿠,통천각|通天閣|츠텐카쿠
덴노지|텐노지|天王寺|텐노지
오사카성|오사카 성,천수각|大阪城|오사카조
구로몬 시장|쿠로몬 시장,흑문시장|黒門市場|쿠로몬 이치바
난바파크스|난바 파크스|なんばパークス|난바 파쿠스
유니버설 스튜디오|유니버셜,유니버설,유에스제이,usj,universal|ユニバーサル・スタジオ・ジャパン|유니바사루 스타지오 자판
닌텐도 월드|닌텐도,마리오,nintendo|スーパー・ニンテンドー・ワールド|스파 닌텐도 와루도
해리 포터|해리포터,호그와트,호그스미드|ハリー・ポッター|하리 폿타
후시미 이나리|여우 신사,도리이,빨간 문,센본 도리이|伏見稲荷大社|후시미 이나리 타이샤
기요미즈데라|청수사,키요미즈데라|清水寺|키요미즈데라
니넨자카|산넨자카,산네이자카|二年坂|니넨자카
기온|하나미코지|祇園|기온
니시키 시장|니시키|錦市場|니시키 이치바
아라시야마|아라시 야마|嵐山|아라시야마
도게쓰쿄|도게츠교,도월교|渡月橋|토게츠쿄
덴류지|텐류지,천룡사|天龍寺|텐류지
금각사|킨카쿠지|金閣寺|킨카쿠지
나라 공원|나라,사슴|奈良公園|나라 코엔
하루카스|아베노 하루카스|あべのハルカス|아베노 하루카스
공중정원|우메다 스카이빌딩,스카이빌딩|梅田スカイビル|우메다 스카이비루
후쿠타로|네기야키|福太郎|후쿠타로
겐로쿠 스시|겐로쿠,원록초밥|元禄寿司|겐로쿠 즈시
규탄 리큐|리큐,우설|牛たん炭焼 利久|규탄 스미야키 리큐
지보|치보|千房|치보
다루마|쿠시카츠 다루마|串かつだるま|쿠시카츠 다루마
이치란|이치란 라멘|一蘭|이치란
리쿠로 오지상|리쿠로,치즈케이크|りくろーおじさんの店|리쿠로 오지산노 미세
스파월드|온천|スパワールド|스파와루도
돈키호테 신세카이|메가 돈키호테|MEGAドン・キホーテ新世界店|메가 동키호테 신세카이텐
덴가차야|텐가차야|天下茶屋|텐가차야
하나조노초|하나조노쵸|花園町|하나조노초
신이마미야|신 이마미야|新今宮|신이마미야
간사이공항|칸사이공항,kix|関西空港|칸사이 쿠코
`.trim().split('\n').map(l => { const [k, a, j, r] = l.split('|'); const w = [k, ...(a ? a.split(',') : [])]; return { k, w, wk: w.map(clean), sk: w.map(sound), j, jk: clean(j), r }; });

/* 찾기에만 쓰는 같은 갈래 낱말(일본어 없음) */
const GROUPS = `
돈,경비,예산,지출,비용,얼마,가격,환전,정산
일정,계획,스케줄,코스
준비물,챙길,짐,체크리스트
아이,하은,하늘,남매,자녀
야경,밤,네온,일루미네이션
일기,추억,기록,다이어리
주의,조심,금지,안전
전화,연락처,번호,긴급
버스,셔틀,셔틀버스
걷기,걸어서,도보,산책
사진,포토,인증샷,명소
인형,굿즈,기념품,선물
놀이기구,어트랙션,라이드
추위,옷,옷차림,날씨,코디
숙소,호텔,체크인,체크아웃
`.trim().split('\n').map(l => l.split(',').map(clean));

const STOP = new Set(['데', '사는', '사고', '살', '먹을', '먹는', '먹고', '파나', '돼', '되나', '어디', '어디야', '어디에', '어디예요', '어디있어', '어떻게', '언제', '뭐', '뭐야', '무엇', '얼마', '얼마야', '알려줘', '찾아줘', '보여줘', '찾기', '가는', '있는', '하는', '가기', '가고', '싶어', '싶은', '근처', '주변', '가까운', '좋은', '우리', '그', '이', '저', '좀', '및', '와', '과', '몇시', '몇', '시', '할', '수', '있어', '있나', '되나', '돼', '파는', '살', '먹을', '볼', '곳', '데', '것', '거', '길', '방법']);
const JOSA = /(에서부터|에서는|에서|까지|으로는|으로|이랑|하고|에게|한테|부터|에는|에도|은|는|이|가|을|를|에|의|와|과|도|로|랑|야|요)$/;

function dictOf(q) {
  const c = clean(q); if (!c) return null; const s = sound(q);
  return DICT.find(d => d.wk[0] === c) || DICT.find(d => d.wk.includes(c) || d.jk === c) || (s.length >= 4 ? DICT.find(d => d.sk[0] === s) || DICT.find(d => d.sk.includes(s)) : null) || null;
}
/** 적은 말 → 낱말마다 찾을 말들 [[{t,c,s,w,why}]] */
function parse(q) {
  const raw = nk(q).trim();
  let words = raw.split(/[\s,·、。?!？！~]+/).filter(Boolean);
  // 「온천에서」「약국은」 — 토씨를 뗀 말이 사전에 있으면 그것으로, 아니면 둘 다(「스시로」 같은 가게 이름을 자르지 않게)
  const cut = {};
  const bare = words.map(w => { const c = clean(w); if (c.length >= 3 && HAN.test(c) && !dictOf(c)) { const x = c.replace(JOSA, ''); if (x.length >= 2 && x !== c) { if (dictOf(x)) return x; cut[c] = x; } } return c; }).filter(Boolean);
  let use = bare.filter(w => !STOP.has(w)); if (!use.length) use = bare;
  // 두 낱말이 사전의 한 낱말(구로몬 시장, 버스 정류장)이면 하나로도 봄
  const whole = use.length > 1 ? dictOf(use.join('')) : null;
  const list = use.slice(0, 6).map(w => {
    const terms = new Map(), add = (t, wt, why) => { const c = clean(t); if (!c) return; const o = terms.get(c); if (!o || o.w < wt) terms.set(c, { c, s: sound(c), w: wt, why: why || '' }); };
    add(w, 1); if (cut[w]) add(cut[w], .92);
    const d = dictOf(w);
    if (d) { d.w.forEach((x, i) => add(x, i ? .74 : .95, '비슷한 말')); add(d.j, .9, '일본어'); }
    else if (w.length >= 3) DICT.forEach(x => { const hit = x.wk.find(k => k.length >= 2 && k.length < w.length && w.includes(k)); if (hit) { add(hit, .8, '비슷한 말'); add(x.j, .6, '일본어'); } });
    GROUPS.forEach(g => { if (g.includes(w) || (d && g.includes(d.wk[0]))) g.forEach(x => add(x, .55, '비슷한 말')); });
    if (KANA.test(w)) add(kana(w), .9, '소리');
    return { w, cho: isCho(w), terms: [...terms.values()] };
  });
  return { raw, all: clean(raw), list, whole, ja: JA.test(raw) };
}
/** 번역해 온 말을 찾을 말에 더함 */
function add(p, text, why) {
  const c = clean(text); if (!c || !p.list.length) return p;
  const parts = [c, ...String(text).split(/[\s・、,]+/).map(clean).filter(x => x.length >= 2 && !/^[a-z0-9]{1,3}$/.test(x))];
  if (p.list.length === 1) parts.forEach(x => { if (!p.list[0].terms.some(t => t.c === x)) p.list[0].terms.push({ c: x, s: sound(x), w: .85, why: why || '일본어' }); });
  else p.alt = (p.alt || []).concat(parts.slice(0, 1).map(x => ({ c: x, s: sound(x), w: .9, why: why || '일본어' })));
  return p;
}
/** 찾을 자료 하나 — f: [[글, 무게(1이면 이름), 이름인지]] */
function doc(o) {
  o.x = o.f.filter(f => f[0]).map(([t, w, name]) => ({ t: String(t), c: clean(t), w, name: !!name }));
  return o;
}
const lazy = f => { if (f.s == null) { f.s = ''; f.st = []; f.t.split(/[^0-9A-Za-z가-힣ㄱ-ㅎ぀-ヿ一-龯]+/).forEach(x => { const y = sound(x); if (y) { f.st.push(f.s.length); f.s += y; } }); f.h = f.name ? chosung(f.t) : ''; } return f; };
function hit(term, f, fuzzy) {
  const c = term.c, at = c.length === 1 && !/[一-龯]/.test(c) ? (f.c === c || f.name && f.c.startsWith(c) ? 0 : -1) : f.c.indexOf(c);
  if (at >= 0) return f.c === c ? 1 : f.name && at === 0 ? .98 : .93;
  if (/^[a-z0-9]+$/.test(c)) return 0;
  lazy(f);
  if (term.s.length >= (f.name ? 5 : 7) && (f.st.some(i => f.s.startsWith(term.s, i)) || f.name && term.s.length >= 9 && f.s.includes(term.s))) return f.name ? .82 : .7;
  if (fuzzy && f.name && term.s.length >= 6) { const d = Math.min(...f.st.map(i => near(term.s, f.s.slice(i, i + term.s.length + 3))), 99), lim = Math.max(1, Math.floor(term.s.length * .2)); if (d <= lim) return .74 - .5 * d / term.s.length; }
  return 0;
}
/** 점수 — 딱 맞음(t1)과 비슷함(t2)을 나눔 */
function score(p, d) {
  if (!p.list.length) return null;
  let sum = 0, ok = 0, lit = true, why = '', term = '', at = '';
  for (const q of p.list) {
    let best = 0, bw = '', bt = '', bl = false, bf = '';
    for (const f of d.x) {
      if (q.cho) { lazy(f); if (f.h && f.h.includes(q.w)) { const v = .9 * f.w; if (v > best) { best = v; bw = ''; bt = ''; bl = true; bf = f.t; } } }
      for (const t of q.terms) {
        if (t.w * f.w <= best) continue;
        const h = hit(t, f, t.w === 1); if (h && h < .9 && t.w < .85) continue; if (!h) continue;
        const v = h * t.w * f.w; if (v > best) { best = v; bl = h >= .9 && t.w >= .85; bw = h < .9 ? '소리가 비슷해요' : t.why; bt = h >= .9 ? t.c : ''; bf = f.t; }
      }
    }
    if (best > 0) { ok++; sum += best; if (!bl) lit = false; if (bw && !why) why = bw; if (bt && !term) { term = bt; at = bf; } } else lit = false;
  }
  let s = sum / p.list.length;
  if (p.alt) for (const a of p.alt) for (const f of d.x) { const v = hit(a, f, false) * a.w * f.w; if (v > s) { s = v; lit = true; ok = p.list.length; why = a.why; term = a.c; at = f.t; } }
  if (p.list.length > 1 && p.all.length > 2) for (const f of d.x) if (f.c.includes(p.all)) { s = Math.max(s, f.w); lit = true; ok = p.list.length; why = ''; term = p.all; at = f.t; break; }
  if (!ok || ok / p.list.length < .5) return null;
  if (s < .28) return null;
  const part = ok < p.list.length;
  return { s: s + (d.b || 0), tier: lit && !part ? 1 : 2, why: part && !why ? '한 낱말만 같아요' : why, term, at };
}
/** 글자가 거의 안 맞을 때 — 두 글자씩 겹치는 만큼(띄어쓰기 없이 길게 적은 말) */
function gram(p, d) {
  const q = p.all; if (q.length < 4) return null;
  const g = []; for (let i = 0; i < q.length - 1; i++) g.push(q.slice(i, i + 2));
  let best = 0; for (const f of d.x) if (f.name) { let n = 0; g.forEach(x => { if (f.c.includes(x)) n++; }); best = Math.max(best, n / g.length); }
  return best >= .5 ? { s: best * .5, tier: 2, why: '글자가 비슷해요', term: '', at: '' } : null;
}
function run(p, docs) {
  let out = []; docs.forEach(d => { const r = score(p, d); if (r) out.push({ d, ...r }); });
  if (out.length < 3) docs.forEach(d => { if (out.some(o => o.d === d)) return; const r = gram(p, d); if (r) out.push({ d, ...r }); });
  return out.sort((a, b) => a.tier - b.tier || b.s - a.s || (a.d.o || 0) - (b.d.o || 0));
}
const PLACE0 = DICT.findIndex(d => d.k === '오사카'); DICT.forEach((d, i) => { d.place = i >= PLACE0; });
return { clean, sound, kana, chosung, dictOf, parse, add, doc, run, JA, DICT };
})();
