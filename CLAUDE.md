# 다뚜러 전주·전북 SEO 사이트 — 이어서 작업하는 Claude에게

먼저 `SITE.md`를 읽는다. 키워드, 사실 근거, 디자인, 검수 기록, 확인 필요 항목이 거기 있다.

## 현재 상태 (2026-12-07)
- 전주·전북과 가까운 시·군 27곳의 하수구·변기·싱크대·배수구·고압세척·내시경·누수·교체 키워드 8,989쪽(`keywords/다뚜러_키워드.xlsx` 위에서부터). 5묶음으로 하루 한 묶음씩 연다(누적 25·40·60·80·100%). 2번 묶음부터는 새 글이 있는 쪽만 열린다.
- 전화 010-5784-2369 하나뿐. 카카오톡·블로그·대표번호 없음. 버튼은 전화와 문자(`sms:`).
- 도메인 dattureo.co.kr, 저장소 github.com/Jeongdonghwan/dadduru_prj (main = 소스, deploy = 빌드 결과). 오픈일은 `data/drip.json` 의 launch(2026-12-10, 사용자 확정 전).

## 지킬 것
- 대답은 한국어.
- 사실은 `source/FACTS.md`(명함·사업자등록증·현장 사진)와 공공데이터(K-apt, 행정안전부)만. 가격·%·건수·시간·경력·보증 숫자 금지.
- 확인되지 않아 쓰지 않는 것: 영업 시간('24시'·'당일'·'야간'), 누수 탐지 장비·방식 이름, 정화조·악취 작업, 명함의 'Korea Drain Block NO.1' 문구.
- 본사 사이트(cleanlaboratory.co.kr)의 숫자·후기·문구는 다뚜러의 사실이 아니다. 가져오지 않는다.
- 사업자등록증의 생년월일·집 주소(도로명·동·호수)와 명함의 이메일은 사이트에 싣지 않는다. 소재지는 '전북특별자치도 전주시 완산구'까지만.
- 업종에서 공통으로 하는 일은 사이트의 작업 목록(`lib/svc.ts`) 안에서만 다뚜러가 하는 일로 쓴다. 업체만의 사례(날짜·장소·건수·후기·금액)는 업체가 준 것만.
- 현장 사진(`public/img`, `data/cases.json`)에는 지역을 적지 않는다. 번호판·얼굴·다른 업체 간판이 보이는 사진은 뺐다(`source/cases_src.json`).
- 형식 규칙은 스킬 `programmatic-seo`(composer-patterns §5-1~§5-6, 본문은 §5-6 이 우선)·`site-launch` 그대로. 본문·title 을 바꾼 날은 `lib/site.ts` 의 `UPDATED` 를 올린다.
- 디자인은 `web-design` 스킬. 통계 띠·라벨 칩·이모지·알약 버튼·베이지 바탕·흐르는 띠 금지.
- 다른 업체 프로젝트와 문장·사진을 섞지 않는다.

## 명령
- 데이터: `python -I scripts/build_places.py && python -I scripts/build_pages.py`
- 조합기 점검: `OPEN_WAVE=5 npx tsx scripts/x_check.ts` / 표본 읽기: `OPEN_WAVE=5 npx tsx scripts/sample.ts "전주 효자동 하수구막힘"`
- 표본 빌드: `OPEN_WAVE=1 BUILD_DATE=2026-12-10 python -I scripts/make_og.py && OPEN_WAVE=1 BUILD_DATE=2026-12-10 npx next build && python -I scripts/postbuild.py out`
- 전체 점검: `python -I ~/.claude/skills/site-launch/scripts/check_all.py C:/side_Prj/dattureo_prj`
- 메인 title·설명은 '전주' 포함 그대로 둔다. 메인에 메타 키워드(서비스·시군 이름)를 넣었다 (사용자 결정 2026-12-07).
