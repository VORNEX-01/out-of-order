import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, ArrowUpRight, ArrowUpRightFromSquare,
  Archive, AudioWaveform, ChevronDown, CircleDot,
  Clock3, FileSearch, Fingerprint, Layers3,
  Search, SlidersHorizontal, Workflow,
} from "lucide-react";

type CaseAnalysis = {
  summary: { evidence_count: number; event_count: number; relationship_count: number; hypothesis_count: number; method: string };
  graph: { nodes: Array<{id:string; reference:string; kind:string; source:string; identifiers:string[]}>; edges: Array<{source:string; target:string; reason:string; strength:number; shared_identifiers:string[]; time_delta_seconds:number}> };
  hypotheses: Array<{id:string; title:string; explanation:string; is_primary:boolean; supporting_evidence:number; contradicting_evidence:number; confidence:number}>;
  findings: {status:string; root_cause_candidate:string|null; confidence:number; confidence_band:string; supporting_evidence:number; contradicting_evidence:number; basis:string};
};

type InvestigationDetail = { evidence: Array<{id:string; reference:string; kind:string; source:string; occurred_at:string; description:string}>; events: Array<{id:string; occurred_at:string; service:string; event_type:string; title:string; detail:string}>; hypotheses: Array<{id:string; title:string; explanation:string; confidence:string; is_primary:boolean}>; };

type CaseItem = {
  uuid?: string;
  id: string; title: string; category: string; severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  status: "IN REVIEW" | "NEW" | "RESOLVED"; date: string; time: string;
  impact: string; summary: string; signals: number; accent: string;
};

const demoCases: CaseItem[] = [
  { id: "INC-0248", title: "The duplicate charge", category: "PAYMENT INTEGRITY", severity: "CRITICAL", status: "IN REVIEW", date: "NOV 28, 2026", time: "14:32:08 UTC", impact: "$18,420", summary: "A retry loop appears to have crossed the payment boundary. 34 customers report duplicate captures.", signals: 128, accent: "coral" },
  { id: "INC-0247", title: "Inventory afterimage", category: "DATA CONSISTENCY", severity: "HIGH", status: "IN REVIEW", date: "NOV 27, 2026", time: "09:16:42 UTC", impact: "612 units", summary: "Warehouse counts diverge from the order ledger after a delayed synchronization window.", signals: 86, accent: "olive" },
  { id: "INC-0246", title: "A quiet disappearance", category: "ORDER LIFECYCLE", severity: "HIGH", status: "NEW", date: "NOV 26, 2026", time: "22:04:19 UTC", impact: "19 orders", summary: "Successful payment events have no corresponding order records in the primary service.", signals: 64, accent: "blue" },
  { id: "INC-0245", title: "The eleven-minute gap", category: "SERVICE DEGRADATION", severity: "MEDIUM", status: "RESOLVED", date: "NOV 24, 2026", time: "11:51:03 UTC", impact: "11m 42s", summary: "A queue consumer stopped acknowledging messages while upstream health checks stayed green.", signals: 43, accent: "paper" },
];

const filters = ["ALL CASES", "IN REVIEW", "NEW", "RESOLVED"] as const;

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

function App() {
  const [caseItems, setCaseItems] = useState<CaseItem[]>(demoCases);
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("ALL CASES");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("INC-0248");
  const [showFilters, setShowFilters] = useState(false);
  const [investigationOpen, setInvestigationOpen] = useState(false);
  const [investigationLoading, setInvestigationLoading] = useState(false);
  const [investigation, setInvestigation] = useState<InvestigationDetail | null>(null);
  const [analysis, setAnalysis] = useState<CaseAnalysis | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/cases/?page_size=50`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Case archive API unavailable");
        return response.json();
      })
      .then((payload: { results?: Array<Record<string, unknown>> } | Array<Record<string, unknown>>) => {
        const records = Array.isArray(payload) ? payload : payload.results ?? [];
        const mapped = records.map((record): CaseItem => {
          const detected = new Date(String(record.detected_at));
          const status = String(record.status || "new").replace("_", " ").toUpperCase() as CaseItem["status"];
          return {
            uuid: String(record.id),
            id: String(record.reference),
            title: String(record.title),
            category: String(record.category),
            severity: String(record.severity || "medium").toUpperCase() as CaseItem["severity"],
            status,
            date: detected.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric", timeZone: "UTC" }).toUpperCase(),
            time: detected.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" }) + " UTC",
            impact: String(record.impact_label || "Under review"),
            summary: String(record.summary),
            signals: Number(record.evidence_count || 0),
            accent: "coral",
          };
        });
        if (mapped.length) {
          setCaseItems(mapped);
          setSelected(mapped[0].id);
        }
      })
      .catch(() => {
        // Keep the clearly illustrative local archive available when the API is offline.
      });
    return () => controller.abort();
  }, []);

  const visibleCases = useMemo(() => caseItems.filter((item) => {
    const matchesFilter = activeFilter === "ALL CASES" || item.status === activeFilter;
    const haystack = [item.id, item.title, item.category, item.summary].join(" ").toLowerCase();
    return matchesFilter && haystack.includes(query.toLowerCase());
  }), [caseItems, activeFilter, query]);

  const selectedCase = caseItems.find((item) => item.id === selected) ?? demoCases[0];

  const openCase = async () => {
    setInvestigationOpen(true);
    setInvestigation(null);
    setAnalysis(null);
    if (!selectedCase.uuid) return;
    setInvestigationLoading(true);
    try {
      const [detailResponse, analysisResponse] = await Promise.all([
        fetch(API_BASE + "/cases/" + selectedCase.uuid + "/"),
        fetch(API_BASE + "/cases/" + selectedCase.uuid + "/analysis/"),
      ]);
      if (!detailResponse.ok || !analysisResponse.ok) throw new Error("Case analysis unavailable");
      const [detailData, analysisData] = await Promise.all([detailResponse.json(), analysisResponse.json()]);
      setInvestigation(detailData as InvestigationDetail);
      setAnalysis(analysisData as CaseAnalysis);
    } catch { setInvestigation(null); setAnalysis(null); }
    finally { setInvestigationLoading(false); }
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Out of Order home">
          <span className="brand-mark"><span /></span>
          <span className="brand-name">OUT OF <b>ORDER</b><small>INCIDENT INTELLIGENCE</small></span>
        </a>
        <div className="side-label">WORKSPACE</div>
        <nav className="nav-list">
          <a className="nav-item active" href="#archive"><Archive size={16}/><span>Case archive</span><span className="nav-count">04</span></a>
          <a className="nav-item muted" href="#signals"><Activity size={16}/><span>Live signals</span><span className="live-dot"/></a>
          <a className="nav-item muted" href="#methods"><Workflow size={16}/><span>Method library</span></a>
        </nav>
        <div className="side-rule"/>
        <div className="side-label">YOUR DESK</div>
        <div className="desk-card">
          <div className="desk-icon"><Fingerprint size={17}/></div>
          <div><b>Field analyst</b><small>Independent access</small></div>
          <span className="online-dot"/>
        </div>
        <div className="sidebar-bottom">
          <div className="system-status"><span className="status-pulse"/> ALL SYSTEMS NOMINAL</div>
          <div className="sidebar-foot"><span>VORNEX LABS</span><span>EDITION 001 / 2026</span></div>
        </div>
      </aside>

      <section className="main-panel" id="archive">
        <header className="topbar">
          <div className="breadcrumb">FIELD DESK <span>/</span> <b>CASE ARCHIVE</b></div>
          <div className="top-actions"><span className="utc-clock"><span className="live-dot"/> ARCHIVE SYNCED</span><button className="avatar">M<span className="avatar-dot"/></button></div>
        </header>

        <div className="content-wrap">
          <section className="intro">
            <div className="eyebrow"><span className="eyebrow-line"/> INVESTIGATION UNIT <span className="eyebrow-index">NO. 001 — GLOBAL</span></div>
            <div className="intro-row">
              <div><h1>Nothing happens<br/><em>without a trace.</em></h1><p className="intro-copy">A record of things that went wrong.<br/>And the evidence left behind.</p></div>
              <div className="archive-stamp"><span>THE</span><b>O/O</b><span>RECORDS OFFICE<br/>EST. 2026</span></div>
            </div>
          </section>

          <section className="metrics" aria-label="Archive overview">
            <div className="metric"><span className="metric-label">OPEN INVESTIGATIONS <CircleDot size={13}/></span><strong>{String(caseItems.filter((item) => item.status !== "RESOLVED").length).padStart(2, "0")}</strong><small><span className="metric-up"><ArrowUpRight size={12}/> 1</span> since yesterday</small></div>
            <div className="metric"><span className="metric-label">EVIDENCE INDEXED <Layers3 size={13}/></span><strong>{caseItems.reduce((total, item) => total + item.signals, 0).toLocaleString("en-US")}</strong><small>Across all active cases</small></div>
            <div className="metric"><span className="metric-label">EST. OPERATIONAL IMPACT <Activity size={13}/></span><strong>{caseItems.find((item) => item.severity === "CRITICAL")?.impact ?? "—"}</strong><small>Highest active exposure</small></div>
            <div className="metric metric-note"><span className="metric-label">FIELD NOTE <AudioWaveform size={13}/></span><p>“The first explanation<br/>is rarely the right one.”</p><small>INVESTIGATION PRINCIPLE / 01</small></div>
          </section>

          <section className="archive-section">
            <div className="section-heading">
              <div><div className="eyebrow"><span className="eyebrow-line"/> THE RECORDS</div><h2>Case archive <span>({String(visibleCases.length).padStart(2,"0")})</span></h2></div>
              <div className="archive-tools">
                <label className="search-box"><Search size={15}/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Find a case..." /><kbd>⌘ K</kbd></label>
                <button className={showFilters ? "tool-button selected" : "tool-button"} onClick={()=>setShowFilters(!showFilters)}><SlidersHorizontal size={15}/> <span>Filter</span><ChevronDown size={13}/></button>
              </div>
            </div>
            <AnimatePresence>
              {showFilters && <motion.div className="filter-row" initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}}>
                {filters.map((filter)=><button key={filter} onClick={()=>setActiveFilter(filter)} className={activeFilter===filter?"filter-chip active":"filter-chip"}>{filter}</button>)}
              </motion.div>}
            </AnimatePresence>
            <div className="case-layout">
              <div className="case-list">
                <div className="list-head"><span>REFERENCE / SUBJECT</span><span>SEVERITY</span><span>STATE</span></div>
                {visibleCases.map((item,index)=><motion.button layout key={item.id} className={selected===item.id?"case-row selected":"case-row"} onClick={()=>setSelected(item.id)} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:index*.045}}>
                  <span className="case-main"><span className="case-id">{item.id}</span><b>{item.title}</b><small>{item.category}</small></span>
                  <span className={"severity "+item.severity.toLowerCase()}><i/>{item.severity}</span>
                  <span className={"case-state "+item.status.toLowerCase().replace(" ","-")}>{item.status}</span>
                </motion.button>)}
                {visibleCases.length===0&&<div className="empty-state"><FileSearch size={22}/><b>No matching records</b><span>Try another search or filter.</span></div>}
                <div className="list-foot"><span>SHOWING {String(visibleCases.length).padStart(2,"0")} OF 04 RECORDS</span><span>ARCHIVE / VOL. 01</span></div>
              </div>
              <AnimatePresence mode="wait">
                <motion.aside key={selectedCase.id} className="case-detail" initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-8}} transition={{duration:.2}}>
                  <div className="detail-top"><span>SELECTED FILE <b>↗</b></span><span className="file-corner">O/O</span></div>
                  <div className="detail-id">{selectedCase.id} <span>·</span> {selectedCase.date}</div>
                  <h3>{selectedCase.title}</h3>
                  <p className="detail-summary">{selectedCase.summary}</p>
                  <div className="detail-rule"/>
                  <div className="detail-facts"><div><span>FIRST DETECTED</span><b><Clock3 size={13}/>{selectedCase.time}</b></div><div><span>ESTIMATED IMPACT</span><b>{selectedCase.impact}</b></div><div><span>LINKED SIGNALS</span><b><Activity size={13}/>{selectedCase.signals} records</b></div></div>
                  <div className="detail-bottom"><span className={"severity "+selectedCase.severity.toLowerCase()}><i/>{selectedCase.severity} PRIORITY</span><button className="open-case" onClick={()=>void openCase()}>OPEN CASE FILE <ArrowUpRightFromSquare size={14}/></button></div>
                </motion.aside>
              </AnimatePresence>
            </div>
          </section>
          <footer className="page-footer"><span>OUT OF ORDER <b>—</b> AN INVESTIGATION INTO THE UNEXPECTED.</span><span>ALL CASE DATA IS ILLUSTRATIVE <b>·</b> BUILT WITH VORNEX</span></footer>
        </div>
      </section>

      {investigationOpen && <div className="investigation-overlay" onClick={() => setInvestigationOpen(false)}>
        <section className="investigation-modal" onClick={(event) => event.stopPropagation()}>
          <header className="investigation-modal-head">
            <div><span className="eyebrow"><span className="eyebrow-line"/> INVESTIGATION FILE / {selectedCase.id}</span><h2>{selectedCase.title}</h2></div>
            <button className="modal-close" onClick={() => setInvestigationOpen(false)}>×</button>
          </header>
          {investigationLoading ? <p className="investigation-empty">RETRIEVING CASE EVIDENCE…</p> : investigation && analysis ? <>
            <p className="investigation-summary">{selectedCase.summary}</p>
            <div className="investigation-columns">
              <section className="investigation-block"><h3>EVENT TIMELINE <small>{investigation.events.length} EVENTS</small></h3>
                {investigation.events.map((event) => <article className="timeline-entry" key={event.id}><time>{new Date(event.occurred_at).toLocaleTimeString("en-GB",{timeZone:"UTC"})} UTC</time><b>{event.title}</b><small>{event.service} / {event.event_type.toUpperCase()}</small></article>)}
              </section>
              <section className="investigation-block"><h3>EVIDENCE DESK <small>{investigation.evidence.length} RECORDS</small></h3>
                {investigation.evidence.map((item) => <article className="evidence-entry" key={item.id}><b>{item.reference} · {item.kind.toUpperCase()}</b><small>{item.source}</small><p>{item.description}</p></article>)}
              </section>
            </div>
            {analysis && <section className="investigation-block graph-block"><h3>CONNECTION MAP <small>{analysis.summary.relationship_count} RELATIONSHIPS · RULE-BASED</small></h3>
              {analysis.graph.edges.map((edge, index) => <article className="graph-edge" key={edge.source + edge.target + index}>
                <b>{analysis.graph.nodes.find((node) => node.id === edge.source)?.reference ?? "UNKNOWN"}</b>
                <span>↔</span>
                <b>{analysis.graph.nodes.find((node) => node.id === edge.target)?.reference ?? "UNKNOWN"}</b>
                <small>{edge.reason.replaceAll("_", " ").toUpperCase()} · {Math.round(edge.strength * 100)}% LINK STRENGTH</small>
                {edge.shared_identifiers.length > 0 && <em>{edge.shared_identifiers.join(", ")}</em>}
              </article>)}
              {analysis.graph.edges.length===0 && <p>No evidence relationships detected by the current rules.</p>}
            </section>}
            <section className="investigation-block findings-block"><h3>FINAL FINDINGS <small>PRELIMINARY ASSESSMENT</small></h3>
              <div className="finding-main"><b>{analysis.findings.root_cause_candidate ?? "No root-cause candidate yet"}</b><strong>{analysis.findings.confidence}%</strong></div>
              <p>{analysis.findings.confidence_band.toUpperCase()} CONFIDENCE · {analysis.findings.supporting_evidence} SUPPORTING / {analysis.findings.contradicting_evidence} CONTRADICTING RECORDS</p>
              <small>{analysis.findings.basis}</small>
            </section>
            <section className="investigation-block hypothesis-block"><h3>WORKING HYPOTHESES</h3>
              {analysis.hypotheses.map((item)=><article className="hypothesis-entry" key={item.id}><b>{item.title}</b><strong>{item.confidence}% CONFIDENCE</strong><p>{item.explanation} · {item.supporting_evidence} SUPPORT / {item.contradicting_evidence} CONTRADICT</p></article>)}
              {analysis.hypotheses.length===0 && <p>No hypotheses recorded.</p>}
            </section>
          </> : <p className="investigation-empty">Detailed records are unavailable. Start the Django API and try again.</p>}
          <footer className="modal-foot">ILLUSTRATIVE INVESTIGATION DATA <span>BUILT WITH VORNEX</span></footer>
        </section>
      </div>}
    </main>
  );
}

export default App;