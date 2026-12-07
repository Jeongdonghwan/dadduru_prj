// 사이트 설정 — 연락처·도메인은 이 파일만 고치면 전 페이지에 반영된다.
// 근거: source/FACTS.md (명함·사업자등록증·현장 사진, 2026-12-07). 영업 시간은 확인하지 않아 적지 않는다.

export const SITE_URL = process.env.SITE_URL || 'https://dattureo.co.kr'; // data/drip.json 의 siteUrl 과 같이 바꾼다
export const BRAND = '다뚜러';
export const SITE_NAME = `${BRAND} | 전주·전북 하수구·변기·싱크대 막힘`;

export const CONTACT = {
  phone: '010-5784-2369',
  hours: '전화 문의 뒤 방문 시간 안내',
};

export const BUSINESS = {
  name: '다뚜러',
  legalName: '다뚜러설비',          // 사업자등록증 상호
  owner: '윤지철',
  regNo: '611-24-00785',
  type: '건설업 · 경미한공사',
  region: '전북특별자치도',
  locality: '전주시 완산구',         // 등록 주소가 주택이라 도로명·동·호수는 싣지 않는다
  opened: '2020-02-12',
};

// 순차 오픈: 이 묶음 이하의 페이지만 빌드·사이트맵·내부링크에 포함된다 (data/drip.json: 오픈일부터 하루 한 묶음, 5묶음 — 누적 25·40·60·80·100%, 사용자 결정 2026-12-07)
import drip from '../data/drip.json';
const kstToday = (process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString()).slice(0, 10);
export const OPEN_WAVE = Number(process.env.OPEN_WAVE) ||
  Math.max(1, Math.min(drip.maxWave, Math.floor((Date.parse(kstToday) - Date.parse(drip.launch)) / 864e5 / drip.everyDays) + 1));

export const UPDATED = '2026-12-07'; // 본문 개정일 — 본문·title·h1 을 바꾼 날 올린다(sitemap lastmod·화면 '최종 수정'·dateModified 가 여기서 나온다)
export const MERGE_VARIANTS = true;

export const tel = `tel:${CONTACT.phone.replace(/[^0-9]/g, '')}`;
export const absUrl = (path: string) => `${SITE_URL}${path}`;

// title: `{키워드} {h1 수식어} | {상호}` — 40자를 넘으면 상호를 빼고, 그래도 넘으면 수식어도 뺀다(composer-patterns §5-3)
export const kwTitle = (kw: string, sub: string) => {
  const h = sub && `${kw} ${sub}`.length <= 40 ? `${kw} ${sub}` : kw;
  return `${h} | ${BRAND}`.length <= 40 ? `${h} | ${BRAND}` : h;
};

// og·트위터 카드: public/og/<key>.jpg (scripts/make_og.py 로 생성)
export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저(네이버)·서치콘솔(구글) 소유확인 — content 값만 (도메인 등록 뒤 받기)
export const NAVER_VERIFY = '5d08d892078fd51ff8032ab08767b80283c758ee';
export const GOOGLE_VERIFY = '1OO34V-i3dhZDRUKnMzl7hknol4VehZjN6kWW3x2Al8';
