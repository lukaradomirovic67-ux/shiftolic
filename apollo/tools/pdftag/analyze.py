"""Map every text-showing operator of a PDF page to its text, font and bbox.
Instrument a copy: unique fill/stroke colour before each text op, then read MuPDF's texttrace."""
import pikepdf, pymupdf, io, sys
TEXTOPS={'Tj','TJ',"'",'"'}

def load(path):
    try:
        return pikepdf.open(path)
    except Exception:
        d=pymupdf.open(path); buf=io.BytesIO(d.tobytes(garbage=0, clean=False)); 
        return pikepdf.open(buf)

def page_ops(pdf, pn):
    return list(pikepdf.parse_content_stream(pdf.pages[pn]))

def analyze(pdf):
    """returns per page: list of dict(idx, text, font, size, bbox, chars)"""
    inst=pikepdf.new()
    inst=pikepdf.open(io.BytesIO(_save(pdf)))
    opsets=[]
    for pn,page in enumerate(inst.pages):
        ops=list(pikepdf.parse_content_stream(page))
        opsets.append(ops)
        out=[]
        for i,op in enumerate(ops):
            if str(op.operator) in TEXTOPS:
                code=i+1
                r,g,b=(code>>16)&255,(code>>8)&255,code&255
                vals=[pikepdf.objects.Decimal(round(v/255,6)) if False else v/255 for v in (r,g,b)]
                out.append(pikepdf.ContentStreamInstruction(vals,pikepdf.Operator('rg')))
                out.append(pikepdf.ContentStreamInstruction(vals,pikepdf.Operator('RG')))
            out.append(op)
        page.Contents=inst.make_stream(pikepdf.unparse_content_stream(out))
    d=pymupdf.open(stream=_save(inst))
    res=[]
    for pn in range(d.page_count):
        info={}
        for s in d[pn].get_texttrace():
            col=s.get('color') or (0,0,0)
            code=(round(col[0]*255)<<16)|(round(col[1]*255)<<8)|round(col[2]*255)
            idx=code-1
            e=info.setdefault(idx,{'idx':idx,'text':'','font':s['font'],'size':s['size'],'chars':[],'type':s['type']})
            e['text']+=''.join(chr(c[0]) for c in s['chars'])
            e['chars']+= [c[3] for c in s['chars']]
        for e in info.values():
            bb=[c for c in e['chars'] if c[2]>c[0]]
            if bb: e['bbox']=(min(c[0] for c in bb),min(c[1] for c in bb),max(c[2] for c in bb),max(c[3] for c in bb))
            else: e['bbox']=None
        res.append(info)
    return res, opsets, d

def _save(pdf):
    b=io.BytesIO(); pdf.save(b); return b.getvalue()

if __name__=='__main__':
    pdf=load(sys.argv[1]); res,opsets,d=analyze(pdf)
    for pn,info in enumerate(res):
        ntext=sum(1 for op in opsets[pn] if str(op.operator) in TEXTOPS)
        print('page',pn,'textops',ntext,'mapped',len(info), 'bad', [k for k in info if k<0 or k>=len(opsets[pn])][:5])
