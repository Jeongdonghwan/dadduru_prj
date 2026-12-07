"""keywords/다뚜러_키워드.xlsx(위에서부터 N_PAGES 행) → data/site-pages.json
  python -I scripts/build_places.py   # 먼저
  python -I scripts/build_pages.py
키워드 엑셀은 region_kw_prj/scripts/gen_dattureo.py 가 만든다(전북 + 맞닿은 시·군, 22,490행). 사용자 2026-12-05 "8천 개 정도, 더 늘어도 됨"
→ 위에서부터 8,989행(우선순위 5 의 군산 동·읍면까지). 엑셀 순서 = 우선순위 순서라 그대로 쓴다.
오픈 묶음(wave): 4등분(25→50→75→100%, post-launch 규칙: 오픈일·2일·4일·6일).
"""
import json, sys
from collections import Counter
from pathlib import Path
from openpyxl import load_workbook

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
N_PAGES = 8989
SERVICE = {  # lib/svc.ts SVC 키 = /service/<키>/
    '하수구막힘': '하수구', '하수구뚫음': '하수구', '하수구역류': '하수구',
    '변기막힘': '변기', '변기뚫음': '변기',
    '싱크대막힘': '싱크대', '싱크대뚫음': '싱크대',
    '세면대막힘': '배수구', '배수구막힘': '배수구',
    '하수구고압세척': '세척', '배관내시경': '세척',
    '누수탐지': '누수', '누수': '누수',
    '변기교체': '교체', '싱크대수전교체': '교체',
}
places = json.load(open(ROOT / 'data/places.json', encoding='utf-8'))['places']
rows = list(load_workbook(ROOT / 'keywords/다뚜러_키워드.xlsx', read_only=True).worksheets[0].iter_rows(min_row=2, max_row=N_PAGES + 1, values_only=True))
assert len(rows) == N_PAGES

pages, seen = [], set()
for i, (no, kw, prio, _, _, region, _, unit, word, mod, _, slug) in enumerate(rows, 1):
    assert slug not in seen and region in places and word in SERVICE, (kw, slug)
    seen.add(slug)
    p = places[region]
    pages.append(dict(n=i, no=no, kw=kw, slug=slug, label=region, place=region, city=p['city'], word=word, service=SERVICE[word], mod=mod or '', unit=p['kind'], prio=prio,
                      wave=(i - 1) * 4 // N_PAGES + 1))
json.dump({'pages': pages}, open(ROOT / 'data/site-pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('페이지', len(pages), '묶음', dict(Counter(p['wave'] for p in pages)), '단위', dict(Counter(p['unit'] for p in pages)))
print('분류', dict(Counter(p['service'] for p in pages)), '수식어', dict(Counter(p['mod'] for p in pages)))
print('가장 긴 키워드', max(pages, key=lambda p: len(p['kw']))['kw'], '| 묶음 1 단위', dict(Counter(p['unit'] for p in pages if p['wave'] == 1)), '| 시·군 수', len({p['city'] for p in pages}))
