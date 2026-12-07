import json,sys,os
def put(slug,d):
    p=f'content/pages/{slug}.json'
    if os.path.exists(p): print('EXISTS',slug); return
    kw=slug.replace('-',' ')
    assert len(d['sections'])==6 and len(d['faq'])==5,slug
    n=len(kw)+1+len(d['h1sub'])+6
    t=d['lead']+d['summary']+''.join(s['h']+s['p'] for s in d['sections'])+''.join(f['q']+f['a'] for f in d['faq'])
    L=len(''.join(t.split()))
    print(slug,'title',n,'len',L)
    json.dump(d,open(p,'w',encoding='utf-8',newline=''),ensure_ascii=False,indent=2)
def mk(h1sub,lead,summary,secs,faq):
    return {"h1sub":h1sub,"lead":lead,"summary":summary,"sections":[{"h":h,"p":p} for h,p in secs],"faq":[{"q":q,"a":a} for q,a in faq]}
