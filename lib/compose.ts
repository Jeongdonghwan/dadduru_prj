// 본문 조합기 — 키워드 페이지 하나의 모든 문장을 만든다 (composer-patterns §5-1~§5-6 레이 구조).
//   분류 줄 → h1(키워드+수식어) → 설명 한 문단 → "{키워드} 핵심 요약"(결론 + 정보 칸 4) → 번호 절 6개(한 벌이 한 문단 — lib/para.ts, 2개 h2 에만 키워드)
//   → "{키워드} 자주 묻는 질문"(5개, 펼쳐 둠, 답 3~4문장) → 관련 링크
// 자연스러운 문장 규칙(§5-6): 지역 이름은 설명·핵심 요약·지역 사실 절·질문에만. 나머지 문장은 원인·장비·작업 이야기만 한다.
//   문단은 한 벌을 통째로 싣는다(섞어 붙이지 않는다). 글자 수를 맞추려고 문장을 덧붙이지 않고, 키워드 횟수 하한도 없다.
// 사실: 업체는 source/FACTS.md(명함·사업자등록증·사진), 지역은 data/places.json(K-apt·행정안전부). 가격·비율·시간·보장·영업 시간은 쓰지 않는다.
// n = 지역 표기('전주', '전주 완산구', '노송동' — 키워드 앞부분 그대로), w = 페이지 단어('하수구막힘'), mod = 수식어('업체'·'비용'…).
import fs from 'fs';
import path from 'path';
import { Page, Place, PLACES, seedOf, related } from './data';
import { BRAND, CONTACT, kwTitle } from './site';
import { SVC, WORD_LINE, intentOf, Intent } from './svc';
import { j } from './ko';
import { PARA, WORD_IDX } from './para';

export { SVC, SVC_ORDER } from './svc';

const pick = <T,>(arr: T[], seed: string, salt: string): T => arr[seedOf(`${seed}::${salt}`) % arr.length];
const shuffle = <T,>(arr: T[], s: string, salt: string) => arr.map((x, i) => [seedOf(`${s}::${salt}::${i}`), x] as [number, T]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const num = (n: number) => n.toLocaleString('ko-KR');
// 지역 사실 문장은 적은 순서대로 이어진 k 문장(시작 자리만 해시로)
const win = (pool: string[], s: string, salt: string, k: number) => { if (pool.length <= k) return pool; const i = seedOf(`${s}::${salt}`) % (pool.length - k + 1); return pool.slice(i, i + k); };
const size = (s: string, salt: string) => 2 + (seedOf(`${s}::${salt}::k`) % 2); // 첫 문장 뒤에 2~3문장

const SIDO_FULL: Record<string, string> = { 충남: '충청남도', 충북: '충청북도', 경북: '경상북도', 경남: '경상남도', 전남: '전라남도' };

// ---- 지역 사실 문장 (K-apt·행정안전부) — 첫 문장에 지역 이름, 이어지는 문장은 숫자 사실 ----
function placeLines(P: Place, clog: boolean): string[] {
  const n = P.key;
  const out: string[] = [];
  const a = P.apt, h = P.hh;
  const up = PLACES[P.parent];
  if (a) {
    out.push(`${n}에는 K-apt 기준 아파트 단지 ${num(a.count)}곳, ${num(a.hh)}세대가 있습니다.`);
    if (a.oldest !== a.newest) out.push(`단지의 사용승인 연도는 ${a.oldest}년부터 ${a.newest}년까지 걸쳐 있어 배관을 쓴 기간이 건물마다 다릅니다.`);
    if (a.top.length >= 2) out.push(`세대 수가 큰 단지는 ${j(`${a.top[0].name}(${a.top[0].year}년·${num(a.top[0].hh)}세대)`, '과')} ${a.top[1].name}(${a.top[1].year}년·${num(a.top[1].hh)}세대)입니다.`);
    else if (a.top.length === 1) out.push(`등록된 단지는 ${a.top[0].name}(${a.top[0].year}년·${num(a.top[0].hh)}세대) 한 곳입니다.`);
    if (a.before2005 > 0) out.push(clog ? `이 가운데 ${num(a.before2005)}곳은 2005년 이전에 지어져, 배관 벽에 쌓인 것이 많을 수 있으니 내시경으로 속을 먼저 봅니다.`
      : `이 가운데 ${num(a.before2005)}곳은 2005년 이전에 지어져, 설비와 부속이 처음 그대로인지부터 여쭙니다.`);
    if (a.since2015 > 0) out.push(clog ? `2015년 이후 지어진 단지는 ${num(a.since2015)}곳이며, 새 건물은 공사 때 들어간 잔해가 걸려 있는 경우부터 살핍니다.`
      : `2015년 이후 지어진 단지는 ${num(a.since2015)}곳이며, 새 건물은 설치된 제품 사진을 먼저 받아 봅니다.`);
    if (a.maxFloor) out.push(`가장 높은 동은 ${a.maxFloor}층으로, 아파트는 세로 공용 배관에 여러 세대가 이어져 있어 층과 호수를 함께 여쭙니다.`);
  }
  if (h) {
    out.push(`${a ? P.name : n}의 주민등록 세대는 ${num(h.total)}세대입니다(2026년 9월 행정안전부).`);
    out.push(h.one >= 45 ? `1인 세대가 ${h.one}%여서 원룸·다가구 건물이 적지 않은데, 이런 건물은 여러 세대가 배관 하나를 같이 써 한 집이 막히면 이웃도 느려질 수 있습니다.`
      : `1인 세대가 ${h.one}%, 3·4인 세대가 ${h.family}%로, 집마다 물을 쓰는 양과 배수구가 막히는 양상이 다릅니다.`);
    if (P.kind === '동' && h.units.length > 1) out.push(`행정동으로는 ${j(h.units.join('·'), '으로')} 나뉘어 있어 문의 때 주소를 알려 주시면 됩니다.`);
  }
  if (P.note === '읍·면') out.push(clog ? `${j(P.name, '은')} ${up?.name || ''}의 읍·면 지역이라 단독주택이 많고, 집 밖 오수받이에서 막히는 일이 있어 뚜껑 위치를 함께 여쭙니다.`
    : `${j(P.name, '은')} ${up?.name || ''}의 읍·면 지역이라 단독주택이 많고, 수도 계량기와 배관이 마당을 지나는 구조인지 함께 여쭙니다.`);
  if (P.kind === '생활권') out.push(`${j(n, '은')} ${j(P.note, '을')} 가리키는 이름으로, 방문 시간은 주소를 알려 주시면 통화로 정합니다.`);
  if ((P.kind === '동' && !a) || P.kind === '생활권') {
    if (up?.apt) out.push(`${up.name} 전체로는 K-apt 기준 아파트 단지 ${num(up.apt.count)}곳이 있고 사용승인 연도는 ${up.apt.oldest}년부터 ${up.apt.newest}년까지입니다.`);
    if (up?.hh && P.kind === '생활권') out.push(`${up.name}의 주민등록 세대는 ${num(up.hh.total)}세대입니다(2026년 9월 행정안전부).`);
  }
  if (P.kind === '도') out.push(`${j(n, '은')} 14개 시·군으로 이루어져 있고, ${BRAND}는 전주에서 출발해 시·군 현장을 방문합니다.`);
  if (P.kind === '시' && P.parent) out.push(`${j(n, '은')} 전북특별자치도의 시·군이며, ${BRAND}는 전주에서 출발해 ${n} 현장을 방문합니다.`);
  if (P.kind === '시' && !P.parent) out.push(`${j(n, '은')} ${SIDO_FULL[P.note] || P.note}에 속하고 전북과 경계를 맞댄 지역이어서, 방문할 수 있는 날짜와 시간을 통화로 정합니다.`);
  if (P.kind === '구') out.push(`${j(n, '은')} 전주시의 구이며, ${BRAND} 사업장이 있는 전주 안이어서 방문 시간을 맞추기 수월합니다.`);
  return out;
}

// ---- 작업 순서 문단 — 묶음 성격에 따라, 한 벌이 한 문단 ----
type Kind4 = '막힘' | '세척' | '교체' | '누수';
const PROC: Record<Kind4, string[]> = {
  막힘: [
    '문의는 전화로 받고, 막힌 곳과 증상을 들은 뒤 방문 시간을 정합니다. 현장에 도착하면 물이 얼마나 내려가는지부터 보고 막힌 자리가 가까운지 깊은지 가늠합니다. 겉에서 알기 어려우면 배관 내시경을 넣어 속을 확인한 다음 작업 방법을 고릅니다. 작업을 마치면 물을 넉넉히 흘려 빠지는 속도와 연결부를 살핍니다.',
    '장비는 막힌 원인에 맞춰 고릅니다. 휴지나 찌꺼기처럼 풀리는 것은 배관 청소 장비로 밀거나 감아 내고, 물에 풀리지 않는 이물질은 당겨서 꺼냅니다. 배관 벽에 붙은 것이 많으면 고압세척으로 씻어 내립니다. 실내에서 닿지 않는 깊은 자리는 건물 밖 맨홀을 열어 그쪽에서 들어갑니다.',
  ],
  세척: [
    '문의는 전화로 받고, 건물 종류와 배수 상태를 들은 뒤 방문 시간을 정합니다. 현장에서는 맨홀과 배수구 위치를 보고 배관이 지나는 길을 먼저 파악합니다. 필요하면 내시경으로 속을 촬영해 어디에 무엇이 쌓였는지 확인한 뒤 세척 구간을 정합니다. 세척을 마치면 물을 흘려 보고 내시경으로 다시 확인합니다.',
    '고압세척은 차량에 실은 세척기에서 호스를 풀어 배관 안으로 넣는 방식으로 합니다. 노즐이 배관을 따라 들어가며 벽에 붙은 찌꺼기를 떼어 내고, 떨어진 것은 물과 함께 아래쪽으로 씻겨 내려갑니다. 맨홀이나 받이에 모인 찌꺼기는 따로 걷어 냅니다. 작업 전후 상태는 그 자리에서 설명드립니다.',
  ],
  교체: [
    '문의는 전화로 받고, 지금 쓰는 제품 사진을 문자로 받아 본 뒤 방문 시간을 정합니다. 현장에서는 급수 밸브를 잠그고 기존 제품을 떼어 냅니다. 드러난 배관 입구와 연결부 상태를 확인한 다음 새 제품을 답니다. 설치를 마치면 물을 틀어 나오는 상태와 이음새에 물이 맺히지 않는지 봅니다.',
    '제품은 기존과 같은 규격으로 맞추거나 원하시는 것으로 정합니다. 직접 사 두신 제품이 있으면 설치만 할 수도 있습니다. 변기는 바닥과 맞닿는 부분을 새로 마감한 뒤 물을 여러 번 내려 봅니다. 수전은 냉수와 온수를 번갈아 틀어 하부장 안 연결 호스까지 확인합니다.',
  ],
  누수: [
    '문의는 전화로 받고, 젖은 자리와 젖는 때를 들은 뒤 방문 시간을 정합니다. 현장에서는 계량기와 눈에 보이는 연결부부터 차례로 확인합니다. 그다음 급수인지 배수인지, 어느 구간인지를 좁혀 갑니다. 새는 자리가 정해지면 어떤 수리가 필요한지 설명드립니다.',
    '누수는 급하게 뜯기보다 순서대로 가려내는 편이 결과가 좋습니다. 변기와 수전처럼 보이는 곳에서 새는 물을 먼저 제외하고, 그 뒤에 벽과 바닥 속 배관을 봅니다. 배수가 막혀 넘친 물이 원인이었다면 막힌 곳부터 풉니다. 아파트 공용 배관 문제로 보이면 관리사무소와 함께 확인하시도록 안내합니다.',
  ],
};

// ---- 여섯째 절: 수식어 의도별 문단 — 한 벌이 한 문단. 지역 이름·키워드를 넣지 않는다(키워드는 h2 에 있다) ----
const INTENT_H: Record<Intent, string[]> = {
  price: ['금액이 달라지는 이유', '금액을 가르는 것들', '문의할 때 물어볼 것'],
  pick: ['업체 비교할 때 물어볼 것', '고르는 기준 세 가지', '문의 전에 확인할 것'],
  visit: ['출장 작업은 이렇게 진행합니다', '방문 전에 알려 주실 것', '차량과 장비가 들어갈 자리'],
  work: ['작업 날 확인하는 것', '작업 순서와 마무리', '작업 뒤 살펴볼 곳'],
  base: [`${BRAND}가 작업하는 방식`, '확인하고 작업하는 순서', '작업 뒤 확인하는 것'],
};
const INTENT_P = (g: Intent, k: Kind4, cost: string): string[] => {
  const lead = `금액은 ${cost}에 따라 달라집니다.`;
  return ({
    price: [
      `${lead} 같은 증상이어도 원인이 어디에 있느냐에 따라 필요한 작업이 바뀌기 때문입니다. 그래서 전화로는 대략의 범위만 말씀드리고, 현장을 확인한 뒤에 정확히 안내합니다. 사진을 문자로 보내 주시면 작업 범위를 가늠하는 데 도움이 됩니다.`,
      `이 사이트에는 금액을 적지 않았습니다. 현장마다 조건이 달라 숫자 하나로 말씀드리기 어렵기 때문입니다. ${lead} 문의하시면 어떤 작업이 필요한지부터 설명드리고 그 범위를 기준으로 안내합니다.`,
    ],
    pick: [
      `업체를 고를 때는 원인을 확인하고 작업하는지, 어떤 장비를 갖고 있는지, 작업 뒤 물을 흘려 확인하는지를 물어보세요. ${BRAND}는 고압세척기와 배관 내시경을 차량에 싣고 다닙니다. 필요한 현장에서는 내시경 화면을 함께 보며 상태를 설명드립니다.`,
      '전화로 문의할 때 증상을 자세히 묻는 곳인지도 살펴볼 만합니다. 막힌 곳이 한 군데인지 여러 군데인지, 전에 뚫은 적이 있는지를 묻는다면 원인을 가려 작업한다는 뜻입니다. 금액을 물었을 때 무엇에 따라 달라지는지 설명해 주는지도 기준이 됩니다.',
    ],
    visit: [
      '출장 작업은 장비를 실은 차량으로 현장에 가서 그 자리에서 마치는 방식입니다. 고압세척기와 호스, 배관 청소 장비, 내시경을 한 차에 싣고 다닙니다. 방문 전에 통화로 증상을 들으면 필요한 장비를 미리 챙길 수 있습니다. 차를 댈 자리와 맨홀 위치를 알려 주시면 준비가 빨라집니다.',
      '방문 시간은 통화로 정합니다. 주소와 건물 종류, 막힌 곳이나 젖은 곳을 알려 주시면 됩니다. 고압세척은 차량에서 호스를 끌어 써야 해서 주차할 수 있는 자리가 가까울수록 수월합니다. 상가는 영업을 쉬는 시간대를 말씀해 주세요.',
    ],
    work: k === '누수' ? ['작업하는 날에는 계량기와 보이는 연결부를 먼저 확인합니다. 새는 구간이 좁혀지면 어디를 열어야 하는지 설명드리고 진행합니다. 확인한 내용은 그 자리에서 말씀드립니다.']
      : k === '교체' ? ['작업하는 날에는 급수 밸브를 잠그고 기존 제품 상태부터 확인합니다. 새 제품을 단 뒤에는 물을 틀어 나오는 상태를 봅니다. 이음새를 닦아 낸 다음 다시 물이 맺히지 않는지도 살핍니다.']
      : [
        '작업하는 날에는 장비를 넣기 전에 물이 내려가는 상태와 막힌 위치부터 확인합니다. 내시경은 작업 전 위치 확인과 작업 뒤 재확인에 씁니다. 원인이 뚜렷하고 가까운 막힘은 내시경 없이 바로 작업하기도 합니다. 마무리로 물을 흘려 배수 속도를 보고 배관 상태를 설명드립니다.',
        '작업 뒤에는 물을 넉넉히 흘려 끝까지 내려가는지 봅니다. 한 곳을 뚫었더라도 이어진 다른 배수구에 물을 흘려 함께 확인합니다. 배관이 처졌거나 깨져서 다시 막힐 수 있는 경우에는 본 그대로 말씀드립니다.',
      ],
    base: [
      k === '누수' ? `${BRAND}는 새는 자리를 순서대로 좁혀 간 뒤에 수리 범위를 정합니다. 보이는 연결부에서 새는 물을 먼저 가려내고, 그다음 벽과 바닥 속 배관을 살핍니다. 금액은 현장을 확인한 뒤에 안내합니다.`
        : k === '교체' ? `${BRAND}는 기존 제품과 배관 상태를 확인한 뒤에 교체합니다. 규격이 맞는 제품을 고르고, 설치 뒤 물을 틀어 새는 곳이 없는지 봅니다. 금액은 제품과 작업 범위를 확인한 뒤에 안내합니다.`
        : `${BRAND}는 원인을 확인한 뒤 맞는 방법을 고르는 순서로 작업합니다. 배관 청소 장비, 고압세척, 내시경 가운데 현장에 필요한 것을 씁니다. 배관 구조 때문에 다시 막힐 수 있는 경우는 본 그대로 말씀드립니다.`,
      '작업은 한 차량에 실은 장비로 현장에서 마칩니다. 문의 때 증상을 자세히 들으면 필요한 장비를 미리 챙겨 갈 수 있습니다. 작업 뒤에는 물을 흘려 확인하고, 살펴본 배관 상태를 설명드립니다.',
    ],
  } as Record<Intent, string[]>)[g];
};

// ---- 공통 질문 — 답에는 지역 이름을 넣지 않는다. tag 가 있으면 그 주제에 맞는 페이지 사실 한 문장이 붙는다 ----
type Tag = 'visit' | 'build';
const COMMON_FAQ: { q: (n: string, w: string) => string; a: string; tag?: Tag }[] = [
  { q: (n, w) => `${n} ${w} 문의는 어떻게 하나요?`, a: `문의는 전화 ${CONTACT.phone}로 하시면 됩니다. 막힌 곳이나 젖은 곳, 증상을 알려 주시면 방문 시간을 정합니다. 사진을 문자로 보내 주시면 상황을 먼저 보고 준비합니다.`, tag: 'visit' },
  { q: (n, w) => `${w} 문의하면 ${n}까지 오나요?`, a: `${BRAND}는 전주를 중심으로 전북 시·군과 인근 지역 현장을 방문합니다. 거리가 있는 곳은 방문할 수 있는 날짜와 시간을 통화로 정합니다. 주소를 알려 주시면 바로 말씀드립니다.`, tag: 'visit' },
  { q: (n, w) => `${n} ${w} 금액은 얼마인가요?`, a: '금액은 현장을 확인한 뒤에 안내합니다. 원인이 있는 자리와 필요한 작업에 따라 달라져 사이트에는 금액을 적지 않았습니다. 문의 때 증상을 들으면 필요한 작업 범위부터 말씀드립니다.' },
  { q: (n, w) => `${w} 문의 때 사진을 보내도 되나요?`, a: '사진을 보내 주시면 도움이 됩니다. 통화한 번호로 해당 자리 사진을 문자로 보내 주세요. 상황을 먼저 보고 필요한 장비를 챙겨 방문합니다.' },
  { q: (n, w) => `${n} ${w} 작업이 끝나면 무엇을 확인하나요?`, a: '작업이 끝나면 물을 넉넉히 흘려 봅니다. 물이 내려가는 속도와 이음새에서 새는 곳이 없는지 보는 것까지가 작업입니다. 살펴본 배관 상태도 그 자리에서 설명드립니다.', tag: 'build' },
  { q: (n, w) => `${w} 문의하면서 다른 곳도 같이 봐 달라고 해도 되나요?`, a: '다른 곳도 함께 봐 드립니다. 방문했을 때 느린 배수구나 새는 수전이 있으면 말씀해 주세요. 같은 배관으로 이어진 곳이면 원인을 찾는 데도 도움이 됩니다.' },
  { q: (n, w) => `${n} 상가나 식당도 ${w} 문의를 받나요?`, a: '가정집뿐 아니라 상가와 식당 주방도 작업합니다. 기름을 많이 쓰는 주방은 건물 밖 배관까지 함께 살펴야 하는 경우가 많습니다. 영업 시간과 겹치지 않게 방문 시간을 통화로 정합니다.', tag: 'visit' },
];
// 답에 붙이는 페이지 사실 — 방문·문의 이야기에는 단지 수·읍면, 배관 상태 이야기에는 사용승인 연도. 주제가 맞는 답에만, 한 페이지에 주제당 한 번
const pageFact = (tag: Tag, P: Place, n: string): string => tag === 'visit'
  ? (P.apt ? `${n}에는 K-apt 기준 아파트 단지가 ${num(P.apt.count)}곳 있어, 문의 때 단지 이름과 층을 알려 주시면 방문 준비가 빨라집니다.`
    : P.note === '읍·면' ? `${j(n, '은')} 읍·면 지역이라, 문의 때 주소와 집 밖 오수받이 위치를 알려 주시면 방문 준비가 빨라집니다.`
    : `${n} 방문 시간은 주소를 알려 주시면 통화로 정합니다.`)
  : (P.apt && P.apt.oldest !== P.apt.newest ? `${n} 단지는 사용승인 연도가 ${P.apt.oldest}년부터 ${P.apt.newest}년까지 걸쳐 있어, 건물이 언제 지어졌는지 알려 주시면 배관을 쓴 기간을 감안해 봅니다.`
    : `건물이 언제 지어졌는지 알려 주시면 ${n} 현장의 배관 상태를 가늠하는 데 도움이 됩니다.`);

const CAT: Record<string, string> = { 도: '전북', 시: '시·군', 구: '구', 생활권: '생활권', 동: '동네' };

export function ray(p: Page) {
  const P = PLACES[p.place];
  const svc = SVC[p.service];
  const s = p.slug;
  const n = P.key;
  const w = p.word;
  const g = intentOf(w, p.mod);
  const kind: Kind4 = svc.kind;
  const clog = kind === '막힘' || kind === '세척';
  const pl = placeLines(P, clog);
  // h1 수식어 — 그 페이지 사실과 묶음·의도 문구 가운데 해시로 고른다. '키워드 수식어' 40자 안에서
  const subs: string[] = g === 'price' ? ['작업 범위에 따라 달라지는 이유', '현장 확인 뒤에 안내하는 기준', '금액을 가르는 것들']
    : g === 'pick' ? ['원인 확인·장비·마무리로 비교', '문의 전에 물어볼 세 가지', '내시경으로 확인하고 작업하는 곳']
    : g === 'visit' ? ['장비 실은 차량으로 방문 작업', '방문 전에 알려 주실 것', '전화 문의부터 방문까지 순서']
    : [...svc.subs];
  if (P.apt && g !== 'price') subs.push(`아파트 ${num(P.apt.count)}개 단지·주택 방문 작업`);
  const fits = subs.filter((x) => p.kw.length + 1 + x.length <= 40);
  const trim = () => { const ws = [...subs].sort((x, y) => x.length - y.length)[0].split(' '); while (ws.length && p.kw.length + 1 + ws.join(' ').length > 40) ws.pop(); return ws.join(' '); };
  const h1sub = fits.length ? pick(fits, s, 'h1sub') : trim();
  const title = kwTitle(p.kw, h1sub);

  const lead = `${WORD_LINE[w](n)} ${pick([
    `${BRAND}는 ${j(n, '으로')} 방문해 원인 확인부터 작업, 끝난 뒤 물을 흘려 보는 확인까지 한 번에 합니다.`,
    `${n} 문의는 전화로 받고, 증상을 들은 뒤 필요한 장비를 챙겨 방문합니다.`,
    `${BRAND}는 고압세척기와 배관 내시경을 실은 차량으로 ${n} 현장을 방문합니다.`], s, 'lead')}`;

  const summary = [
    g === 'price' ? `${j(p.kw, '은')} ${svc.cost}에 따라 달라져, 현장을 확인한 뒤에 안내합니다.`
      : g === 'pick' ? `${j(p.kw, '은')} 원인을 확인하고 작업하는지, 어떤 장비를 쓰는지, 작업 뒤 물을 흘려 확인하는지로 비교합니다.`
      : g === 'visit' ? `${j(p.kw, '은')} 장비를 실은 차량으로 현장에 가서 ${j(svc.one, '을')} 그 자리에서 마치는 방식입니다.`
      : `${j(w, '은')} ${j(svc.one, '을')} 가리키며, 주로 ${svc.rooms}에서 문의가 옵니다.`,
    pl[0],
    pick([`${BRAND}는 전화로 증상을 듣고 ${j(n, '으로')} 방문해 원인을 확인한 뒤 작업합니다.`,
      `문의는 전화로 받으며, ${n} 현장을 확인한 뒤에 작업 방법과 금액을 안내합니다.`], s, 'sum'),
  ].join(' ');

  const facts: [string, string][] = [
    ['작업', svc.one],
    ['지역', P.admin],
    P.apt ? ['아파트', `단지 ${num(P.apt.count)}곳 · ${num(P.apt.hh)}세대 (K-apt)`]
      : P.hh ? ['세대', `주민등록 ${num(P.hh.total)}세대`] : ['위치', P.note],
    ['문의', `전화 ${CONTACT.phone} → 증상 확인 → 방문 작업`],
  ];

  const para = PARA[p.service];
  const by = (arr: string[], salt: string) => (w in WORD_IDX ? arr[WORD_IDX[w]] : pick(arr, s, salt)); // 단어에 맞는 벌이 정해진 묶음은 그 벌
  const facts2 = [pl[0], ...win(pl.slice(1), s, 's2', size(s, 's2'))].join(' ');
  const S = [
    { sub: pick(['어떤 상황이고 왜 생기나', '증상과 원인부터', '무슨 문제인가'], s, 's1'), p: by(para.what, 'p1') },
    { sub: pick(['건물과 배관 사정', '단지·세대 사실', '이 지역에서 먼저 볼 것'], s, 's2'), p: facts2 },
    { sub: pick(['문의 전에 확인할 것', '방문 전에 알려 주실 것', '놓치기 쉬운 확인 사항'], s, 's3'), p: by(para.check, 'p3') },
    { sub: pick(['확인부터 마무리까지', '작업은 이렇게 진행합니다', '방문해서 하는 일 순서'], s, 's4'), p: pick(PROC[kind], s, 'p4') },
    { sub: pick(['같이 확인하는 곳', '함께 보면 좋은 곳', '이어진 배관과 다른 배수구'], s, 's5'), p: by(para.pair, 'p5') },
    { sub: pick(INTENT_H[g], s, 's6'), p: pick(INTENT_P(g, kind, svc.cost), s, 'p6') },
  ];
  // 같은 소제목이 한 페이지에 두 번 나오지 않게(셋째 절과 여섯째 절의 '문의 전에 확인할 것' 등)
  const usedH = new Set<string>();
  for (const x of S) { if (usedH.has(x.sub)) x.sub = `${x.sub} — ${svc.short}`; usedH.add(x.sub); }
  const KW_AT = new Set([0, 5]); // 절 6개 중 2개 h2 에만 키워드 전체
  const sections = S.map((x, i) => ({ h: KW_AT.has(i) ? `${p.kw}${i % 2 ? ' — ' : ': '}${x.sub}` : x.sub, p: x.p }));

  // 질문 5개: 묶음 질문 3 + 공통 질문 2. 답 뒤에 주제가 맞는 페이지 사실을 붙인다(주제당 한 번)
  const seen = new Set<Tag>();
  const withFact = (a: string, tag?: Tag) => { if (!tag || seen.has(tag)) return a; seen.add(tag); return `${a} ${pageFact(tag, P, n)}`; };
  const sf = shuffle(para.qa.filter((f) => !f.only || f.only === w), s, 'fq').slice(0, 3).map((f) => ({ q: f.q(n), a: withFact(f.a, f.tag) }));
  const cf = shuffle(COMMON_FAQ, s, 'cq').slice(0, 2).map((f) => ({ q: f.q(n, w), a: withFact(f.a, f.tag) }));
  const faq = [...sf, ...cf];

  // §5-7(2026-12-07): 페이지마다 새로 쓴 글(content/pages/<slug>.json)이 있으면 조합 글 대신 싣는다. 형식(h1·title·description·정보 칸)은 그대로
  const wf = path.join(process.cwd(), 'content', 'pages', `${p.slug}.json`);
  const written: Partial<{ h1sub: string; lead: string; summary: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] }> = fs.existsSync(wf) ? JSON.parse(fs.readFileSync(wf, 'utf8')) : {};
  return { title, cat: `${p.city} · ${CAT[P.kind]} · ${svc.name}`, h1sub, lead, summary, facts, sections, faq, svc, description: desc80(p, P), ...written, ...(written.h1sub ? { title: kwTitle(p.kw, written.h1sub) } : {}) };
}

// description 45~80자(§5-3): 키워드 → 이 페이지 관련 링크에 실제로 있는 다른 작업 2~3개 → 페이지 사실 하나 → 문의 전화.
function desc80(p: Page, P: Place): string {
  const rels: string[] = [];
  for (const x of related(p).samePlace) {
    if ([p.word, ...rels].some((y) => y.includes(x.word) || x.word.includes(y))) continue;
    rels.push(x.word);
  }
  const fact = P.apt ? `아파트 ${num(P.apt.count)}개 단지·주택 방문.` : P.hh ? `${num(P.hh.total)}세대 지역 방문.` : '원인 확인 뒤 작업.';
  const tail = `문의 ${CONTACT.phone}`;
  for (let k = Math.min(3, rels.length); k >= 0; k--) {
    const head = k ? `${p.kw} — ${rels.slice(0, k).join('·')}도 함께 확인.` : `${p.kw} — 원인 확인 뒤 작업.`;
    for (const f of [fact, '']) { const d = `${head} ${k || f !== '원인 확인 뒤 작업.' ? f : ''} ${tail}`.replace(/ {2,}/g, ' '); if (d.length <= 80 && d.length >= 50) return d; }
  }
  const long = `${p.kw} — 원인을 확인한 뒤 맞는 방법으로 작업합니다. ${tail}`;
  return long.length <= 80 ? long : `${p.kw} — 원인을 확인한 뒤 작업합니다. ${tail}`;
}
