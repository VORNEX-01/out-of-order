import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, AudioLines, ChevronRight, Crosshair, Download, FileSearch, Menu, Network, Search, ShieldAlert, X } from "lucide-react";
import { useCaseWorkspace } from "./hooks/useCaseWorkspace";
import { downloadCaseReport } from "./features/reports/exportReport";
import type { CaseItem, Evidence, IncidentEvent } from "./domain/types";

type ModalKind = "case" | "archive" | "method" | null;
const reveal={hidden:{opacity:0,y:28},show:{opacity:1,y:0,transition:{duration:.7,ease:[.22,1,.36,1] as const}}};
const stagger={show:{transition:{staggerChildren:.09}}};

function App(){
 const {cases,selected,setSelected,detail,analysis,loading,online}=useCaseWorkspace();
 const [modal,setModal]=useState<ModalKind>(null);
 const [archiveQuery,setArchiveQuery]=useState("");
 const [expandedEvidence,setExpandedEvidence]=useState<string|null>(null);
 const [mobileMenu,setMobileMenu]=useState(false);
 const active=cases.find(item=>item.id===selected)||cases[0];
 const allEvidence=detail?.evidence||[];
 const events=detail?.events||[];
 const filteredCases=useMemo(()=>cases.filter(item=>[item.id,item.title,item.category,item.summary].join(" ").toLowerCase().includes(archiveQuery.toLowerCase())),[cases,archiveQuery]);
 const totalSignals=cases.reduce((sum,item)=>sum+item.signals,0);
 useEffect(()=>{const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape"){setModal(null);setMobileMenu(false);}};window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey);},[]);
 useEffect(()=>{const nodes=document.querySelectorAll(".lead-grid,.numbers-band > div,.archive-heading,.case-register,.method-heading,.method-steps article,.method-disclaimer,.feature-grid,.closing-title");const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}}),{threshold:.12,rootMargin:"0px 0px -7% 0px"});nodes.forEach(node=>observer.observe(node));return()=>observer.disconnect();},[]);
 useEffect(()=>{document.body.style.overflow=modal?"hidden":"";return()=>{document.body.style.overflow="";};},[modal]);
 const chooseCase=(item:CaseItem)=>{setSelected(item.id);setModal("case");setExpandedEvidence(null);setMobileMenu(false);};
 const navTo=(id:string)=>{document.getElementById(id)?.scrollIntoView({behavior:"smooth"});setMobileMenu(false);};
 const formatTime=(value:string)=>new Date(value).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit",timeZone:"UTC"});
 return <main className="gazette">
  <div className="alert-strip"><span><i className={online?"pulse-dot":"pulse-dot offline"}/>{online?"FIELD DESK CONNECTED":"ARCHIVE / LOCAL EDITION"}</span><span>INDEPENDENT INCIDENT RECORDS <b>·</b> VOL. 01 — NO. 001</span><span className="strip-date">30 NOVEMBER 2026</span></div>
  <header className="masthead">
   <a className="masthead-brand" href="#top" onClick={e=>{e.preventDefault();navTo("top");}} aria-label="Out of Order home"><span className="brand-overline">A FORENSIC RECORD OF DIGITAL FAILURE</span><span className="brand-title">OUT OF <i>ORDER</i><sup>®</sup></span></a>
   <div className="masthead-center"><span>THE INCIDENT GAZETTE</span><span>INVESTIGATIVE RECORD&nbsp; / &nbsp;ISSUE 001</span></div>
   <nav className={"masthead-nav "+(mobileMenu?"is-open":"")}><button onClick={()=>navTo("dispatches")}>DISPATCHES</button><button onClick={()=>navTo("method")}>THE METHOD</button><button onClick={()=>setModal("archive")}>CASE INDEX <ArrowUpRight size={12}/></button></nav>
   <button className="mobile-menu" onClick={()=>setMobileMenu(v=>!v)} aria-label="Toggle navigation">{mobileMenu?<X/>:<Menu/>}</button>
  </header>

  <section className="front-page" id="top">
   <div className="edition-line"><span>THE DIGITAL INCIDENT JOURNAL</span><span>ISSUE 001 <b>—</b> SPECIAL INVESTIGATION</span><span>PRICELESS / EVIDENCE FIRST</span></div>
   <div className="hero-layout">
    <motion.div className="hero-editorial" initial="hidden" animate="show" variants={stagger}>
     <motion.div className="eyebrow-line" variants={reveal}><span className="red-rule"/> WHEN SYSTEMS BREAK, STORIES EMERGE</motion.div>
     <motion.h1 variants={reveal}>EVERY FAILURE<br/>LEAVES A <em>TRACE.</em></motion.h1>
     <motion.p className="hero-deck" variants={reveal}>A payment captured twice. An order that never arrived. A service that failed without leaving one clear answer. OUT OF ORDER brings the logs, events and transaction traces into one evidence-led investigation.</motion.p>
     <motion.div className="hero-actions" variants={reveal}><button className="button-red" onClick={()=>setModal("case")}>ENTER THE CASE FILE <ArrowUpRight size={15}/></button><button className="text-link" onClick={()=>navTo("method")}>HOW THE RECORD IS BUILT <ArrowDown size={14}/></button></motion.div>
     <motion.div className="hero-footnote" variants={reveal}><span>01 / INCIDENT INTELLIGENCE</span><span>A CASE RECORD, NOT A LIVE ALERT FEED.</span></motion.div>
    </motion.div>
    <motion.div className="hero-art" initial={{opacity:0,scale:.94,rotate:1.5}} animate={{opacity:1,scale:1,rotate:0}} transition={{duration:1.1,ease:[.22,1,.36,1]}}>
     <div className="art-topline"><span>EXHIBIT A — SIGNAL COLLISION</span><span>FIG. 001</span></div>
     <svg className="signal-illustration" viewBox="0 0 640 520" role="img" aria-label="Abstract forensic signal map showing connected incident traces">
      <defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#a9a9a9" strokeOpacity=".17" strokeWidth=".7"/></pattern><filter id="glow"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <rect width="640" height="520" fill="url(#grid)"/>
      <g fill="none" stroke="#8c9298" strokeWidth="1.2" strokeDasharray="3 7" opacity=".8"><path d="M74 112L228 194L365 90L526 190L447 366L249 414L105 320Z"/><path d="M74 112L249 414L365 90L447 366L228 194L526 190"/><path d="M105 320L526 190"/></g>
      <g fill="none" stroke="#b92b2d" strokeWidth="2.5"><path d="M74 112L228 194L365 90L526 190"/><path d="M228 194L249 414L447 366"/></g>
      <g fill="#101214" stroke="#c5c8ca" strokeWidth="1.4"><circle cx="74" cy="112" r="7"/><circle cx="105" cy="320" r="5"/><circle cx="249" cy="414" r="6"/><circle cx="447" cy="366" r="6"/><circle cx="526" cy="190" r="7"/></g>
      <g filter="url(#glow)"><circle cx="228" cy="194" r="14" fill="#b92b2d"/><circle cx="365" cy="90" r="11" fill="#b92b2d"/></g>
      <g fill="#d7d9da" fontFamily="monospace" fontSize="10" letterSpacing="1.2"><text x="54" y="91">REQ_09F2</text><text x="190" y="170">RETRY LOOP</text><text x="343" y="63">PAY_771A</text><text x="495" y="166">CAPTURE</text><text x="414" y="394">LEDGER</text><text x="215" y="444">ORDER DB</text><text x="72" y="345">EDGE 04</text></g>
      <g stroke="#c4c7c9" strokeWidth=".8" opacity=".5"><path d="M228 194V34M365 90V24M526 190H604M249 414V478"/></g>
      <g fill="#b92b2d" fontFamily="monospace" fontSize="9"><text x="238" y="29">T+00:04.82</text><text x="375" y="22">DUPLICATE KEY</text><text x="532" y="181">!</text></g>
      <circle cx="228" cy="194" r="29" fill="none" stroke="#b92b2d" strokeOpacity=".7"><animate attributeName="r" values="18;36;18" dur="3.6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".65;0;.65" dur="3.6s" repeatCount="indefinite"/></circle>
     </svg>
     <div className="art-coordinate"><span>TRACE / 04</span><span>THE MOMENT BEFORE THE DAMAGE</span></div>
     <div className="art-stamp">EVIDENCE<br/>OVER<br/>ASSUMPTION</div>
    </motion.div>
   </div>
   <div className="hero-bottom-rule"><span>SCROLL TO INVESTIGATE</span><span className="scroll-line"><i/></span><span>SCROLL / 001—006</span></div>
  </section>

  <div className="ticker" aria-label="Product principles"><div className="ticker-track">{Array.from({length:4},(_,i)=><span key={i}>TRACE THE INCIDENT <b>✳</b> TEST THE HYPOTHESIS <b>✳</b> KEEP THE SOURCE <b>✳</b> A LINK IS NOT A VERDICT <b>✳</b>&nbsp;</span>)}</div></div>

  <section className="lead-investigation section-wrap" id="dispatches">
   <div className="section-index"><span>01 / THE LEAD STORY</span><span>OPEN INVESTIGATION — {active?.id||"NO ACTIVE FILE"}</span></div>
   <div className="lead-grid">
    <div className="lead-copy">
     <div className="story-label"><i/> CASE FILE / {active?.severity||"—"} PRIORITY</div>
     <h2>{active?.title||"The record is still being assembled."}</h2>
     <p className="lead-summary">{active?.summary||"Select a case to inspect its evidence trail."}</p>
     <div className="lead-meta"><div><small>CASE REFERENCE</small><b>{active?.id||"—"}</b></div><div><small>REPORTED</small><b>{active?.date||"—"}</b></div><div><small>EXPOSURE / IMPACT</small><b>{active?.impact||"—"}</b></div></div>
     <button className="button-paper" onClick={()=>setModal("case")}>READ THE INVESTIGATION <ArrowUpRight size={15}/></button>
    </div>
    <div className="lead-evidence">
     <div className="evidence-paper-head"><span>THE EVIDENCE SHEET</span><span>NO. {active?.id?.split("-")[1]||"0000"}</span></div>
     <div className="evidence-paper-body">
      <div className="evidence-big-number">{String(allEvidence.length||active?.signals||0).padStart(2,"0")}</div>
      <div className="evidence-caption"><b>RECORDS IN THE FILE</b><span>Raw signals, event traces and source material. Each item retains its origin.</span></div>
      <div className="paper-separator"/>
      {(allEvidence.length?allEvidence.slice(0,3):[{reference:"TX_09F2",kind:"TRANSACTION",source:"PAYMENT GATEWAY",description:"A repeated transaction signature appears in the retry window."},{reference:"EV_77A1",kind:"EVENT",source:"ORDER SERVICE",description:"The order state diverges from the payment record."},{reference:"LG_11C0",kind:"LOG",source:"WORKER NODE",description:"An unexpected retry is recorded after timeout."}] as Evidence[]).map((item,index)=><div className="evidence-slip" key={item.id||item.reference}><span>0{index+1}</span><div><b>{item.reference}</b><small>{item.kind.toUpperCase()} / {item.source}</small><p>{item.description}</p></div><ArrowUpRight size={14}/></div>)}
      <div className="paper-foot"><span>ORIGIN PRESERVED</span><span>CHAIN OF CUSTODY / CONCEPT</span></div>
     </div>
     <div className="paper-shadow-note">NOTES FROM<br/>THE FIELD</div>
    </div>
   </div>
  </section>

  <section className="numbers-band">
   <div><span className="number-label">01 / CASES ON RECORD</span><strong>{String(cases.length).padStart(2,"0")}</strong><small>INCIDENT FILES</small></div>
   <div><span className="number-label">02 / SIGNALS INDEXED</span><strong>{String(totalSignals).padStart(3,"0")}</strong><small>ACROSS AVAILABLE CASES</small></div>
   <div><span className="number-label">03 / CURRENT RECORD</span><strong>{String(events.length).padStart(2,"0")}</strong><small>EVENTS IN SELECTED TIMELINE</small></div>
   <div className="numbers-note"><span>THE PRINCIPLE</span><p>We do not make the incident disappear. We make it understandable.</p></div>
  </section>

  <section className="archive-section section-wrap">
   <div className="section-index"><span>02 / THE CASE REGISTER</span><button className="inline-arrow" onClick={()=>setModal("archive")}>VIEW COMPLETE INDEX <ArrowUpRight size={13}/></button></div>
   <div className="archive-heading"><h2>OTHER STORIES.<br/><em>SAME QUESTIONS.</em></h2><p>Each case follows a failure across the systems involved. Inspect the original records, compare event times and examine the relationships that connect the evidence.</p></div>
   <div className="case-register">
    <div className="register-head"><span>REFERENCE / SUBJECT</span><span>CLASSIFICATION</span><span>SEVERITY</span><span>STATUS</span><span>OPEN FILE</span></div>
    {cases.slice(0,4).map((item,index)=><motion.button className={"register-row "+(item.id===active?.id?"selected":"")} key={item.id} onClick={()=>chooseCase(item)} initial={{opacity:0,x:-18}} whileInView={{opacity:1,x:0}} viewport={{once:true}} transition={{delay:index*.07}}>
     <span className="register-subject"><small>{item.id} / {item.date}</small><b>{item.title}</b></span><span className="register-class">{item.category}</span><span><i className={"severity-dot "+item.severity.toLowerCase()}/>{item.severity}</span><span className="register-status">{item.status}</span><span className="register-open"><ArrowUpRight size={17}/></span>
    </motion.button>)}
   </div>
   <div className="archive-foot"><span>THE REGISTER IS A WORKING RECORD — NOT A HALL OF FAME.</span><button onClick={()=>setModal("archive")}>SEARCH ALL FILES <Search size={14}/></button></div>
  </section>

  <section className="method-section" id="method">
   <div className="method-inner section-wrap">
    <div className="section-index light"><span>03 / THE INVESTIGATIVE METHOD</span><span>FROM NOISE TO NARRATIVE</span></div>
    <div className="method-heading"><span className="vertical-note">FIELD MANUAL / 001</span><h2>DON'T JUST<br/>FIND THE <em>ERROR.</em><br/>FIND THE CHAIN.</h2><p>A failure rarely lives in one service. OUT OF ORDER brings source records into a single case, reconstructs the event sequence and surfaces explainable links for an investigator to review.</p></div>
    <div className="method-steps">
     <article><span>01</span><div className="step-icon"><FileSearch/></div><div><h3>COLLECT THE FRAGMENTS</h3><p>Bring logs, events, transaction references and operational records into one case. Preserve the source and context of every item.</p></div><b>01—03</b></article>
     <article><span>02</span><div className="step-icon"><Network/></div><div><h3>CONNECT WHAT BELONGS</h3><p>Surface relationships through shared identifiers, source overlap and time proximity. Every suggested link carries an explanation.</p></div><b>04—06</b></article>
     <article><span>03</span><div className="step-icon"><Crosshair/></div><div><h3>CHALLENGE THE THEORY</h3><p>Build hypotheses. Attach supporting and contradicting evidence. Keep confidence visible, and uncertainty impossible to ignore.</p></div><b>07—09</b></article>
    </div>
    <div className="method-disclaimer"><ShieldAlert size={16}/><span>ANALYTICAL ASSISTANCE, NOT AUTOMATED VERDICT. Correlation is a lead. Human review remains essential.</span></div>
   </div>
  </section>

  <section className="feature-spread section-wrap">
   <div className="section-index"><span>04 / INSIDE THE RECORD</span><span>TOOLS FOR THE UNCOMFORTABLE QUESTIONS</span></div>
   <div className="feature-grid">
    <div className="feature-main"><div className="feature-kicker">THE SEQUENCE / 01</div><div className="timeline-visual"><span>14:32:08.102</span><i/><b>PAYMENT CAPTURED</b><span>14:32:08.418</span><i className="hot"/><b className="hot-text">RETRY ISSUED</b><span>14:32:09.004</span><i/><b>SECOND CAPTURE</b><span>14:32:11.730</span><i/><b>RECONCILIATION GAP</b></div><h3>THE INCIDENT,<br/><em>RECONSTRUCTED.</em></h3><p>Reconstruct event order across services. Search the sequence, isolate event types and inspect the moments where the story changes.</p><button className="feature-link" onClick={()=>setModal("case")}>INSPECT THE SEQUENCE <ArrowUpRight size={14}/></button></div>
    <div className="feature-side">
     <div className="feature-note"><div className="feature-kicker">THE HYPOTHESIS / 02</div><div className="hypothesis-quote">“A retry generated a new idempotency key.”</div><div className="confidence-line"><span>PRELIMINARY CONFIDENCE</span><b>{analysis?.findings.confidence??75}%</b></div><div className="confidence-track"><i style={{width:(analysis?.findings.confidence??75)+"%"}}/></div><p>Evidence-backed hypotheses. Supporting and contradicting signals stay visible, side by side.</p><button className="feature-link" onClick={()=>setModal("case")}>EXAMINE THE FINDING <ArrowUpRight size={14}/></button></div>
     <div className="feature-stamp"><AudioLines size={22}/><span>NO BLACK BOX<br/>WITHOUT A REASON.</span><b>TRACEABLE BY DESIGN</b></div>
    </div>
   </div>
  </section>

  <section className="closing-section">
   <div className="closing-top"><span>05 / WHEN THE NOISE SETTLES</span><span>THE RECORD REMAINS</span></div>
   <div className="closing-title"><span className="closing-index">OUT OF ORDER / INVESTIGATION DESK</span><h2>MAKE THE<br/><em>UNEXPLAINED,</em><br/>EXPLAINABLE.</h2><button className="button-red" onClick={()=>setModal("archive")}>EXPLORE THE CASE REGISTER <ArrowUpRight size={15}/></button></div>
   <div className="closing-bottom"><span>BUILT FOR INVESTIGATORS, ENGINEERS & THE CURIOUS.</span><span>FOLLOW THE EVIDENCE. NOT THE NOISE.</span></div>
  </section>

  <footer className="gazette-footer"><div className="footer-brand"><span>OUT OF <i>ORDER</i></span><small>INDEPENDENT INCIDENT INVESTIGATION</small></div><div className="footer-note">A RECORD OF THINGS THAT WENT WRONG.<br/>AND THE EVIDENCE LEFT BEHIND.</div><div className="footer-meta"><span>© 2026 VORNEX</span><span>INDEPENDENT INCIDENT INTELLIGENCE</span></div></footer>

  <AnimatePresence>{modal&&<motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={event=>{if(event.target===event.currentTarget)setModal(null);}}>
   <motion.section className={"editorial-modal "+(modal==="case"?"case-modal":"")} initial={{y:38,opacity:0,scale:.985}} animate={{y:0,opacity:1,scale:1}} exit={{y:22,opacity:0,scale:.985}} transition={{duration:.32,ease:[.22,1,.36,1]}} role="dialog" aria-modal="true" aria-label={modal==="case"?"Investigation dossier":modal==="archive"?"Case index":"Method notes"}>
    <div className="modal-masthead"><span>OUT OF ORDER / PRIVATE RECORDS OFFICE</span><button onClick={()=>setModal(null)} aria-label="Close dialog"><X size={20}/></button></div>
    {modal==="case"&&<div className="dossier-content">
     <div className="dossier-kicker"><span>CASE DOSSIER / {active?.id||"UNASSIGNED"}</span><span className="red-stamp">{active?.severity||"OPEN"} / {active?.status||"REVIEW"}</span></div>
     <h2>{active?.title||"Investigation record"}</h2><p className="dossier-summary">{active?.summary}</p>
     <div className="dossier-stats"><div><small>CASE REFERENCE</small><b>{active?.id}</b></div><div><small>IMPACT</small><b>{active?.impact}</b></div><div><small>EVIDENCE</small><b>{allEvidence.length}</b></div><div><small>EVENTS</small><b>{events.length}</b></div></div>
     <div className="dossier-columns">
      <div><div className="modal-section-head"><span>01 / RECONSTRUCTED SEQUENCE</span><small>{events.length} EVENTS</small></div>{loading?<p className="modal-empty">RECONSTRUCTING SOURCE EVENTS...</p>:events.length?events.map((event:IncidentEvent)=><div className="dossier-event" key={event.id}><time>{formatTime(event.occurred_at)}</time><i/><div><b>{event.title}</b><small>{event.service} / {event.event_type}</small><p>{event.detail}</p></div></div>):<p className="modal-empty">No event sequence is available for this record.</p>}</div>
      <div><div className="modal-section-head"><span>02 / EVIDENCE INDEX</span><small>{allEvidence.length} RECORDS</small></div>{allEvidence.length?allEvidence.map((item:Evidence,index:number)=><div className="dossier-evidence" key={item.id}><button onClick={()=>setExpandedEvidence(expandedEvidence===item.id?null:item.id)}><span>0{index+1}</span><b>{item.reference}</b><small>{item.kind.toUpperCase()} / {item.source}</small><ChevronRight size={14}/></button><p>{item.description}</p>{expandedEvidence===item.id&&<pre>{JSON.stringify(item.content||{},null,2)}</pre>}</div>):<p className="modal-empty">No source records are available.</p>}
       <div className="finding-box"><div className="modal-section-head"><span>03 / PRELIMINARY FINDING</span><small>{analysis?.findings.confidence_band||"PENDING"}</small></div><b>{analysis?.findings.root_cause_candidate||"No supported candidate yet."}</b><div className="finding-meter"><i style={{width:(analysis?.findings.confidence||0)+"%"}}/></div><span>{analysis?.findings.confidence??0}% CONFIDENCE — NOT CERTAINTY</span><p>{analysis?.findings.basis||"A finding requires linked evidence and analyst review."}</p></div>
      </div>
     </div>
     <div className="modal-footer-actions"><span>ILLUSTRATIVE MVP / ANALYST REVIEW REQUIRED</span><button onClick={()=>downloadCaseReport("md",active,detail,analysis)}><Download size={14}/> EXPORT RECORD</button><button className="modal-close-text" onClick={()=>setModal(null)}>CLOSE FILE <X size={13}/></button></div>
    </div>}
    {modal==="archive"&&<div className="archive-modal-content"><div className="dossier-kicker"><span>REGISTER / ALL AVAILABLE FILES</span><span>{cases.length} RECORDS</span></div><h2>The case index.</h2><label className="archive-search"><Search size={17}/><input autoFocus value={archiveQuery} onChange={event=>setArchiveQuery(event.target.value)} placeholder="Search reference, incident, category..."/></label><div className="archive-modal-list">{filteredCases.map(item=><button key={item.id} onClick={()=>chooseCase(item)}><span>{item.id}</span><b>{item.title}</b><small>{item.category} / {item.severity}</small><ArrowUpRight size={16}/></button>)}{!filteredCases.length&&<p className="modal-empty">NO MATCHING FILES IN THIS EDITION.</p>}</div></div>}
    {modal==="method"&&<div className="archive-modal-content"><div className="dossier-kicker"><span>FIELD MANUAL / 001</span><span>THE METHOD</span></div><h2>Evidence before explanation.</h2><p className="dossier-summary">OUT OF ORDER groups scattered incident artifacts into a reviewable investigation record. Relationships are suggested through explicit rules and every finding remains preliminary.</p><div className="method-modal-note">01 — INGEST SOURCE RECORDS<br/>02 — NORMALIZE IDENTIFIERS & TIME<br/>03 — CORRELATE WITH EXPLAINABLE RULES<br/>04 — REVIEW SUPPORTING AND CONTRADICTING EVIDENCE<br/>05 — RECORD AN ANALYST-REVIEWED CONCLUSION</div><p className="modal-empty">This MVP uses deterministic correlation rules. It is not a validated production forensic engine.</p></div>}
   </motion.section>
  </motion.div>}</AnimatePresence>
 </main>;
}
export default App;
