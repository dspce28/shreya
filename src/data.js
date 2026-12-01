// Content for the portfolio. Edit these arrays to update the site.

export const PROJECTS = [
  // ---- recent ----
  {img:"/projects/walkthrough.webp", t:"2D → 3D Walkthrough", s:"Floor plan to walkable 3D", f:["new","web"], big:true, g:["#0f2027","#2c5364"],
   d:"A web app that turns a flat 2D floor plan into a 3D model you can walk through in the browser — so clients can feel a space before it is built.",
   b:["Upload or sketch a plan; walls, doors and rooms are extruded into 3D","First-person walkthrough and orbit views, right in the browser","Built for architects, interior designers and real-estate presentations"],
   c:["Three.js","WebGL","JavaScript","3D"]},
  {img:"/projects/marketing.webp", t:"AI Marketing Automations", s:"Digital marketing on autopilot", f:["new","auto"], big:true, g:["#1a0b2e","#5b2a86"],
   d:"AI automation workflows for digital marketing — content generation, scheduling, lead capture and reporting stitched together so a small team can run like a big one.",
   b:["AI-written captions, posts and ad copy in the brand's voice","Automated lead capture, follow-ups and CRM updates","Scheduled publishing and performance summaries"],
   c:["LLM APIs","Workflow automation","Google Apps Script","Prompt design"]},
  {img:"/projects/catering.webp", t:"Catering Brand & Website", s:"Identity + web design", f:["new","web"], g:["#2b1d0e","#b07a3a"],
   d:"Complete brand design and website for a catering business — visual identity, menus and a site built to turn visitors into event enquiries.",
   b:["Logo, colour palette and menu design","Responsive website with services, packages and gallery","Enquiry flow for weddings, corporate and private events"],
   c:["Branding","UI design","HTML/CSS","GSAP"]},
  {img:"/projects/horror.webp", t:"Horror Experience Site", s:"Immersive, atmospheric web", f:["new","web"], g:["#000000","#5a0000"],
   d:"An immersive horror-themed website built around atmosphere — dark visuals, motion and reveal-on-scroll storytelling that pulls the visitor in.",
   b:["Cinematic scroll-driven storytelling","Custom motion, flicker and reveal effects","Mood-first visual design"],
   c:["GSAP","Canvas","CSS animation","Storytelling"]},

  // ---- saas ----
  {img:"/projects/docketsync.webp", mobile:"/projects/docketsync-m.webp", live:true, t:"DocketSync", s:"AI legal workflow platform", f:["saas","auto"], big:true, g:["#0d1b2a","#415a77"],
   d:"A three-module platform for High Court advocates that removes the manual work of tracking cases, dictating notes and converting legal documents.",
   b:["Cause-list automation: reads court PDFs from email, extracts hearings by OCR and syncs them to each advocate's sheet and calendar","Watches the live court board every 15 seconds and alerts as the advocate's matter approaches","Live dictation in English, Hindi and Gujarati, cleaned up by AI into notes or drafts, exported to DOCX","Gujarati + English PDF-to-Word converter with in-browser page editing","Designed to cut manual case-tracking effort by ~80%; tiered subscriptions with usage credits"],
   c:["Google Apps Script","Gmail / Calendar / Sheets APIs","Sarvam AI","Gemini","Claude","PDF.js","PHP"]},
  {img:"/projects/medslay.webp", mobile:"/projects/medslay-m.webp", live:true, t:"MedSlay", s:"AI OPD voice documentation", f:["saas"], big:true, g:["#03251f","#14786a"],
   d:"Turns doctor–patient consultation audio into structured OPD notes inside a hospital management system.",
   b:["Covers 18 clinical specialisations","Prescriptions returned as structured records — salt, dosage, duration, indication — matched to the hospital formulary","Production hardening: exponential-backoff retries, duplicate-call removal, payload-size fixes","Extended into a 4-module hospital AI proposal: voice docs, pharmacy inventory prediction, image pre-screening, bed management"],
   c:["Speech-to-text","Gemini","Odoo HMS","Python","Apps Script"]},
  {img:"/projects/divyank.webp", mobile:"/projects/divyank-m.webp", live:true, t:"Divyank", s:"Disability assessment", f:["saas"], g:["#1b2735","#4a6fa5"],
   d:"A disability assessment platform built around India's Rights of Persons with Disabilities (RPwD) Act, 2016.",
   b:["Structured assessment workflows","Aligned with the RPwD Act framework"], c:["Web app","Healthcare","Compliance"]},
  {img:"/projects/reel.webp", mobile:"/projects/reel-m.webp", live:true, t:"Reel", s:"Short-form video intelligence", f:["saas"], g:["#2d0b3a","#c2185b"],
   d:"Pre-release performance intelligence for short-form video, so creators can assess a reel before they publish it.",
   b:["Scores hooks, pacing and fit before posting","Actionable suggestions to improve reach"], c:["Generative AI","Video","Creators"]},
  {img:"/projects/adsense.webp", mobile:"/projects/adsense-m.webp", live:true, t:"Ad Video Intelligence", s:"AI for video ad creatives", f:["saas"], g:["#1f1300","#e08e0b"],
   d:"AI performance intelligence for video ad creatives — understand why an ad will or won't work before spending on it.",
   b:["Creative scoring and platform-fit analysis","Recommendations before media spend"], c:["Generative AI","Ad tech","Video"]},
  {img:"/projects/connect.webp", t:"Connect", s:"Business messaging", f:["saas","auto"], g:["#062a1e","#25a36f"],
   d:"Automated business communication across WhatsApp, SMS and RSS. Currently in development.",
   b:["Multi-channel automated messaging","Template and trigger-based flows"], c:["WhatsApp","SMS","Automation"]},

  // ---- client ----
  {img:"/projects/kiara.webp", t:"KIARA Revenue Engine", s:"Retail AI agent", f:["client"], g:["#2a1a05","#c9a227"],
   d:"An AI agent platform for jewellery retail, delivered as a live prototype and a data-rich proposal to client stakeholders.",
   b:["RFM customer segmentation and festive-calendar strategy","Personalised product recommendations","16-week roadmap with ROI projections","12 data visualisations and a working demo"],
   c:["GPT-4","Python","RFM analysis","Data viz"]},
  {img:"/projects/educare.webp", t:"EduCare", s:"Medical college management", f:["client"], g:["#0b2239","#3a7ca5"],
   d:"An 11-module medical college management platform aligned to NMC, CBME and GMER 2023 norms.",
   b:["11 integrated modules","Delivered with a 15-tab plain-language requirements guide for medical directors"],
   c:["Web platform","Education","Requirements design"]},
  {img:"/projects/storylab.webp", t:"StoryLab", s:"9 AI tools for entertainment", f:["client"], big:true, g:["#120c1f","#6c3ce0"],
   d:"Nine standalone AI tools for OTT and entertainment clients, later unified into StoryLab v2 — one platform with a cinematic interface and full-screen module selector.",
   b:["Mood Board Generator · Drama Dial · Event Vibe Architect","Plot Twist Oracle · Collab Chemistry Engine · Villain Machine","Trend Time Machine · Content Roast + Rebrand · Viral Moment Radar","Pitch decks with live demos for each tool"],
   c:["Generative AI APIs","JavaScript","HTML","UX"]},
  {img:"/projects/contentmri.webp", t:"ContentMRI", s:"Video analysis", f:["client"], g:["#001a1f","#00a3b4"],
   d:"Transcribes audio and samples frames in the browser, then returns timestamp-exact (MM:SS) edit suggestions and script rewrites.",
   b:["In-browser transcription and frame sampling","Timestamped edit notes and rewrites"], c:["Generative AI","Canvas","Video"]},
  {img:"/projects/adscope.webp", t:"AdScope", s:"Ad performance AI", f:["client"], g:["#1d0f00","#ff6a00"],
   d:"Scores ad videos on hook strength and platform fit, predicts engagement, and suggests budgets and A/B tests by audience, industry and platform.",
   b:["Hook and platform-fit scoring","Engagement prediction","Budget and A/B test suggestions"], c:["Generative AI","Marketing","Analytics"]},
  {img:"/projects/echoroom.webp", t:"EchoRoom", s:"Listener simulation", f:["client"], g:["#10141f","#5c6bc0"],
   d:"An AI audience simulator that lets creators test scripts against synthetic listener personas before recording.",
   b:["Persona-based feedback on scripts","Spot drop-off points early"], c:["Generative AI","Personas","Creators"]},

  // ---- web ----
  {img:"/projects/websites.webp", t:"15+ Client Websites", s:"Production web delivery", f:["web"], big:true, g:["#111111","#3a3a3a"],
   d:"Fifteen-plus production websites designed and built for businesses and professionals — from finance to food.",
   b:["Loan advisory portal · Consulting firm website","IT company site with 3D tilt, magnetic cursor and products page","B2B SaaS event dashboard · E-commerce store","Professional portfolio · Café website · Dry-cleaning business site · and more"],
   c:["HTML5","CSS3","Three.js","GSAP","Canvas","Hosting"]},
];

export const XP = [
  {y:"2020 — 2026", r:"Senior Business Development & Project Manager", o:"IT services · Cybersecurity & data platforms",
   b:["Drove full-cycle business development for cybersecurity, data-platform and digital-transformation engagements — from cold outreach to deal closure","Managed 20+ professionals across global IT projects for US and UK clients; owned planning, delivery and risk","Won and managed government, healthcare and international enterprise clients through solution-led selling","Led CXO, IT-head and government procurement discussions; authored RFPs, commercial models and technical proposals","Negotiated contracts and scope; introduced Agile practices and internal training programs"]},
  {y:"2020 — Present", r:"Lead Trainer", o:"Technology education",
   b:["Lead training programs in AI, Blockchain and Cyber Security for engineering, diploma, BCA, MCA and IT students","Built academic–industry partnerships; ran faculty development programs, workshops and expert sessions","Designed internship modules, coding assessments and pre-placement training frameworks"]},
  {y:"2019 — 2020", r:"Business & Technology Consultant", o:"Government digital programs",
   b:["Supported national government digital-transformation programs, bridging policy goals with IT implementation roadmaps","Contributed to solution planning, documentation and governance frameworks for nationally significant programs"]},
  {y:"2014 — 2019", r:"Senior Manager — Enterprise Solutions", o:"Enterprise IT · India, UAE, USA",
   b:["Expanded enterprise IT services across India, the UAE, the USA and other international markets — pre-sales to commercial close","Managed large enterprise accounts; built CXO relationships that produced multi-year renewals","Coordinated cross-functional, multi-geography delivery teams for on-time, in-scope outcomes"]},
  {y:"2009 — 2016", r:"Assistant Professor & Academic Coordinator", o:"Computer engineering education",
   b:["Taught Operating Systems, DBMS, Cyber Security, Software Engineering, Advanced Java, OOP, OOAD and Computer Graphics","Served as certified student counsellor and university exam coordinator","Organised seminars, labs, workshops and FDPs; mentored final-year projects and national-level competition teams"]},
];

export const SKILLS = [
  {h:"AI & Generative AI", e:"Build", c:["Prompt design & optimisation","Claude API","GPT-4 API","Gemini","Sarvam AI","LLM workflow automation","AI agents","Speech-to-text","OCR pipelines"]},
  {h:"Development", e:"Ship", c:["HTML5 · CSS3 · JavaScript","React · Next.js","Three.js · GSAP","Canvas API","PDF.js","Google Apps Script","Python","Node.js","PHP","MySQL"]},
  {h:"Business & Delivery", e:"Lead", c:["B2B / B2G / International sales","RFPs & proposals","CXO & government stakeholders","Contract negotiation","Agile / Kanban","End-to-end delivery"]},
  {h:"Domains", e:"Know", c:["Legal-tech","Health-tech","Retail AI","Ad-tech & creators","Cybersecurity","Cloud","Data platforms","EdTech"]},
  {h:"Design & Web", e:"Craft", c:["Brand identity","UI design","Motion & interaction","3D on the web","Responsive sites","Hosting & deployment"]},
  {h:"Teaching", e:"Share", c:["Curriculum design","Workshops & FDPs","Expert talks","Student mentoring","Cyber-safety awareness"]},
];

export const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'Recent' },
  { id: 'saas', label: 'AI Products' },
  { id: 'client', label: 'Client AI' },
  { id: 'web', label: 'Web & Design' },
  { id: 'auto', label: 'Automation' },
];

export const MARQUEE = ['Legal-tech AI', 'Voice documentation', '3D walkthroughs', 'Marketing automation', 'Retail AI agents', 'Prompt engineering', 'Creator tools', 'Brand & web design'];
