import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OPEN_PAGES, PLACES, getPage, pagePath, pageEncodedPath, cityPath, cityEncodedPath, related, casesFor } from '../../lib/data';
import { ray } from '../../lib/compose';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, serviceJsonLd, webPageJsonLd } from '../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../lib/site';
import { Actions, IconArrow, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

export const dynamicParams = false;

// 순차 오픈: OPEN_WAVE 이하 페이지만 생성
export function generateStaticParams() {
  return OPEN_PAGES.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getPage(params.slug);
  if (!p) return {};
  const r = ray(p);
  const url = pageEncodedPath(p);
  return {
    title: r.title,
    description: r.description,
    alternates: { canonical: url },
    ...shareMeta(p.slug, `${p.kw} - ${BRAND}`, { title: r.title, description: r.description, url }),
  };
}


// 레이 구조(composer-patterns §5-4): 분류 줄 → h1(키워드+수식어) → 설명 → 핵심 요약 → 번호 절 6개(한 문단) → 사진 → FAQ → 관련 링크 → 최종 수정
export default function KeywordPage({ params }: { params: { slug: string } }) {
  const p = getPage(params.slug);
  if (!p) notFound();
  const r = ray(p);
  const P = PLACES[p.place];
  const rel = related(p);
  const path = pageEncodedPath(p);
  const shots = casesFor(p, 3);
  const groups = [
    { h: `${P.name} 다른 작업`, items: rel.samePlace.slice(0, 5) },
    { h: '이웃 지역', items: rel.sameCity.slice(0, 5) },
    { h: '넓은 지역에서 보기', items: rel.otherCities.slice(0, 4) },
  ].filter((g) => g.items.length);
  const relList = groups.flatMap((g) => g.items).map((x) => ({ name: x.kw, path: pageEncodedPath(x) }));

  return (
    <main>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: '홈', path: '/' },
            { name: r.svc.name, path: `/service/${encodeURIComponent(p.service)}/` },
            { name: `${p.city} 배관 설비`, path: cityEncodedPath(p.city) },
            { name: p.kw, path },
          ]),
          webPageJsonLd({ name: r.title, description: r.description, path }),
          serviceJsonLd({ name: p.kw, type: r.svc.name, description: r.description, path, area: P.admin }),
          faqJsonLd(r.faq),
          itemListJsonLd(relList.length ? relList : [{ name: `${p.city} 지역 안내`, path: cityEncodedPath(p.city) }]),
        ]}
      />

      <PhotoTop photo={pickPhoto(p.slug, p.service)} className="hero">
        <div className="hero-text">
          <nav className="crumbs" aria-label="경로">
            <Link href="/" prefetch={false}>홈</Link><span>/</span><Link href={`/service/${p.service}/`} prefetch={false}>{r.svc.name}</Link><span>/</span><Link href={cityPath(p.city)} prefetch={false}>{p.city}</Link>
          </nav>
          <p className="hero-cat">{r.cat}</p>
          <h1 className="ray-h1"><span>{p.kw}</span>{r.h1sub && <>{' '}<span className="hero-sub">{r.h1sub}</span></>}</h1>
          <p className="hero-lead">{r.lead}</p>
          <Actions />
        </div>
      </PhotoTop>

      <div className="wrap">
        <section className="answer" data-reveal>
          <h2>{p.kw} 핵심 요약</h2>
          <p>{r.summary}</p>
          <dl>{r.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
      </div>

      <div className="wrap ray">
        <article className="ray-article">
          {r.sections.map((x, i) => (
            <section key={x.h} data-reveal>
              <h2>{x.h}</h2>
              <p>{x.p}</p>
            </section>
          ))}
        </article>

        {shots.length > 0 && <div className="shots ray-shots">
          {shots.map((k) => (
            <figure key={k.id} data-reveal>
              <div className="ph"><img src={`/img/${k.id}.webp`} alt={`${p.kw} 참고 작업 사진 - ${k.where} ${k.space}`} loading="lazy" width={k.w} height={k.h} /></div>
              <figcaption><b>{k.where} · {k.space}</b>{k.scene}</figcaption>
            </figure>
          ))}
        </div>}

        <section className="ray-faq" id="faq">
          <h2>{p.kw} 자주 묻는 질문</h2>
          <div className="faq">
            {r.faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
        </section>

        <section className="ray-rel">
          <h2>{p.kw} 관련 안내</h2>
          <div className="related">
            {groups.map((g) => <div key={g.h}><h3>{g.h}</h3><ul>{g.items.map((x) => <li key={x.slug}><Link href={pagePath(x)} prefetch={false}>{x.kw}<IconArrow /></Link></li>)}</ul></div>)}
            <div><h3>함께 보기</h3><ul>
              <li><Link href={`/service/${p.service}/`} prefetch={false}>{r.svc.name} 안내<IconArrow /></Link></li>
              <li><Link href="/qna/" prefetch={false}>자주 묻는 질문<IconArrow /></Link></li>
              <li><Link href={cityPath(p.city)} prefetch={false}>{p.city} 지역 안내 전체<IconArrow /></Link></li>
            </ul></div>
          </div>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </section>
      </div>

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>{P.name} 작업 문의</h2>
          <p>전화나 문자로 막힌 곳과 증상을 알려 주세요. 현장을 확인한 뒤 작업 방법과 금액을 안내합니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
