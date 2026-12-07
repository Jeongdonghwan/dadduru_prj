"""키워드 엑셀의 지역 428곳 + 공공데이터 → data/places.json
  python -I scripts/build_places.py
지역 목록은 keywords/다뚜러_키워드.xlsx 위에서부터 N_PAGES 행(build_pages.py 와 같은 값)에 나온 것만.
출처(공공데이터만):
  K-apt 공동주택관리정보시스템 '단지 기본정보' 2026.10.26 (data/raw/kapt_basic_20261026.xlsx) — 단지명·사용승인일·세대수·최고층수만 쓴다.
  행정안전부 '행정동별 세대원수별 주민등록 세대수' 2026.09.30 (data/raw/mois_households_20260930.csv)
동 이름이 여러 행정동으로 나뉜 곳(삼천1·2·3동 → 삼천동)은 세대 수를 합친다. 단지는 법정동 이름이 같은 곳(효자동1가 → 효자동)만 붙인다.
생활권(효천지구·에코시티 등)은 경계가 공공자료에 없어 단지·세대 수를 붙이지 않는다.
"""
import csv, json, re, sys, warnings
from collections import Counter
from pathlib import Path
import openpyxl

warnings.filterwarnings('ignore'); sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
N_PAGES = 8989
SIDO = {'전북': '전북특별자치도', '충남': '충청남도', '충북': '충청북도', '경북': '경상북도', '경남': '경상남도', '전남': '전라남도'}
JB = ('전주 완산구', '전주 덕진구', '군산', '익산', '정읍', '남원', '김제', '완주', '진안', '무주', '장수', '임실', '순창', '고창', '부안')


def num(v):
    try: return int(float(v))
    except (TypeError, ValueError): return 0


def clean(name):
    n = re.sub(r'\s+', ' ', str(name)).strip()
    n = re.sub(r'\s*입주자대표회의$', '', n)
    n = re.sub(r'\s*\([^)]*\)\s*', ' ', n).strip().replace(',', '·')
    return re.sub(r'\s*아파트$', '', n)


ws = openpyxl.load_workbook(ROOT / 'data/raw/kapt_basic_20261026.xlsx', read_only=True)['sheet1']; ws.reset_dimensions()
it = ws.iter_rows(values_only=True); next(it); head = next(it)
APT = [dict(sgg=r['시군구'] or '', eup=r['읍면'] or '', dong=r['동리'] or '', name=clean(r['단지명']), year=num(str(r['사용승인일'] or '')[:4]), hh=num(r['세대수']),
            floor=num(r['최고층수(건축물대장상)']) or num(r['최고층수']))
       for r in (dict(zip(head, x)) for x in it) if r['단지명'] and num(str(r['사용승인일'] or '')[:4])]
MOIS = [r for r in csv.DictReader(open(ROOT / 'data/raw/mois_households_20260930.csv', encoding='cp949')) if r['읍면동명']]


def households(rows):
    if not rows: return None
    t = sum(int(r['전체세대수']) for r in rows)
    return dict(total=t, one=round(sum(int(r['1인세대']) for r in rows) * 100 / t), family=round(sum(int(r['3인세대']) + int(r['4인세대']) for r in rows) * 100 / t),
                units=[r['읍면동명'] for r in rows])


def summary(a):
    if not a: return None
    a = sorted(a, key=lambda x: -x['hh'])
    return dict(count=len(a), hh=sum(x['hh'] for x in a), oldest=min(x['year'] for x in a), newest=max(x['year'] for x in a),
                since2015=sum(x['year'] >= 2015 for x in a), before2005=sum(x['year'] < 2005 for x in a), maxFloor=max(x['floor'] for x in a),
                top=[dict(name=x['name'], year=x['year'], hh=x['hh'], floor=x['floor'], dong=x['dong'] or x['eup']) for x in a[:6]])


rows = list(openpyxl.load_workbook(ROOT / 'keywords/다뚜러_키워드.xlsx', read_only=True).worksheets[0].iter_rows(min_row=2, max_row=N_PAGES + 1, values_only=True))
seen = {}
for r in rows: seen.setdefault(r[5], (r[6], r[7]))  # 지역(대표) → (상위지역, 지역단위)

mois_sgg = {r['시군구명'] for r in MOIS}
def sgg_of(short):  # '군산' → ('군산시', '군산시'), '전주 완산구' → ('전주시 완산구', '전주완산구')
    if ' ' in short:
        c, g = short.split(); return f'{c}시 {g}', f'{c}{g}'
    for suf in ('시', '군'):
        if short + suf in mois_sgg: return short + suf, short + suf
    raise KeyError(short)


places, city_order = {}, []
def add(key, **kw): places[key] = dict(key=key, **kw)

for key, (parent, unit) in seen.items():
    if key == '전북':
        jb = {sgg_of(k)[1] for k in JB}
        add(key, name='전북', city='전북', kind='도', parent='', admin='전북특별자치도', note='14개 시·군',
            apt=summary([a for a in APT if a['sgg'] in jb]), hh=households([r for r in MOIS if r['시도명'].startswith('전북')]))
    elif unit == '시·군':
        if key == '전주':
            m = [r for r in MOIS if r['시군구명'].startswith('전주시')]; a = [x for x in APT if x['sgg'].startswith('전주')]; off = '전주시'
        else:
            off, ak = sgg_of(key); m = [r for r in MOIS if r['시군구명'] == off]; a = [x for x in APT if x['sgg'] == ak]
        assert m, key
        add(key, name=key, city=key, kind='시', parent='전북' if parent == '전북' else '', admin=f'{SIDO[parent]} {off}', note=parent, apt=summary(a), hh=households(m))
        city_order.append(key)
    elif unit == '구':
        off, ak = sgg_of(key)
        add(key, name=key.split()[1], city='전주', kind='구', parent='전주', admin=f'전북특별자치도 {off}', note='', apt=summary([x for x in APT if x['sgg'] == ak]),
            hh=households([r for r in MOIS if r['시군구명'] == off]))
for key, (parent, unit) in seen.items():
    if unit not in ('생활권', '동·읍면'): continue
    P = places[parent]
    if unit == '생활권':
        add(key, name=key.split(' ', 1)[-1], city=P['city'], kind='생활권', parent=parent, admin=P['admin'], note=f"{P['admin'].split(' ', 1)[1]} 일대", apt=None, hh=None)
        continue
    d = key.split()[-1]; off, ak = sgg_of(parent); stem = re.escape(d[:-1])
    m = [r for r in MOIS if r['시군구명'] == off and (r['읍면동명'] == d or re.fullmatch(stem + r'\d+동', r['읍면동명']))]
    a = [x for x in APT if x['sgg'] == ak and (x['eup'] == d if d[-1] in '읍면' else (not x['eup'] and (x['dong'] == d or re.fullmatch(stem + r'동\d가', x['dong']))))]
    add(key, name=d, city=P['city'], kind='동', parent=parent, admin=f"{P['admin']} {d}", note='읍·면' if d[-1] in '읍면' else '', apt=summary(a), hh=households(m))

assert len(places) == len(seen) == 428, (len(places), len(seen))
json.dump({'_source': 'K-apt 단지 기본정보 2026.10.26 · 행정안전부 주민등록 세대 2026.09.30', 'cityOrder': city_order, 'places': places},
          open(ROOT / 'data/places.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(dict(Counter(p['kind'] for p in places.values())), '시·군', len(city_order))
dong = [p for p in places.values() if p['kind'] == '동']
print('동: 세대 수 있음', sum(1 for p in dong if p['hh']), '/ 단지 있음', sum(1 for p in dong if p['apt']))
print('세대 수 없는 동', [p['key'] for p in dong if not p['hh']][:60])
print('단지 없는 시·구', [p['key'] for p in places.values() if p['kind'] in '시구' and not p['apt']])
