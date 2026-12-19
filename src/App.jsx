import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Menu, X, Sparkles, Globe2, Layers3, ShieldCheck,
  Lightbulb, MessageSquare, Send, Plus, Download, Smartphone, LogIn, LogOut,
  UserRound, History, Brain, Trash2, Check, AlertCircle, Mail, Building2,
  Compass, Zap, Github, Linkedin, ChevronRight, Code2, Cpu, Rocket, LockKeyhole,
  PanelLeftClose, PanelLeftOpen, ThumbsUp, ThumbsDown, Settings2, ExternalLink
} from "lucide-react";
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  onAuthStateChanged, signOut, updateProfile
} from "firebase/auth";
import { auth, firebaseConfigured } from "./firebase";
import { apiRequest, streamAssistant } from "./api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { getInitialLanguage, supportedLanguages, translate } from "./i18n";

const BRAND = "OpenAll";
const contactEmail = import.meta.env.VITE_CONTACT_EMAIL || "";
const LanguageContext = createContext(null);
function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("Language context is unavailable.");
  return context;
}
function LanguageSelect() {
  const { language, setLanguage, t } = useLanguage();
  return <label className="language-control">
    <Globe2 size={15} aria-hidden="true" />
    <span className="sr-only">{t("Language")}</span>
    <select value={language} onChange={event => setLanguage(event.target.value)} aria-label={t("Language")}>
      {supportedLanguages.map(item => <option key={item.code} value={item.code}>{item.label}</option>)}
    </select>
  </label>;
}
function MessageBody({ content }) {
  return <div className="markdown-body">
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}
      components={{
        a: ({ href, children, ...props }) => <a href={href} target={/^https?:\/\//i.test(href || "") ? "_blank" : undefined} rel="noopener noreferrer" {...props}>{children}</a>,
        pre: ({ children, ...props }) => <pre className="markdown-code-block" {...props}>{children}</pre>,
        table: ({ children, ...props }) => <div className="markdown-table-wrap"><table {...props}>{children}</table></div>
      }}>{content}</ReactMarkdown>
  </div>;
}

function useApkSize() {
  const [size, setSize] = useState("chargement…");
  useEffect(() => {
    let active = true;
    fetch("/api/apk-size").then(response => response.json().then(data => ({ ok: response.ok, ...data }))).then(result => {
      const bytes = Number(result.bytes || 0);
      if (!active) return;
      setSize(result.ok && bytes > 0 ? `${(bytes / 1024 / 1024).toFixed(1)} Mo` : "indisponible");
    }).catch(() => { if (active) setSize("indisponible"); });
    return () => { active = false; };
  }, []);
  return size;
}

function useSoraApkSize() {
  const [size, setSize] = useState("chargement…");
  useEffect(() => {
    let active = true;
    fetch("/api/sora-apk-size").then(response => response.json().then(data => ({ ok: response.ok, ...data }))).then(result => {
      const bytes = Number(result.bytes || 0);
      if (!active) return;
      setSize(result.ok && bytes > 0 ? `${(bytes / 1024 / 1024).toFixed(1)} Mo` : "indisponible");
    }).catch(() => { if (active) setSize("indisponible"); });
    return () => { active = false; };
  }, []);
  return size;
}

function Brand({ compact = false }) {
  return <Link to="/" className={`brand ${compact ? "brand-compact" : ""}`} aria-label="OpenAll, accueil">
    <span className="brand-symbol"><img src="/icons/openall-192.png" alt="" /></span><span>OpenAll</span>
  </Link>;
}

function InstallButton({ compact = false }) {
  const { t } = useLanguage();
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    const before = e => { e.preventDefault(); setPrompt(e); };
    const done = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener("beforeinstallprompt", before);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", before); window.removeEventListener("appinstalled", done); };
  }, []);
  if (installed) return <span className="installed-label"><Check size={15}/> {t("Application installée")}</span>;
  if (!prompt) return null;
  return <button className={compact ? "install-compact" : "button button-outline"} onClick={async () => { await prompt.prompt(); await prompt.userChoice; setPrompt(null); }}><img src="/icons/openall-192.png" alt=""/> {t("Installer OpenAll")}</button>;
}

function Header({ user }) {
  const [menu, setMenu] = useState(false);
  const { t } = useLanguage();
  const location = useLocation();
  useEffect(() => setMenu(false), [location.pathname, location.hash]);
  const links = [["Accueil", "/"], ["À propos", "/a-propos"], ["Expertises", "/expertises"], ["Nos projets", "/projets"], ["Assistant IA", "/assistant"], ["Contact", "/contact"]];
  return <header className="header"><div className="nav-shell">
    <Brand />
    <nav className={menu ? "nav nav-open" : "nav"} aria-label="Navigation principale">
       {links.map(([label, to]) => <NavLink key={to} to={to} end={to === "/"}>{t(label)}</NavLink>)}
      <Link className="mobile-nav-cta" to={user ? "/assistant" : "/connexion"}>{user ? t("Ouvrir mon espace") : t("Espace personnel")}<ArrowUpRight size={16}/></Link>
      <div className="mobile-language"><LanguageSelect/></div>
    </nav>
    <div className="nav-right"><LanguageSelect/><InstallButton compact/><Link to={user ? "/assistant" : "/connexion"} className="nav-login">{user ? t("Mon espace") : t("Connexion")}</Link><Link to={user ? "/assistant" : "/connexion"} className="button button-small">{user ? t("Assistant") : t("Nous rejoindre")}<ArrowUpRight size={15}/></Link></div>
    <button className="menu-button" onClick={() => setMenu(v => !v)} aria-label="Ouvrir le menu">{menu ? <X/> : <Menu/>}</button>
  </div></header>;
}

function Footer() {
  const { t } = useLanguage();
  return <footer className="footer"><div className="container footer-grid">
    <div className="footer-about"><Brand/><p>{t("Des idées ouvertes. Des technologies utiles. De nouvelles possibilités.")}</p><div className="socials"><a href="https://github.com/zenofirminx-pixel" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18}/></a><a href={contactEmail ? `mailto:${contactEmail}` : "#contact"} aria-label="E-mail"><Mail size={18}/></a></div></div>
    <div><b>{t("Découvrir")}</b><Link to="/a-propos">À propos</Link><Link to="/expertises">Nos expertises</Link><Link to="/projets">Nos projets</Link></div>
    <div><b>{t("Accès rapide")}</b><Link to="/assistant">{t("Assistant d'OpenAll")}</Link><Link to="/connexion">{t("Espace personnel")}</Link><Link to="/contact">Contact</Link></div>
    <div className="footer-install"><b>{t("Emportez OpenAll")}</b><p>{t("Installez notre expérience sur votre appareil.")}</p><InstallButton/></div>
  </div><div className="container footer-bottom"><span>© {new Date().getFullYear()} OpenAll. {t("Tous droits réservés.")}</span><span>{t("Conçu pour ouvrir des possibilités.")}</span></div></footer>;
}

function Layout({ children, user }) { return <><Header user={user}/>{children}<Footer/></>; }
function Eyebrow({ children }) { return <div className="eyebrow"><span className="eyebrow-dot"/>{children}</div>; }
function PageIntro({ eyebrow, title, copy }) { return <section className="page-intro container"><Eyebrow>{eyebrow}</Eyebrow><h1>{title}</h1><p>{copy}</p></section>; }
function FeatureCard({ icon: Icon, number, title, text }) { return <article className="feature-card"><div className="feature-top"><span>{number}</span><Icon size={22}/></div><h3>{title}</h3><p>{text}</p><span className="feature-arrow"><ArrowUpRight size={18}/></span></article>; }

function Home({ user }) {
  const { t } = useLanguage();
  const apkSize = useApkSize();
  const soraApkSize = useSoraApkSize();
  return <Layout user={user}><main>
    <section className="hero container"><div className="hero-copy"><Eyebrow>{t("Une vision ouverte du numérique")}</Eyebrow><h1>{t("Le futur ne se")}<br/>{t("regarde pas.")}<br/><span>{t("Il se construit.")}</span></h1><p>{t("OpenAll imagine et développe des expériences numériques qui rapprochent les personnes, les idées et les opportunités.")}</p><div className="hero-actions"><Link className="button" to="/a-propos">{t("Découvrir OpenAll")} <ArrowUpRight size={17}/></Link><Link className="button-text" to="/expertises">{t("Explorer nos expertises")} <ArrowRight size={17}/></Link></div><div className="hero-footnote"><span className="status-pulse"/> {t("Une entreprise tournée vers les possibilités de demain")}</div></div>
      <div className="hero-art"><div className="hero-grid-lines"/><div className="hero-glow"/><div className="hero-logo-frame"><img src="/icons/openall-original.png" alt="Logo officiel OpenAll"/></div><div className="orbit-label orbit-label-one"><span/> IMAGINER</div><div className="orbit-label orbit-label-two">CONSTRUIRE <ArrowUpRight size={14}/></div><div className="hero-index">01 <i/> 04</div></div>
    </section>
    <section className="ticker"><div className="ticker-track"><span>TECHNOLOGIE</span><i/> <span>CRÉATIVITÉ</span><i/> <span>INTELLIGENCE</span><i/> <span>CONNEXION</span><i/> <span>TECHNOLOGIE</span><i/> <span>CRÉATIVITÉ</span><i/> <span>INTELLIGENCE</span><i/> <span>CONNEXION</span></div></section>
    <section className="section container intro-block"><div className="section-side"><Eyebrow>{t("01 — Qui nous sommes")}</Eyebrow><span className="side-line"/></div><div className="intro-main"><h2>{t("Une vision ambitieuse.")}<br/><span>{t("Un impact concret.")}</span></h2><div className="intro-bottom"><p>{t("Nous croyons que la technologie doit être un levier de progrès : accessible, intuitive et pensée autour des besoins réels. OpenAll transforme cette conviction en produits et en expériences.")}</p><Link className="button-text" to="/a-propos">{t("En savoir plus sur OpenAll")} <ArrowRight size={17}/></Link></div></div></section>
    <section className="section expertise-section"><div className="container"><div className="section-heading"><div><Eyebrow>{t("02 — Nos domaines d'action")}</Eyebrow><h2>{t("Créer ce qui vient")}<br/><span>{t("ensuite.")}</span></h2></div><Link className="button button-outline" to="/expertises">Nos expertises <ArrowUpRight size={16}/></Link></div><div className="feature-grid"><FeatureCard number="01" icon={Layers3} title="Produits numériques" text="Des applications et plateformes pensées pour des usages concrets, fluides et durables."/><FeatureCard number="02" icon={Cpu} title="Intelligence artificielle" text="Des expériences intelligentes qui rendent les outils et les connaissances plus accessibles."/><FeatureCard number="03" icon={Globe2} title="Écosystèmes connectés" text="Des solutions qui facilitent les interactions, les échanges et les services numériques."/></div></div></section>
    <section className="project-section section" id="pal-messenger"><div className="container project-panel"><div className="project-copy"><Eyebrow>03 — Un projet de notre écosystème</Eyebrow><div className="project-brand"><img className="pal-app-icon" src="/images/pal-messenger-icon.png" alt="Icône de Pal Messenger"/><div className="pal-app-title"><span>Pal Messenger</span><small>Android · Application de communication</small><small className="apk-size">Taille de l’APK : {apkSize}</small></div></div><h2>La communication,<br/><span>plus proche.</span></h2><p>Pal Messenger est un projet de l'écosystème OpenAll : une application Android dédiée aux échanges et à la communication au quotidien.</p><div className="project-actions"><a className="button" href="/api/download"><Download size={17}/> Télécharger l'APK</a><span className="platform-note"><Smartphone size={16}/> Android · APK</span></div><small>Version 1.0 · Téléchargement depuis la release officielle de Pal.</small></div><div className="phone-stage"><div className="phone-orbit phone-orbit-a"/><div className="phone-orbit phone-orbit-b"/><div className="phone"><div className="phone-notch"/><div className="phone-status"><span>9:41</span><span>●●● ▰</span></div><div className="phone-heading"><img className="phone-avatar-image" src="/images/pal-messenger-icon.png" alt=""/><div><b>Pal Messenger</b><small>En ligne</small></div><span className="phone-menu">•••</span></div><div className="chat-date">AUJOURD'HUI</div><div className="chat-bubble incoming">Salut ! Tu es disponible ?</div><div className="chat-bubble outgoing">Oui, je suis là. Quoi de neuf ?</div><div className="chat-bubble incoming">Je voulais te partager une idée ✨</div><div className="chat-compose"><span>Écrire un message…</span><i>↑</i></div></div><div className="phone-caption"><span className="status-pulse"/> Un projet OpenAll</div></div></div></section>
    <section className="project-section section" id="sora-chat"><div className="container project-panel"><div className="project-copy"><Eyebrow>04 — Intelligence artificielle</Eyebrow><div className="project-brand"><img className="pal-app-icon" src="/images/sora-chat-icon.png" alt="Icône de Sora Chat"/><div className="pal-app-title"><span>Sora Chat</span><small>Android · Assistant d'intelligence artificielle</small><small className="apk-size">Taille de l’APK : {soraApkSize}</small></div></div><h2>Vos idées,<br/><span>en conversation.</span></h2><p>Sora Chat est une application Android indépendante dédiée aux conversations avec l'intelligence artificielle, avec la possibilité de partager des images et des documents.</p><div className="project-actions"><a className="button" href="/api/sora-download"><Download size={17}/> Télécharger Sora Chat</a><span className="platform-note"><Smartphone size={16}/> Android · APK</span></div><small>Version 1.0.0 · Application indépendante de Pal Messenger.</small></div><div className="project-card-graphic"><div className="project-glow"/><img className="project-app-icon-large" src="/images/sora-chat-icon.png" alt="Icône de Sora Chat"/><span>SORA CHAT</span><small>Intelligence artificielle · OpenAll</small></div></div></section>
    <section className="manifesto section container"><div className="manifesto-mark"><img src="/icons/openall-512.png" alt=""/></div><Eyebrow>{t("Notre conviction")}</Eyebrow><h2>{t("La technologie devrait")}<br/><span>{t("ouvrir des portes.")}</span></h2><p>Nous construisons avec curiosité, exigence et une idée simple : les meilleures innovations sont celles qui créent de nouvelles possibilités pour tous.</p><Link className="button button-outline" to="/a-propos">Notre vision <ArrowUpRight size={16}/></Link></section>
    <section className="cta-band"><div className="container cta-inner"><div><Eyebrow>{t("Construisons la suite")}</Eyebrow><h2>{t("Une idée en tête ?")}<br/><span>{t("Parlons-en.")}</span></h2></div><Link className="button" to="/contact">{t("Contacter OpenAll")} <ArrowUpRight size={17}/></Link></div></section>
  </main></Layout>;
}

function About({ user }) {
  const { t } = useLanguage(); return <Layout user={user}><main><PageIntro eyebrow="Notre identité" title={<>Nous sommes OpenAll.<br/><span>Ouverts aux possibles.</span></>} copy="Une entreprise qui explore les possibilités du numérique et les transforme en expériences utiles, accessibles et bien pensées."/><section className="section container about-story"><div className="about-number">01 / NOTRE VISION</div><div><h2>Faire de la technologie<br/><span>une opportunité.</span></h2><p>OpenAll porte une vision tournée vers l'innovation et l'utilité. Nous voulons créer des produits numériques qui répondent à des besoins réels, simplifient les usages et donnent aux idées les moyens de devenir concrètes.</p><p>Notre démarche repose sur la curiosité, la qualité d'exécution et la volonté de construire des solutions qui peuvent évoluer avec leurs utilisateurs.</p></div></section><section className="section values-section"><div className="container"><Eyebrow>{t("Ce qui nous guide")}</Eyebrow><h2>Des principes qui<br/><span>orientent chaque projet.</span></h2><div className="values-grid"><FeatureCard number="01" icon={Lightbulb} title="Curiosité" text="Explorer, apprendre et rester ouverts aux nouvelles idées."/><FeatureCard number="02" icon={ShieldCheck} title="Exigence" text="Privilégier la fiabilité, la clarté et une expérience soignée."/><FeatureCard number="03" icon={Users} title="Utilité" text="Mettre les besoins des personnes au centre de la conception."/></div></div></section></main></Layout>; }

function Users({ size=22 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>; }

function Expertise({ user }) {
  const { t } = useLanguage(); return <Layout user={user}><main><PageIntro eyebrow="Nos expertises" title={<>Des idées solides.<br/><span>Des solutions utiles.</span></>} copy="Nous réunissons conception produit, développement logiciel et technologies intelligentes pour faire émerger des expériences numériques cohérentes."/><section className="section container expertise-detail"><div className="expertise-row"><span>01</span><Layers3/><div><h2>Produits & plateformes numériques</h2><p>Concevoir et développer des applications et des services numériques qui simplifient les parcours et répondent à des usages précis.</p></div><span className="row-tag">Conception · Développement</span></div><div className="expertise-row"><span>02</span><Cpu/><div><h2>Intelligence artificielle</h2><p>Intégrer des expériences conversationnelles et des outils intelligents pour rendre l'information plus accessible et les interactions plus naturelles.</p></div><span className="row-tag">IA · Expériences</span></div><div className="expertise-row"><span>03</span><Globe2/><div><h2>Solutions connectées</h2><p>Créer des écosystèmes de services capables de communiquer entre eux et d'accompagner les usages sur plusieurs supports.</p></div><span className="row-tag">Services · Intégration</span></div></section><section className="section container expertise-note"><div className="note-icon"><Rocket/></div><div><Eyebrow>{t("Notre approche")}</Eyebrow><h2>De la première idée<br/><span>à l'expérience réelle.</span></h2><p>Chaque projet commence par un besoin. Nous cherchons la bonne approche, construisons avec méthode et faisons évoluer les solutions à partir des usages.</p></div></section></main></Layout>; }

function Projects({ user }) {
  const { t } = useLanguage(); const apkSize = useApkSize(); const soraApkSize = useSoraApkSize(); return <Layout user={user}><main><PageIntro eyebrow="Notre écosystème" title={<>Des projets qui<br/><span>prennent vie.</span></>} copy="Découvrez les initiatives numériques développées au sein de l'écosystème OpenAll."/><section className="section container projects-list"><article className="project-card"><div className="project-card-top"><span>PRODUIT · COMMUNICATION</span><span>01 / 01</span></div><div className="project-card-main"><div><div className="project-brand"><img className="pal-app-icon" src="/images/pal-messenger-icon.png" alt="Icône de Pal Messenger"/><div className="pal-app-title"><span>Pal Messenger</span><small>Android · Application de communication</small><small className="apk-size">Taille de l'APK : {apkSize}</small></div></div><h2>Rester connecté,<br/><span>simplement.</span></h2><p>Pal Messenger est une application Android de communication conçue pour faciliter les échanges entre personnes.</p><a className="button" href="/api/download"><Download size={17}/> Télécharger pour Android</a></div><div className="project-card-graphic"><div className="project-glow"/><img className="project-app-icon-large" src="/images/pal-messenger-icon.png" alt="Icône de Pal Messenger"/><span>PAL MESSENGER</span><small>Un projet de l'écosystème OpenAll</small></div></div></article><article className="project-card"><div className="project-card-top"><span>PRODUIT · INTELLIGENCE ARTIFICIELLE</span><span>02 / 02</span></div><div className="project-card-main"><div><div className="project-brand"><img className="pal-app-icon" src="/images/sora-chat-icon.png" alt="Icône de Sora Chat"/><div className="pal-app-title"><span>Sora Chat</span><small>Android · Application d'intelligence artificielle</small><small className="apk-size">Taille de l'APK : {soraApkSize}</small></div></div><h2>Donner vie<br/><span>aux idées.</span></h2><p>Sora Chat est une application indépendante de conversation avec l'intelligence artificielle, conçue pour échanger et travailler avec des images et des documents.</p><a className="button" href="/api/sora-download"><Download size={17}/> Télécharger Sora Chat</a></div><div className="project-card-graphic"><div className="project-glow"/><img className="project-app-icon-large" src="/images/sora-chat-icon.png" alt="Icône de Sora Chat"/><span>SORA CHAT</span><small>Un projet de l'écosystème OpenAll</small></div></div></article></section></main></Layout>; }

function Contact({ user }) {
  const { t } = useLanguage(); const [sent,setSent]=useState(false); const [form,setForm]=useState({name:"",email:"",subject:"",message:""}); const submit=e=>{e.preventDefault(); const body=`Nom : ${form.name}\nE-mail : ${form.email}\n\n${form.message}`; const href=`mailto:${contactEmail}?subject=${encodeURIComponent(form.subject || "Prise de contact — OpenAll")}&body=${encodeURIComponent(body)}`; if (!contactEmail) { setSent("L'adresse de contact n'est pas encore configurée. Vous pouvez renseigner VITE_CONTACT_EMAIL dans le fichier .env."); return; } window.location.href=href; setSent("Votre application e-mail va s'ouvrir pour envoyer votre message."); }; return <Layout user={user}><main><PageIntro eyebrow="Contact" title={<>Donnons vie à<br/><span>vos idées.</span></>} copy="Une question, une proposition ou une envie de collaboration ? Écrivez-nous."/><section className="section container contact-layout"><div className="contact-aside"><div className="contact-icon"><Mail/></div><h2>Entrons en<br/><span>conversation.</span></h2><p>Pour toute demande, utilisez le formulaire. Votre application e-mail préparera le message à envoyer.</p>{contactEmail && <a className="contact-email" href={`mailto:${contactEmail}`}>{contactEmail}<ArrowUpRight size={16}/></a>}<div className="contact-aside-bottom"><Globe2 size={18}/> OpenAll · Ouverts aux possibilités</div></div><form className="contact-form" onSubmit={submit}><label>{t("Votre nom")}<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Nom complet"/></label><label>{t("Votre e-mail")}<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="vous@exemple.com"/></label><label>{t("Sujet")}<input value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="Comment pouvons-nous vous aider ?"/></label><label>{t("Votre message")}<textarea required rows="5" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Parlez-nous de votre projet…"/></label><button className="button" type="submit">{t("Préparer le message")} <ArrowUpRight size={17}/></button>{sent && <p className="form-feedback">{sent}</p>}</form></section></main></Layout>; }

function AuthPage({ mode, user }) { const { t } = useLanguage(); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [name,setName]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const navigate=useNavigate(); const isRegister=mode==="register"; useEffect(()=>{if(user) navigate("/assistant",{replace:true});},[user,navigate]); const run=async fn=>{setError("");setBusy(true);try{await fn();navigate("/assistant");}catch(e){setError(e.message || t("Une erreur est survenue."));}finally{setBusy(false);}}; if(!firebaseConfigured) return <main className="auth-page"><div className="auth-card"><Brand/><h1>{t("Configuration requise")}</h1><p>{t("La configuration Firebase Web n'est pas encore renseignée. Ajoutez les variables VITE_FIREBASE_* dans le fichier .env.")}</p><Link className="button" to="/">{t("Retour à l'accueil")}</Link></div></main>; return <main className="auth-page"><div className="auth-card"><Brand/><Eyebrow>Espace OpenAll</Eyebrow><h1>{isRegister?t("Créer un compte.") : t("Heureux de vous revoir.")}</h1><p>{isRegister?t("Rejoignez votre espace personnel pour utiliser l'Assistant d'OpenAll.") : t("Connectez-vous pour accéder à l'Assistant d'OpenAll.")}</p><form onSubmit={e=>{e.preventDefault();run(async()=>{if(isRegister){const credential=await createUserWithEmailAndPassword(auth,email,password);if(name.trim()) await updateProfile(credential.user,{displayName:name.trim()});}else await signInWithEmailAndPassword(auth,email,password);});}}>{isRegister&&<label>{t("Nom affiché")}<input value={name} onChange={e=>setName(e.target.value)} placeholder="Votre nom" required/></label>}<label>{t("Adresse e-mail")}<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="vous@exemple.com" required/></label><label>{t("Mot de passe")}<input type="password" autoComplete={isRegister?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Au moins 6 caractères" minLength="6" required/></label><button className="button auth-submit" disabled={busy}>{busy?t("Patientez…"):isRegister?t("Créer mon compte"):t("Se connecter")}<ArrowRight size={17}/></button></form>{error&&<p className="error-message"><AlertCircle size={16}/>{error}</p>}<p className="auth-switch">{isRegister?t("Déjà un compte ?"):t("Pas encore de compte ?")} <Link to={isRegister?"/connexion":"/inscription"}>{isRegister?t("Se connecter"):t("Créer un compte")}</Link></p><small className="auth-legal"><LockKeyhole size={13}/> {t("Connexion sécurisée avec Firebase Authentication.")}</small></div></main>; }

function Assistant({ user }) {
  const { t } = useLanguage();
  const [history,setHistory]=useState([]); const [active,setActive]=useState(null); const [messages,setMessages]=useState([]); const [input,setInput]=useState(""); const [loading,setLoading]=useState(false); const [status,setStatus]=useState(""); const [error,setError]=useState(""); const [memories,setMemories]=useState([]); const [showMemory,setShowMemory]=useState(false); const [newMemory,setNewMemory]=useState({key:"",value:"",type:"fact"}); const [collapsed,setCollapsed]=useState(false); const [sidebarOpen,setSidebarOpen]=useState(false); const bottom=useRef(null); const tokenRef=useRef(null);
  const refreshToken=async()=>{if(!auth?.currentUser)throw new Error(t("Session expirée. Reconnectez-vous."));const token=await auth.currentUser.getIdToken();tokenRef.current=token;return token;};
  const loadHistory=async()=>{const token=await refreshToken();const data=await apiRequest("/api/history",token);setHistory(Array.isArray(data.conversations)?data.conversations:[]);};
  useEffect(()=>{loadHistory().catch(e=>setError(e.message));},[]);
  useEffect(()=>{bottom.current?.scrollIntoView({behavior:"smooth"});},[messages,loading]);
  const chooseConversation=item=>{setActive(item.id);setMessages((item.messages||[]).map(m=>({role:m.type==="user"?"user":"assistant",content:m.text||""})));setError("");};
  const createConversation=async()=>{setError("");try{const token=await refreshToken();const data=await apiRequest("/api/conversations",token,{method:"POST"});const item={id:data.convId,title:t("Nouvelle conversation"),messages:[],date:Date.now()};setHistory(prev=>[item,...prev]);setActive(item.id);setMessages([]);}catch(e){setError(e.message);}};
  const send=async e=>{e?.preventDefault();const text=input.trim();if(!text||loading)return;setInput("");setError("");setLoading(true);setStatus(t("Réflexion en cours…"));let convId=active;try{const token=await refreshToken();if(!convId){const created=await apiRequest("/api/conversations",token,{method:"POST"});convId=created.convId;setActive(convId);}setMessages(prev=>[...prev,{role:"user",content:text},{role:"assistant",content:""}]);await streamAssistant({token,convId,message:text,onStatus:setStatus,onText:chunk=>setMessages(prev=>{const copy=[...prev];const last=copy[copy.length-1];copy[copy.length-1]={...last,content:last.content+chunk};return copy;})});await loadHistory();}catch(e){setError(e.message);setMessages(prev=>prev.map((m,i)=>i===prev.length-1&&m.role==="assistant"&&!m.content?{...m,content:t("Je n'ai pas pu terminer cette réponse.")}:m));}finally{setLoading(false);setStatus("");}};
  const deleteHistory=async()=>{if(!window.confirm(t("Supprimer toutes vos conversations ? Cette action est définitive.")))return;try{const token=await refreshToken();await apiRequest("/api/deleteAll",token,{method:"POST"});setHistory([]);setActive(null);setMessages([]);}catch(e){setError(e.message);}};
  const loadMemories=async()=>{try{const token=await refreshToken();const data=await apiRequest("/api/memory",token);setMemories(data.memories||[]);setShowMemory(true);}catch(e){setError(e.message);}};
  const saveMemory=async e=>{e.preventDefault();try{const token=await refreshToken();await apiRequest("/api/memory",token,{method:"POST",body:JSON.stringify(newMemory)});setNewMemory({key:"",value:"",type:"fact"});const data=await apiRequest("/api/memory",token);setMemories(data.memories||[]);}catch(e){setError(e.message);}};
  const removeMemory=async id=>{try{const token=await refreshToken();await apiRequest("/api/memory",token,{method:"DELETE",body:JSON.stringify({id})});setMemories(prev=>prev.filter(m=>m.id!==id));}catch(e){setError(e.message);}};
  const sendRating=async rating=>{try{const token=await refreshToken();await apiRequest("/api/feedback",token,{method:"POST",body:JSON.stringify({type:"rating",rating})});setStatus(t("Merci pour votre retour."));}catch(e){setError(e.message);}};
  const title=history.find(h=>h.id===active)?.title||t("Assistant d'OpenAll");
  return <main className="workspace"><aside className={`workspace-sidebar ${collapsed?"sidebar-collapsed":""} ${sidebarOpen?"sidebar-open":""}`}><div className="workspace-brand"><Brand compact/><button onClick={()=>setCollapsed(v=>!v)} aria-label={t("Réduire le panneau")}>{collapsed?<PanelLeftOpen/>:<PanelLeftClose/>}</button></div><button className="new-chat" onClick={createConversation}><Plus size={17}/><span>{t("Nouvelle conversation")}</span></button><div className="sidebar-label">{t("RÉCENT")}</div><div className="history-list">{history.map(item=><button key={item.id} className={active===item.id?"history-item active":"history-item"} onClick={()=>chooseConversation(item)}><MessageSquare size={16}/><span>{item.title||t("Nouvelle conversation")}</span></button>)}</div><div className="sidebar-bottom"><button onClick={loadMemories}><Brain size={17}/><span>{t("Ma mémoire")}</span></button><Link to="/" className="back-site"><Globe2 size={17}/><span>{t("Site OpenAll")}</span></Link><div className="workspace-user"><div className="user-avatar">{(user.displayName||user.email||"O").slice(0,1).toUpperCase()}</div><div><b>{user.displayName||"Mon compte"}</b><small>{user.email}</small></div><button onClick={()=>signOut(auth)} aria-label={t("Déconnexion")}><LogOut size={16}/></button></div></div></aside>
    <button className="sidebar-overlay" onClick={()=>setSidebarOpen(false)} aria-label={t("Fermer le menu")}/><section className="chat-area"><header className="chat-header"><div><button className="mobile-sidebar-toggle" onClick={()=>setSidebarOpen(true)} aria-label={t("Ouvrir le menu")}><Menu size={20}/></button><span className="assistant-status"/><div><b>{title}</b><small>{t("Assistant d'OpenAll")}</small></div></div><div className="chat-header-actions"><LanguageSelect/><button className="chat-memory-button" onClick={loadMemories}><Brain size={16}/> Mémoire</button></div></header>
      <div className="chat-scroll">{messages.length===0?<div className="chat-welcome"><div className="chat-logo"><img src="/icons/openall-192.png" alt=""/></div><Eyebrow>{t("Assistant d'OpenAll")}</Eyebrow><h1>{t("Que souhaitez-vous")}<br/><span>{t("découvrir aujourd'hui ?")}</span></h1><p>{t("Je peux vous renseigner sur OpenAll, ses activités, ses projets et ses services.")}</p><div className="suggestion-grid"><button onClick={()=>setInput("Présente-moi OpenAll et sa vision.")}>{t("Présente-moi OpenAll")} <ArrowUpRight size={15}/></button><button onClick={()=>setInput("Quels sont les projets d'OpenAll ?")}>{t("Les projets d'OpenAll")} <ArrowUpRight size={15}/></button><button onClick={()=>setInput("Quelles sont les expertises d'OpenAll ?")}>{t("Nos expertises")} <ArrowUpRight size={15}/></button></div></div>:<div className="message-list">{messages.map((m,i)=><div key={i} className={`message-row ${m.role}`}><div className="message-avatar">{m.role==="assistant"?<img src="/icons/openall-192.png" alt=""/>:(user.displayName||"U").slice(0,1).toUpperCase()}</div><div className="message-content"><b>{m.role==="assistant"?"Assistant d'OpenAll":"Vous"}</b> {m.role === "assistant" ? <MessageBody content={m.content || (loading && i === messages.length - 1 ? status : "")} /> : <p className="user-message-text">{m.content}</p>}{m.role==="assistant"&&m.content&&i===messages.length-1&&<div className="message-tools"><button onClick={()=>sendRating("up")} aria-label="Réponse utile"><ThumbsUp size={15}/></button><button onClick={()=>sendRating("down")} aria-label="Réponse non utile"><ThumbsDown size={15}/></button></div>}</div></div>)}</div>}<div ref={bottom}/></div>
      {error&&<div className="chat-error"><AlertCircle size={16}/>{error}<button onClick={()=>setError("")}><X size={15}/></button></div>}
      <form className="chat-composer" onSubmit={send}><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} placeholder={t("Écrivez votre message à l'Assistant d'OpenAll…")} rows="1"/><button className="send-button" disabled={!input.trim()||loading} aria-label="Envoyer"><Send size={18}/></button><small>Entrée pour envoyer · Maj + Entrée pour une nouvelle ligne</small></form>
    </section>
    {showMemory&&<div className="modal-backdrop" onClick={()=>setShowMemory(false)}><section className="memory-modal" onClick={e=>e.stopPropagation()}><header><div><Eyebrow>{t("Personnalisation")}</Eyebrow><h2>{t("Ma mémoire")}</h2></div><button onClick={()=>setShowMemory(false)}><X/></button></header><p className="memory-description">{t("Consultez et gérez les informations que l'assistant peut utiliser pour personnaliser ses réponses.")}</p><form className="memory-form" onSubmit={saveMemory}><input value={newMemory.key} onChange={e=>setNewMemory({...newMemory,key:e.target.value})} placeholder={t("Clé (ex. preference)")} required minLength="2" maxLength="50"/><input value={newMemory.value} onChange={e=>setNewMemory({...newMemory,value:e.target.value})} placeholder={t("Valeur à mémoriser")} required maxLength="500"/><select value={newMemory.type} onChange={e=>setNewMemory({...newMemory,type:e.target.value})}><option value="fact">{t("Fait")}</option><option value="preference">{t("Préférence")}</option><option value="identity">{t("Identité")}</option></select><button className="button"><Plus size={16}/> {t("Ajouter")}</button></form><div className="memory-list">{memories.map(m=><div className="memory-item" key={m.id}><div><b>{m.key}</b><p>{m.value}</p><small>{m.type}</small></div><button onClick={()=>removeMemory(m.id)} aria-label="Supprimer"><Trash2 size={16}/></button></div>)}{memories.length===0&&<p className="empty-state">{t("Aucune mémoire enregistrée pour le moment.")}</p>}</div></section></div>}
  </main>;
}

function NotFound({user}) { const { t } = useLanguage(); return <Layout user={user}><main className="not-found container"><span>404</span><h1>{t("Cette page est introuvable.")}</h1><p>{t("Le lien que vous avez suivi n'existe pas ou a été déplacé.")}</p><Link className="button" to="/">{t("Retour à l'accueil")} <ArrowRight size={17}/></Link></main></Layout>; }

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [language, setLanguage] = useState(getInitialLanguage);
  const t = key => translate(language, key);

  useEffect(() => {
    localStorage.setItem("openall-language", language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    return onAuthStateChanged(auth, account => {
      setUser(account);
      setAuthReady(true);
    });
  }, []);

  const location = useLocation();
  useEffect(() => {
    if (location.hash) {
      setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: "smooth" }), 100);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location.pathname, location.hash]);

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>
    {!authReady ? <div className="app-loading"><div className="loading-mark"><img src="/icons/openall-192.png" alt=""/></div><span>OpenAll</span></div> :
      <Routes>
        <Route path="/" element={<Home user={user}/>}/>
        <Route path="/a-propos" element={<About user={user}/>}/>
        <Route path="/expertises" element={<Expertise user={user}/>}/>
        <Route path="/projets" element={<Projects user={user}/>}/>
        <Route path="/contact" element={<Contact user={user}/>}/>
        <Route path="/connexion" element={<AuthPage mode="login" user={user}/>}/>
        <Route path="/inscription" element={<AuthPage mode="register" user={user}/>}/>
        <Route path="/assistant" element={user ? <Assistant user={user}/> : <AuthPage mode="login" user={user}/>}/>
        <Route path="*" element={<NotFound user={user}/>}/>
      </Routes>}
  </LanguageContext.Provider>;
}
