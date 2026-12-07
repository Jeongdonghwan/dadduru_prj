// 지역 이름을 뺀 문장을 전부 모아 읽어 본다 — OPEN_WAVE=4 npx tsx scripts/x_uniq.ts
import { OPEN_PAGES } from '../lib/data';
import { ray } from '../lib/compose';
const u = new Map<string, number>();
let left = 0;
for (const p of OPEN_PAGES) {
  const r = ray(p);
  const t = [...r.sections.filter((_, i) => i !== 1).map((x) => x.p), ...r.faq.map((f) => f.a)].join(' ');
  if ((t + r.sections[1].p + r.lead + r.summary).match(/[§¤]/)) left++;
  for (const x of t.split(/(?<=[.?!])\s+/)) u.set(x, (u.get(x) || 0) + 1);
}
console.log('§ 남은 쪽', left, '· 서로 다른 문장', u.size);
for (const x of [...u.keys()].sort()) console.log(x);
