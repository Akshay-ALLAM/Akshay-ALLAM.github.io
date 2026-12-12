const canvas = document.getElementById("neural-canvas");
const ctx = canvas.getContext("2d");
const cursorGlow = document.querySelector(".cursor-glow");
const cursorDot = document.querySelector(".cursor-dot");
const scrollProgress = document.querySelector(".scroll-progress");
const reveals = document.querySelectorAll(".reveal");
const loader = document.querySelector(".loader");
const loaderCount = document.querySelector(".loader-count");
const educationMoment = document.querySelector(".education-moment");
const magneticItems = document.querySelectorAll("a, button, .system-card, .stack-item, .timeline article, .education-card");

let width = 0;
let height = 0;
let particles = [];
let pointer = { x: 0, y: 0, active: false };

document.body.classList.add("loading");

function runLoader() {
  if (!loader || !loaderCount) return;

  const introDuration = 4000;
  const startedAt = Date.now();
  const timer = window.setInterval(() => {
    const progress = Math.min(100, Math.round(((Date.now() - startedAt) / introDuration) * 100));
    loaderCount.textContent = progress < 100 ? `Loading ${progress}%` : "Entering portfolio";
    if (progress >= 100) {
      window.clearInterval(timer);
      window.setTimeout(() => {
        loader.classList.add("done");
        window.setTimeout(() => document.body.classList.remove("loading"), 850);
      }, 250);
    }
  }, 100);
}

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.min(54, Math.max(24, Math.floor(width / 28)));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.22,
    vy: (Math.random() - 0.5) * 0.22,
    r: Math.random() * 1.2 + 0.55,
  }));
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0 || p.x > width) p.vx *= -1;
    if (p.y < 0 || p.y > height) p.vy *= -1;
  }

  for (let i = 0; i < particles.length; i += 1) {
    for (let j = i + 1; j < particles.length; j += 1) {
      const a = particles[i];
      const b = particles[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 135) {
        const alpha = (1 - dist / 135) * 0.14;
        ctx.strokeStyle = `rgba(86, 97, 61, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  if (pointer.active) {
    for (const p of particles) {
      const dist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
      if (dist < 180) {
        ctx.strokeStyle = `rgba(185, 107, 75, ${(1 - dist / 180) * 0.22})`;
        ctx.beginPath();
        ctx.moveTo(pointer.x, pointer.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }
  }

  for (const p of particles) {
    ctx.fillStyle = "rgba(23, 24, 19, 0.36)";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  requestAnimationFrame(draw);
}

function updateScrollProgress() {
  if (!scrollProgress) return;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;

  if (educationMoment) {
    const box = educationMoment.getBoundingClientRect();
    const rawProgress = (window.innerHeight - box.top) / (window.innerHeight + box.height * 0.65);
    const momentProgress = Math.min(1, Math.max(0, rawProgress));
    educationMoment.style.setProperty("--moment-progress", momentProgress.toFixed(3));
  }
}

window.addEventListener("resize", resize);
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("pointermove", (event) => {
  pointer = { x: event.clientX, y: event.clientY, active: true };
  if (cursorGlow) {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }
  if (cursorDot) {
    cursorDot.style.left = `${event.clientX}px`;
    cursorDot.style.top = `${event.clientY}px`;
  }
});

window.addEventListener("pointerleave", () => {
  pointer.active = false;
});

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    }
  },
  { threshold: 0.14 }
);

for (const item of reveals) {
  observer.observe(item);
}

for (const item of magneticItems) {
  item.classList.add("magnetic");
  item.addEventListener("pointerenter", () => cursorDot?.classList.add("active"));
  item.addEventListener("pointermove", (event) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const box = item.getBoundingClientRect();
    const x = (event.clientX - box.left - box.width / 2) * 0.08;
    const y = (event.clientY - box.top - box.height / 2) * 0.08;
    item.style.transform = `translate(${x}px, ${y}px)`;
  });
  item.addEventListener("pointerleave", () => {
    cursorDot?.classList.remove("active");
    item.style.transform = "";
  });
}

const translations = {
  en: {
    "nav.system": "System",
    "nav.work": "Business",
    "nav.profile": "Profile",
    "nav.stack": "Stack",
    "nav.experience": "Experience",
    "nav.contact": "Contact",
    "hero.eyebrow": "AI Automation Specialist - MBA - Business Operations",
    "hero.title": "I turn manual work into <em>automated workflows.</em>",
    "hero.text": "AI automation specialist with an MBA. I build n8n and Make workflows and AI agents that take repetitive work off sales, marketing and operations teams.",
    "hero.focusLabel": "Current focus",
    "hero.focus": "n8n and Make workflows, AI agents for business teams",
    "hero.cta": "Start a conversation",
    "hero.cv": "Download CV",
    "hero.metric1": "France based",
    "hero.metric2": "Automation focus",
    "hero.metric3": "Business and automation",
    "_roles": ["AI Automation Specialist", "Workflow Builder", "Business Operations", "AI Agents", "AI Automation Specialist", "Workflow Builder"],
    "workflow.input": "Input",
    "workflow.ai": "AI",
    "workflow.sheets": "Sheets",
    "workflow.action": "Action",
    "console.status": "Available now for a CDI in France",
    "console.role": "AI Automation Specialist | MBA",
    "console.step1": "capture business signal",
    "console.step2": "classify, route, enrich",
    "console.step3": "trigger next action",
    "marquee.n8n": "n8n workflows",
    "marquee.make": "Make automation",
    "marquee.agents": "AI agents",
    "marquee.sheets": "Google Sheets systems",
    "marquee.powerbi": "Claude Code and Codex",
    "marquee.airtable": "Airtable and Supabase",
    "system.eyebrow": "System thinking",
    "system.title": "From messy process to intelligent workflow.",
    "system.card1Title": "Map the work",
    "system.card1Text": "Understand the manual steps, decision points, handoffs, and where time gets wasted.",
    "system.card2Title": "Build the automation",
    "system.card2Text": "Connect APIs, spreadsheets, AI models, and business tools into a practical workflow.",
    "system.card3Title": "Make it usable",
    "system.card3Text": "Document the process, structure the outputs, and keep the system easy to understand.",
    "profile.eyebrow": "Profile",
    "profile.title": "Business training and automation skills in one profile.",
    "profile.intro": "MBA graduate (ISTEC Paris) who builds AI workflow automations. My background covers market research, business development and reporting, so I understand the teams I automate for.",
    "profile.card1Label": "Automation",
    "profile.card1Title": "Workflows that save time",
    "profile.card1Text": "Design and build n8n and Make workflows that connect Google Workspace, Airtable, Supabase, Gmail and Telegram, with AI steps to classify and reply.",
    "profile.card2Label": "Business training",
    "profile.card2Title": "MBA and a Level 7 title",
    "profile.card2Text": "MBA from ISTEC Business School Paris and the RNCP Level 7 title Manager du Développement Commercial: sales, marketing, digital marketing and HR.",
    "profile.card3Label": "Research",
    "profile.card3Title": "Research that supports decisions",
    "profile.card3Text": "Researched funding, market entry points and competitors during an international internship, and reported in English to a remote team.",
    "casework.eyebrow": "Business projects",
    "casework.title": "Business projects from my MBA and internship.",
    "casework.text": "Public summaries of project work, focused on the problem, the analysis and the result.",
    "casework.card1Label": "Market expansion (MBA project)",
    "casework.card1Title": "AgileWater.fr - Kenya entry strategy",
    "casework.card1Text": "Built a market feasibility view covering regulatory context, competitive landscape, operational KPIs, entry cost, revenue potential, and beneficiary impact.",
    "casework.card1Point1": "Modeled a EUR70K entry cost and EUR225K revenue at 5% penetration, as project assumptions.",
    "casework.card1Point2": "Defined production benchmarks including EUR0.06/L unit cost and 270,000 L/day capacity.",
    "casework.card2Label": "PoC design",
    "casework.card2Title": "SkillsPass - Deutsche Bahn partnership concept",
    "casework.card2Text": "Converted knowledge-retention problems into a structured digital credential wallet concept for Construction and Project Management teams.",
    "casework.card2Point1": "Mapped incomplete handovers, repeated mistakes, and onboarding delays into a clear problem statement.",
    "casework.card2Point2": "Structured a 6-phase, 100-day PoC roadmap from validation to stakeholder reporting.",
    "casework.metaAgile": "Public summary of my MBA project.",
    "casework.metaCertiff": "This is a public-safe summary; the full deck can be shared privately if requested.",
    "stack.eyebrow": "Automation stack",
    "stack.title": "Tools I use to build automations.",
    "stack.n8n": "Workflow orchestration",
    "stack.make": "No-code automation",
    "stack.sheets": "Lightweight operations layer",
    "stack.powerbi": "AI-assisted building",
    "stack.ai": "Classification, reasoning, summarization",
    "stack.airtable": "Databases and CRM",
    "certification.eyebrow": "Certifications",
    "certification.title": "Certifications that support my automation and business profile.",
    "certification.makeType": "Automation certification",
    "certification.makeDate": "Issued Jul 2026",
    "certification.makeTitle": "Make Intermediate",
    "certification.makeText": "Completed Make's intermediate certification, strengthening my practical no-code automation and scenario-building foundation.",
    "certification.link": "View certificate",
    "certification.talisType": "Business development certification, RNCP Level 7",
    "certification.talisDate": "Dated Nov 26, 2025",
    "certification.talisTitle": "Manager du Développement Commercial",
    "certification.talisText": "Level 7 certification (RNCP 38583) from Talis Compétences & Certifications, covering sales, marketing and business development.",
    "certification.talisLink": "View redacted certificate",
    "experience.eyebrow": "Background",
    "experience.title": "Automation today, built on business and research experience.",
    "experience.certiffDate": "May 2025 - Sep 2025",
    "experience.certiffTitle": "Market Research Analyst (Internship) - Certiff B.V.",
    "experience.certiffText": "Researched funding opportunities, grants, strategic partnerships, market entry points, and competitors including Accredible, Credly, Certwell, Certif-ID, and HandsHQ.",
    "experience.dataDate": "Mar 2023 - Oct 2023",
    "experience.dataTitle": "Data Analyst (Internship) - Artificial Penetration Software Solutions Pvt. Ltd.",
    "experience.dataText": "Excel reporting, with basic exposure to SQL queries and Power BI dashboards. Automated data preparation tasks and supported reporting for operational decisions.",
    "education.eyebrow": "Education journey",
    "education.title": "From Hyderabad to Paris.",
    "education.text": "Business studies in India, then an MBA in Paris.",
    "education.hyderabad": "Hyderabad",
    "education.paris": "Paris",
    "education.bbaDate": "Jul 2019 - Nov 2022",
    "education.bba": "BBA in Business Analytics and Finance",
    "education.bbaSchool": "Aurora's Degree & PG College (Osmania University) - Hyderabad, India",
    "education.mbaDate": "Mar 2024 - Jun 2026",
    "education.mba": "MBA, Corporate Finance",
    "education.mbaSchool": "ISTEC Business School - Paris, France",
    "contact.eyebrow": "Contact",
    "contact.title": "Let us build automations that save your team time.",
    "contact.text": "I am looking for a CDI in France where business understanding and automation work together. Available immediately and eligible to work in France.",
    "contact.linkedin": "Connect on LinkedIn",
    "nav.projects": "Projects",
    "projects.eyebrow": "Automation projects",
    "projects.title": "Workflows I designed and built.",
    "projects.text": "Each project is documented on GitHub with its architecture, setup steps and screenshots.",
    "projects.card1Label": "AI agent",
    "projects.card1Title": "AI Client Feedback Router",
    "projects.card1Text": "Reads client feedback from a form, classifies the sentiment with AI, sorts each entry into the right sheet and sends a weekly report.",
    "projects.card1Point1": "Two n8n workflows: one processes feedback, one sends the Monday report.",
    "projects.card1Point2": "Built with n8n, Mistral, Google Forms and Google Sheets.",
    "projects.card2Label": "Sales automation",
    "projects.card2Title": "B2B Lead Qualifier",
    "projects.card2Text": "Scrapes businesses from Google Maps, has AI score each prospect and writes the ranked list to a sheet for sales outreach.",
    "projects.card2Point1": "Built with Apify, Mistral and Google Sheets.",
    "projects.card2Point2": "The output is a prioritised prospect list a sales team can use directly.",
    "projects.card3Label": "Internal tool",
    "projects.card3Title": "ClientHub CRM",
    "projects.card3Text": "A small CRM to manage clients, with a web front end, a database with login and Telegram messages sent by automation.",
    "projects.card3Point1": "Front end built with Claude Code.",
    "projects.card3Point2": "Supabase for the database and login, n8n for Telegram messages.",
    "projects.card4Label": "Customer operations",
    "projects.card4Title": "Support and email automation",
    "projects.card4Text": "AI replies for customer support and email triage: incoming messages are read, sorted, then answered or routed through webhooks.",
    "projects.card4Point1": "Built with n8n, Gemini, Airtable and Gmail.",
    "projects.card4Point2": "Public code on GitHub.",
    "projects.card5Label": "Voice AI",
    "projects.card5Title": "AI Voice Sales Agent",
    "projects.card5Text": "Turns customer feedback into a phone call. n8n reads a Google Sheet every minute, keeps new rows with a rating of 4+ and consent, and asks Retell AI to call the customer. The AI agent Lea talks in real time and the status is written back to the sheet.",
    "projects.card5Point1": "Built with n8n, Retell AI and Google Sheets.",
    "projects.card5Point2": "Personal demo with a test call, no real customer.",
    "projects.card5Link": "Code and documentation on GitHub.",
    "demos.eyebrow": "Demo videos",
    "demos.title": "Watch each automation in English or French.",
    "demos.note": "Narrated with an AI voice cloned from my own voice. Choose EN or FR on each video.",
    "demos.stockTitle": "Supply Chain Stock Rebalancing",
    "demos.stockHook": "Stock chaos, turned into an automatic transfer plan",
    "demos.voiceTitle": "AI Voice Sales Agent",
    "demos.voiceHook": "An AI that makes sales calls for you",
    "demos.hireTitle": "HireFlow Resume Screening",
    "demos.hireHook": "Resume screening on autopilot",
    "demos.restTitle": "Restaurant Telegram Agent",
    "demos.restHook": "A restaurant that takes orders in Telegram",
    "demos.leadTitle": "AI B2B Lead Qualification",
    "demos.leadHook": "Google Maps leads, qualified by AI",
    "demos.feedTitle": "AI Client Feedback Routing",
    "demos.feedHook": "Client feedback, routed by AI",
    "demos.emailTitle": "AI Email Automation",
    "demos.emailHook": "AI that reads and drafts your emails",
    "demos.suppTitle": "AI Customer Support Automation",
    "demos.suppHook": "Customer support, automated with AI",
    "projects.meta": "Code and documentation on GitHub.",
    "projects.github": "See all projects on GitHub",
    "experience.autoDate": "Jul 2026 - Present",
    "experience.autoTitle": "AI Automation Specialist - Independent, Paris",
    "experience.autoText": "Design and build automations in n8n and Make, connect tools through APIs and webhooks, and build websites and app front ends with Claude Code and Codex. Projects are documented on GitHub.",
    "nav.content": "Channels",
    "content.eyebrow": "Video and content",
    "content.title": "Two YouTube channels I built and run.",
    "content.text": "I run two YouTube channels where I test automation on a real audience: scripts, AI voice and images, editing and publishing.",
    "content.c1Label": "Short-form - Geography",
    "content.c1Title": "MapFacto",
    "content.c1Text": "Daily map facts as vertical Shorts: a sourced fact, animated map visuals, voice-over and captions.",
    "content.c1Stat1": "31 videos published",
    "content.c1Stat2": "Best Short: about 19K views",
    "content.c1Stat3": "58 subscribers",
    "content.c1Link": "Watch MapFacto",
    "content.c2Label": "Long-form - History",
    "content.c2Title": "Unmarked War",
    "content.c2Text": "Animated explainers on little-known history, built with maps, AI images and voice, and a source list in every description.",
    "content.c2Stat1": "8 videos published",
    "content.c2Stat2": "Scripted, voiced and edited by me",
    "content.c2Stat3": "Facts checked against listed sources",
    "content.c2Link": "Watch Unmarked War",
    "content.note": "What it shows: I can plan, produce and publish video content end to end, the same skill set behind UGC and short-form ads.",
  },
  fr: {
    "nav.system": "Système",
    "nav.work": "Business",
    "nav.profile": "Profil",
    "nav.stack": "Outils",
    "nav.experience": "Expérience",
    "nav.contact": "Contact",
    "hero.eyebrow": "Spécialiste automatisation IA - MBA - Opérations business",
    "hero.title": "Je transforme le travail manuel en <em>workflows automatisés.</em>",
    "hero.text": "Spécialiste en automatisation IA, titulaire d'un MBA. Je construis des workflows n8n et Make et des agents IA qui enlèvent le travail répétitif aux équipes ventes, marketing et opérations.",
    "hero.focusLabel": "Focus actuel",
    "hero.focus": "Workflows n8n et Make, agents IA pour les équipes business",
    "hero.cta": "Me contacter",
    "hero.cv": "Télécharger CV",
    "hero.metric1": "Basé en France",
    "hero.metric2": "Focus automatisation",
    "hero.metric3": "Business et automatisation",
    "_roles": ["Spécialiste automatisation IA", "Concepteur de workflows", "Opérations business", "Agents IA", "Spécialiste automatisation IA", "Concepteur de workflows"],
    "workflow.input": "Signal",
    "workflow.ai": "IA",
    "workflow.sheets": "Sheets",
    "workflow.action": "Action",
    "console.status": "Disponible pour un CDI en France",
    "console.role": "Spécialiste automatisation IA | MBA",
    "console.step1": "capturer le signal business",
    "console.step2": "classer, router, enrichir",
    "console.step3": "déclencher l'action suivante",
    "marquee.n8n": "Workflows n8n",
    "marquee.make": "Automatisation Make",
    "marquee.agents": "Agents IA",
    "marquee.sheets": "Systèmes Google Sheets",
    "marquee.powerbi": "Claude Code et Codex",
    "marquee.airtable": "Airtable et Supabase",
    "system.eyebrow": "Pensée système",
    "system.title": "Du processus manuel au workflow intelligent.",
    "system.card1Title": "Cartographier le travail",
    "system.card1Text": "Comprendre les étapes manuelles, les décisions, les passages de relais et les pertes de temps.",
    "system.card2Title": "Construire l'automatisation",
    "system.card2Text": "Connecter APIs, tableurs, modèles IA et outils business dans un workflow pratique.",
    "system.card3Title": "Rendre le système utilisable",
    "system.card3Text": "Documenter le processus, structurer les sorties et garder le système facile à comprendre.",
    "profile.eyebrow": "Profil",
    "profile.title": "Formation business et compétences en automatisation dans un même profil.",
    "profile.intro": "Diplômé d'un MBA (ISTEC Paris), je construis des automatisations de workflows avec l'IA. Mon parcours couvre l'étude de marché, le développement commercial et le reporting : je comprends les équipes que j'automatise.",
    "profile.card1Label": "Automatisation",
    "profile.card1Title": "Des workflows qui font gagner du temps",
    "profile.card1Text": "Conception et création de workflows n8n et Make qui connectent Google Workspace, Airtable, Supabase, Gmail et Telegram, avec des étapes IA pour classer et répondre.",
    "profile.card2Label": "Formation business",
    "profile.card2Title": "MBA et titre de niveau 7",
    "profile.card2Text": "MBA de l'ISTEC Business School Paris et titre RNCP de niveau 7 Manager du Développement Commercial : vente, marketing, marketing digital et RH.",
    "profile.card3Label": "Recherche",
    "profile.card3Title": "Une recherche utile à la décision",
    "profile.card3Text": "Recherche de financements, de points d'entrée marché et de concurrents pendant un stage international, avec restitution en anglais à une équipe à distance.",
    "casework.eyebrow": "Projets business",
    "casework.title": "Projets business issus de mon MBA et de mon stage.",
    "casework.text": "Résumés publics de travaux de projet, centrés sur le problème, l'analyse et le résultat.",
    "casework.card1Label": "Expansion marché (projet MBA)",
    "casework.card1Title": "AgileWater.fr - stratégie d'entrée au Kenya",
    "casework.card1Text": "Construction d'une analyse de faisabilité couvrant contexte réglementaire, paysage concurrentiel, KPIs opérationnels, coût d'entrée, potentiel de revenus et impact bénéficiaires.",
    "casework.card1Point1": "Modélisation d'un coût d'entrée de EUR70K et de EUR225K de revenus à 5% de pénétration, selon les hypothèses du projet.",
    "casework.card1Point2": "Définition de benchmarks de production incluant EUR0.06/L de coût unitaire et 270,000 L/jour de capacité.",
    "casework.card2Label": "Design PoC",
    "casework.card2Title": "SkillsPass - concept de partenariat Deutsche Bahn",
    "casework.card2Text": "Transformation de problèmes de rétention des connaissances en concept structuré de wallet de credentials digitaux pour les équipes Construction et Project Management.",
    "casework.card2Point1": "Structuration des problèmes de passation incomplète, erreurs répétées et retards d'onboarding en un problème clair.",
    "casework.card2Point2": "Création d'une roadmap PoC en 6 phases sur 100 jours, de la validation au reporting stakeholders.",
    "casework.metaAgile": "Résumé public de mon projet MBA.",
    "casework.metaCertiff": "Résumé public sécurisé ; le deck complet peut être partagé en privé sur demande.",
    "stack.eyebrow": "Stack automatisation",
    "stack.title": "Les outils que j'utilise pour construire des automatisations.",
    "stack.n8n": "Orchestration de workflows",
    "stack.make": "Automatisation no-code",
    "stack.sheets": "Couche opérationnelle légère",
    "stack.powerbi": "Construction assistée par IA",
    "stack.ai": "Classification, raisonnement, résumé",
    "stack.airtable": "Bases de données et CRM",
    "certification.eyebrow": "Certifications",
    "certification.title": "Des certifications qui soutiennent mon profil automatisation et business.",
    "certification.makeType": "Certification automatisation",
    "certification.makeDate": "Obtenue en juillet 2026",
    "certification.makeTitle": "Make Intermediate",
    "certification.makeText": "Certification Make Intermediate complétée, renforçant mes bases pratiques en automatisation no-code et construction de scénarios.",
    "certification.link": "Voir le certificat",
    "certification.talisType": "Certification développement commercial, RNCP niveau 7",
    "certification.talisDate": "Datée du 26 novembre 2025",
    "certification.talisTitle": "Manager du Développement Commercial",
    "certification.talisText": "Certification de niveau 7 (RNCP 38583) de Talis Compétences & Certifications : vente, marketing et développement commercial.",
    "certification.talisLink": "Voir le certificat anonymisé",
    "experience.eyebrow": "Parcours",
    "experience.title": "L'automatisation aujourd'hui, appuyée sur une expérience business et recherche.",
    "experience.certiffDate": "Mai 2025 - Sep. 2025",
    "experience.certiffTitle": "Market Research Analyst (stage) - Certiff B.V.",
    "experience.certiffText": "Recherche d'opportunités de financement, grants, partenariats stratégiques, points d'entrée marché et concurrents dont Accredible, Credly, Certwell, Certif-ID et HandsHQ.",
    "experience.dataDate": "Mars 2023 - Oct. 2023",
    "experience.dataTitle": "Data Analyst (stage) - Artificial Penetration Software Solutions Pvt. Ltd.",
    "experience.dataText": "Reporting avec Excel, avec une première expérience de SQL et de dashboards Power BI. Automatisation de tâches de préparation de données et support au reporting opérationnel.",
    "education.eyebrow": "Parcours académique",
    "education.title": "De Hyderabad à Paris.",
    "education.text": "Études de business en Inde, puis un MBA à Paris.",
    "education.hyderabad": "Hyderabad",
    "education.paris": "Paris",
    "education.bbaDate": "Juil. 2019 - Nov. 2022",
    "education.bba": "BBA in Business Analytics and Finance",
    "education.bbaSchool": "Aurora's Degree & PG College (Osmania University) - Hyderabad, Inde",
    "education.mbaDate": "Mars 2024 - Juin 2026",
    "education.mba": "MBA, Corporate Finance",
    "education.mbaSchool": "ISTEC Business School - Paris, France",
    "contact.eyebrow": "Contact",
    "contact.title": "Construisons des automatisations qui font gagner du temps à votre équipe.",
    "contact.text": "Je cherche un CDI en France où la compréhension business et l'automatisation vont ensemble. Disponible immédiatement et autorisé à travailler en France.",
    "contact.linkedin": "Me contacter sur LinkedIn",
    "nav.projects": "Projets",
    "projects.eyebrow": "Projets d'automatisation",
    "projects.title": "Des workflows que j'ai conçus et construits.",
    "projects.text": "Chaque projet est documenté sur GitHub avec son architecture, les étapes d'installation et des captures d'écran.",
    "projects.card1Label": "Agent IA",
    "projects.card1Title": "AI Client Feedback Router",
    "projects.card1Text": "Lit les retours clients depuis un formulaire, classe le sentiment avec l'IA, range chaque retour dans la bonne feuille et envoie un rapport hebdomadaire.",
    "projects.card1Point1": "Deux workflows n8n : un traite les retours, l'autre envoie le rapport du lundi.",
    "projects.card1Point2": "Construit avec n8n, Mistral, Google Forms et Google Sheets.",
    "projects.card2Label": "Automatisation commerciale",
    "projects.card2Title": "B2B Lead Qualifier",
    "projects.card2Text": "Récupère des entreprises sur Google Maps, fait noter chaque prospect par l'IA et écrit la liste classée dans une feuille pour la prospection commerciale.",
    "projects.card2Point1": "Construit avec Apify, Mistral et Google Sheets.",
    "projects.card2Point2": "Le résultat est une liste de prospects priorisée, directement utilisable par une équipe commerciale.",
    "projects.card3Label": "Outil interne",
    "projects.card3Title": "ClientHub CRM",
    "projects.card3Text": "Un petit CRM pour gérer les clients, avec une interface web, une base de données avec connexion et des messages Telegram envoyés par automatisation.",
    "projects.card3Point1": "Interface construite avec Claude Code.",
    "projects.card3Point2": "Supabase pour la base de données et la connexion, n8n pour les messages Telegram.",
    "projects.card4Label": "Opérations clients",
    "projects.card4Title": "Automatisation du support et des e-mails",
    "projects.card4Text": "Réponses IA pour le support client et tri des e-mails : les messages entrants sont lus, classés, puis traités ou orientés via des webhooks.",
    "projects.card4Point1": "Construit avec n8n, Gemini, Airtable et Gmail.",
    "projects.card4Point2": "Code public sur GitHub.",
    "projects.card5Label": "IA vocale",
    "projects.card5Title": "Agent vocal IA de vente",
    "projects.card5Text": "Transforme un avis client en appel téléphonique. n8n lit une feuille Google Sheets chaque minute, garde les nouvelles lignes avec une note de 4+ et le consentement, et demande à Retell AI d'appeler le client. L'agent IA Léa parle en temps réel et le statut est réécrit dans la feuille.",
    "projects.card5Point1": "Construit avec n8n, Retell AI et Google Sheets.",
    "projects.card5Point2": "Démo personnelle avec un appel de test, sans vrai client.",
    "projects.card5Link": "Code et documentation sur GitHub.",
    "demos.eyebrow": "Vidéos de démo",
    "demos.title": "Chaque automatisation en anglais ou en français.",
    "demos.note": "Narration avec une voix IA clonée à partir de ma propre voix. Choisissez EN ou FR sur chaque vidéo.",
    "demos.stockTitle": "Rééquilibrage des stocks (supply chain)",
    "demos.stockHook": "Le chaos des stocks, transformé en plan de transferts automatique",
    "demos.voiceTitle": "Agent vocal IA de vente",
    "demos.voiceHook": "Une IA qui passe vos appels commerciaux",
    "demos.hireTitle": "HireFlow : tri de CV par IA",
    "demos.hireHook": "Le tri des CV en pilote automatique",
    "demos.restTitle": "Agent Telegram pour restaurant",
    "demos.restHook": "Un restaurant qui prend ses commandes sur Telegram",
    "demos.leadTitle": "Qualification de leads B2B par IA",
    "demos.leadHook": "Des leads Google Maps qualifiés par IA",
    "demos.feedTitle": "Routage des retours clients par IA",
    "demos.feedHook": "Les retours clients, routés par IA",
    "demos.emailTitle": "Automatisation d'e-mails par IA",
    "demos.emailHook": "Une IA qui lit et rédige vos e-mails",
    "demos.suppTitle": "Support client automatisé par IA",
    "demos.suppHook": "Le support client automatisé par IA",
    "projects.meta": "Code et documentation sur GitHub.",
    "projects.github": "Voir tous les projets sur GitHub",
    "experience.autoDate": "Juil. 2026 - Aujourd'hui",
    "experience.autoTitle": "Spécialiste automatisation IA - Indépendant, Paris",
    "experience.autoText": "Conception et création d'automatisations avec n8n et Make, connexion d'outils via des APIs et des webhooks, et création de sites et d'interfaces d'applications avec Claude Code et Codex. Les projets sont documentés sur GitHub.",
    "nav.content": "Chaînes",
    "content.eyebrow": "Vidéo et contenu",
    "content.title": "Deux chaînes YouTube que j'ai créées et que je gère.",
    "content.text": "Je gère deux chaînes YouTube où je teste l'automatisation sur une vraie audience : scripts, voix et images IA, montage et publication.",
    "content.c1Label": "Format court - Géographie",
    "content.c1Title": "MapFacto",
    "content.c1Text": "Des faits cartographiques quotidiens en Shorts verticaux : un fait sourcé, des cartes animées, une voix off et des sous-titres.",
    "content.c1Stat1": "31 vidéos publiées",
    "content.c1Stat2": "Meilleur Short : environ 19K vues",
    "content.c1Stat3": "58 abonnés",
    "content.c1Link": "Voir MapFacto",
    "content.c2Label": "Format long - Histoire",
    "content.c2Title": "Unmarked War",
    "content.c2Text": "Des explications animées sur des pages d'histoire méconnues, avec cartes, images et voix IA, et une liste de sources dans chaque description.",
    "content.c2Stat1": "8 vidéos publiées",
    "content.c2Stat2": "Scénario, voix et montage par moi",
    "content.c2Stat3": "Faits vérifiés avec des sources listées",
    "content.c2Link": "Voir Unmarked War",
    "content.note": "Ce que cela montre : je sais planifier, produire et publier du contenu vidéo de bout en bout, les mêmes compétences que pour l'UGC et les publicités courtes.",
  },
};

function setLanguage(lang) {
  const dictionary = translations[lang] || translations.en;
  document.documentElement.lang = lang;
  document.documentElement.dataset.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (dictionary[key]) element.textContent = dictionary[key];
  });

  document.querySelectorAll("[data-i18n-html]").forEach((element) => {
    const key = element.dataset.i18nHtml;
    if (dictionary[key]) element.innerHTML = dictionary[key];
  });

  document.querySelectorAll("[data-lang-switch]").forEach((button) => {
    button.classList.toggle("active", button.dataset.langSwitch === lang);
  });

  document.querySelectorAll(".role-reel span").forEach((element, index) => {
    if (dictionary._roles?.[index]) element.textContent = dictionary._roles[index];
  });

  localStorage.setItem("portfolioLanguage", lang);
}

document.querySelectorAll("[data-lang-switch]").forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.langSwitch));
});

setLanguage(localStorage.getItem("portfolioLanguage") || "en");

/* demo videos: EN/FR choice per video, follows the site language */
function setDemoLang(card, lang) {
  const video = card.querySelector(".demo-video");
  if (!video) return;
  const src = video.dataset["src" + lang.charAt(0).toUpperCase() + lang.slice(1)];
  card.querySelectorAll("[data-demo-lang]").forEach((b) => b.classList.toggle("active", b.dataset.demoLang === lang));
  if (video.getAttribute("src") === src) return;
  const wasPlaying = !video.paused && !video.ended;
  const t = video.currentTime || 0;
  video.setAttribute("src", src);
  video.load();
  if (wasPlaying) { video.addEventListener("loadedmetadata", () => { video.currentTime = 0; video.play().catch(() => {}); }, { once: true }); }
}
document.querySelectorAll(".demo-card").forEach((card) => {
  card.querySelectorAll("[data-demo-lang]").forEach((b) => b.addEventListener("click", () => setDemoLang(card, b.dataset.demoLang)));
});
function syncDemoLang(lang) { document.querySelectorAll(".demo-card").forEach((c) => setDemoLang(c, lang === "fr" ? "fr" : "en")); }
document.querySelectorAll("[data-lang-switch]").forEach((b) => b.addEventListener("click", () => syncDemoLang(b.dataset.langSwitch)));
syncDemoLang(localStorage.getItem("portfolioLanguage") || "en");

runLoader();
resize();
updateScrollProgress();
draw();
