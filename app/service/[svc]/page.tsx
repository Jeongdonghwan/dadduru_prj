import { PARA } from '../../../lib/para';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SVC, SVC_ORDER } from '../../../lib/compose';
import { OPEN_PAGES, pagePath, pageEncodedPath, openCities } from '../../../lib/data';
import { getQnas, qnaPath } from '../../../lib/qna';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../../lib/site';
import { Actions, CaseImg, IconArrow, JsonLd, PhotoTop, casesByTag, pickPhoto } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => SVC_ORDER.map((svc) => ({ svc }));
const key = (v: string) => { try { return decodeURIComponent(v); } catch { return v; } };
const HERE = '전주'; // 허브 문장에 넣는 지역 이름

export function generateMetadata({ params }: { params: { svc: string } }): Metadata {
  const k = key(params.svc); const s = SVC[k];
  if (!s) return {};
  const title = `${s.name} 안내 | ${BRAND}`;
  const description = `${s.name} — ${s.one}. 문의 전에 확인할 것과 전주·전북 지역별 안내.`.slice(0, 80);
  const url = `/service/${encodeURIComponent(k)}/`;
  return { title, description, alternates: { canonical: url }, ...shareMeta(`service-${k}`, `${s.name} - ${BRAND}`, { title, description, url }) };
}

export default function ServicePage({ params }: { params: { svc: string } }) {
  const k = key(params.svc); const s = SVC[k];
  if (!s) notFound();
  const pages = OPEN_PAGES.filter((p) => p.service === k);
  const top = pages.filter((p) => p.unit === '시' || p.unit === '구').slice(0, 24);
  const local = pages.filter((p) => p.unit === '동' || p.unit === '생활권').slice(0, 36);
  const para = PARA[k];
  const faq = para.qa.map((f) => ({ q: f.q(HERE), a: f.a }));
  const qnas = getQnas().filter((x) => x.service === k).slice(0, 6);
  const shots = casesByTag(k, 6);
  const url = `/service/${encodeURIComponent(k)}/`;
  const others = SVC_ORDER.filter((x) => x !== k && SVC[x].kind === s.kind).slice(0, 6);

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '작업 안내', path: '/service/' }, { name: s.name, path: url }]),
        faqJsonLd(faq),
        itemListJsonLd((top.length ? top : pages.slice(0, 20)).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))),
      ]} />
      <PhotoTop photo={pickPhoto(`svc-${k}`, k)} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><Link href="/service/" prefetch={false}>작업 안내</Link><span>/</span><span>{s.name}</span></nav>
        <h1 className="page-title">{s.name}</h1>
        <p className="page-lead">{s.one}. 주로 {s.rooms}에서 문의가 옵니다.</p>
        <Actions />
      </PhotoTop>

      <div className="wrap ray">
        <article className="ray-article">
          <section data-reveal><h2>{s.name}, 어떤 문제인가</h2>{para.what.map((t) => <p key={t}>{t}</p>)}</section>
          <section data-reveal><h2>{s.name} 문의 전에 확인할 것</h2>{para.check.map((t) => <p key={t}>{t}</p>)}</section>
          <section data-reveal><h2>같이 확인하는 곳</h2>{para.pair.map((t) => <p key={t}>{t}</p>)}</section>
        </article>

        {shots.length > 0 && <div className="shots ray-shots">
          {shots.slice(0, 3).map((c) => <figure key={c.id} data-reveal><div className="ph"><CaseImg id={c.id} /></div><figcaption><b>{c.where}</b>{c.scene}</figcaption></figure>)}
        </div>}

        <section className="ray-faq" id="faq">
          <h2>{s.name} 자주 묻는 질문</h2>
          <div className="faq">{faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}</div>
        </section>

        <section className="ray-rel">
          <h2>{s.name} 지역별 안내</h2>
          <div className="related">
            {top.length > 0 && <div><h3>{openCities().join('·')}</h3><ul>{top.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link></li>)}</ul></div>}
            {local.length > 0 && <div><h3>동네</h3><ul>{local.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}<IconArrow /></Link></li>)}</ul></div>}
            <div><h3>함께 보기</h3><ul>
              {qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}<IconArrow /></Link></li>)}
              {others.map((x) => <li key={x}><Link href={`/service/${x}/`} prefetch={false}>{SVC[x].name}<IconArrow /></Link></li>)}
            </ul></div>
          </div>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </section>
      </div>
    </main>
  );
}
