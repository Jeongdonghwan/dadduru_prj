import json,glob,sys
for f in sorted(glob.glob('content/pages/김천-*.json')):
    d=json.load(open(f,encoding='utf-8'))
    t=d['lead']+d['summary']+''.join(s['h']+s['p'] for s in d['sections'])+''.join(x['q']+x['a'] for x in d['faq'])
    print(f[14:-5],len(''.join(t.split())),len(f[14:-5])+1+len(d['h1sub'])+6-0)
