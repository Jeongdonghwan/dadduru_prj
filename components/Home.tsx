// 메인 — 좌우 히어로(사진 세 장 교차) · 작업 사진 카드 · 진행 순서 사진 카드 · 증상표 · 사진 레일 · 지역 · 질문 · 소개
// 사실 근거: source/FACTS.md. 금액·건수·보장·영업 시간 표현 없음. 사진은 업체가 준 현장 사진만.
import type { Metadata } from 'next';
import Link from 'next/link';
import { CASES, OPEN_PAGES, cityPath, openCities, pagePath, pageEncodedPath } from '../lib/data';
import { SVC, SVC_ORDER } from '../lib/compose';
import { getPosts, postPath } from '../lib/blog';
import { getQnas, qnaPath } from '../lib/qna';
import { BRAND, BUSINESS, CONTACT, shareMeta } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { Actions, CaseImg, HeroCta, IconArrow, JsonLd } from './Common';
import HomeMoreLinks from './HomeMoreLinks';

const HOME_TITLE = `${BRAND} | 전주 하수구막힘·변기막힘·싱크대막힘`;
const HOME_DESC = '전주·전북 하수구·변기·싱크대 막힘과 역류, 하수구 고압세척, 배관 내시경 촬영, 누수 탐지. 배관 속을 확인한 뒤 작업합니다.';
export const homeMetadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESC,
  keywords: ['다뚜러', '하수구막힘', '변기막힘', '싱크대막힘', '고압세척', '누수탐지', '전주', '군산', '익산', '정읍', '남원', '김제', '완주', '부안'].join(', '),
  alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
  ...shareMeta('home', `${BRAND} 전주 하수구·변기·싱크대 막힘`, { title: HOME_TITLE, description: HOME_DESC, url: '/' }),
};

const HERO = ['w026', 'w003', 'w029'];
const SVC_PHOTO: Record<string, string> = { 하수구: 'w033', 변기: 'w022', 싱크대: 'w004', 배수구: 'w016', 세척: 'w013', 누수: 'w018', 교체: 'w009' };

const SYMPTOMS = [
  { t: '싱크대 물이 천천히 빠진다', why: '배수관 벽에 기름때와 음식물 찌꺼기가 굳어 물길이 좁아진 경우가 많습니다.', how: '배수호스부터 바닥 배관까지 확인하고, 케이블 장비로 긁어 내거나 고압의 물줄기로 씻어 냅니다.' },
  { t: '변기 물이 차오른다', why: '휴지가 뭉쳤거나, 물티슈·작은 물건처럼 물에 풀리지 않는 것이 굽은 물길에 걸린 경우입니다.', how: '풀리는 것은 밀어서 풀고 풀리지 않는 것은 꺼냅니다. 그래도 빠지지 않을 때만 변기를 떼어 냅니다.' },
  { t: '바닥 배수구로 물이 되올라온다', why: '세대 배관 뒤쪽이나 건물 밖 배관, 맨홀 쪽이 막혀 물이 갈 곳을 잃은 상황입니다.', how: '내시경으로 막힌 자리를 확인하고, 건물 밖 배관은 차량에 실은 고압세척기로 씻어 냅니다.' },
  { t: '수도 요금이 늘거나 바닥·벽이 젖는다', why: '눈에 보이지 않는 배관에서 물이 새고 있을 수 있습니다.', how: '계량기를 먼저 확인하고, 구간을 좁혀 가며 새는 자리를 찾습니다.' },
];

const FLOW = [
  { id: 'w006', t: '문의', d: '전화나 문자로 막힌 곳과 증상을 알려 주시면 방문 시간을 정합니다.' },
  { id: 'w017', t: '원인 확인', d: '물이 내려가는 상태를 보고, 필요하면 내시경 카메라로 배관 속을 확인합니다.' },
  { id: 'w032', t: '작업', d: '케이블 장비로 풀거나 꺼내고, 벽에 붙은 찌꺼기는 고압세척으로 씻어 냅니다.' },
  { id: 'w025', t: '배수 확인', d: '물을 충분히 흘려 내려가는 속도와 연결부를 확인하고 마칩니다.' },
];

const FAQ = [
  { q: '금액은 얼마인가요?', a: '현장을 확인한 뒤에 안내합니다. 막힌 자리의 깊이, 걸린 것이 무엇인지, 고압세척이나 내시경이 필요한지에 따라 달라져 사이트에는 금액을 적지 않았습니다.' },
  { q: '어느 지역까지 방문하나요?', a: '전주를 중심으로 전북과 가까운 시·군을 안내하고 있습니다. 방문할 수 있는지와 시간은 전화로 주소를 알려 주시면 말씀드립니다.' },
  { q: '내시경은 꼭 넣어야 하나요?', a: '아닙니다. 원인이 분명한 가까운 막힘은 바로 작업합니다. 눈으로 알기 어렵거나 뚫어도 다시 막히는 경우에 배관 속을 확인합니다.' },
  { q: '변기를 꼭 떼어 내야 하나요?', a: '대부분은 아닙니다. 풀리는 것은 밀어서 풀고 풀리지 않는 것은 꺼내는 작업을 먼저 하고, 그래도 빠지지 않을 때만 변기를 떼어 냅니다.' },
  { q: '고압세척은 어떤 때 하나요?', a: '뚫어도 금방 다시 막히는 배관, 벽에 기름때가 두껍게 붙은 배관, 건물 밖 배관이나 맨홀 쪽이 막힌 경우에 합니다.' },
  { q: '한 번 뚫으면 다시 안 막히나요?', a: '배관 기울기와 구조, 오래 쓴 정도에 따라 다시 막힐 수 있습니다. 작업하면서 본 배관 상태를 그대로 말씀드립니다.' },
];

const Head = ({ no, label, children, sub }: { no: string; label: string; children: React.ReactNode; sub?: string }) => (
  <header className="dh-hd" data-reveal>
    <p><b>{no}</b>{label}</p>
    <h2>{children}</h2>
    {sub && <p className="dh-hd-sub">{sub}</p>}
  </header>
);
const no2 = (i: number) => String(i + 1).padStart(2, '0');

export function Home() {
  const posts = getPosts().slice(0, 5);
  const qnas = getQnas().slice(0, 6);
  const jeonju = OPEN_PAGES.filter((p) => p.place === '전주');
  const svcLink = (k: string) => jeonju.find((p) => p.service === k && !p.mod);
  const cities = openCities();
  const rail = CASES.filter((c) => !HERO.includes(c.id) && c.id !== 'w001').slice(0, 14);

  return (
    <main className="dh">
      <JsonLd data={[faqJsonLd(FAQ), itemListJsonLd(jeonju.slice(0, 30).map((p) => ({ name: p.kw, path: pageEncodedPath(p) })))]} />

      <section className="dh-hero">
        <div className="wrap dh-hero-in">
          <div>
            <p className="dh-eye">전주 · 전북 배관 설비</p>
            <h1><span><i>전주 하수구·변기·싱크대 막힘</i></span>{' '}<span><i>배관 속을 보고</i></span>{' '}<span><i><em>뚫습니다</em></i></span></h1>
            <p className="dh-lead">막힌 자리와 원인을 먼저 확인합니다. 가까운 막힘은 케이블 장비로, 배관 벽에 붙은 찌꺼기와 건물 밖 배관은 고압세척으로 작업합니다.</p>
            <HeroCta />
          </div>
          <div className="dh-slides">{HERO.map((id, i) => <CaseImg key={id} id={id} lazy={i > 0} />)}</div>
        </div>
      </section>

      <section className="dh-sec">
        <div className="wrap">
          <Head no="01" label="작업 안내" sub="사진을 누르면 원인과 작업 방식, 문의 전에 확인할 것을 볼 수 있습니다.">막힌 곳에 따라 <em>작업이 다릅니다</em></Head>
          <ul className="dh-sv">
            {SVC_ORDER.map((k, i) => { const kp = svcLink(k); return (
              <li key={k} data-reveal>
                <Link className="dh-sv-a" href={`/service/${k}/`} prefetch={false}>
                  <CaseImg id={SVC_PHOTO[k]} />
                  <small>{no2(i)}</small>
                  <b>{SVC[k].name}</b>
                </Link>
                <p>{SVC[k].one}</p>
                {kp && <Link className="dh-sv-kw" href={pagePath(kp)} prefetch={false}>{kp.kw}</Link>}
              </li>
            ); })}
            <li data-reveal><Link className="dh-sv-a dh-sv-all" href="/cases/" prefetch={false}><b>작업 사진 {CASES.length}장<br />전체 보기</b><IconArrow /></Link></li>
          </ul>
        </div>
      </section>

      <section className="dh-sec dh-mist">
        <div className="wrap">
          <Head no="02" label="진행 순서">문의부터 <em>배수 확인</em>까지</Head>
          <ol className="dh-fl">{FLOW.map((x, i) => <li key={x.t} data-reveal><figure className="mask"><CaseImg id={x.id} /></figure><i>STEP {no2(i)}</i><h3>{x.t}</h3><p>{x.d}</p></li>)}</ol>
        </div>
      </section>

      <section className="dh-sec dh-ink">
        <div className="wrap">
          <Head no="03" label="증상과 원인" sub="같은 막힘이라도 원인에 따라 작업이 달라집니다.">이런 증상이면 <em>배관을 확인할 때</em>입니다</Head>
          <ol className="dh-sy">
            {SYMPTOMS.map((x, i) => (
              <li key={x.t} data-reveal>
                <b>{no2(i)}</b>
                <h3>{x.t}</h3>
                <p><i>원인</i>{x.why}</p>
                <p><i>작업</i>{x.how}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="dh-sec dh-rail-sec">
        <div className="wrap dh-rail-hd">
          <Head no="04" label="현장 기록" sub="사진에는 지역을 적지 않았습니다.">현장에서 찍은 <em>작업 사진</em></Head>
          <p className="dh-rail-btn">
            <button type="button" data-scroll="-1" data-target="dh-rail" aria-label="이전 사진"><IconArrow /></button>
            <button type="button" data-scroll="1" data-target="dh-rail" aria-label="다음 사진"><IconArrow /></button>
          </p>
        </div>
        <ul className="dh-rail" id="dh-rail">
          {rail.map((c) => <li key={c.id}><figure className="mask" data-reveal><CaseImg id={c.id} /></figure><b>{c.space}</b><small>{c.where}</small></li>)}
          <li className="dh-rail-all"><Link href="/cases/" prefetch={false}><span>작업 사진 {CASES.length}장<br />전체 보기</span><IconArrow /></Link></li>
        </ul>
      </section>

      <section className="dh-sec dh-indigo">
        <div className="wrap dh-ar">
          <div data-reveal>
            <Head no="05" label="방문 지역" sub="지역을 누르면 구·생활권·동네별 안내가 나옵니다.">전주를 중심으로 <em>전북과 가까운 시·군</em></Head>
            <p><Link className="dh-line" href="/area/" prefetch={false}><span>지역 전체 보기</span><IconArrow /></Link></p>
          </div>
          <ul className="dh-ct" data-reveal>{cities.map((c) => <li key={c}><Link href={cityPath(c)} prefetch={false}>{c}</Link></li>)}</ul>
        </div>
      </section>

      <section className="dh-sec" id="faq">
        <div className="wrap">
          <Head no="06" label="자주 묻는 질문">문의 전에 <em>많이 묻는 것</em></Head>
          <div className="faq">
            {FAQ.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
          <div className="dh-more" data-reveal>
            <div>
              <h3>전주 작업별 안내</h3>
              <ul>{jeonju.slice(0, 12).map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
            </div>
            {qnas.length > 0 && <div>
              <h3>질문별 자세한 답</h3>
              <ul>{qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}</Link></li>)}</ul>
              <Link className="dh-line" href="/qna/" prefetch={false}><span>전체 보기</span><IconArrow /></Link>
            </div>}
            {posts.length > 0 && <div>
              <h3>하수구·배관 글</h3>
              <ul>{posts.map((x) => <li key={x.slug}><Link href={postPath(x)} prefetch={false}>{x.title}</Link></li>)}</ul>
              <Link className="dh-line" href="/blog/" prefetch={false}><span>전체 보기</span><IconArrow /></Link>
            </div>}
          </div>
        </div>
      </section>

      <section className="dh-sec dh-mist">
        <div className="wrap dh-ab">
          <figure className="mask" data-reveal><CaseImg id="w001" /></figure>
          <div data-reveal>
            <h2>막힌 곳은 뚫고,<br />배관 속은 씻어 냅니다</h2>
            <p>{BRAND}는 전주에 있는 배관 설비 업체입니다. 하수구 고압세척과 배관 내시경 촬영, 싱크대·변기 막힘, 관로 누수 탐지를 합니다.</p>
            <dl>
              <div><dt>상호</dt><dd>{BUSINESS.name} (사업자등록 상호 {BUSINESS.legalName})</dd></div>
              <div><dt>대표</dt><dd>{BUSINESS.owner}</dd></div>
              <div><dt>사업자등록번호</dt><dd>{BUSINESS.regNo}</dd></div>
              <div><dt>소재지</dt><dd>{BUSINESS.region} {BUSINESS.locality}</dd></div>
            </dl>
            <p><Link className="dh-line" href="/about/" prefetch={false}><span>소개 보기</span><IconArrow /></Link></p>
          </div>
        </div>
      </section>

      <HomeMoreLinks />

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>작업 문의</h2>
          <p>전화나 문자로 막힌 곳과 증상을 알려 주세요. 현장을 확인한 뒤 작업 방법과 금액을 안내합니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
