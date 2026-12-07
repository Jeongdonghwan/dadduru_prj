// 새로 쓴 글(content/pages/*.json, composer-patterns §5-7) 점검 — npx tsx scripts/x_written.ts
// 형식(절 6·키워드 h2 2개 이하·FAQ 5·답 첫 문장·문단 2~6문장·접속어 시작·같은 끝맺음) + 서로 같은 문장 비율(30% 이하) + 도입 첫 문장 중복 0
import fs from 'fs';
import path from 'path';
import { getPage } from '../lib/data';
import { ray } from '../lib/compose';

const dir = path.join(process.cwd(), 'content', 'pages');
const sents = (t: string) => t.split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter((x) => x.length > 8);
const bad: string[] = [];
const S = new Map<string, Set<string>>(), first = new Map<string, string>();
const subs = new Map<string, string>();
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const slug = f.replace(/\.json$/, '');
  const p = getPage(slug);
  if (!p) { bad.push(`페이지 없음: ${slug}`); continue; }
  const r = ray(p);
  const kw = p.kw;
  if (!r.h1sub || subs.has(r.h1sub)) bad.push(`${kw}: h1 수식어 없음·중복 '${r.h1sub}'${subs.has(r.h1sub) ? ` ↔ ${subs.get(r.h1sub)}` : ''}`); subs.set(r.h1sub, kw);
  if (r.title.length > 40 || !r.title.startsWith(kw)) bad.push(`${kw}: title ${r.title.length}자 ${r.title}`);
  if (r.sections.length < (p.wave > 1 ? 7 : 6) || r.sections.length > 8) bad.push(`${kw}: 절 ${r.sections.length}개`); // 2번 묶음부터 질문형 절 1~2개 추가(§5-7 9번)
  if (r.sections.filter((x) => x.h.includes(kw)).length > 2) bad.push(`${kw}: 키워드 h2 2개 초과`);
  if (r.faq.length !== 5) bad.push(`${kw}: FAQ ${r.faq.length}개`);
  for (const q of r.faq) { if (q.a.split(/(?<=[.?!])\s+/)[0].length < 14) bad.push(`${kw}: 답 첫 문장 짧음 | ${q.q}`); if (sents(q.a).length < 2) bad.push(`${kw}: 답 2문장 미만 | ${q.q}`); }
  for (const x of r.sections) {
    const ss = sents(x.p);
    if (ss.length < 2 || ss.length > 6) bad.push(`${kw}: 문단 ${ss.length}문장 | ${x.h}`);
    if (/^(그래서|그래도|그럴 때|그다음|그러면|반대로|다만|이때|이럴 때|또한)/.test(ss[0] || '')) bad.push(`${kw}: 접속어로 시작 | ${x.h}`);
    const ends = new Map<string, number>(); for (const t of ss) { const e = t.replace(/[.?!]$/, '').split(' ').pop()!; ends.set(e, (ends.get(e) || 0) + 1); }
    for (const [e, c] of ends) if (c >= 3) bad.push(`${kw}: 같은 끝맺음 3회 '${e}' | ${x.h}`);
  }
  const all = [r.lead, r.summary, ...r.sections.map((x) => x.p), ...r.faq.map((q) => q.a)].join(' ');
  const body = all.split(kw).join('○').split(p.label).join('○');
  const kwN = [r.summary, ...r.sections.flatMap((x) => [x.h, x.p]), ...r.faq.flatMap((q) => [q.q, q.a])].join(' ').split(kw).length - 1;
  if (kwN > 20) bad.push(`${kw}: 키워드 ${kwN}회`);
  S.set(kw, new Set(sents(body)));
  first.set(kw, sents(r.lead.split(p.label).join('○'))[0]);
  console.log(`${kw}: 글자 ${all.replace(/\s/g, '').length} · 문장 ${S.get(kw)!.size} · 키워드 ${kwN}회 · title ${r.title}`);
}
const ks = [...S.keys()]; let mx = 0;
for (let i = 0; i < ks.length; i++) for (let k = i + 1; k < ks.length; k++) {
  const a = S.get(ks[i])!, b = S.get(ks[k])!; const same = [...a].filter((x) => b.has(x)).length / Math.min(a.size, b.size);
  mx = Math.max(mx, same);
  if (same > 0.3) bad.push(`같은 문장 ${(same * 100).toFixed(0)}%: ${ks[i]} ↔ ${ks[k]}`);
  if (first.get(ks[i]) === first.get(ks[k])) bad.push(`도입 첫 문장 같음: ${ks[i]} ↔ ${ks[k]}`);
}
console.log(`쌍 최대 같은 문장 ${(mx * 100).toFixed(0)}%`);
console.log(bad.length ? `미달 ${bad.length}\n` + bad.join('\n') : '미달 0');
process.exit(bad.length ? 1 : 0);
