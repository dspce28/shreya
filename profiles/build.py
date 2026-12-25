"""Builds the two client-ready PDFs (Shreya Patel profile, LogiCube IT portfolio) from v2's project data."""
import json, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parent
V2 = ROOT.parent / 'v2'
P = json.load(open(V2 / 'src/data/projects.json'))
e = html.escape

# Tech stack per project: from the project data, plus what the live sites show (front end, hosting).
STACK = {
 'DocketSync': ['React', 'Vite', 'Google Apps Script', 'Gmail · Calendar · Sheets APIs', 'Sarvam AI', 'Gemini', 'Claude', 'PDF.js', 'PHP', 'Vercel'],
 'MedSlay': ['React', 'Vite', 'Python (FastAPI)', 'Odoo HMS', 'Speech-to-text', 'Sarvam AI', 'Gemini'],
 'Divyank': ['React', 'Vite', 'Rule engine', 'Vercel'],
 'Reel': ['Generative AI', 'Video analysis', 'JavaScript'],
 'AdSense AI': ['React', 'Generative AI', 'Video analysis'],
 'Connect': ['WhatsApp Business API', 'SMS gateway', 'RSS', 'Chatbot', 'Three.js'],
 'Gesture Website': ['MediaPipe Hands', 'Computer vision', 'JavaScript'],
 'Aadhi Raat': ['GSAP', 'Web Audio', 'Multilingual', 'Vercel'],
 'Shreya’s Kitchen': ['Next.js', 'React', 'E-commerce', 'Vercel'],
 'Apna Catering': ['Custom web design', 'Menu builder', 'Branding'],
}
NICE = {'Raat — The Last Passenger': 'Raat — The Last Passenger'}

def stack(p):
    s = STACK.get(p['title']) or [t for t in p.get('tags', [])]
    return ''.join(f'<span class="chip">{e(t)}</span>' for t in s)

def link(p, private_label):
    if p.get('title') == 'Jayesh Adhikari':
        return ('<a class="lnk" href="https://jayesh-website.vercel.app/">jayesh-website.vercel.app ↗</a>'
                '<a class="lnk" href="https://jayesh-bhai.vercel.app/">jayesh-bhai.vercel.app ↗</a>')
    if p.get('url'):
        u = p['url']; short = u.replace('https://', '').rstrip('/')
        return f'<a class="lnk" href="{e(u)}">{e(short)} ↗</a>'
    return f'<span class="lnk off">{private_label}</span>'

def img(p):
    return (ROOT / 'img' / (pathlib.Path(p['image']).stem + '.jpg')).as_uri()

def product(p, i, private):
    pts = ''.join(f'<li>{e(x)}</li>' for x in p.get('points', []))
    return f'''<article class="prod">
  <div class="prod-img"><img src="{img(p)}" alt=""></div>
  <div class="prod-body">
    <p class="kicker">{i:02d} · {e(p['subtitle'])}</p>
    <h3>{e(p['title'])}</h3>
    <p class="desc">{e(p['description'])}</p>
    <p class="lbl">Key features</p><ul>{pts}</ul>
    <p class="lbl">Tech stack</p><div class="chips">{stack(p)}</div>
    <div class="links">{link(p, private)}</div>
  </div></article>'''

def card(p, private):
    pts = ''.join(f'<li>{e(x)}</li>' for x in p.get('points', [])[:3])
    return f'''<article class="card">
  <div class="card-img"><img src="{img(p)}" alt=""></div>
  <div class="card-body">
    <h4>{e(p['title'])}</h4><p class="sub">{e(p['subtitle'])}</p>
    <p class="desc">{e(p['description'])}</p>
    <ul>{pts}</ul>
    <div class="chips">{stack(p)}</div>
    <div class="links">{link(p, private)}</div>
  </div></article>'''

GROUPS = [('Client AI', 'AI solutions for clients', 'Working prototypes and platforms built for clients in retail, education, media and marketing.'),
          ('Experiences', 'Interactive & 3D experiences', 'Storytelling, real-time 3D and gesture-driven websites.'),
          ('Websites', 'Websites & e-commerce', 'Brand sites, portfolios and online stores — designed, built and hosted.'),
          ('Design & Marketing', 'Digital marketing & design', 'Marketing automation and brand creatives.')]

def doc(cfg):
    prods = [p for p in P if p['category'] == 'AI Products']
    others = [p for p in P if p['category'] != 'AI Products']
    body = [cfg['cover'](len(prods), len(others))]
    if cfg.get('services'): body.append(cfg['services'])
    body.append(f'<section class="sect"><div class="sect-head"><p class="eyebrow">Part A</p><h2>{cfg["prod_h"]}</h2><p>{cfg["prod_p"]}</p></div>'
                + ''.join(product(p, i + 1, cfg['private']) for i, p in enumerate(prods)) + '</section>')
    for cat, h, sub in GROUPS:
        items = [p for p in others if p['category'] == cat]
        body.append(f'<section class="sect"><div class="sect-head"><p class="eyebrow">Part B · Projects</p><h2>{h}</h2><p>{sub}</p></div>'
                    f'<div class="grid">' + ''.join(card(p, cfg['private']) for p in items) + '</div></section>')
    body.append(cfg['back'])
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{cfg["title"]}</title>
<link href="{cfg["fonts"]}" rel="stylesheet"><style>{BASE}{cfg["css"]}</style></head><body>{"".join(body)}</body></html>'''

BASE = '''
@page { size: A4; margin: 16mm 15mm 16mm; }
@page full { margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: var(--sans); color: var(--ink); font-size: 9.6pt; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
a { color: inherit; text-decoration: none; }
.cover { page: full; height: 296mm; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always; }
.sect { page-break-before: always; }
.sect-head { margin-bottom: 7mm; border-bottom: 1px solid var(--line); padding-bottom: 4mm; }
.sect-head p:last-child { color: var(--muted); max-width: 140mm; }
.eyebrow { font-size: 7.5pt; letter-spacing: .18em; text-transform: uppercase; color: var(--accent); font-weight: 600; margin-bottom: 2mm; }
h2 { font-family: var(--serif); font-weight: 400; font-size: 26pt; line-height: 1.1; margin-bottom: 2mm; }
.prod { display: grid; grid-template-columns: 78mm 1fr; gap: 7mm; padding: 5mm 0 7mm; border-bottom: 1px solid var(--line); break-inside: avoid; }
.prod-img img, .card-img img { width: 100%; display: block; border-radius: 3mm; border: 1px solid var(--line); aspect-ratio: 16/10; object-fit: cover; object-position: top; }
.kicker { font-size: 7.5pt; letter-spacing: .12em; text-transform: uppercase; color: var(--accent); font-weight: 600; }
h3 { font-family: var(--serif); font-weight: 400; font-size: 19pt; line-height: 1.15; margin: 1mm 0 2mm; }
.desc { color: var(--ink2); margin-bottom: 2.5mm; }
.lbl { font-size: 7pt; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); font-weight: 600; margin: 2.5mm 0 1.2mm; }
ul { padding-left: 4mm; } li { margin-bottom: .8mm; color: var(--ink2); }
li::marker { color: var(--accent); }
.chips { display: flex; flex-wrap: wrap; gap: 1.5mm; margin-top: 1.5mm; }
.chip { font-size: 7.2pt; padding: .6mm 2.2mm; border-radius: 10mm; background: var(--chip); color: var(--chipink); }
.links { margin-top: 3mm; display: flex; gap: 3mm; flex-wrap: wrap; }
.lnk { font-size: 8.2pt; font-weight: 600; color: var(--linkink); background: var(--link); padding: 1.2mm 3.2mm; border-radius: 10mm; }
.lnk.off { background: transparent; color: var(--muted); border: 1px dashed var(--line); font-weight: 500; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm 7mm; }
.card { break-inside: avoid; }
.card-body { padding-top: 3mm; }
h4 { font-family: var(--serif); font-weight: 400; font-size: 14pt; line-height: 1.15; }
.sub { font-size: 7.5pt; letter-spacing: .1em; text-transform: uppercase; color: var(--accent); font-weight: 600; margin: .5mm 0 1.5mm; }
.card .desc { font-size: 8.6pt; } .card li { font-size: 8.4pt; }
.back { page-break-before: always; height: 262mm; break-after: avoid; display: flex; flex-direction: column; justify-content: center; }
'''

CLIENTS = 'India · USA · Canada · UK · Ukraine · South Africa · Dubai'

# ---------- Shreya Patel ----------
SP_CSS = ''':root { --sans: 'Plus Jakarta Sans', sans-serif; --serif: 'Instrument Serif', serif; --ink: #1b1620; --ink2: #3f3846; --muted: #7a7282;
 --line: #e6e0e8; --accent: #e2593a; --chip: #f6eff3; --chipink: #5a3c55; --link: #1b1620; --linkink: #fff; }
.cover { background: #120e17; color: #f7f1ea; padding: 22mm 18mm; }
.cv-top { display: flex; justify-content: space-between; font-size: 8pt; letter-spacing: .18em; text-transform: uppercase; color: #a59eae; }
.cv-name { font-family: 'Archivo', sans-serif; font-weight: 800; font-stretch: 62%; font-size: 64pt; line-height: .9; text-transform: uppercase; }
.cv-name em { font-family: var(--serif); font-weight: 400; font-style: italic; text-transform: none; font-stretch: 100%;
  background: linear-gradient(90deg,#ff7a59,#c9a7ff); -webkit-background-clip: text; color: transparent; }
.cv-role { color: #ff9a7a; letter-spacing: .14em; text-transform: uppercase; font-size: 9pt; font-weight: 600; margin: 6mm 0 4mm; }
.cv-lead { font-size: 13pt; max-width: 135mm; color: #e9e2ea; line-height: 1.45; }
.cv-face { width: 62mm; position: absolute; right: 18mm; top: 52mm; border-radius: 50%; }
.stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 6mm; border-top: 1px solid #3a3242; padding-top: 6mm; }
.stats b { font-family: 'Archivo'; font-stretch: 62%; font-size: 26pt; color: #ff7a59; display: block; line-height: 1; }
.stats span { font-size: 8pt; color: #a59eae; }
.cv-contact { display: flex; gap: 8mm; flex-wrap: wrap; font-size: 9pt; color: #e9e2ea; margin-top: 7mm; }
.back h2 { font-size: 34pt; } .back .contact { margin-top: 8mm; display: grid; gap: 3mm; font-size: 12pt; }
.back .contact a { color: var(--accent); }
'''
def sp_cover(np, no):
    return f'''<section class="cover" style="position:relative">
 <div class="cv-top"><span>Products &amp; Projects</span><span>Profile 2026</span></div>
 <img class="cv-face" src="{(ROOT/'img/face.jpg').as_uri()}" alt="">
 <div><p class="cv-name">Shreya<br>Patel<em>.</em></p>
  <p class="cv-role">AI Developer · Prompt Engineer · IT Solutions Leader</p>
  <p class="cv-lead">I build AI products and digital platforms that remove real, repetitive work — for advocates, doctors, retailers, creators and growing businesses.</p></div>
 <div><div class="stats"><div><b>{np}</b><span>AI products, live</span></div><div><b>{no}</b><span>Client projects</span></div><div><b>2009</b><span>In technology since</span></div><div><b>7</b><span>Countries served</span></div></div>
  <div class="cv-contact"><span>dsp.ce28@gmail.com</span><span>+91 96010 50241</span><a href="https://shreya-portfolio-v2-psi.vercel.app/">Portfolio ↗</a><span>Ahmedabad, India</span></div></div>
</section>'''
SP_BACK = f'''<section class="back"><p class="eyebrow">Let’s work together</p><h2>Have a workflow that should run itself?</h2>
<p style="color:var(--muted);max-width:140mm;margin-top:3mm">Clients across {CLIENTS}. Every product above can be demonstrated live; prototypes are available to walk through on request.</p>
<div class="contact"><a href="mailto:dsp.ce28@gmail.com">dsp.ce28@gmail.com</a><a href="https://wa.me/919601050241">+91 96010 50241 (WhatsApp)</a><a href="https://shreya-portfolio-v2-psi.vercel.app/">shreya-portfolio-v2-psi.vercel.app</a></div></section>'''

# ---------- LogiCube IT ----------
LC_CSS = ''':root { --sans: 'Sora', sans-serif; --serif: 'DM Serif Display', serif; --ink: #111827; --ink2: #374151; --muted: #6B7280;
 --line: #E5E7EB; --accent: #8A6A1F; --chip: #EEF0FD; --chipink: #2B2D7E; --link: #1D2660; --linkink: #fff; }
body { font-size: 9pt; }
.cover { background: #1D2660; color: #fff; padding: 22mm 18mm;
  background-image: radial-gradient(circle at 85% 15%, rgba(201,168,76,.28), transparent 45%), radial-gradient(circle at 10% 90%, rgba(79,94,219,.45), transparent 50%); }
.brand { display: flex; align-items: center; gap: 3mm; font-family: var(--serif); font-size: 18pt; }
.brand i { width: 9mm; height: 9mm; border-radius: 2.2mm; background: linear-gradient(135deg,#C9A84C,#8A6A1F); display: inline-block; }
.brand b { font-family: var(--sans); font-weight: 600; font-size: 9pt; letter-spacing: .2em; color: #C9A84C; }
.cv-title { font-family: var(--serif); font-size: 46pt; line-height: 1.02; }
.cv-title em { color: #C9A84C; }
.cv-lead { font-size: 12pt; max-width: 140mm; color: #dfe3ff; margin-top: 6mm; line-height: 1.5; }
.stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 6mm; border-top: 1px solid rgba(255,255,255,.2); padding-top: 6mm; }
.stats b { font-family: var(--serif); font-size: 28pt; color: #C9A84C; display: block; line-height: 1; font-weight: 400; }
.stats span { font-size: 8pt; color: #c3c8ee; }
.cv-contact { display: flex; gap: 8mm; flex-wrap: wrap; font-size: 9pt; color: #fff; margin-top: 7mm; }
.svc { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; }
.svc div { border: 1px solid var(--line); border-radius: 3mm; padding: 5mm; background: #F9F8F6; }
.svc h4 { font-size: 13pt; margin-bottom: 1.5mm; color: #1D2660; }
.svc p { color: var(--ink2); font-size: 8.8pt; }
.svc small { display: block; margin-top: 2mm; color: #8A6A1F; font-weight: 600; font-size: 7.5pt; letter-spacing: .06em; }
.back { page: full; height: 296mm; background: #1D2660; color: #fff; padding: 22mm 18mm; justify-content: flex-start; }
.back h2 { font-size: 34pt; color: #fff; } .back .contact { margin-top: 8mm; display: grid; gap: 3mm; font-size: 12pt; }
.back .contact a { color: #C9A84C; } .back .eyebrow { color: #C9A84C; }
'''
def lc_cover(np, no):
    return f'''<section class="cover"><div style="display:flex;justify-content:space-between;align-items:center">
 <div class="brand"><i></i>LogiCube <b>IT</b></div><span style="font-size:8pt;letter-spacing:.18em;text-transform:uppercase;color:#c3c8ee">Company Portfolio 2026</span></div>
 <div><p class="eyebrow" style="color:#C9A84C">Products · Platforms · Websites</p>
  <p class="cv-title">Software that does<br>the <em>work</em> for you.</p>
  <p class="cv-lead">LogiCube IT designs, builds and runs AI products, client platforms and websites — from legal-tech and health-tech to retail, media and hospitality.</p></div>
 <div><div class="stats"><div><b>{np}</b><span>In-house AI products</span></div><div><b>{no}</b><span>Client projects</span></div><div><b>7</b><span>Countries served</span></div><div><b>6</b><span>Service lines</span></div></div>
  <div class="cv-contact"><a href="https://logicubeit.com/">logicubeit.com ↗</a><span>logicubeit@gmail.com</span><span>+91 96010 50241</span><span>Ahmedabad, India</span></div></div></section>'''
LC_SERVICES = '''<section class="sect"><div class="sect-head"><p class="eyebrow">What we do</p><h2>Six ways we help businesses</h2>
<p>Every engagement below is backed by delivered, working software in this portfolio.</p></div><div class="svc">
<div><h4>AI products &amp; SaaS</h4><p>Our own subscription products for law, healthcare, creators and messaging.</p><small>DocketSync · MedSlay · Divyank · Reel · AdSense AI · Connect</small></div>
<div><h4>Custom AI solutions</h4><p>AI agents, analytics and automation built around a client’s data and workflow.</p><small>KIARA · EduCare · StoryLab · ContentMRI · AdScope · EchoRoom</small></div>
<div><h4>Websites &amp; e-commerce</h4><p>Brand sites, portfolios and online stores — design, build, hosting and domains.</p><small>Apna Catering (UK) · ENRJI · iAdvisory · Devi Dry Fruits and more</small></div>
<div><h4>Interactive &amp; 3D experiences</h4><p>Real-time 3D walkthroughs, scroll storytelling and gesture-controlled websites.</p><small>2D → 3D Walkthrough · Aadhi Raat · Raat · Gesture Website</small></div>
<div><h4>Digital marketing &amp; automation</h4><p>Content, scheduling, lead capture, follow-ups and reporting stitched into one flow.</p><small>Marketing automations · Google Workspace automations</small></div>
<div><h4>Brand &amp; digital design</h4><p>Social creatives, campaign graphics, menus and brand visuals.</p><small>Digital asset design</small></div>
</div><p style="margin-top:8mm;color:var(--muted)">Clients across ''' + CLIENTS + '''.</p></section>'''
LC_BACK = '''<section class="back"><div class="brand"><i></i>LogiCube <b>IT</b></div><div style="margin-top:auto"></div>
<div style="margin-top:60mm"><p class="eyebrow">Start a project</p><h2>Tell us the work you want to stop doing by hand.</h2>
<p style="color:#c3c8ee;max-width:140mm;margin-top:3mm">Live demos of every product are available on request, along with walkthroughs of client prototypes.</p>
<div class="contact"><a href="https://logicubeit.com/">logicubeit.com</a><a href="mailto:logicubeit@gmail.com">logicubeit@gmail.com</a><a href="https://wa.me/919601050241">+91 96010 50241 (WhatsApp)</a></div></div></section>'''

PRIVATE = 'Client prototype · demo on request'
docs = {
 'Shreya-Patel-Products-and-Projects': dict(title='Shreya Patel — Products & Projects', css=SP_CSS, cover=sp_cover, back=SP_BACK, private=PRIVATE,
   fonts='https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,800&family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap',
   prod_h='Products', prod_p='AI products I designed, built and run — each one live and open to try.'),
 'LogiCube-IT-Portfolio': dict(title='LogiCube IT — Company Portfolio', css=LC_CSS, cover=lc_cover, back=LC_BACK, services=LC_SERVICES, private=PRIVATE,
   fonts='https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Sora:wght@300;400;500;600;700&display=swap',
   prod_h='Our products', prod_p='In-house AI products built and operated by LogiCube IT — each one live and open to try.'),
}
for name, cfg in docs.items():
    (ROOT / f'{name}.html').write_text(doc(cfg))
    print('wrote', name)
