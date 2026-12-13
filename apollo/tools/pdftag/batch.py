import subprocess, re, sys, json, glob
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import tagpdf
# Run from the folder that holds MSDS/ and CDFT/ (apollo/source/www.apollocorp.com/images).
O=__import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/out'
files=[('sds','MSDS/SDS - SAM 48709 Hand Sanitizer_Ethanol_70.pdf'),('sds','MSDS/SDS_SAM_48774_48776_48833_Hand_Sanitizer_Rapidgel.pdf'),('sds','MSDS/SDS - SAM 43087 Hand Sanitizer.pdf'),('sds','MSDS/SDS_SAM_48629_Hand_Sanitizer_BZK.PDF'),('sds','MSDS/SDS - SAM 25487 Non-alcohol Foaming Hand Sanitizer.pdf')]
files+= [('cdft',f) for f in sorted(glob.glob('CDFT/*.pdf'))]
manifest=[]
for kind,f in files:
    txt=subprocess.run(['pdftotext','-layout',f,'-'],capture_output=True,text=True).stdout
    if kind=='sds':
        m=re.search(r'Product Name\s+(.+)',txt); name=re.sub(r'\s{2,}.*','',m.group(1).strip())
        title=f'Safety Data Sheet: {name}'
    else:
        first=next(l.strip() for l in txt.splitlines() if l.strip())
        title=f'Drug Facts: {first}'
    out=O+'/'+f.split('/')[-1]
    r=tagpdf.tag(kind,f,out,title,figure_alt={(100,100):'GHS pictogram: flame (flammable)'} if kind=='sds' else None)
    manifest.append({'src':f,'out':out,'title':title,**r})
    c=subprocess.run(['python3',__import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/check.py',f,out],capture_output=True,text=True).stdout.splitlines()
    print(f.split('/')[-1][:48], '|', ' ; '.join(c[:3]))
json.dump(manifest,open(O+'/manifest.json','w'),indent=1)
