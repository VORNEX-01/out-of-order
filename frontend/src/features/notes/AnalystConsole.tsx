import { useEffect, useState, type FormEvent } from "react";
import { Activity, ArrowUpRight, Check, LockKeyhole, LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import type { CaseAnalysis, CaseItem, Evidence } from "../../domain/types";
import { fetchJson, sendJson } from "../../services/api";
import { WorkflowDesk } from "../workflows/WorkflowDesk";

type Analyst = { authenticated: boolean; username: string; role: "administrator" | "analyst" | "viewer" };
type Note = { id: string; body: string; visibility: string; author: string; created_at: string };
type AuditRow = { id: string; action: string; target_type: string; target_id: string; actor: string; changes: Record<string, unknown>; created_at: string };
type Props = { caseUuid?: string; caseItem?: CaseItem; hypotheses: CaseAnalysis["hypotheses"]; evidence: Evidence[]; onSaved: () => void };

export function AnalystConsole({ caseUuid, caseItem, hypotheses, evidence, onSaved }: Props) {
 const [analyst, setAnalyst] = useState<Analyst | null>(null);
 const [username, setUsername] = useState("");
 const [password, setPassword] = useState("");
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState("");
 const [notes, setNotes] = useState<Note[]>([]);
 const [audit, setAudit] = useState<AuditRow[]>([]);
 const [feedBusy, setFeedBusy] = useState(false);
 const [revision, setRevision] = useState(0);
 const canWrite = analyst?.role === "analyst" || analyst?.role === "administrator";

 useEffect(() => {
  if (!sessionStorage.getItem("ooo_token")) return;
  fetchJson<Analyst>("/auth/me/").then(setAnalyst).catch(() => {
   sessionStorage.removeItem("ooo_token"); setAnalyst(null);
  });
 }, []);

 useEffect(() => {
  if (!canWrite || !caseUuid) { setNotes([]); setAudit([]); return; }
  const controller = new AbortController();
  setFeedBusy(true);
  Promise.all([
   fetchJson<{results?: Note[]} | Note[]>(`/cases/${caseUuid}/notes/`, controller.signal),
   fetchJson<AuditRow[]>(`/cases/${caseUuid}/audit/`, controller.signal),
  ]).then(([notePayload, auditRows]) => {
   setNotes(Array.isArray(notePayload) ? notePayload : notePayload.results || []);
   setAudit(auditRows);
  }).catch(() => {
   if (!controller.signal.aborted) { setNotes([]); setAudit([]); }
  }).finally(() => { if (!controller.signal.aborted) setFeedBusy(false); });
  return () => controller.abort();
 }, [canWrite, caseUuid, revision]);

 async function login(event: FormEvent<HTMLFormElement>) {
  event.preventDefault(); setBusy(true); setError("");
  try {
   const result = await sendJson<{token: string}>("/auth/token/", "POST", { username, password });
   sessionStorage.setItem("ooo_token", result.token);
   const profile = await fetchJson<Analyst>("/auth/me/");
   setAnalyst(profile); setPassword("");
  } catch (reason) {
   sessionStorage.removeItem("ooo_token");
   setError(reason instanceof Error ? reason.message : "Sign-in failed. Check the credentials and try again.");
  } finally { setBusy(false); }
 }

 async function logout() {
  setBusy(true);
  try { await sendJson("/auth/logout/", "POST", {}); } catch { /* Clear an expired local session too. */ }
  finally {
   sessionStorage.removeItem("ooo_token"); setAnalyst(null); setNotes([]); setAudit([]); setBusy(false);
  }
 }

 const refresh = () => { setRevision(value => value + 1); onSaved(); };
 const time = (value: string) => new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

 return <section className="analyst-portal section-wrap" id="analyst-desk">
  <div className="section-index light"><span>06 / THE ANALYST DESK</span><span>AUTHENTICATED OPERATIONS</span></div>
  <div className="portal-heading">
   <div><span className="portal-kicker"><i/> PRIVATE WORKSPACE / CONTROLLED ACCESS</span><h2>THE WORK<br/><em>BEHIND THE RECORD.</em></h2><p>Ingest source material, reconstruct events, challenge hypotheses and preserve every material change in an attributable audit trail.</p></div>
   <div className="portal-index-stamp"><ShieldCheck size={25}/><b>TRACEABLE<br/>OPERATIONS</b><small>ROLE-BASED ACCESS</small></div>
  </div>
  {!analyst ? <div className="portal-login">
   <div className="portal-login-copy"><LockKeyhole size={23}/><span>RESTRICTED / ANALYST ACCESS</span><h3>Sign in to work the case.</h3><p>Public visitors can inspect the illustrative case files. Editing investigation records requires an analyst account provisioned by the workspace administrator.</p><small>NO PUBLIC REGISTRATION / NO SHARED DEMO PASSWORD</small></div>
   <form onSubmit={login} className="portal-login-form">
    <label>ANALYST IDENTIFIER<input autoComplete="username" value={username} onChange={event=>setUsername(event.target.value)} required placeholder="Username"/></label>
    <label>ACCESS CREDENTIAL<input autoComplete="current-password" type="password" value={password} onChange={event=>setPassword(event.target.value)} required placeholder="Password"/></label>
    {error&&<p className="portal-error" role="alert">{error}</p>}
    <button className="button-red" disabled={busy}>{busy?"VERIFYING ACCESS":"AUTHENTICATE"} <ArrowUpRight size={15}/></button>
   </form>
  </div> : <div className="portal-authenticated">
   <div className="portal-session-bar"><div><span className="portal-live-dot"/><b>{analyst.username}</b><small>{analyst.role.toUpperCase()} / SESSION ACTIVE</small></div><button onClick={logout} disabled={busy}><LogOut size={14}/> END SESSION</button></div>
   {!canWrite ? <div className="portal-readonly"><LockKeyhole size={20}/><div><b>READ-ONLY ROLE</b><span>This account cannot modify investigation data. Request Analyst or Administrator membership.</span></div></div> :
    <>
     <div className="portal-case-context"><span>ACTIVE CASE CONTEXT</span><b>{caseItem?.id || "NO CASE SELECTED"}</b><small>{caseItem?.title || "Choose a case from the register above."}</small><button onClick={refresh}><RefreshCw size={13}/> REFRESH RECORDS</button></div>
     {caseUuid ? <WorkflowDesk caseUuid={caseUuid} caseItem={caseItem} hypotheses={hypotheses} evidence={evidence} onSaved={refresh}/> :
      <div className="portal-readonly"><Activity size={20}/><div><b>SELECT A CASE FIRST</b><span>Choose an incident in the Case Register to create evidence, timeline events, analyst notes and hypotheses.</span></div></div>}
     <div className="portal-ledger-grid">
      <section className="portal-ledger"><div className="portal-ledger-head"><span>01 / ANALYST NOTES</span><b>{notes.length.toString().padStart(2,"0")} ENTRIES</b></div>
       {feedBusy?<p className="portal-empty">LOADING NOTE REGISTER...</p>:notes.length?notes.map(note=><article key={note.id}><div><b>{note.author}</b><span>{note.visibility.toUpperCase()} / {time(note.created_at)}</span></div><p>{note.body}</p></article>):<p className="portal-empty">NO NOTES RECORDED FOR THIS CASE.</p>}
      </section>
      <section className="portal-ledger"><div className="portal-ledger-head"><span>02 / AUDIT TRAIL</span><b>{audit.length.toString().padStart(2,"0")} EVENTS</b></div>
       {feedBusy?<p className="portal-empty">VERIFYING AUDIT RECORDS...</p>:audit.length?audit.map(row=><article key={row.id}><div><b>{row.action.replaceAll("."," / ").toUpperCase()}</b><span>{row.actor} / {time(row.created_at)}</span></div><p>{row.target_type.toUpperCase()} {row.target_id ? "· "+row.target_id.slice(0,8) : ""}{Object.keys(row.changes||{}).length ? " · "+Object.keys(row.changes).join(", ") : ""}</p></article>):<p className="portal-empty">NO AUDIT EVENTS FOR THIS CASE.</p>}
      </section>
     </div>
    </>}
  </div>}
  <div className="portal-footnote"><Check size={13}/><span>CASE CHANGES ARE ATTRIBUTED. PRIVATE NOTES ARE AUTHOR-SCOPED. PUBLIC ARCHIVE DATA IS DEMONSTRATION MATERIAL.</span></div>
 </section>;
}
