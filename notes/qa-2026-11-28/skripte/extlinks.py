import json, urllib.request, urllib.error, concurrent.futures as cf, ssl
L=json.load(open('links.json'))['external']
urls=[u for u in L if u.startswith('http')]
ctx=ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
UA={'User-Agent':'Mozilla/5.0 (link check)','Accept':'text/html,*/*'}
def chk(u):
    for m in ('HEAD','GET'):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers=UA,method=m),timeout=20,context=ctx); return u,r.status,r.geturl()
        except urllib.error.HTTPError as e:
            if m=='HEAD' and e.code in (403,405,400,404,429,501): continue
            return u,e.code,''
        except Exception as e:
            if m=='HEAD': continue
            return u,'ERR '+str(e)[:60],''
with cf.ThreadPoolExecutor(12) as ex: res=list(ex.map(chk,urls))
json.dump(res,open('ext-status.json','w'),indent=0)
import collections
c=collections.Counter(str(s) for _,s,_ in res); print(c.most_common())
for u,s,f in res:
    if not (isinstance(s,int) and s<400): print(s,u,'| on',L[u][:2])
