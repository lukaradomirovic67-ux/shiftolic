import sys; sys.path.insert(0,'.')
from compose import *
def frames_sheet(out, title, sub, rows, times, note, crop_h=844, fw=300):
    # rows: (label, color, frame_dir, first_paint_index)
    M=70; G=24; n=len(times); W=M*2+n*fw+(n-1)*G
    tmp=ImageDraw.Draw(Image.new('RGB',(10,10)))
    tl=wrap(tmp,title,font('b',52),W-2*M); sl=wrap(tmp,sub,font('r',32),W-2*M); nl=wrap(tmp,note,font('r',28),W-2*M)
    fh=int(crop_h*fw/390)
    H=M+len(tl)*64+16+len(sl)*44+40+len(rows)*(70+44+fh+50)+len(nl)*38+M
    s=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(s); y=M
    for l in tl: d.text((M,y),l,font=font('b',52),fill=INK); y+=64
    y+=16
    for l in sl: d.text((M,y),l,font=font('r',32),fill=MUTED); y+=44
    y+=40
    for lab,col,fdir,fp in rows:
        d.rounded_rectangle([M,y,M+d.textlength(lab,font=font('s',34))+40,y+52],26,fill=col); d.text((M+20,y+7),lab,font=font('s',34),fill='white'); y+=70
        for i,t in enumerate(times):
            x=M+i*(fw+G); idx=fp+int(round(t*10))
            im=Image.open(f'{fdir}/{idx+1:03d}.png').convert('RGB').crop((0,0,390,crop_h)).resize((fw,fh),Image.LANCZOS)
            d.text((x,y),f'{t:.1f} s',font=font('m',28),fill=INK)
            d.rounded_rectangle([x-2,y+42,x+fw+1,y+44+fh+1],22,fill=(200,200,196)); r=rounded(im,20); s.paste(r,(x,y+44),r)
        y+=44+fh+50
    for l in nl: d.text((M,y),l,font=font('r',28),fill=MUTED); y+=38
    s.save(out,optimize=True); print(out,s.size)
frames_sheet('4-home-tekst.png','3. Home: tekst ispod naslova pri učitavanju',
  'Isti tekst, isto mesto, ista animacija klizanja. Razlika je samo u fade-u: ranije je tekst kretao providan i pojavljivao se postepeno, sada je vidljiv od prvog prikaza i samo klizne na mesto. Na kraju (2 s) izgleda isto.',
  [('PRE',RED,'vid/full-home-before',11),('SADA',GREEN,'vid/full-home-after',10)],
  [0.0,0.2,0.4,0.6,2.0],
  'Vreme od prvog prikaza stranice, telefon 390 × 844, staging 28.11.2026. Clutch, Certified Partner, naslov i dugme nisu menjani i i dalje ulaze sa fade-om; trenutak kad krenu malo varira od učitavanja do učitavanja (u ovom snimku „sada“ krenu oko 0,1 s ranije). Pozadina sa letvicama i svetla traka su iste slike u manjim fajlovima.',
  crop_h=640)
frames_sheet('5-ballerine-ucitavanje.png','2b. Ballerine: screenshotovi pri učitavanju',
  'Screenshotovi u hero delu ranije su kretali providni (fade + klizanje), sada samo klizaju na mesto. Na telefonu su sada ispod prvog ekrana, pa se ta razlika tu skoro ne vidi; na tabletu i desktopu screenshotovi samo kliznu, bez fade-a.',
  [('PRE',RED,'vid/full-ballerine-before',12),('SADA',GREEN,'vid/full-ballerine-after',10)],
  [0.0,0.3,0.6,1.0,2.0],
  'Vreme od prvog prikaza stranice, telefon 390 × 844, staging 28.11.2026. Pravilo važi samo za hero sa tri screenshota (Ballerine); ostale studije su kao pre.')
