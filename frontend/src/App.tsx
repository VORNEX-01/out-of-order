import { useEffect, useMemo, useState } from "react";
import {
  Activity, Archive, ArrowUpRight, BarChart3, BookOpen, CheckCircle2,
  FileSearch, FolderKanban, LogIn, LogOut, MessageSquareText, Radio, Settings, ShieldAlert,
} from "lucide-react";
import { useCaseWorkspace } from "./hooks/useCaseWorkspace";
import { CaseArchive } from "./features/archive/CaseArchive";
import { TimelinePanel } from "./features/investigation/TimelinePanel";
import { EvidencePanel } from "./features/investigation/EvidencePanel";
import { CaseHeader } from "./features/investigation/CaseHeader";
import { AnalysisWorkspace } from "./features/analysis/AnalysisWorkspace";
import { WorkflowDesk } from "./features/workflows/WorkflowDesk";
import { NotesPage } from "./features/notes/NotesPage";
import { downloadCaseReport } from "./features/reports/exportReport";
import { apiUrl, fetchJson } from "./services/api";

type Page = "overview" | "cases" | "evidence" | "hypotheses" | "notes" | "activity" | "reports" | "settings";
type AuditRow = {id:string;action:string;target_type:string;target_id:string;actor:string;changes:Record<string,unknown>;created_at:string};
type NoteRow = {id:string;body:string;visibility:string;author:string;created_at:string};

const navigation: {id:Page;label:string;icon:typeof Activity;group:string}[] = [
  {id:"overview",label:"Overview",icon:BarChart3,group:"WORKSPACE"},
  {id:"cases",label:"Case files",icon:FolderKanban,group:"WORKSPACE"},
  {id:"evidence",label:"Evidence desk",icon:FileSearch,group:"INTELLIGENCE"},
  {id:"hypotheses",label:"Hypothesis board",icon:BookOpen,group:"INTELLIGENCE"},
  {id:"notes",label:"Analyst notes",icon:MessageSquareText,group:"RECORDS"},
  {id:"activity",label:"Activity log",icon:Activity,group:"RECORDS"},
  {id:"reports",label:"Reports",icon:Archive,group:"RECORDS"},
  {id:"settings",label:"Workspace settings",icon:Settings,group:"SYSTEM"},
];

function App(){
 const {cases,selected,setSelected,detail,analysis,loading,online,reload}=useCaseWorkspace();
 const [page,setPage]=useState<Page>(()=>{const route=window.location.hash.slice(1) as Page;return navigation.some(item=>item.id===route)?route:"overview";});
 useEffect(()=>{const syncRoute=()=>{const route=window.location.hash.slice(1) as Page;if(navigation.some(item=>item.id===route))setPage(route);};window.addEventListener("hashchange",syncRoute);syncRoute();return()=>window.removeEventListener("hashchange",syncRoute);},[]);
 const navigate=(next:Page)=>{if(window.location.hash!=="#"+next)window.location.hash=next;setPage(next);};
 const [query,setQuery]=useState(""),[filter,setFilter]=useState("ALL");
 const [eventFilter,setEventFilter]=useState("ALL"),[eventQuery,setEventQuery]=useState("");
 const [token,setToken]=useState(()=>sessionStorage.getItem("ooo_token")||"");
 const [username,setUsername]=useState(()=>sessionStorage.getItem("ooo_user")||"");
 const [role,setRole]=useState(()=>sessionStorage.getItem("ooo_role")||"viewer");
 const [loginOpen,setLoginOpen]=useState(false),[loginName,setLoginName]=useState(""),[password,setPassword]=useState("");
 const [loginError,setLoginError]=useState(""),[audit,setAudit]=useState<AuditRow[]>([]);
 const [auditError,setAuditError]=useState("");
 const [notes,setNotes]=useState<NoteRow[]>([]);
 useEffect(()=>{if(!token){setRole("viewer");return;}fetchJson<{role:string;username:string}>("/auth/me/").then(profile=>{setRole(profile.role);sessionStorage.setItem("ooo_role",profile.role);setUsername(profile.username);}).catch(()=>setRole("viewer"));},[token]);
 const active=cases.find(c=>c.id===selected)||cases[0];
 const filtered=useMemo(()=>cases.filter(c=>(filter==="ALL"||c.status===filter)&&[c.id,c.title,c.category,c.summary].join(" ").toLowerCase().includes(query.toLowerCase())),[cases,filter,query]);

 useEffect(()=>{
  if(!token||role==="viewer"||!active?.uuid){setAudit([]);return;}
  const controller=new AbortController();
  fetchJson<AuditRow[]>(`/cases/${active.uuid}/audit/`,controller.signal).then(setAudit).catch(()=>setAuditError("Activity history is unavailable for this case."));
  return ()=>controller.abort();
 },[token,role,active?.uuid]);

 useEffect(()=>{if(!token||role==="viewer"||!active?.uuid){setNotes([]);return;}const controller=new AbortController();fetchJson<NoteRow[]>(`/cases/${active.uuid}/notes/`,controller.signal).then(setNotes).catch(()=>setNotes([]));return()=>controller.abort();},[token,role,active?.uuid,detail]);
 async function signIn(event:React.FormEvent){
  event.preventDefault();setLoginError("");
  try{
   const response=await fetch(apiUrl("/auth/token/"),{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({username:loginName,password})});
   const data=await response.json();
   if(!response.ok)throw new Error("Credentials were not accepted.");
   sessionStorage.setItem("ooo_token",data.token);sessionStorage.setItem("ooo_user",loginName);
   setToken(data.token);setUsername(loginName);setPassword("");setLoginOpen(false);
  }catch(error){setLoginError(error instanceof Error?error.message:"Sign in failed.");}
 }
 function signOut(){const currentToken=sessionStorage.getItem("ooo_token");if(currentToken)void fetch(apiUrl("/auth/logout/"),{method:"POST",headers:{Authorization:"Token "+currentToken}});sessionStorage.removeItem("ooo_token");sessionStorage.removeItem("ooo_user");sessionStorage.removeItem("ooo_role");setToken("");setUsername("");setRole("viewer");setAudit([]);}
 const openCase=(id:string)=>{setSelected(id);navigate("cases");};

 return <main className="workspace">
  <header className="app-topbar">
   <a className="app-brand" href="#overview" onClick={e=>{e.preventDefault();navigate("overview")}}>
    <span className="brand-symbol">O/O</span><span className="brand-name">OUT OF ORDER<small>INCIDENT INTELLIGENCE</small></span>
   </a>
   <div className="topbar-status"><i className={online?"live":"offline"}/>{online?"API CONNECTED":"LOCAL MODE"}<span className="topbar-divider"/>WORKSPACE / 001</div>
   <div className="topbar-actions">
    {token?<><span className="signed-user"><CheckCircle2 size={14}/>{username} / {role.toUpperCase()}</span><button className="quiet-button" onClick={signOut}><LogOut size={15}/> SIGN OUT</button></>:<button className="quiet-button" onClick={()=>setLoginOpen(!loginOpen)}><LogIn size={15}/> WORKSPACE SIGN IN</button>}
   </div>
   {loginOpen&&<form className="login-popover" onSubmit={signIn}>
    <div className="popover-kicker">RESTRICTED ACCESS / ANALYST</div><label>USERNAME<input value={loginName} onChange={e=>setLoginName(e.target.value)} autoComplete="username" required/></label>
    <label>PASSWORD<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required/></label>
    {loginError&&<p className="form-error">{loginError}</p>}<button className="red-button" type="submit">AUTHENTICATE <ArrowUpRight size={14}/></button>
   </form>}
  </header>

  <div className="workspace-layout">
   <aside className="side-rail">
    <div className="rail-caption">NAVIGATION</div>
    {["WORKSPACE","INTELLIGENCE","RECORDS","SYSTEM"].map(group=><div className="nav-group" key={group}>
     <div className="nav-group-label">{group}</div>
     {navigation.filter(item=>item.group===group).map(item=><button key={item.id} className={"nav-item "+(page===item.id?"active":"")} onClick={()=>navigate(item.id)}>
      <item.icon size={16}/><span>{item.label}</span>{page===item.id&&<b/>}
     </button>)}
    </div>)}
    <div className="rail-bottom"><div className="rail-status"><Radio size={14}/><span>RECORD SYSTEM</span><b>OPERATIONAL</b></div><div className="rail-version">VORNEX LABS / BUILD 0.2</div></div>
   </aside>

   <div className="page-canvas">
    <div className="page-breadcrumb"><span>OUT OF ORDER</span><span>/</span><b>{navigation.find(n=>n.id===page)?.label.toUpperCase()}</b><span className="breadcrumb-spacer"/><span>30 NOV 2026</span></div>

    {page==="overview"&&<section className="page-content">
     <div className="page-heading"><div><div className="eyebrow">COMMAND CENTER / 01</div><h1>Incident overview<span>.</span></h1><p>A working view of active investigations, indexed evidence and unresolved signals.</p></div><button className="red-button" onClick={()=>navigate("cases")}>OPEN CASE REGISTER <ArrowUpRight size={15}/></button></div>
     <div className="metric-grid">
      <Metric label="TOTAL CASE FILES" value={cases.length.toString().padStart(2,"0")} note="Indexed incidents"/>
      <Metric label="UNDER REVIEW" value={cases.filter(c=>c.status!=="RESOLVED").length.toString().padStart(2,"0")} note="Require investigation"/>
      <Metric label="CRITICAL PRIORITY" value={cases.filter(c=>c.severity==="CRITICAL").length.toString().padStart(2,"0")} note="Highest severity"/>
      <Metric label="EVIDENCE INDEXED" value={cases.reduce((sum,c)=>sum+c.signals,0).toString().padStart(2,"0")} note="Across visible cases"/>
     </div>
     <div className="dashboard-columns">
      <section className="surface-panel"><PanelHead index="01" title="RECENT CASE FILES" action="VIEW REGISTER" onAction={()=>navigate("cases")}/>
       <div className="recent-list">{cases.slice(0,5).map(c=><button className="recent-case" key={c.id} onClick={()=>openCase(c.id)}><span className="case-ref">{c.id}</span><span className="recent-title">{c.title}<small>{c.category} / {c.impact}</small></span><span className={"severity-tag "+c.severity.toLowerCase()}>{c.severity}</span><ArrowUpRight size={15}/></button>)}</div>
      </section>
      <section className="surface-panel signal-panel"><PanelHead index="02" title="SYSTEM STATUS"/>
       <div className="status-block"><span>API CONNECTION</span><b className={online?"status-good":"status-warn"}>{online?"CONNECTED":"LOCAL FALLBACK"}</b></div>
       <div className="status-block"><span>ANALYST SESSION</span><b>{token?"AUTHENTICATED":"READ ONLY"}</b></div>
       <div className="status-block"><span>CORRELATION ENGINE</span><b>RULE-BASED / INITIAL</b></div>
       <p className="method-note">The current correlation engine is deterministic and explainable. Findings remain provisional and require analyst review.</p>
      </section>
     </div>
     <section className="principle-strip"><ShieldAlert size={18}/><div><b>INVESTIGATIVE STANDARD</b><span>Every conclusion must point back to evidence. Correlation is a lead, not proof.</span></div><span>PROTOCOL / 001</span></section>
    </section>}

    {page==="cases"&&<section className="page-content">
     <div className="page-heading"><div><div className="eyebrow">INVESTIGATION / 02</div><h1>Case register<span>.</span></h1><p>Browse incident files and inspect the evidence trail behind each event.</p></div><div className="heading-stamp">ARCHIVE<br/>VOL. 001</div></div>
     <CaseArchive cases={filtered} selected={selected} onSelect={setSelected} query={query} onQueryChange={setQuery} filter={filter} onFilterChange={setFilter}/>
     {token&&role!=="viewer"?<WorkflowDesk key={active?.uuid} caseUuid={active?.uuid} caseItem={active} hypotheses={analysis?.hypotheses||[]} evidence={detail?.evidence||[]} onSaved={reload}/>:<div className="access-notice"><ShieldAlert size={22}/><div><b>ANALYST AUTHENTICATION REQUIRED</b><span>Sign in to create case files, ingest evidence and record analyst decisions.</span></div><button onClick={()=>setLoginOpen(true)}>SIGN IN ↗</button></div>}
     <div className="case-study" id="investigation"><div className="section-topline"><span>ACTIVE DOSSIER / {active?.id||"—"}</span><span>SELECTED CASE ↘</span></div><CaseHeader item={active}/>
      <div className="investigation-grid"><TimelinePanel events={detail?.events||[]} loading={loading} query={eventQuery} onQueryChange={setEventQuery} filter={eventFilter} onFilterChange={setEventFilter}/><EvidencePanel evidence={detail?.evidence||[]} loading={loading}/></div>
      <AnalysisWorkspace analysis={analysis}/>
      <div className="caution-note"><b>† INVESTIGATIVE CAUTION</b><span>Findings are provisional and limited to the evidence currently indexed. Correlation does not establish causation.</span></div>
     </div>
    </section>}

    {page==="evidence"&&<section className="page-content">
     <div className="page-heading"><div><div className="eyebrow">INTELLIGENCE / 03</div><h1>Evidence desk<span>.</span></h1><p>Inspect source records and raw payloads attached to the selected incident.</p></div><div className="heading-stamp">SOURCE<br/>MATERIAL</div></div>
     <div className="context-banner"><span>ACTIVE CASE</span><b>{active?.id||"NO CASE SELECTED"}</b><span>{active?.title||"Select a case in the register to inspect evidence."}</span><button onClick={()=>navigate("cases")}>CHANGE CASE ↗</button></div>
     <div className="evidence-page-grid"><div className="evidence-page-summary"><span>INDEXED RECORDS</span><strong>{detail?.evidence.length??"—"}</strong><p>Evidence entries linked to this case file.</p><span>SOURCE INTEGRITY</span><strong>TRACEABLE</strong><p>Each record retains its source and occurrence timestamp.</p></div><EvidencePanel evidence={detail?.evidence||[]} loading={loading}/></div>
    </section>}

    {page==="hypotheses"&&<section className="page-content">
     <div className="page-heading"><div><div className="eyebrow">INTELLIGENCE / 04</div><h1>Hypothesis board<span>.</span></h1><p>Review competing explanations and the evidence supporting or contradicting them.</p></div><div className="heading-stamp">NO ASSUMPTIONS<br/>WITHOUT EVIDENCE</div></div>
     <div className="context-banner"><span>ACTIVE CASE</span><b>{active?.id||"—"}</b><span>{active?.title||""}</span><button onClick={()=>navigate("cases")}>CHANGE CASE ↗</button></div>
     <AnalysisWorkspace analysis={analysis}/>
     <p className="method-note standalone-note">Confidence values are calculated from linked supporting and contradicting records. They are not statistical probabilities or proof of causation.</p>
    </section>}

    {page==="notes"&&<NotesPage active={active} notes={notes} canRead={!!token&&role!=="viewer"} onSignIn={()=>setLoginOpen(true)} onChangeCase={()=>navigate("cases")}/>}
    {page==="activity"&&<section className="page-content">
     <div className="page-heading"><div><div className="eyebrow">RECORDS / 06</div><h1>Activity log<span>.</span></h1><p>A chronological record of analyst actions affecting the selected case.</p></div><div className="heading-stamp">AUDIT<br/>TRAIL</div></div>
     {!token||role==="viewer"?<div className="access-notice"><ShieldAlert size={22}/><div><b>ANALYST AUTHENTICATION REQUIRED</b><span>Sign in with an analyst or administrator account to view the protected audit trail.</span></div><button onClick={()=>setLoginOpen(true)}>SIGN IN ↗</button></div>:<section className="surface-panel activity-panel"><PanelHead index="06" title={"AUDIT ENTRIES / "+(active?.id||"—")}/>
      {auditError&&<p className="form-error">{auditError}</p>}{audit.length?audit.map(row=><div className="audit-row" key={row.id}><span className="audit-time">{new Date(row.created_at).toLocaleString()}</span><b>{row.action.replaceAll("."," / ").toUpperCase()}</b><span>{row.target_type} · {row.target_id.slice(0,8)}</span><small>BY {row.actor}</small></div>):<div className="empty-state">NO RECORDED ACTIONS FOR THIS CASE.</div>}
     </section>}
    </section>}

    {page==="reports"&&<section className="page-content">
     <div className="page-heading"><div><div className="eyebrow">RECORDS / 07</div><h1>Reports & findings<span>.</span></h1><p>A concise intelligence summary generated from the currently indexed incident records.</p></div><div className="heading-stamp">FIELD<br/>SUMMARY</div></div>
     <div className="report-cover"><div className="report-export-actions"><button onClick={()=>downloadCaseReport("md",active,detail,analysis)}>EXPORT MARKDOWN ↓</button><button onClick={()=>downloadCaseReport("json",active,detail,analysis)}>EXPORT JSON ↓</button></div><div className="report-cover-top"><span>OUT OF ORDER / INVESTIGATION REPORT</span><span>O/O — {active?.id||"0000"}</span></div><div className="report-title">THE INCIDENT<br/><em>RECORD.</em></div><div className="report-cover-meta"><span>SUBJECT<b>{active?.title||"No case selected"}</b></span><span>CLASSIFICATION<b>{active?.severity||"—"}</b></span><span>STATUS<b>{active?.status||"—"}</b></span></div></div>
     <div className="report-grid"><div className="surface-panel"><PanelHead index="01" title="CASE SUMMARY"/><p>{active?.summary||"Select a case to generate a report summary."}</p></div><div className="surface-panel"><PanelHead index="02" title="CURRENT FINDING"/><p>{analysis?.findings.root_cause_candidate||"No root-cause candidate is currently available."}</p><strong className="report-confidence">{analysis?analysis.findings.confidence+"% CONFIDENCE":"—"}</strong></div></div>
     <div className="report-footnote">PRELIMINARY OUTPUT / GENERATED FROM THE CURRENT LOCAL DATASET / HUMAN REVIEW REQUIRED</div>
    </section>}

    {page==="settings"&&<section className="page-content">
     <div className="page-heading"><div><div className="eyebrow">SYSTEM / 08</div><h1>Workspace settings<span>.</span></h1><p>Session and environment information for this investigation workspace.</p></div><div className="heading-stamp">SYSTEM<br/>CONTROL</div></div>
     <div className="settings-list">
      <Setting label="WORKSPACE NAME" value="OUT OF ORDER / INCIDENT INTELLIGENCE"/>
      <Setting label="APPLICATION VERSION" value="0.2.0 / DEVELOPMENT"/>
      <Setting label="API ENDPOINT" value="127.0.0.1:8010 / LOCAL"/>
      <Setting label="SESSION STATUS" value={token?"AUTHENTICATED ANALYST SESSION":"PUBLIC / READ-ONLY SESSION"}/>
      <Setting label="ACTIVE USER" value={username||"NOT SIGNED IN"}/>
      <Setting label="DATA CLASSIFICATION" value="ILLUSTRATIVE INCIDENT RECORDS"/>
     </div>
     <div className="method-note standalone-note">Authentication currently uses Django REST Framework token authentication. Production deployment still requires hardened secret management, HTTPS, account provisioning, role-based permissions and operational review.</div>
    </section>}
   </div>
  </div>
  <footer className="app-footer"><span>OUT OF ORDER® / INCIDENT INTELLIGENCE</span><span>BUILT WITH VORNEX</span><span>ANALYSIS WITHOUT ASSUMPTION</span></footer>
 </main>;
}

function Metric({label,value,note}:{label:string;value:string;note:string}){return <div className="metric-card"><span>{label}</span><strong>{value}</strong><small>{note}</small></div>}
function PanelHead({index,title,action,onAction}:{index:string;title:string;action?:string;onAction?:()=>void}){return <div className="panel-head"><span>{index} / {title}</span>{action&&<button onClick={onAction}>{action} ↗</button>}</div>}
function Setting({label,value}:{label:string;value:string}){return <div className="setting-row"><span>{label}</span><b>{value}</b></div>}
export default App;
