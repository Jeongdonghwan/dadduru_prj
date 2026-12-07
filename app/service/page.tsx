import type { Metadata } from 'next';
import Link from 'next/link';
import { SVC, SVC_ORDER } from '../../lib/compose';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, shareMeta } from '../../lib/site';
import { Actions, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

const TITLE = `하수구·변기·싱크대 작업 안내 | ${BRAND}`;
const DESC = '하수구막힘, 변기막힘, 싱크대막힘, 배수구막힘, 냄새, 고압세척·내시경, 수전·변기부속 교체. 작업별 원인과 문의 전에 확인할 것.';
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/service/' },
  ...shareMeta('service', `${BRAND} 상품 안내`, { title: TITLE, description: DESC, url: '/service/' }),
};

export default function ServiceIndex() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '상품 안내', path: '/service/' }]),
        itemListJsonLd(SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` }))),
      ]} />
      <PhotoTop photo={pickPhoto('service')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>상품 안내</span></nav>
        <h1 className="page-title">하수구·변기·싱크대 작업 안내</h1>
        <p className="page-lead">블로그 현장 글에 실제로 나온 작업을 묶음별로 정리했습니다. 묶음마다 왜 생기는지, 문의 전에 무엇을 확인하는지 적었습니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          <ol className="plist">
            {SVC_ORDER.map((k) => (
              <li key={k}><Link href={`/service/${k}/`} prefetch={false}><b>{SVC[k].name}</b><span>{SVC[k].one}</span><em>{SVC[k].rooms}</em></Link></li>
            ))}
          </ol>
          <Actions />
        </div>
      </section>
    </main>
  );
}
