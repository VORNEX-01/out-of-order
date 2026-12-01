import { Fragment, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, AudioLines, ChevronRight, Crosshair, Download, FileSearch, Menu, Network, Search, ShieldAlert, X } from "lucide-react";
import { useCaseWorkspace } from "./hooks/useCaseWorkspace";
import { downloadCaseReport } from "./features/reports/exportReport";
import type { CaseItem, Evidence, IncidentEvent } from "./domain/types";
import { ScrollArtifact } from "./components/ScrollArtifact";
import { AnalystConsole } from "./features/notes/AnalystConsole";

type ModalKind = "case" | "archive" | "method" | null;
const reveal={hidden:{opacity:0,y:28},show:{opacity:1,y:0,transition:{duration:.7,ease:[.22,1,.36,1] as const}}};
const stagger={show:{transition:{staggerChildren:.09}}};

function App(){
 const {cases,selected,setSelected,detail,analysis,loading,reload}=useCaseWorkspace();
 const [modal,setModal]=useState<ModalKind>(null);
 const [archiveQuery,setArchiveQuery]=useState("");
 const [registerQuery,setRegisterQuery]=useState("");
 const [registerFilter,setRegisterFilter]=useState("ALL");
 const [expandedEvidence,setExpandedEvidence]=useState<string|null>(null);
 const [mobileMenu,setMobileMenu]=useState(false);
 const active=cases.find(item=>item.id===selected)||cases[0];
 const allEvidence=detail?.evidence||[];
 const events=detail?.events||[];
 const displayTimeline:IncidentEvent[]=events.length?events.slice(0,4):active?.isDemo?[{id:"t1",occurred_at:"2026-04-18T14:32:08.102Z",title:"Payment captured",event_type:"CAPTURE",service:"PAYMENT GATEWAY",detail:"Illustrative event"},{id:"t2",occurred_at:"2026-04-18T14:32:08.418Z",title:"Retry issued",event_type:"RETRY",service:"CHECKOUT SERVICE",detail:"Illustrative event"},{id:"t3",occurred_at:"2026-04-18T14:32:09.004Z",title:"Second capture",event_type:"CAPTURE",service:"PAYMENT GATEWAY",detail:"Illustrative event"},{id:"t4",occurred_at:"2026-04-18T14:32:11.730Z",title:"Reconciliation gap",event_type:"RECONCILIATION",service:"LEDGER",detail:"Illustrative event"}]:[];
 const displayDelayEvents:IncidentEvent[]=events.length?events.slice(0,3):active?.isDemo?[{id:"d1",occurred_at:"2026-04-18T14:32:08.102Z",title:"Payment accepted",service:"PAYMENT GATEWAY",event_type:"CAPTURE",detail:"Illustrative event"},{id:"d2",occurred_at:"2026-04-18T14:32:08.418Z",title:"Retry issued",service:"CHECKOUT SERVICE",event_type:"RETRY",detail:"Illustrative event"},{id:"d3",occurred_at:"2026-04-18T14:32:13.238Z",title:"Second capture",service:"PAYMENT GATEWAY",event_type:"CAPTURE",detail:"Illustrative event"}]:[];
 const displayEvidence:Evidence[]=allEvidence.length?allEvidence.slice(0,3):active?.isDemo?[{id:"demo-ev-1",reference:"TX_09F2",kind:"TRANSACTION",source:"PAYMENT GATEWAY",occurred_at:"2026-04-18T14:32:08.102Z",description:"A repeated transaction signature appears in the retry window."},{id:"demo-ev-2",reference:"EV_77A1",kind:"EVENT",source:"ORDER SERVICE",occurred_at:"2026-04-18T14:32:08.418Z",description:"The order state diverges from the payment record."},{id:"demo-ev-3",reference:"LG_11C0",kind:"LOG",source:"WORKER NODE",occurred_at:"2026-04-18T14:32:09.004Z",description:"An unexpected retry is recorded after timeout."}]:[];

 const filteredCases=useMemo(()=>cases.filter(item=>[item.id,item.title,item.category,item.summary].join(" ").toLowerCase().includes(archiveQuery.toLowerCase())),[cases,archiveQuery]);
 const registerCases=useMemo(()=>cases.filter(item=>(registerFilter==="ALL"||item.severity.toUpperCase()===registerFilter)&&[item.id,item.title,item.category,item.summary].join(" ").toLowerCase().includes(registerQuery.toLowerCase())).slice(0,6),[cases,registerFilter,registerQuery]);
 const totalSignals=cases.reduce((sum,item)=>sum+item.signals,0);
 useEffect(()=>{const onKey=(event:KeyboardEvent)=>{if(event.key==="Escape"){setModal(null);setMobileMenu(false);}};window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey);},[]);
 useEffect(()=>{const nodes=document.querySelectorAll(".lead-grid,.lead-copy,.lead-evidence,.lead-meta > div,.evidence-slip,.numbers-band > div,.archive-heading,.case-register,.method-heading,.method-steps article,.method-disclaimer,.feature-grid,.feature-main,.feature-note,.feature-stamp,.closing-title");const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}}),{threshold:.12,rootMargin:"0px 0px -7% 0px"});nodes.forEach(node=>observer.observe(node));return()=>observer.disconnect();},[]);
 useEffect(()=>{document.body.style.overflow=modal?"hidden":"";return()=>{document.body.style.overflow="";};},[modal]);
 const chooseCase=(item:CaseItem)=>{setSelected(item.id);setModal("case");setExpandedEvidence(null);setMobileMenu(false);};
 const navTo=(id:string)=>{document.getElementById(id)?.scrollIntoView({behavior:"smooth"});setMobileMenu(false);};
 const formatTime=(value:string)=>new Date(value).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit",timeZone:"UTC"});
 return <main className="gazette">
  <header className="masthead">
   <a className="masthead-brand" href="#top" onClick={e=>{e.preventDefault();navTo("top");}} aria-label="Out of Order home"><span className="brand-overline">A FORENSIC RECORD OF DIGITAL FAILURE</span><span className="brand-title">OUT OF <i>ORDER</i><sup>®</sup></span></a>
   <div className="masthead-center"><span>THE INCIDENT GAZETTE</span><span>INVESTIGATIVE RECORD&nbsp; / &nbsp;ISSUE 001</span></div>
   <nav className={"masthead-nav "+(mobileMenu?"is-open":"")}><button onClick={()=>navTo("dispatches")}>DISPATCHES</button><button onClick={()=>navTo("method")}>THE METHOD</button><button onClick={()=>setModal("archive")}>CASE INDEX <ArrowUpRight size={12}/></button><button onClick={()=>navTo("analyst-desk")}>ANALYST DESK <ArrowUpRight size={12}/></button></nav>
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
     <div className="art-topline"><span>ILLUSTRATIVE TOPOLOGY / CASE TRACE</span><span>FIG. 001</span></div>
     <svg className="signal-illustration" viewBox="0 0 760 520" role="img" aria-label="Forensic incident map showing a duplicate payment capture branching from a retry event and propagating through order, queue and ledger systems">
      <defs>
       <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#c6cbd0" strokeOpacity=".09" strokeWidth=".7"/></pattern>
       <radialGradient id="mapAtmosphere"><stop offset="0" stopColor="#8f242b" stopOpacity=".23"/><stop offset=".46" stopColor="#262a31" stopOpacity=".18"/><stop offset="1" stopColor="#090c11" stopOpacity="0"/></radialGradient>
       <radialGradient id="coreFill"><stop offset="0" stopColor="#f17a70" stopOpacity=".95"/><stop offset=".25" stopColor="#c8323c" stopOpacity=".8"/><stop offset="1" stopColor="#7e1d29" stopOpacity=".08"/></radialGradient>
       <linearGradient id="routeGradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e85a59"/><stop offset=".55" stopColor="#bd3943"/><stop offset="1" stopColor="#e6a19a"/></linearGradient>
       <filter id="coreGlow" x="-250%" y="-250%" width="500%" height="500%"><feGaussianBlur stdDeviation="13" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
       <filter id="softGlow" x="-150%" y="-150%" width="300%" height="300%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
       <marker id="mapArrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L5 3L0 6" fill="none" stroke="#e45b5b" strokeWidth="1.1"/></marker>
      </defs>
      <rect width="760" height="520" fill="#11151b"/><rect width="760" height="520" fill="url(#grid)"/><rect width="760" height="520" fill="url(#mapAtmosphere)"/>
      <g className="map-orbit" fill="none" stroke="#aab2b8" strokeOpacity=".17">
       <circle cx="380" cy="248" r="76"/><circle cx="380" cy="248" r="128" strokeDasharray="2 7"/><circle cx="380" cy="248" r="184" strokeDasharray="1 9"/><circle cx="380" cy="248" r="232" strokeDasharray="2 13"/>
       <path d="M380 18V478M90 248H670M175 65L585 431M585 65L175 431" strokeDasharray="2 10"/>
      </g>
      <g fill="none" stroke="#78838b" strokeOpacity=".48" strokeWidth="1.2">
       <path d="M86 132L235 105L380 248L545 105L674 225L575 400L380 248L226 410L86 340Z" strokeDasharray="3 7"/>
       <path d="M86 132L86 340L226 410L575 400L674 225L545 105L235 105Z"/>
      </g>
      <g className="map-route-muted" fill="none" stroke="#9ba5ab" strokeWidth="1.6" strokeDasharray="4 7">
       <path d="M86 132C160 135 183 94 235 105S318 194 380 248"/>
       <path d="M380 248C446 198 482 104 545 105S633 164 674 225"/>
       <path d="M380 248C318 313 281 406 226 410S129 377 86 340"/>
       <path d="M380 248C457 300 500 390 575 400S644 304 674 225"/>
      </g>
      <g className="map-route-hot" fill="none" stroke="url(#routeGradient)" strokeWidth="2.8" markerEnd="url(#mapArrow)">
       <path d="M86 132C160 135 183 94 235 105S318 194 380 248"/>
       <path d="M380 248C446 198 482 104 545 105S633 164 674 225"/>
       <path d="M380 248C457 300 500 390 575 400"/>
      </g>
      <g fill="#aeb7bd" fontFamily="'DM Mono',monospace" fontSize="10" letterSpacing="1.1">
       <text x="54" y="105">01 / INGRESS</text><text x="191" y="77">02 / RETRY</text><text x="508" y="76">03 / GATEWAY</text><text x="625" y="197">04 / CAPTURE</text><text x="546" y="431">05 / LEDGER</text><text x="174" y="442">ORDER DB</text><text x="38" y="367">QUEUE 04</text>
      </g>
      <g fill="#e36b67" fontFamily="'DM Mono',monospace" fontSize="9" letterSpacing="1"><text x="244" y="91">KEY ROTATED</text><text x="490" y="133">TX / 2 WRITES</text><text x="602" y="385">RECONCILE</text></g>
      <g className="map-node" fill="#171c22" stroke="#aab4bb" strokeWidth="1.4">
       <circle cx="86" cy="132" r="7"/><circle cx="235" cy="105" r="8"/><circle cx="545" cy="105" r="8"/><circle cx="674" cy="225" r="8"/><circle cx="575" cy="400" r="8"/><circle cx="226" cy="410" r="8"/><circle cx="86" cy="340" r="7"/>
      </g>
      <g fill="none" stroke="#e05a5b" strokeWidth="1.4"><circle className="map-pulse" cx="235" cy="105" r="19"/><circle className="map-pulse map-pulse-delay" cx="545" cy="105" r="20"/><circle className="map-pulse map-pulse-third" cx="674" cy="225" r="21"/></g>
      <g filter="url(#coreGlow)"><circle cx="380" cy="248" r="52" fill="url(#coreFill)"/></g>
      <g className="map-core-ring" fill="none" stroke="#f0716b"><circle cx="380" cy="248" r="42" strokeOpacity=".8"/><circle cx="380" cy="248" r="58" strokeOpacity=".34" strokeDasharray="3 5"/></g>
      <circle cx="380" cy="248" r="24" fill="#171a20" stroke="#f17a70" strokeWidth="1.5"/>
      <g className="map-core-symbols" textAnchor="middle">
       <text className="core-symbol core-symbol-alert" x="380" y="259">!</text>
       <g className="core-symbol core-symbol-warning" fill="none" stroke="#ff7770" strokeWidth="2.5" strokeLinejoin="round"><path d="M380 232L397 261H363Z"/><path d="M380 241V251M380 256V257" stroke="#ffe8df" strokeWidth="2.5" strokeLinecap="round"/></g>
       <g className="core-symbol core-symbol-retry" fill="none" stroke="#ffe1d9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M369 245A12 12 0 0 1 390 240L394 244M394 244V236M394 244H386M391 252A12 12 0 0 1 370 257L366 253M366 253V261M366 253H374"/></g>
      </g>
      <g fill="#f3e7df" fontFamily="'DM Mono',monospace" textAnchor="middle"><text x="380" y="321" fontSize="11" letterSpacing="1.5">CASE / {active?.id||"DEMO-0248"}</text><text x="380" y="338" fontSize="9" fill="#e36b67" letterSpacing="1">DUPLICATE CAPTURE</text></g>
      <g stroke="#c6cbd0" strokeOpacity=".5" fill="none"><path d="M380 190V158H443M422 248H468V223M338 248H290V279"/></g>
      <g fill="#c0c7cb" fontFamily="'DM Mono',monospace" fontSize="9" letterSpacing=".8"><text x="449" y="155">ROOT EVENT</text><text x="474" y="220">+04.82 SEC</text><text x="224" y="282">FORK / 02</text></g>
      <g transform="translate(704 42)" stroke="#b3bdc3" strokeOpacity=".65" fill="none"><circle r="19"/><path d="M0 -25V25M-25 0H25M0 -12L3 0L0 12L-3 0Z"/></g>
      <g fill="#d45c5c" fontFamily="'DM Mono',monospace" fontSize="8" letterSpacing="1"><text x="678" y="72">N / 04</text></g>
      <g transform="translate(28 478)" fontFamily="'DM Mono',monospace" fontSize="8" letterSpacing="1" fill="#aeb7bd">
       <text x="0" y="0">EVENT SEQUENCE</text><path d="M126 -3H690" stroke="#56616a" strokeWidth="1"/><path d="M126 -3H342" stroke="#d65b5b" strokeWidth="2"/><circle cx="342" cy="-3" r="4" fill="#e66c67"/><text x="126" y="16">T-00:00</text><text x="325" y="16" fill="#e66c67">T+04.82</text><text x="650" y="16">T+12:40</text>
      </g>
     </svg>
     <div className="art-coordinate"><span>TRACE / 04</span><span>SCHEMATIC RELATIONSHIPS / SOURCE EVENTS</span></div>
     <div className="art-stamp">EVIDENCE<br/>OVER<br/>ASSUMPTION</div>
    </motion.div>
   </div>
   <div className="hero-bottom-rule"><span>SCROLL TO INVESTIGATE</span><span className="scroll-cue" aria-hidden="true"><i/></span><span>SCROLL / 001—006</span></div>
  </section>

  <div className="ticker" aria-label="Product principles"><div className="ticker-track">{Array.from({length:4},(_,i)=><span key={i}>TRACE THE INCIDENT <b>✳</b> TEST THE HYPOTHESIS <b>✳</b> KEEP THE SOURCE <b>✳</b> A LINK IS NOT A VERDICT <b>✳</b>&nbsp;</span>)}</div></div>

  <section className="lead-investigation section-wrap" id="dispatches">
   <div className="section-index"><span>01 / THE LEAD STORY</span><span>OPEN INVESTIGATION — {active?.id||"NO ACTIVE FILE"}</span></div>
   <div className="lead-grid">
    <div className="lead-copy">
     <div className="story-label"><i/> CASE FILE / {active?.severity||"—"} PRIORITY <span className="demo-record-tag">{active?.isDemo?"ILLUSTRATIVE DEMO RECORD":"OPERATIONAL CASE FILE"}</span></div>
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
      {displayEvidence.map((item,index)=><div className="evidence-slip" key={item.id||item.reference}><span>0{index+1}</span><div><b>{item.reference}</b><small>{item.kind.toUpperCase()} / {item.source}</small><p>{item.description}</p></div><ArrowUpRight size={14}/></div>)}
      <div className="paper-foot"><span>ORIGIN PRESERVED</span><span>{active?.isDemo?"DEMO SOURCE MATERIAL":"SOURCE MATERIAL"}</span></div>
     </div>
     <div className="paper-shadow-note"><span>FIELD NOTE / 01</span><strong>{events.length>1?((new Date(events[events.length-1].occurred_at).getTime()-new Date(events[0].occurred_at).getTime())/1000).toFixed(2):"N/A"}</strong><small>SECONDS / FIRST TO LAST<br/>RECORDED EVENT</small><i>O/O / ARCHIVE</i></div>
    </div>
   </div>
  </section>

  <ScrollArtifact variant="crumple" />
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
    <div className="register-tools"><label><Search size={16}/><input value={registerQuery} onChange={event=>setRegisterQuery(event.target.value)} placeholder="SEARCH CASES, SERVICES, REFERENCES..." aria-label="Search cases"/></label><div className="register-filters" aria-label="Filter by severity">{["ALL","CRITICAL","HIGH","MEDIUM","LOW"].map(level=><button key={level} className={registerFilter===level?"active":""} onClick={()=>setRegisterFilter(level)}>{level}</button>)}</div><span className="register-count">{registerCases.length} / {cases.length} FILES</span></div>
    <div className="register-head"><span>REFERENCE / SUBJECT</span><span>CLASSIFICATION</span><span>SEVERITY</span><span>STATUS</span><span>OPEN FILE</span></div>
    {registerCases.map((item,index)=><motion.button className={"register-row "+(item.id===active?.id?"selected":"")} key={item.id} onClick={()=>chooseCase(item)} initial={{opacity:0,x:-18}} whileInView={{opacity:1,x:0}} viewport={{once:true}} transition={{delay:index*.07}}>
     <span className="register-subject"><small>{item.id} / {item.date}</small><b>{item.title}</b></span><span className="register-class">{item.category}</span><span><i className={"severity-dot "+item.severity.toLowerCase()}/>{item.severity}</span><span className="register-status">{item.status}</span><span className="register-open"><ArrowUpRight size={17}/></span>
    </motion.button>)}
   </div>
   <div className="archive-foot"><span>THE REGISTER IS A WORKING RECORD — NOT A HALL OF FAME.</span><button onClick={()=>setModal("archive")}>SEARCH ALL FILES <Search size={14}/></button></div>
  </section>

  <div className="artifact-pair"><ScrollArtifact variant="left" /><ScrollArtifact variant="right" /></div>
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
    <div className="feature-main"><div className="feature-kicker">THE SEQUENCE / 01</div><div className="timeline-visual">{displayTimeline.length?displayTimeline.map((event,index)=><Fragment key={event.id}><span>{formatTime(event.occurred_at)}</span><i className={index===1?"hot":""}/><b className={index===1?"hot-text":""}>{event.title.toUpperCase()}</b></Fragment>):<p className="timeline-empty">NO EVENT SEQUENCE RECORDED.</p>}</div><h3>THE INCIDENT,<br/><em>RECONSTRUCTED.</em></h3><p>Reconstruct event order across services. Search the sequence, isolate event types and inspect the moments where the story changes.</p><button className="feature-link" onClick={()=>setModal("case")}>INSPECT THE SEQUENCE <ArrowUpRight size={14}/></button></div>
    <div className="feature-side">
     <div className="feature-note"><div className="feature-kicker">THE DELAYED STORY / 02</div><div className="delay-head"><span>THE GAP BETWEEN EVENTS</span><b>+{events.length>1?((new Date(events[1].occurred_at).getTime()-new Date(events[0].occurred_at).getTime())/1000).toFixed(2):active?.isDemo?"04.82":"—"}<small> SEC</small></b></div><p className="delay-intro">A sequence can look harmless until the timestamps are placed side by side.</p><div className="delay-sequence">{displayDelayEvents.length?displayDelayEvents.map((event,index)=><div className={"delay-event "+(index===1?"delay-event-hot":"")} key={event.id}><time>{formatTime(event.occurred_at)}</time><i/><span><b>{event.title}</b><small>{event.service}</small></span></div>):<p className="delay-empty">NO EVENT RECORDS HAVE BEEN INGESTED FOR THIS CASE.</p>}</div><div className="delay-verdict"><span>PRELIMINARY SIGNAL</span><b>{analysis?.findings.confidence??0}%</b><div className="confidence-track"><i style={{width:(analysis?.findings.confidence??0)+"%"}}/></div><small>{analysis?.findings.root_cause_candidate||"No hypothesis has been linked to evidence."}</small></div><button className="feature-link" onClick={()=>setModal("case")}>EXAMINE THE SEQUENCE <ArrowUpRight size={14}/></button></div>
     <div className="feature-stamp"><AudioLines size={22}/><span>NO BLACK BOX<br/>WITHOUT A REASON.</span><b>TRACEABLE BY DESIGN</b></div>
    </div>
   </div>
  </section>

  <ScrollArtifact variant="unfold" />
  <section className="closing-section">
   <div className="closing-top"><span>05 / WHEN THE NOISE SETTLES</span><span>THE RECORD REMAINS</span></div>
   <div className="closing-title"><span className="closing-index">OUT OF ORDER / INVESTIGATION DESK</span><h2>MAKE THE<br/><em>UNEXPLAINED,</em><br/>EXPLAINABLE.</h2><button className="button-red" onClick={()=>setModal("archive")}>EXPLORE THE CASE REGISTER <ArrowUpRight size={15}/></button></div>
   <div className="closing-bottom"><span>BUILT FOR INVESTIGATORS, ENGINEERS & THE CURIOUS.</span><span>FOLLOW THE EVIDENCE. NOT THE NOISE.</span></div>
  </section>

  <AnalystConsole caseUuid={active?.uuid} caseItem={active} hypotheses={analysis?.hypotheses||[]} evidence={allEvidence} onSaved={reload}/>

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
