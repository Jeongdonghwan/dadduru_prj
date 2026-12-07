import type { Metadata } from 'next';
import Link from 'next/link';
import { OPEN_PAGES, PLACES, CITY_FULL, openCities, cityPath, cityEncodedPath, pagePath, pageEncodedPath } from '../../lib/data';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, shareMeta } from '../../lib/site';
import { Actions, IconArrow, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

const TITLE = `전주·전북 방문 지역 안내 | ${BRAND}`;
const DESC = '전주와 전북, 가까운 시·군의 동네별 하수구·변기·싱크대 막힘 안내. 아파트 준공 연도와 세대 수를 함께 적었습니다.';
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/area/' },
  ...shareMeta('area', `${BRAND} 방문 지역 안내`, { title: TITLE, description: DESC, url: '/area/' }),
};

export default function AreaIndex() {
  const cities = openCities();
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '지역', path: '/area/' }]),
        itemListJsonLd(cities.map((c) => ({ name: `${c} 지역 안내`, path: cityEncodedPath(c) }))),
      ]} />
      <PhotoTop photo={pickPhoto('area')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>방문 지역</span></nav>
        <h1 className="page-title">전주·전북 방문 지역 안내</h1>
        <p className="page-lead">전주를 중심으로 전북과 가까운 시·군을 안내합니다. 지역을 고르면 구·생활권·동네별 안내가 나옵니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          {cities.map((c) => {
            const P = PLACES[c];
            const pages = OPEN_PAGES.filter((p) => p.city === c);
            const places = [...new Set(pages.map((p) => p.place))];
            return (
              <div className="area-block" key={c}>
                <h2 className="area-h"><Link href={cityPath(c)} prefetch={false}>{c} <small>{CITY_FULL(c)}</small><IconArrow /></Link></h2>
                <p className="prose-p">{P.apt ? `K-apt 기준 아파트 단지 ${P.apt.count}곳, ${P.apt.hh.toLocaleString('ko-KR')}세대. 사용승인 ${P.apt.oldest}~${P.apt.newest}년.` : ''} 열린 안내 {pages.length.toLocaleString('ko-KR')}쪽.</p>
                <ul className="area-list">
                  {places.map((k) => { const p = pages.find((x) => x.place === k && x.word === '하수구막힘') || pages.find((x) => x.place === k)!; return <li key={k}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>; })}
                </ul>
              </div>
            );
          })}
          <Actions />
        </div>
      </section>
    </main>
  );
}
