// 조합기 점검(빌드 없이) — OPEN_WAVE=4 npx tsx scripts/x_check.ts
// h1·title·description 중복, title 40자·앞부분==h1, description 45~80자, 조사 의심
// 자연스러운 문장 규칙(composer-patterns §5-6, 2026-12-03): 절은 한 벌이 한 문단(2~6문장, 접속어로 시작하지 않음, 같은 끝맺음 3회 미만), 질문 5개·답 2문장 이상, 키워드 h2 2개 이하, 키워드 20회 이하(하한 없음),
//   지역 이름(키워드 안에 든 것 빼고) 18회 이하, § 찌꺼기 0. 같은 문장 비율은 '지역 사실'(설명·요약·지역 절)만 본다 — 제품·관리 지식 문장은 여러 쪽에 같아도 정상
import { OPEN_PAGES, PLACES } from '../lib/data';
import { ray } from '../lib/compose';
import { BRAND } from '../lib/site';

const nsp = (t: string) => t.replace(/\s/g, '').length;
const sents = (t: string) => t.split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter((x) => x.length > 8);
const bad: Record<string, string[]> = {};
const add = (k: string, v: string) => { (bad[k] ||= []).push(v); };
const h1 = new Set<string>(), ti = new Set<string>(), de = new Set<string>();
const body = new Map<string, Set<string>>();
const fact = new Map<string, Set<string>>();
let regc: number[] = [], plen: number[] = [], tot: number[] = [], kwc: number[] = [], noBrand = 0, noSub = 0;
for (const p of OPEN_PAGES) {
  const r = ray(p);
  const front = `${p.kw} ${r.h1sub}`.trim();
  if (!r.h1sub && p.kw.length <= 30) add('수식어 없음', p.kw);
  if (h1.has(front)) add('h1 중복', front); h1.add(front);
  if (ti.has(r.title)) add('title 중복', r.title); ti.add(r.title);
  if (de.has(r.description)) add('description 중복', r.description); de.add(r.description);
  if (r.title.length > 40) add('title 40자 초과', r.title);
  if (!r.title.startsWith(p.kw)) add('title 앞 != 키워드', r.title);
  if (!r.title.includes(BRAND)) noBrand++;
  if (!r.title.startsWith(front)) noSub++;
  if (r.description.length < 45 || r.description.length > 80) add('description 범위 밖', `${r.description.length} ${r.description}`);
  for (const x of r.sections) { const n = nsp(x.p), c = sents(x.p).length; plen.push(n); if (c < 2 || c > 6) add('문단 2~6문장 밖', `${c}문장 ${p.kw} | ${x.h}`); }
  if (r.sections.filter((x) => x.h.includes(p.kw)).length > 2) add('키워드 h2 2개 초과', p.kw);
  if (r.faq.length !== 5 || new Set(r.faq.map((f) => f.q)).size !== 5) add('FAQ 5개 아님', p.kw);
  for (const f of r.faq) { const c = sents(f.a).length + (f.a.split(/(?<=[.?!])\s+/)[0].length <= 8 ? 1 : 0); if (c < 2) add('FAQ 답 2문장 미만', `${p.kw} | ${f.q}`); }
  // 답 첫 문장은 주어가 있는 온전한 문장으로('살짝 띄웁니다.' '됩니다.' 꼴 금지 — 2026-12-04)
  for (const f of r.faq) if (f.a.split(/(?<=[.?!])\s+/)[0].length < 14) add('FAQ 답 첫 문장이 한두 마디', `${p.kw} | ${f.a.slice(0, 20)}`);
  // 이어 읽히는지: 문단이 접속어로 시작하지 않고, 같은 끝맺음이 한 문단에 3번 이상 나오지 않는다
  for (const x of r.sections) {
    const ss = sents(x.p);
    if (/^(그래서|그래도|그럴 때|그다음|그러면|반대로|다만|이때|이럴 때|또한)/.test(ss[0] || '')) add('문단이 접속어로 시작', `${p.kw} | ${ss[0].slice(0, 30)}`);
    const ends = new Map<string, number>(); for (const t of ss) { const e = t.replace(/[.?!]$/, '').split(' ').pop()!; ends.set(e, (ends.get(e) || 0) + 1); }
    for (const [e, c] of ends) if (c >= 3) add('한 문단 같은 끝맺음 3회', `${p.kw} | ${e} | ${x.h}`);
  }
  const all = [r.lead, r.summary, ...r.sections.flatMap((x) => [x.h, x.p]), ...r.faq.flatMap((f) => [f.q, f.a])].join(' ');
  const heads = `${p.kw} ${p.kw} 핵심 요약 ${p.kw} 자주 묻는 질문 ${p.kw} 관련 안내`;
  const k = (`${heads} ${all}`).split(p.kw).length - 1; kwc.push(k);
  if (k > 20) add('키워드 20회 초과', `${k} ${p.kw}`);
  { const nm = PLACES[p.place].name, c = all.split(p.kw).join('').split(nm).length - 1; regc.push(c); if (c > 18) add('지역 이름 18회 초과', `${c} ${p.kw}`); }
  if (/[§¤]/.test(all)) add('§ 찌꺼기', p.kw);
  for (const x of r.sections) if (x.p.split(p.kw).length - 1 > 3) add('한 문단 키워드 3회 초과', p.kw);
  tot.push(nsp(all));
  { const ss = sents(r.sections.map((x) => x.p).join(' ')); if (new Set(ss).size !== ss.length) add('한 페이지 안 같은 문장', p.kw); }
  if (/(을를|를을|은는|는은|으로로|(?<![결효성사])과와|undefined|NaN|\$\{| ,|\.\.| {2})/.test(all + r.title + r.description)) add('조사·치환 의심', `${p.kw}: ${(all.match(/.{12}(을를|를을|은는|는은|으로로|(?<![결효성사])과와|undefined|NaN|\$\{| ,|\.\.| {2}).{12}/) || [''])[0]}`);
  fact.set(p.slug, new Set(sents([r.lead, r.summary, r.sections[1].p].join(' '))));
  body.set(p.slug, new Set(sents([r.lead, r.summary, ...r.sections.map((x) => x.p), ...r.faq.map((f) => f.a)].join(' '))));
}
const stat = (a: number[]) => `${Math.min(...a)}~${Math.max(...a)} 평균 ${Math.round(a.reduce((x, y) => x + y, 0) / a.length)}`;
console.log(`페이지 ${OPEN_PAGES.length} · 문단 ${stat(plen)} · 본문(조합기 글자) ${stat(tot)} · 키워드 ${stat(kwc)} · 지역 이름 ${stat(regc)} · title 상호 뺌 ${noBrand} · 수식어 뺌 ${noSub}`);
for (const [k, v] of Object.entries(bad)) console.log(`미달 ${k}: ${v.length}쪽 — 예) ${v.slice(0, 3).join(' / ')}`);
if (!Object.keys(bad).length) console.log('미달 0');

// 같은 문장 비율: 같은 단어끼리(다른 곳) · 같은 곳끼리(다른 단어) 표본 400쌍씩
const rnd = (() => { let s = 7; return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; })();
function overlap(key: (p: typeof OPEN_PAGES[0]) => string, label: string, M = body) {
  const g = new Map<string, typeof OPEN_PAGES>();
  for (const p of OPEN_PAGES) (g.get(key(p)) || g.set(key(p), []).get(key(p))!).push(p);
  const groups = [...g.values()].filter((x) => x.length > 1);
  const r: number[] = [];
  for (let i = 0; i < 400; i++) {
    const G = groups[Math.floor(rnd() * groups.length)];
    const a = G[Math.floor(rnd() * G.length)], b = G[Math.floor(rnd() * G.length)];
    if (a === b) continue;
    const A = M.get(a.slug)!, B = M.get(b.slug)!;
    r.push(Math.round(([...A].filter((x) => B.has(x)).length / Math.min(A.size, B.size)) * 100));
  }
  console.log(`같은 문장 — ${label}: 평균 ${Math.round(r.reduce((x, y) => x + y, 0) / r.length)}% 최대 ${Math.max(...r)}%`);
}
overlap((p) => p.word, '같은 단어·다른 곳');
overlap((p) => p.place, '같은 곳·다른 단어');
overlap((p) => `${PLACES[p.place].parent}|${p.service}`, '같은 상위 지역·같은 묶음');
overlap((p) => p.word, '지역 사실만 — 같은 단어·다른 곳(판정: 30% 이하)', fact);
process.exit(Object.keys(bad).length ? 1 : 0);
