import { useMemo, useState } from "react";
import { ArrowDown, ArrowUpRight, Clock3,  } from "lucide-react";
import { useCaseWorkspace } from "./hooks/useCaseWorkspace";
import { CaseArchive } from "./features/archive/CaseArchive";
import { TimelinePanel } from "./features/investigation/TimelinePanel";
import { EvidencePanel } from "./features/investigation/EvidencePanel";
import { AnalysisWorkspace } from "./features/analysis/AnalysisWorkspace";



function App(){
 const {cases,selected,setSelected,detail,analysis,loading,online}=useCaseWorkspace();
 const [query,setQuery]=useState(""),[filter,setFilter]=useState("ALL"),[eventFilter,setEventFilter]=useState("ALL"),[eventQuery,setEventQuery]=useState("");
 const active=cases.find(c=>c.id===selected)||cases[0];
 const filtered=useMemo(()=>cases.filter(c=>(filter==="ALL"||c.status===filter)&&[c.id,c.title,c.category,c.summary].join(" ").toLowerCase().includes(query.toLowerCase())),[cases,filter,query]);
 const events=detail?.events||[];
 return <main className="paper">
  <div className="breaking-bar"><span>O/O — INCIDENT INTELLIGENCE</span><span>FIELD REPORTS / VOL. 001</span><span><i className={online?"live":"offline"}/>{online?"LIVE ARCHIVE":"LOCAL ARCHIVE"}</span></div>
  <header className="masthead"><a className="wordmark" href="#top">OUT<span>OF</span>ORDER<sup>®</sup></a><div className="masthead-meta"><span>AN INDEPENDENT RECORD OF SYSTEM FAILURE</span><span>EST. MMXXVI / VORNEX LABS</span></div><a className="masthead-link" href="#archive">THE ARCHIVE <ArrowUpRight size={15}/></a></header>
  <section className="front-page" id="top"><div className="front-kicker"><span>THE INCIDENT REGISTER</span><span>ISSUE 001 · NOVEMBER 2026</span><span>INDEPENDENT INVESTIGATION</span></div>
   <div className="hero-grid"><div className="hero-copy"><div className="overline"><i/> WHEN SYSTEMS FAIL, THE RECORD REMAINS</div><h1>EVERY FAILURE<br/>LEAVES A <em>TRACE.</em></h1><p className="hero-deck">The truth is rarely in one log, one service, or one explanation. We bring the fragments together — and follow the evidence.</p><a className="scroll-cue" href="#archive">SCROLL TO INVESTIGATE <ArrowDown size={16}/></a></div>
   <div className="hero-art"><div className="redaction redaction-one"/><div className="redaction redaction-two"/><div className="dossier-card"><div className="dossier-top"><span>CONFIDENTIAL / INTERNAL</span><span>O/O—001</span></div><div className="dossier-number">CASE<br/><b>FILE</b><strong>№ 0248</strong></div><div className="dossier-rule"/><div className="dossier-grid"><span>SUBJECT</span><b>PAYMENT INTEGRITY</b><span>STATUS</span><b>UNDER REVIEW</b><span>PRIORITY</span><b className="red-text">CRITICAL</b></div><div className="dossier-stamp">EVIDENCE<br/>FIRST</div><div className="dossier-bottom">DO NOT ASSUME. VERIFY.</div></div><div className="hero-caption">FIG. 01 — RECONSTRUCTED FROM DISCONNECTED SIGNALS</div></div></div>
   <div className="front-bottom"><span>NO. 001</span><span>ANALYSIS WITHOUT ASSUMPTION</span><span>SCROLL TO OPEN THE RECORD ↓</span></div>
  </section>
  <section className="manifesto"><div className="manifesto-label">01 / THE PRINCIPLE</div><div className="manifesto-content"><p className="manifesto-quote">A symptom is not a cause.<br/><em>A log line is not a story.</em></p><p className="manifesto-note">OUT OF ORDER is an investigation workspace for incidents that refuse to explain themselves. It connects evidence, reconstructs sequences, and makes every conclusion answerable to its source.</p></div></section>
  <CaseArchive cases={filtered} selected={selected} onSelect={setSelected} query={query} onQueryChange={setQuery} filter={filter} onFilterChange={setFilter}/>
  <section className="case-study" id="investigation"><div className="section-topline"><span>03 / ACTIVE INVESTIGATION</span><span>SELECTED DOSSIER ↘</span></div><div className="case-study-head"><div><div className="case-ref">{active.id} <span>/{active.category}</span></div><h2>{active.title}<sup>†</sup></h2><p>{active.summary}</p></div><div className="case-seal"><span>CASE</span><b>{active.id.slice(-4)}</b><span>{active.severity} PRIORITY</span></div></div>
   <div className="case-facts"><div><small>FIRST DETECTED</small><b><Clock3 size={14}/>{active.time}</b></div><div><small>ESTIMATED IMPACT</small><b>{active.impact}</b></div><div><small>LINKED SIGNALS</small><b>{active.signals} RECORDS</b></div><div><small>CASE STATUS</small><b className="red-text">{active.status}</b></div></div>
   <div className="investigation-grid"><TimelinePanel events={events} loading={loading} query={eventQuery} onQueryChange={setEventQuery} filter={eventFilter} onFilterChange={setEventFilter}/><EvidencePanel evidence={detail?.evidence||[]} loading={loading}/></div>
   <AnalysisWorkspace analysis={analysis}/>
   <div className="caution-note"><b>† INVESTIGATIVE CAUTION</b><span>Findings are provisional and limited to the evidence currently indexed. Correlation does not establish causation. Every conclusion remains subject to review.</span></div>
  </section>
  <section className="closing"><div className="closing-mark">O/O</div><p>THE RECORD IS NEVER<br/>THE WHOLE STORY.</p><span>IT IS WHERE THE INVESTIGATION STARTS.</span></section><footer className="site-footer"><span>OUT OF ORDER® / INCIDENT INTELLIGENCE</span><span>BUILT WITH VORNEX</span><span>EDITION 001 — 2026</span></footer>
 </main>
}
export default App;
