"""받은 현장 사진 → data/cases.json + public/img/<id>.webp (긴 변 960) + 'top' 사진은 og 배경용 jpg
   python -I scripts/prepare_images.py [원본 폴더]      # 기본 원본: ~/Downloads/다뚜러 (읽기만 함)
고른 사진 목록: source/cases_src.json
  [{"src": "<원본 폴더 기준 상대경로>", "space": "짧은 제목", "scene": "장면 한 문장(사실만)", "where": "장소 유형(지역명 없음)",
    "city": null, "place": null, "tags": ["서비스 키", "top"]}]
뺀 사진: 사람 얼굴·전화번호·차량번호·주소·개인 물건이 크게 보이는 것, 흐린 사진, 중복.
tags = 하수구·변기·싱크대·배수구·세척·교체 + '차량'(차량·장비) + 'top'(페이지 상단에 쓸 만한 가로 사진)
job = 같은 현장 묶음(원본 폴더 번호). 블로그 글이 아니라서 logNo·post·url·date 는 없다.
"""
import json, re, sys
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'Downloads' / '다뚜러'
OUT = ROOT / 'public' / 'img'
shots = json.loads((ROOT / 'source' / 'cases_src.json').read_text(encoding='utf-8'))

cases = []
OUT.mkdir(parents=True, exist_ok=True)
for i, s in enumerate(shots, 1):
    cid = f'w{i:03d}'
    im = ImageOps.exif_transpose(Image.open(SRC / s['src'])).convert('RGB')   # EXIF 회전 반영, 저장 때 EXIF(위치 정보)는 빠진다
    im.thumbnail((960, 960), Image.LANCZOS)
    for q in (72, 62, 52, 42):   # 잔무늬 많은 사진(흙·타일)만 110KB 아래로 품질을 내린다
        im.save(OUT / f'{cid}.webp', 'WEBP', quality=q, method=6)
        if (OUT / f'{cid}.webp').stat().st_size <= 110 * 1024: break
    if 'top' in s['tags']:  # og 배경용
        im.save(OUT / f'{cid}.jpg', 'JPEG', quality=78, optimize=True, progressive=True)
    job = str(i)   # 현장 묶음 정보가 없어 사진마다 따로
    cases.append(dict(id=cid, job=job, where=s['where'], city=s.get('city'), place=s.get('place'),
                      space=s['space'], scene=s['scene'], tags=s['tags'], w=im.width, h=im.height))
(ROOT / 'data' / 'cases.json').write_text(json.dumps({'cases': cases}, ensure_ascii=False, indent=1), encoding='utf-8')
print('사진', len(cases), '현장', len({c['job'] for c in cases}))
