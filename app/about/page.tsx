import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import { BRAND, BUSINESS, CONTACT, UPDATED, shareMeta, tel } from '../../lib/site';
import { Actions, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

const TITLE = `${BRAND} 소개 | 전주·전북 하수구·변기·싱크대 막힘`;
const DESC = `${BRAND}는 전주에 있는 배관 설비 업체입니다. 하수구 고압세척, 배관 내시경 촬영, 싱크대·변기 막힘, 관로 누수 탐지를 합니다.`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/about/' },
  ...shareMeta('home', `${BRAND} 소개`, { title: TITLE, description: DESC, url: '/about/' }),
};

// 근거: 명함·사업자등록증·현장 사진(source/FACTS.md)
export default function About() {
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '소개', path: '/about/' }])} />
      <PhotoTop photo={pickPhoto('about')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>소개</span></nav>
        <h1 className="page-title">{BRAND} 소개</h1>
        <p className="page-lead">전주를 중심으로 막힌 하수구·변기·싱크대를 뚫고, 배관 속을 내시경으로 확인하고, 고압세척으로 씻어 냅니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap prose">
          <h2>하는 일</h2>
          <p className="prose-p">명함에 적은 일은 네 가지입니다. 하수구 고압세척, 배관 내시경 촬영, 싱크대·변기 뚫음, 관로 누수 탐지. 여기에 현장 사진에 남아 있는 변기 교체와 싱크대 수전 교체를 더해 이 사이트에서 안내합니다.</p>
          <h2>작업 방식</h2>
          <p className="prose-p">물이 내려가는 상태를 먼저 보고, 눈으로 알기 어려우면 내시경 카메라를 넣어 배관 속을 확인합니다. 가까운 곳에 걸린 것은 케이블 장비로 풀거나 꺼내고, 배관 벽에 기름때와 찌꺼기가 두껍게 붙었거나 건물 밖 배관·맨홀 쪽이 막혔으면 차량에 실은 고압세척기로 씻어 냅니다. 작업 뒤에는 물을 흘려 내려가는 속도를 확인합니다.</p>
          <h2>사업자 정보와 연락처</h2>
          <p className="prose-p">상호 {BUSINESS.name}(사업자등록 상호 {BUSINESS.legalName}) · 대표 {BUSINESS.owner} · 사업자등록번호 {BUSINESS.regNo} · {BUSINESS.type}</p>
          <p className="prose-p">소재지 {BUSINESS.region} {BUSINESS.locality} · 전화 <a href={tel}>{CONTACT.phone}</a> · {CONTACT.hours} · <Link href="/cases/" prefetch={false}>작업 사진</Link> · <Link href="/qna/" prefetch={false}>자주 묻는 질문</Link></p>
          <h2>이 사이트의 정보</h2>
          <p className="prose-p">지역 안내에 적은 아파트 준공 연도와 세대 수는 K-apt 공동주택관리정보시스템 단지 기본정보와 행정안전부 주민등록 세대 통계에서 가져왔습니다. 금액은 막힌 자리와 필요한 작업에 따라 달라 사이트에 적지 않았고, 현장을 확인한 뒤에 안내합니다. 사진은 모두 업체가 현장에서 찍은 것이고, 사진에는 지역을 적지 않았습니다.</p>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
