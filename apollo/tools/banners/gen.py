# Build Webflow CSS + HTML for banner captions from b/<name>-fit3.json
import json, html as H
D='/tmp/claude-0/s/709840334991/scratchpad/ban/'
SHORT={'hpb-01':'hpb1','hpb-02':'hpb2','hpb-03':'hpb3','about-01':'about','services-01':'services','distribution-01':'dist',
 'mission-01':'mission','animal':'animal','green':'green','au-banner-01':'contact','privacy-01':'privacy','careers-01':'careers'}
HEAD={'hpb-01':'Media &amp; News','hpb-02':'Our Line of Products','hpb-03':'State-of-the-Art Research','about-01':'Health &amp; Beauty Care',
 'services-01':'Services We Offer','distribution-01':'Worldwide Distribution','mission-01':'Mission Statement','animal':'Animal Testing',
 'green':'Apollo Going Green','au-banner-01':'Contact Us','privacy-01':'Privacy Policy','careers-01':'Careers at Apollo'}
SRPRE={'hpb-01':'Apollo ','about-01':'Apollo '}
def f(x,n=4):
    s=f'{x:.{n}f}'.rstrip('0').rstrip('.'); return s if s not in('-0','') else '0'
def cq(px): return f(px/19.2)+'cqw'
def build(name):
    d=json.load(open(D+f'b/{name}-fit3.json')); s=SHORT[name]; css=[]; ps=[]; roles={}
    for b in d['blocks']:
        r=b['role']; roles[r]=roles.get(r,0)+1
        suf={'head':'h','sub':'s','tel':'t'}[r]+(str(roles[r]) if r=='tel' else '')
        cls=f'is-{s}-{suf}'
        props=[('left',cq(b['left'])),('top',cq(b['top'])),('font-size',cq(b['size'])),('line-height',cq(b['lh'])),
               ('letter-spacing',f(b['ls'],4)+'em'),('font-weight',str(b['weight']))]
        if b.get('gradient'):
            g=b['grad']; grad=f"linear-gradient({f(g[0],1)}deg, rgb({g[1][0]}, {g[1][1]}, {g[1][2]}), rgb({g[2][0]}, {g[2][1]}, {g[2][2]}))"
            props+= [('background-image',grad),('-webkit-background-clip','text'),('background-clip','text'),
                     ('-webkit-text-fill-color','transparent'),('color','transparent'),('text-transform','uppercase')]
        else:
            c=b['color'].replace('rgb(','').replace(')','').split(',')
            props.append(('color','#%02x%02x%02x'%tuple(int(v) for v in c)))
        css.append({'name':cls,'props':props})
        if r=='head':
            inner=(f'<span class="sr-only">{SRPRE[name]}</span>' if name in SRPRE else '')+HEAD[name]
        else:
            lines=[H.escape(l,quote=False).replace(' | ',' <span aria-hidden="true">|</span> ') for l in b['lines']]
            inner='<br>'.join(lines)
        ps.append(f'<p class="ban-t {cls}">{inner}</p>')
    return css,ps
if __name__=='__main__':
    out={}
    for n in SHORT:
        css,ps=build(n); out[n]={'css':css,'ps':ps}
    json.dump(out,open(D+'wf/gen.json','w'),indent=1)
    for n in out:
        print(n); [print('  ',p) for p in out[n]['ps']]
    print(json.dumps(out['privacy-01']['css'],indent=0)[:1500])
