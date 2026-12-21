import { useEffect, useState } from "react";
import { BookOpen, Castle, ChevronRight, House, Map, ScrollText, Shield, Swords, Users, LogOut, Plus, Menu } from "lucide-react";
import { isSupabaseConfigured, supabase } from "./supabase";

type Section = "home" | "players" | "armies" | "map" | "rules" | "battles";
type Rule = { id: string; title: string; category: string; body: string };

const nav: { id: Section; label: string; Icon: typeof House }[] = [
  { id: "home", label: "Home", Icon: House },
  { id: "players", label: "Spelers", Icon: Users },
  { id: "armies", label: "Legers", Icon: Shield },
  { id: "map", label: "Kaart", Icon: Map },
  { id: "rules", label: "Regels", Icon: ScrollText },
];

const initialRules: Rule[] = [
  { id: "r1", title: "Algemene campagneafspraken", category: "Algemeen", body: "Leg hier de algemene afspraken van de campagne vast." },
  { id: "r2", title: "Terreintypes & eigenschappen", category: "Kaart", body: "Woestijn, moeras, bos, grasland, bergen en strand. Eigenschappen worden per campagne ingesteld." },
  { id: "r3", title: "Grondstoffen & economie", category: "Economie", body: "Leg hier grondstoffen, opbrengsten en handelsafspraken vast." },
  { id: "r4", title: "Gebouwen & constructies", category: "Bouwen", body: "Leg hier bouwmogelijkheden, kosten en effecten vast." },
  { id: "r5", title: "Army Composition", category: "Legers", body: "Leg hier legeropbouw en puntenlimieten vast." },
];

export default function App() {
  const [section, setSection] = useState<Section>("home");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState<any>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [rules, setRules] = useState<Rule[]>(initialRules);
  const [editing, setEditing] = useState<Rule | null>(null);
  const [campaignName, setCampaignName] = useState("De Oude Wereld");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setAuthBusy(true); setAuthMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setAuthMessage(error ? error.message : "Ingelogd.");
    setAuthBusy(false);
  }

  async function signUp() {
    if (!supabase) return;
    setAuthBusy(true); setAuthMessage("");
    const { error } = await supabase.auth.signUp({ email, password });
    setAuthMessage(error ? error.message : "Account aangemaakt. Controleer je e-mail als bevestiging is ingeschakeld.");
    setAuthBusy(false);
  }

  async function signOut() { await supabase?.auth.signOut(); }

  function saveRule(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setRules(old => old.some(r => r.id === editing.id)
      ? old.map(r => r.id === editing.id ? editing : r)
      : [...old, { ...editing, id: crypto.randomUUID() }]);
    setEditing(null);
  }

  if (isSupabaseConfigured && !session) {
    return <main className="auth-shell"><section className="auth-card">
      <div className="crest">♜</div><p className="eyebrow">OLD WORLD CAMPAIGN MANAGER</p>
      <h1>Welkom terug</h1><p className="muted">Log in op jouw campagneaccount.</p>
      <form onSubmit={signIn}>
        <label>E-mailadres<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Wachtwoord<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        <button className="primary full" disabled={authBusy}>Inloggen</button>
      </form>
      <button className="text-button" onClick={signUp} disabled={authBusy}>Account aanmaken</button>
      {authMessage && <p className="notice">{authMessage}</p>}
    </section></main>;
  }

  return <div className="app">
    <header className="topbar">
      <div className="brand-mark">♜</div>
      <div><div className="eyebrow">OLD WORLD</div><strong>Campaign Manager</strong></div>
      {session && <button className="icon-button" aria-label="Uitloggen" onClick={signOut}><LogOut size={18}/></button>}
    </header>
    {!isSupabaseConfigured && <div className="setup-banner">Previewmodus · Koppel Supabase om accounts en gedeelde opslag te activeren.</div>}
    <main className="content">
      {section === "home" && <>
        <p className="eyebrow">JOUW CAMPAGNE</p><h1>Campaign Overview</h1>
        <label className="field-label">Actieve campagne</label>
        <div className="campaign-select"><Castle size={20}/><input value={campaignName} onChange={e => setCampaignName(e.target.value)} aria-label="Campagnenaam"/></div>
        <div className="stats"><div><Users/><b>5</b><span>Spelers gepland</span></div><div><Map/><b>—</b><span>Territoria</span></div><div><Swords/><b>—</b><span>Veldslagen</span></div></div>
        <h2>Campagneonderdelen</h2>
        <div className="menu-list">
          {nav.slice(1).map(({id,label,Icon}) => <button className="menu-card" key={id} onClick={() => setSection(id)}><Icon/><span>{label}</span><ChevronRight className="chevron"/></button>)}
          <button className="menu-card" onClick={() => setSection("battles")}><Swords/><span>Veldslagen & kronieken</span><ChevronRight className="chevron"/></button>
        </div>
      </>}
      {section === "players" && <><p className="eyebrow">DEELNEMERS</p><h1>Players & Profiles</h1><p className="muted">De campagne is ontworpen voor vijf spelers. Uitnodigingen en rollen worden gekoppeld zodra de database is ingesteld.</p>{["Speler 1","Speler 2","Speler 3","Speler 4","Speler 5"].map((p,i)=><div className="player-row" key={p}><div className="avatar">{i+1}</div><div><b>{p}</b><small>{i===0?"High Elf Realms":"Factie nog niet ingesteld"}</small></div></div>)}</>}
      {section === "armies" && <><p className="eyebrow">ARMY MANAGER</p><h1>Legerarchief</h1><p className="muted">Zeven onafhankelijke slots per speler en campagne.</p><div className="slot-list">{[500,750,1000,1250,1500,1750,2000].map(n=><div className="slot" key={n}><Shield size={18}/><b>{n} punten</b><span>Leeg</span></div>)}</div><div className="callout">Import van Old World Builder-lijsten (plakken, TXT en PDF) wordt in de volgende module aangesloten.</div></>}
      {section === "map" && <><p className="eyebrow">WERELDONTWERP</p><h1>Map Builder</h1><p className="muted">Een aanpasbaar hexagonengrid met een vrije wereldvorm.</p><div className="map-tools"><span>Raster</span><span>Terrein</span><span>Hexagon verwijderen</span><span>Territorium bewerken</span></div><div className="hex-preview">{Array.from({length:35},(_,i)=><button key={i} className={`hex h${i%6}`} aria-label={`Hexagon ${i+1}`}>⬡</button>)}</div><p className="muted tiny">Schetsweergave. Interactieve kaartopslag en terreinbewerking volgen na de databasekoppeling.</p><h2>Terreintypes</h2><div className="chips">{["Woestijn","Moeras","Bos","Grasland","Bergen","Strand"].map(t=><span key={t}>{t}</span>)}</div></>}
      {section === "rules" && <><p className="eyebrow">CAMPAGNEHANDBOEK</p><h1>Campaign Rules</h1><p className="muted">Regels zijn per campagne instelbaar. Dit is lokale previewdata totdat opslag is gekoppeld.</p><button className="primary" onClick={() => setEditing({id:"",title:"",category:"Algemeen",body:""})}><Plus size={17}/> Regel toevoegen</button><div className="rule-list">{rules.map(rule=><button className="rule-card" key={rule.id} onClick={() => setEditing(rule)}><small>{rule.category}</small><b>{rule.title}</b><span>{rule.body}</span><ChevronRight size={17}/></button>)}</div></>}
      {section === "battles" && <><p className="eyebrow">CAMPAIGN CHRONICLE</p><h1>Veldslagen & kronieken</h1><p className="muted">Hier komen uitslagen, scenario's, foto's en de gezamenlijke campagnegeschiedenis.</p><div className="empty-state"><BookOpen size={30}/><b>Nog geen gebeurtenissen</b><span>De chronicle groeit mee met jullie campagne.</span></div></>}
    </main>
    <nav className="bottom-nav">{nav.map(({id,label,Icon})=><button key={id} className={section===id?"active":""} onClick={()=>setSection(id)}><Icon size={20}/><span>{label}</span></button>)}</nav>
    {editing && <div className="modal-backdrop" onClick={() => setEditing(null)}><form className="edit-modal" onSubmit={saveRule} onClick={e => e.stopPropagation()}><div className="modal-head"><h2>{editing.id?"Regel bewerken":"Nieuwe regel"}</h2><button type="button" className="text-button" onClick={() => setEditing(null)}>Sluiten</button></div><label>Titel<input required value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})}/></label><label>Categorie<input value={editing.category} onChange={e=>setEditing({...editing,category:e.target.value})}/></label><label>Regel / beschrijving<textarea rows={5} value={editing.body} onChange={e=>setEditing({...editing,body:e.target.value})}/></label><button className="primary full">Opslaan (preview)</button></form></div>}
  </div>;
}
