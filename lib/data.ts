import fs from 'fs';
import path from 'path';
// 데이터 로더 — data/site-pages.json(키워드 페이지), places.json(전북·인근 지역), cases.json(현장 사진). 빌드 전용.
import pagesData from '../data/site-pages.json';
import placesData from '../data/places.json';
import casesData from '../data/cases.json';
import { OPEN_WAVE } from './site';

export interface Page {
  n: number; no: number; kw: string; slug: string; label: string; place: string; city: string;
  word: string; service: string; mod: string; unit: string; prio: number; wave: number;
}
export interface Apt { count: number; hh: number; oldest: number; newest: number; since2015: number; before2005: number; maxFloor: number;
  top: { name: string; year: number; hh: number; floor: number; dong: string }[] }
export interface HH { total: number; one: number; family: number; units: string[] }
export interface Cx { year: number; hh: number; blocks: number; floor: number; under: number; hall: string; heat: string; water: string; dong: string; eup: string }
export interface Place { key: string; name: string; city: string; kind: '도' | '시' | '구' | '생활권' | '동'; parent: string; admin: string; note: string;
  apt: Apt | null; hh: HH | null; cx?: Cx }
export interface Case { id: string; job: string; where: string; city: string | null; place: string | null; space: string; scene: string; tags: string[]; w: number; h: number }

export const ALL_PAGES = pagesData.pages as Page[];
// 2번 묶음부터는 새로 쓴 글(content/pages/<slug>.json)이 있는 쪽만 연다 — 조합기 글로는 열지 않는다(사용자 결정 2026-12-07)
export const OPEN_PAGES = ALL_PAGES.filter((p) => p.wave <= OPEN_WAVE && (p.wave === 1 || fs.existsSync(path.join(process.cwd(), 'content', 'pages', `${p.slug}.json`))));
const openSet = new Set(OPEN_PAGES.map((p) => p.slug));
export const isOpen = (slug: string) => openSet.has(slug);

export const PLACES = placesData.places as unknown as Record<string, Place>;
export const CITY_ORDER = placesData.cityOrder as string[];
export const CITY_FULL = (city: string) => PLACES[city]?.admin || city;
export const CASES = casesData.cases as Case[];

export const pagePath = (p: Page) => `/${p.slug}/`;
export const pageEncodedPath = (p: Page) => `/${encodeURIComponent(p.slug)}/`;
export const cityPath = (city: string) => `/area/${city}/`;
export const cityEncodedPath = (city: string) => `/area/${encodeURIComponent(city)}/`;
export const canonicalPath = pageEncodedPath;
export const inSitemap = (_p: Page) => true;

const bySlug = new Map(OPEN_PAGES.map((p) => [p.slug, p]));
export function getPage(slug: string): Page | undefined {
  let key = slug;
  try { key = decodeURIComponent(slug); } catch {}
  return bySlug.get(key);
}

export const openCities = () => CITY_ORDER.filter((c) => OPEN_PAGES.some((p) => p.city === c));
export const cityPages = (city: string) => OPEN_PAGES.filter((p) => p.city === city);

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
};
export const seedOf = (s: string) => hash(`dattureo::${s}`); // 사이트 고유 시드 — 다른 설비 사이트와 같은 벌을 고르지 않게
export const rotate = <T,>(arr: T[], seed: string, salt = ''): T[] => {
  if (!arr.length) return arr;
  const k = seedOf(`${seed}::${salt}`) % arr.length;
  return [...arr.slice(k), ...arr.slice(0, k)];
};

// 관련 페이지 — 열린 페이지만. 같은 곳 다른 상품 / 이웃(같은 상위 지역·같은 단위) 같은 상품 / 상위 지역·다른 도시 같은 상품
const byPlace = new Map<string, Page[]>();
const byWord = new Map<string, Page[]>();
for (const x of OPEN_PAGES) {
  (byPlace.get(x.place) || byPlace.set(x.place, []).get(x.place)!).push(x);
  (byWord.get(x.word + '|' + x.mod) || byWord.set(x.word + '|' + x.mod, []).get(x.word + '|' + x.mod)!).push(x);
}
export function related(p: Page) {
  const P = PLACES[p.place];
  const sameWord = byWord.get(p.word + '|' + p.mod) || [];
  const samePlace = rotate((byPlace.get(p.place) || []).filter((x) => x.slug !== p.slug), p.slug, 'sp').slice(0, 6);
  const sameCity = rotate(sameWord.filter((x) => x.slug !== p.slug && PLACES[x.place].kind === P.kind && PLACES[x.place].parent === P.parent), p.slug, 'rel').slice(0, 6);
  const ups: Page[] = [];
  for (let k = P.parent; k; k = PLACES[k]?.parent || '') { const u = sameWord.find((x) => x.place === k); if (u) ups.push(u); }
  for (const c of rotate(CITY_ORDER, p.slug, 'city').slice(0, 4)) { const u = sameWord.find((x) => x.place === c && x.slug !== p.slug); if (u && !ups.includes(u)) ups.push(u); }
  ups.push(...rotate(sameWord.filter((x) => PLACES[x.place].parent === p.place), p.slug, 'down').slice(0, 3));
  return { samePlace, sameCity, otherCities: ups.slice(0, 5) };
}

// 시공 사진 배정 — 같은 곳(단지·동) 글 사진 → 상품 태그 맞는 사진 → 나머지 (슬러그 해시로 돌린다)
export function casesFor(p: Page, n = 3): Case[] {
  const P = PLACES[p.place];
  const near = new Set([p.place, P.parent]);
  const local = rotate(CASES.filter((c) => c.place && near.has(c.place)), p.slug, 'loc');
  const tag = p.service === '누수' ? '차량' : p.service;   // 누수 작업 사진은 받은 것이 없어 차량·장비 사진을 싣는다
  const fit = rotate(CASES.filter((c) => !(c.place && near.has(c.place)) && c.tags.includes(tag)), p.slug, 'case');
  const rest = rotate(CASES.filter((c) => !(c.place && near.has(c.place)) && !c.tags.includes(tag)), p.slug, 'case2');
  const out: Case[] = [];
  for (const c of [...local.slice(0, 2), ...fit, ...rest]) if (!out.includes(c)) out.push(c);
  return out.slice(0, n);
}
