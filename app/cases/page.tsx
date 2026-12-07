import type { Metadata } from 'next';
import Link from 'next/link';
import { CASES, OPEN_PAGES, pagePath, pageEncodedPath } from '../../lib/data';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { Actions, IconArrow, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';
import { BRAND, SITE_URL, shareMeta } from '../../lib/site';

// 같은 현장(job)끼리 묶는다. 사진에는 지역을 적지 않았다(여러 지점 현장이 섞여 있다).
const jobs = Array.from(new Set(CASES.map((c) => c.job))).map((job) => CASES.filter((c) => c.job === job));
const TITLE = `작업 사진 | ${BRAND} 하수구·변기·싱크대 막힘`;
const DESC = `${BRAND}가 현장에서 찍은 작업 사진 ${CASES.length}장(현장 ${jobs.length}곳). 내시경 화면, 빼낸 이물질, 작업 전후 모습.`;
export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/cases/' },
  ...shareMeta('cases', `${BRAND} 작업 사진`, { title: TITLE, description: DESC, url: '/cases/' }),
};
const linkFor = (tag: string) => OPEN_PAGES.find((p) => p.service === tag && p.unit === '시');

export default function Cases() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '작업 사진', path: '/cases/' }]),
        {
          '@context': 'https://schema.org', '@type': 'ItemList',
          itemListElement: CASES.map((k, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'ImageObject', contentUrl: `${SITE_URL}/img/${k.id}.webp`, name: `${k.where} ${k.space}`, description: k.scene } })),
        },
        itemListJsonLd(OPEN_PAGES.filter((p) => p.unit === '시').slice(0, 20).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))),
      ]} />
      <PhotoTop photo={pickPhoto('cases')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link prefetch={false} href="/">홈</Link><span>/</span><span>작업 사진</span></nav>
        <h1 className="page-title">작업 사진</h1>
        <p className="page-lead">{BRAND}가 현장에서 찍은 사진입니다. 내시경 화면과 빼낸 이물질, 작업 전후 모습을 현장별로 묶었습니다.</p>
      </PhotoTop>
      <div className="wrap content">
        <ol className="case-list">
          {jobs.map((g, i) => {
            const k = g[0];
            const lk = linkFor(k.tags.find((t) => t !== 'top') || '하수구');
            return (
              <li key={k.job} data-reveal>
                <div className="case-photos">
                  {g.slice(0, 3).map((c) => <figure key={c.id}><img src={`/img/${c.id}.webp`} alt={`${c.where} ${c.space} - ${BRAND} 작업 사진`} loading={i < 2 ? 'eager' : 'lazy'} width={c.w} height={c.h} /><figcaption>{c.space}</figcaption></figure>)}
                </div>
                <div>
                  <p className="meta">{String(i + 1).padStart(2, '0')} · {k.where}</p>
                  <h2>{Array.from(new Set(g.map((c) => c.space))).slice(0, 2).join(' · ')}</h2>
                  <ul className="case-scenes">{g.map((c) => <li key={c.id}>{c.scene}</li>)}</ul>
                  <p className="meta">관련 작업: {Array.from(new Set(g.flatMap((c) => c.tags))).filter((t) => t !== 'top').join(' · ')}</p>
                  {lk && <p><Link prefetch={false} href={pagePath(lk)} className="more">{lk.kw} 안내 <IconArrow /></Link></p>}
                </div>
              </li>
            );
          })}
        </ol>
        <section className="sec">
          <h2 className="area-h">작업 문의</h2>
          <p className="prose-p">전화나 문자로 막힌 곳과 증상을 알려 주세요. 현장을 확인한 뒤 작업 방법과 금액을 안내합니다.</p>
          <Actions />
        </section>
      </div>
    </main>
  );
}
