def rows_of(lines, tol=0.5):
    """group lines into rows by vertical overlap (lines sorted by top y)"""
    L=sorted(lines,key=lambda l:(l['bbox'][1],l['bbox'][0]))
    rows=[]
    for l in L:
        y0,y1=l['bbox'][1],l['bbox'][3]; h=y1-y0
        if rows:
            r=rows[-1]; ry0,ry1=r['y0'],r['y1']
            ov=min(y1,ry1)-max(y0,ry0)
            if ov>tol*min(h,ry1-ry0):
                r['cells'].append(l); r['y0']=min(ry0,y0); r['y1']=max(ry1,y1); continue
        rows.append({'cells':[l],'y0':y0,'y1':y1})
    for r in rows: r['cells'].sort(key=lambda l:l['bbox'][0])
    return rows
