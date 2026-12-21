import math
F={'plate':'/_blob/b0ae886933fd0d1328f83a36d7f1f6c9','page':'/_blob/3e6f3b87db85607ef24a9f232038b8b3','g':'/_blob/2e78b226c4c3cb870dd09ebee0197b3f','gi':'/_blob/9e7f7fe92efd9a93d97f92a069366850','m':'/_blob/538aad460d0552ed6b8cd520b1103606','grain':'/_blob/52320058cfd312a4ab323ddfba11ba7b','h1':'/_blob/84386d21b284141bab3b53dbc07bb814','h2':'/_blob/8a56a22b46f5d8b9e641ac970f30c495','h3':'/_blob/62a7f3fc3c316e9d977e4b80bd2a92f3'}
PLATE,BONE,PAGE,GRAPH,INK='#1C1C1D','#E6DECD','#FBF3EC','#A39C8F','#26221E'
def page(title,body,w,h):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
@font-face{{font-family:"EB Garamond";font-weight:400;src:url({F['g']}) format("woff2")}}
@font-face{{font-family:"EB Garamond";font-style:italic;font-weight:400;src:url({F['gi']}) format("woff2")}}
@font-face{{font-family:"Hand";src:url({F['h1']}) format("woff2")}}

body{{margin:0}}
.plate{{background:#1c1c1c url({F['plate']}) center/cover}}
.paper{{background:#FBF3EC url({F['page']}) center/cover}}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
INKF='<svg width="0" height="0" style="position: absolute" aria-hidden="true"><filter id="ink" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n"></feTurbulence><feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" xChannelSelector="R" yChannelSelector="G" result="d"></feDisplacementMap><feGaussianBlur in="d" stdDeviation="0.35"></feGaussianBlur></filter></svg>'
def wrap(dark,inner_style,inner):
    cls='plate' if dark else 'paper'; blend='screen' if dark else 'multiply'
    return f'<div class="{cls}" style="position: relative; overflow: hidden; {{SIZE}}">'+INKF+f'<div style="filter: url(#ink); mix-blend-mode: {blend}; {inner_style}">'+inner+'</div></div>'
def mark(c,s=40):
    bg=PLATE if c==BONE else PAGE
    return f'<svg width="{s}" height="{s}" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="{c}" stroke-width="1.3" stroke-linecap="round"><circle cx="20" cy="20" r="17"></circle><ellipse cx="20" cy="20" rx="17" ry="6" transform="rotate(-23 20 20)"></ellipse><line x1="20" y1="2.5" x2="20" y2="37.5" stroke-width="1.2" stroke-dasharray="0.1 3.4"></line><circle cx="31" cy="15.5" r="2.4" fill="{c}" stroke="none"></circle></svg>'
def T(x,y,s,c,anchor='start',size=15,italic=True):
    fam='EB Garamond'; size=round(size*1.35) if italic else size
    st=' font-style="italic"' if italic else ''
    return f'<text x="{x}" y="{y}" fill="{c}" stroke="none" font-family="{fam}" font-size="{size}" text-anchor="{anchor}"{st}>{s}</text>'
def dot(x,y,r,c): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="none"></circle>'
# ---------- diagrams (880 x 640 viewBox) ----------
def d_algorithm(c,lab):
    o=[]; cx,cy=440,300
    for r,dash in [(70,''),(140,' stroke-dasharray="3 5"'),(210,''),(280,' stroke-dasharray="1 6"')]:
        o.append(f'<circle cx="{cx}" cy="{cy}" r="{r}"{dash}></circle>')
    names=[('sun',20,70),('moon',150,140),('mercury',250,140),('venus',300,210),('mars',95,210),('jupiter',200,280),('saturn',335,280)]
    for n,a,r in names:
        x=cx+r*math.cos(math.radians(a)); y=cy-r*math.sin(math.radians(a))
        o.append(f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{cx}" y2="{cy}" stroke-dasharray="2 4"></line>')
        o.append(dot(round(x,1),round(y,1),5,c)); right=math.cos(math.radians(a))>=0; o.append(T(round(x+(12 if right else -12),1),round(y-12,1),n,lab,'start' if right else 'end',16))
    o.append(dot(cx,cy,8,c)); o.append(T(cx-16,cy+30,'you',lab,'end',16))
    o.append(f'<line x1="{cx}" y1="{cy}" x2="840" y2="610"></line><path d="M832 596 L840 610 L825 606"></path>')
    o.append(T(840,632,'output: the right day',lab,'end',16))
    return o
def d_billion(c,lab):
    o=[f'<line x1="60" y1="580" x2="840" y2="580"></line>',f'<line x1="60" y1="580" x2="60" y2="40"></line>']
    for i in range(1,8): o.append(f'<line x1="{60+i*110}" y1="574" x2="{60+i*110}" y2="586"></line>')
    o.append(f'<line x1="60" y1="580" x2="820" y2="360" stroke-dasharray="6 6"></line>')
    o.append(f'<path d="M60 580 C 260 560, 360 470, 430 400 S 640 140, 820 70"></path>')
    for x,y in [(430,400)]:
        o.append(f'<circle cx="{x}" cy="{y}" r="16"></circle>'); o.append(dot(x,y,4,c)); o.append(T(452,428,'timing',lab,size=16))
    o.append(dot(820,70,6,c)); o.append(dot(820,360,6,c))
    o.append(T(800,60,'billionaire',lab,'end',16)); o.append(T(800,338,'millionaire',lab,'end',16))
    o.append(T(60,616,'same start',lab,size=16)); o.append(T(840,616,'time →',lab,'end',16)); o.append(T(70,32,'↑ result',lab,size=16))
    return o
def d_work(c,lab):
    o=[]; px,py=700,320
    o.append(f'<line x1="80" y1="100" x2="{px}" y2="{py}" stroke-dasharray="8 7"></line>')
    o.append(f'<line x1="80" y1="560" x2="{px}" y2="{py}"></line>')
    o.append(f'<line x1="{px}" y1="{py}" x2="840" y2="{py}"></line><path d="M826 310 L840 {py} L826 330"></path>')
    o.append(f'<path d="M600 285 A 106 106 0 0 1 600 356"></path>'); o.append(T(560,326,'θ',lab,size=18))
    o.append(dot(80,100,6,c)); o.append(dot(80,560,6,c)); o.append(f'<circle cx="{px}" cy="{py}" r="18"></circle>'); o.append(dot(px,py,5,c))
    o.append(T(80,80,'manifest · direction',lab,size=16)); o.append(T(80,596,'work · distance',lab,size=16)); o.append(T(840,300,'result',lab,'end',16))
    return o
def d_inch(c,lab):
    o=[]; pts=[]
    for i in range(0,361):
        t=i/360; x=70+t*760; y=520-t*430+math.sin(t*math.pi*2*3.0)*40
        pts.append(f'{x:.1f},{y:.1f}')
    o.append(f'<polyline points="{" ".join(pts)}"></polyline>')
    for i in range(0,361,12):
        t=i/360; x=70+t*760; y=520-t*430+math.sin(t*math.pi*2*3.0)*40
        o.append(f'<line x1="{x:.1f}" y1="{y-6:.1f}" x2="{x:.1f}" y2="{y+6:.1f}"></line>')
    o.append(f'<line x1="70" y1="520" x2="300" y2="300" stroke-dasharray="2 6"></line>'); o.append(dot(300,300,5,c)); o.append(T(312,296,'30 days. stops.',lab,size=16))
    o.append(dot(70,520,6,c)); o.append(dot(830,90,6,c)); o.append(T(70,560,'day 1',lab,size=16)); o.append(T(820,70,'10 yrs',lab,'end',16))
    o.append(T(520,600,'each mark = one inch',lab,size=16))
    return o
def d_sphere(c,lab):
    o=[]; cx,cy,R=440,320,270
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{R}"></circle>')
    o.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{R}" ry="70"></ellipse>')
    o.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{R}" ry="70" transform="rotate(-23.4 {cx} {cy})" stroke-dasharray="6 5"></ellipse>')
    o.append(f'<line x1="{cx}" y1="30" x2="{cx}" y2="610" stroke-dasharray="1 6"></line>')
    o.append(f'<path d="M{cx} {cy} L{cx+150} {cy}"></path><path d="M{cx+110} {cy} A 110 110 0 0 0 {cx+101:.0f} {cy-44:.0f}"></path>')
    o.append(T(cx+120,cy-16,'23°26′',lab,size=15))
    o.append(T(cx-R-14,cy+6,'equator',lab,'end',16)); o.append(T(cx+R+14,cy-112,'ecliptic',lab,size=16))
    x,y=cx-150,cy+62
    o.append(f'<circle cx="{x}" cy="{y}" r="16"></circle>'); o.append(dot(x,y,5,c)); o.append(f'<line x1="{x-12}" y1="{y+12}" x2="170" y2="500" stroke-dasharray="1 4"></line>'); o.append(T(160,526,'you are here',lab,'end',16))
    o.append(dot(cx,cy,4,c))
    return o
def d_same(c,lab):
    o=[f'<line x1="60" y1="520" x2="840" y2="520"></line>']
    days=['mon','tue','wed','thu','fri','sat','sun']
    for i,d in enumerate(days):
        x=100+i*115; o.append(f'<line x1="{x}" y1="512" x2="{x}" y2="528"></line>'); o.append(T(x,556,d,lab,'middle',16))
    o.append(f'<circle cx="560" cy="110" r="34"></circle>'); o.append(dot(560,110,5,c)); o.append(T(610,106,'yes',lab,size=16))
    o.append(f'<line x1="215" y1="500" x2="420" y2="150"></line><path d="M406 158 L420 150 L418 166"></path>'); o.append(T(160,470,'any day',lab,size=16))
    o.append(f'<line x1="560" y1="500" x2="560" y2="160"></line><path d="M550 172 L560 160 L570 172"></path>'); o.append(T(574,470,'the right day',lab,size=16))
    o.append(f'<line x1="215" y1="140" x2="560" y2="110" stroke-dasharray="2 6"></line>'); o.append(T(360,600,'same length. same effort.',lab,'middle',16))
    return o
D={'algorithm':d_algorithm,'billion':d_billion,'work':d_work,'inch':d_inch,'sphere':d_sphere,'same':d_same}
def post(n,dark,diag,head,cap,hsize=60):
    bg,fg,lab,cls=(PLATE,BONE,GRAPH,'g') if dark else (PAGE,INK,'#5E574E','gl')
    svg=f'<svg width="880" height="640" viewBox="0 0 880 640" role="img" aria-label="engraved diagram, {cap.lower()}" fill="none" stroke="{fg}" stroke-width="1.3" stroke-linecap="round">'+''.join(D[diag](fg,lab))+'</svg>'
    roman=['i','ii','iii','iv','v','vi'][n-1]
    inner=f'''<div style="display: flex; justify-content: space-between; align-items: baseline; color: {lab}"><span style="font-style: italic; font-size: 21px">fig. {roman}.</span><span style="font-family: 'Hand', cursive; font-size: 46px; line-height: 0.6; color: {fg}">Astralytics</span></div>
<div style="flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 46px">
{svg}
<h1 style="margin: 0; max-width: 660px; font-weight: 400; font-size: {hsize}px; line-height: 1.32; opacity: 0.9; text-align: center; text-wrap: balance">{head}</h1>
</div>
<div style="display: flex; justify-content: space-between; align-items: center">
<p style="margin: 0; font-style: italic; font-size: 21px; color: {lab}">/ {cap} /</p>
{mark(fg,36)}
</div>'''
    body=wrap(dark,f"width: 1080px; height: 1350px; box-sizing: border-box; padding: 80px 90px 70px; color: {fg}; font-family: 'EB Garamond', serif; display: flex; flex-direction: column",inner).replace('{SIZE}','width: 1080px; height: 1350px')
    return page(f'fig. {n:02d} · {head}',body,1080,1350)
P=[('fig01-algorithm',True,'algorithm','understanding your chart is understanding your personal algorithm.','the personal algorithm',34),
   ('fig02-billionaires',False,'billion','millionaires don\u2019t follow astrology. billionaires do.','two paths from the same start',34),
   ('fig03-the-work',True,'work','we manifest. we also do the work.','direction and distance',34),
   ('fig04-an-inch',False,'inch','you don\u2019t win by sprinting for 30 days. you win by moving an inch a day for 10 years.','thirty days against ten years',31),
   ('fig05-hack',True,'sphere','astrology is a hack, not a hobby.','the sky, read as a system',34),
   ('fig06-same-effort',False,'same','same effort. different day. different result.','one effort, two dates',34)]
for i,(f,dk,dg,h,c,hs) in enumerate(P):
    open(f'project/{f}.dc.html','w').write(post(i+1,dk,dg,h,c,hs))
# landing
svg='<svg width="560" height="560" viewBox="0 0 560 560" role="img" aria-label="engraved diagram of orbits around you, with the next good day marked" fill="none" stroke="#E9E2D4" stroke-width="1.3" stroke-linecap="round">'
cx=cy=280;L=[]
for r,dash in [(80,''),(160,' stroke-dasharray="3 5"'),(240,'')]: L.append(f'<circle cx="{cx}" cy="{cy}" r="{r}"{dash}></circle>')
L.append(f'<ellipse cx="{cx}" cy="{cy}" rx="270" ry="90" transform="rotate(-23 {cx} {cy})" stroke-dasharray="1 6"></ellipse>')
for n,a,r in [('moon',140,80),('venus',40,160),('saturn',220,240),('jupiter',310,160)]:
    x=cx+r*math.cos(math.radians(a)); y=cy-r*math.sin(math.radians(a)); L.append(dot(round(x,1),round(y,1),4.5,BONE)); L.append(T(round(x+10,1),round(y-10,1),n,GRAPH,size=13))
x=cx+240*math.cos(math.radians(35)); y=cy-240*math.sin(math.radians(35))
L.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}"></line><circle cx="{x:.1f}" cy="{y:.1f}" r="14"></circle>'); L.append(dot(round(x,1),round(y,1),4,BONE))
L.append(T(round(x-6,1),round(y-26,1),'tue 14 jan · go',BONE,'end',14)); L.append(dot(cx,cy,6,BONE)); L.append(T(cx+12,cy+22,'you',GRAPH,size=13))
svg+=''.join(L)+'</svg>'
land=f'''<div style="width: 1440px; height: 900px; box-sizing: border-box; padding: 48px 80px 40px; color: {BONE}; font-family: 'EB Garamond', serif; display: flex; flex-direction: column">
<header style="display: flex; justify-content: space-between; align-items: center">
<div style="display: flex; align-items: center; gap: 14px">{mark(BONE,34)}<span style="font-family: 'Hand', cursive; font-size: 50px; line-height: 0.6">Astralytics</span></div>
<nav style="display: flex; gap: 32px; font-style: italic; font-size: 19px"><a href="#how" style="color: {GRAPH}; text-decoration: none">how it works</a><a href="#contact" style="color: {GRAPH}; text-decoration: none">contact</a><a href="#instagram" style="color: {GRAPH}; text-decoration: none">instagram</a></nav>
</header>
<main style="flex: 1; display: grid; grid-template-columns: minmax(0, 1fr) 560px; gap: 72px; align-items: center">
<div style="display: flex; flex-direction: column; gap: 28px">
<p style="margin: 0; font-style: italic; font-size: 20px; color: {GRAPH}">your personal cosmic intelligence</p>
<h1 style="margin: 0; font-weight: 400; font-size: 60px; line-height: 1.1">your chart is your algorithm.</h1>
<p style="margin: 0; font-size: 21px; line-height: 1.5; color: #CFC7B8; max-width: 500px">astralytics reads your birth chart and your numbers, then marks the right day to launch, ask, sign and rest. it opens in every new chrome tab.</p>
<div style="display: flex; align-items: center; gap: 24px; margin-top: 8px">
<a href="#add" style="display: inline-block; padding: 18px 30px; border: 1px solid {BONE}; color: {BONE}; font-size: 19px; text-decoration: none">add the extension to chrome</a>
<span style="font-style: italic; font-size: 18px; color: {GRAPH}">your details never leave your browser.</span>
</div>
</div>
{svg}
</main>
<footer style="display: flex; justify-content: space-between; align-items: baseline; border-top: 1px solid #4A4740; padding-top: 18px">
<span style="font-style: italic; font-size: 18px; color: {GRAPH}">/ you, and the next good day /</span>
<span style="font-size: 18px; color: {GRAPH}">we manifest. we also do the work.</span>
</footer>
</div>'''
land=wrap(True,'',land).replace('{SIZE}','width: 1440px; height: 900px')
open('project/landing.dc.html','w').write(page('astralytics landing page, the analytical angle',land,1440,900))
print('ok')

def opt_half(dark):
    fg,lab=(BONE,GRAPH) if dark else (INK,'#5E574E')
    inner=f'''<p style="margin: 0; font-style: italic; font-size: 21px; color: {lab}">/ the wordmark · {'on black' if dark else 'on paper'} /</p>
<div style="flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 90px">
<div style="display: flex; align-items: center; gap: 26px">{mark(fg,58)}<span style="font-family: 'Hand', cursive; font-size: 84px; line-height: 1">Astralytics</span></div>
<div style="display: flex; align-items: center; gap: 14px">{mark(fg,34)}<span style="font-family: 'Hand', cursive; font-size: 48px; line-height: 1">Astralytics</span></div>
</div>
<p style="margin: 0; font-size: 19px; line-height: 1.5; color: {lab}; max-width: 480px">{'thin pen, capital A. one line weight for the logo, the words and the diagrams.' if not dark else 'handwriting is only for the logo. everything else is set in the book serif.'}</p>'''
    return wrap(dark,f"box-sizing: border-box; height: 900px; padding: 70px 80px; color: {fg}; font-family: 'EB Garamond', serif; display: flex; flex-direction: column",inner).replace('{SIZE}','width: 720px; height: 900px')
open('project/wordmark-options.dc.html','w').write(page('the handwritten wordmark','<div style="display: flex; width: 1440px; height: 900px">'+opt_half(False)+opt_half(True).replace('id="ink"','id="ink2"').replace('url(#ink)','url(#ink2)')+'</div>',1440,900))
