import json
exec(open('.w45_patch.py',encoding='utf-8').read().split("P=patch")[0])
P=patch
def fx(slug,i,new):
    p=f'content/pages/{slug}.json'; d=json.load(open(p,encoding='utf-8'))
    d['faq'][i]['a']=new
    json.dump(d,open(p,'w',encoding='utf-8',newline=''),ensure_ascii=False,indent=2)
fx('김천-누수-추천',4,"아랫집과 먼저 이야기하셔도 전혀 문제가 없습니다. 일정을 맞추면 두 집을 한 번에 확인받을 수 있어 편해요.")
fx('김천-누수탐지-견적',1,"견적을 받고 다른 업체와 비교하셔도 괜찮습니다. 확인한 내용을 설명해 드리니 다른 곳과 견주어 보세요.")
fx('김천-누수탐지-잘하는곳',2,"수리까지 같이 하는 곳이 편하기는 하지만 꼭 더 낫지는 않습니다. 탐지와 수리는 다른 일이라 업체마다 범위가 달라요. 어디까지 하는지를 미리 확인하는 것이 중요합니다.")
fx('김천-누수탐지-출장',2,"하루에 끝날지는 현장 범위에 따라 달라집니다. 시간은 약속드리지 않고 현장에서 보고 말씀드려요.")
# 누수-출장 sec0 끝맺음 3회 '주세요' 고치기
p='content/pages/김천-누수-출장.json'; d=json.load(open(p,encoding='utf-8'))
print(d['sections'][0]['p'])
