# Word-level check of the transcription (content.py) against tesseract OCR of the client scans.
# Usage: python3 wcmp.py <ocr_dir>  (files hrs014-2022-N.txt, myap-2026-N.txt; scans are not committed)
import sys,os,re,difflib,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import content as C
OCR=sys.argv[1] if len(sys.argv)>1 else 'ocr'
def words(s):
    s=s.replace('’',"'").replace('“','"').replace('”','"').replace('–','-')
    return re.findall(r"[a-z0-9]+",s.lower())
def doc_text(d):
    out=[d['title']]
    for b in d['blocks']:
        t=b[0]
        if t in('h2','h3','p','lbl'): out.append(b[1])
        elif t in('ul','ola','oln','addr'): out+= b[1]
        elif t=='kv': out+=[k+' '+v for k,v in b[2]]
        elif t=='tbl': out+=b[2]; out+=[' '.join(r) for r in b[3]]
    return ' '.join(out)
for d,pat in ((C.HRS,os.path.join(OCR,'hrs014-2022-*.txt')),(C.PLAN,os.path.join(OCR,'myap-2026-*.txt'))):
    o=''
    for f in sorted(glob.glob(pat),key=lambda x:int(re.findall(r'-(\d+)\.txt',x)[0])):
        t=open(f).read()
        t=re.sub(r'(?s)Standard Number.*?(Customer Service & \S+ Standard\s*(\S+ \S+ \d+ ?of ?9)?)','',t)
        t=re.sub(r'The printed document.*','',t)
        o+=t+'\n'
    a=words(o); b=words(doc_text(d))
    sm=difflib.SequenceMatcher(None,a,b,autojunk=False)
    print('=====',d['key'],len(a),len(b),round(sm.ratio(),4))
    for op,i1,i2,j1,j2 in sm.get_opcodes():
        if op!='equal':
            print(op,'OCR:',' '.join(a[i1:i2])[:120],'| MINE:',' '.join(b[j1:j2])[:120])
