import re,sys,json,urllib.request,urllib.error,concurrent.futures as cf
W='https://www.nues.agency'; SITE='6aba6bc07d6279b4b561771f'
class NoRed(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**k): return None
op=urllib.request.build_opener(NoRed)
def fetch(url):
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Cache-Control':'no-cache'})
    try: r=op.open(req,timeout=30); return r.status,dict(r.headers),r.read().decode('utf-8','replace')
    except urllib.error.HTTPError as e: return e.code,dict(e.headers),e.read().decode('utf-8','replace')
    except Exception as e: return 0,{},str(e)
out={}
for u in [W+'/robots.txt','https://nues-v2-0b5daf042c4fc951d8bc2555a97d416.webflow.io/robots.txt']:
    c,h,b=fetch(u); print('ROBOTS',u,c,repr(b.strip()[:120]))
c,h,b=fetch(W+'/sitemap.xml'); locs=re.findall(r'<loc>([^<]+)</loc>',b)
manual=[l.strip() for l in open('manual-locs.txt') if l.strip()]
paths=[l.replace(W,'') or '/' for l in locs]
print('SITEMAP',c,len(locs),'all www:',all(l.startswith(W) for l in locs),'same as expected 44:',sorted(set(paths))==sorted(set(manual)))
def page(p):
    c,h,b=fetch(W+p)
    can=[re.search(r'href="([^"]*)"',x).group(1) for x in re.findall(r'<link[^>]+rel="canonical"[^>]*>',b)]
    rob=re.findall(r'<meta[^>]+name="robots"[^>]*content="([^"]*)"',b)
    ld=len(re.findall(r'application/ld\+json',b))
    new=SITE in b
    return p,c,can,rob,ld,new
bad=[]
with cf.ThreadPoolExecutor(8) as ex:
    for p,c,can,rob,ld,new in ex.map(page,manual):
        exp=W+('' if p=='/' else p)
        ok=c==200 and len(can)==1 and can[0].rstrip('/')==exp.rstrip('/') and not any('noindex' in r for r in rob) and new and ld>0
        if not ok: bad.append((p,c,can,rob,ld,new))
print('PAGES 44: problems',len(bad)); [print('  ',x) for x in bad]
reds={'/services/main':W+'/services','/services/nues-launch':W+'/services/design-development','/services/nues-build':W+'/services/webflow-development','/services/nues-plus':W+'/services/growth','/services/nues-seo':W+'/services/seo-aeo','/integrations':W+'/resources','/our-work/biotech-innovations':'https://www.biotechinnovationsag.com/','/our-work/harper':'https://harperinsure.com/','/our-work/hypersonix':'https://hypersonix.com.au/','/our-work/intaker':'https://intaker.com/','/our-work/lasalle-agri':'https://www.lasalleagri.com/'}
rb=0
for p,t in reds.items():
    c,h,b=fetch(W+p); loc=h.get('location') or h.get('Location')
    loc_abs=loc if loc and loc.startswith('http') else (W+loc if loc else loc)
    ok=c==301 and loc_abs and loc_abs.rstrip('/')==t.rstrip('/')
    if not ok: rb+=1; print('  REDIRECT XX',p,c,loc)
print('REDIRECTS 11: problems',rb)
for u in ['https://nues.agency/','https://nues.agency/about','http://www.nues.agency/','http://nues.agency/pricing']:
    c,h,b=fetch(u); print('HOST',u,c,h.get('location') or h.get('Location'))
c,h,b=fetch(W+'/some-missing-page-xyz'); print('404 page',c)
old=[l.strip() for l in open('old-paths.txt') if l.strip()]
oldbad=[]
def chk(p):
    p=p if p.startswith('/') else '/'+p.split('nues.agency',1)[-1].lstrip('/')
    c,h,b=fetch(W+p); return p,c,h.get('location') or h.get('Location')
with cf.ThreadPoolExecutor(8) as ex:
    for p,c,l in ex.map(chk,old):
        if c not in (200,301): oldbad.append((p,c,l))
print('OLD SITE PATHS',len(old),'not 200/301:',oldbad)
