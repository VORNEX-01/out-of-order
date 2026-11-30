import { ShieldAlert } from "lucide-react";
import type { CaseItem } from "../../domain/types";

type NoteRow={id:string;body:string;visibility:string;author:string;created_at:string};
type Props={active?:CaseItem;notes:NoteRow[];canRead:boolean;onSignIn:()=>void;onChangeCase:()=>void};

export function NotesPage({active,notes,canRead,onSignIn,onChangeCase}:Props){
 return <section className="page-content">
  <div className="page-heading"><div><div className="eyebrow">RECORDS / 05</div><h1>Analyst notes<span>.</span></h1><p>Observations and working context attached to the active incident.</p></div><div className="heading-stamp">FIELD<br/>NOTES</div></div>
  <div className="context-banner"><span>ACTIVE CASE</span><b>{active?.id||"—"}</b><span>{active?.title||"No case selected"}</span><button onClick={onChangeCase}>CHANGE CASE ↗</button></div>
  {!canRead?<div className="access-notice"><ShieldAlert size={22}/><div><b>ANALYST ACCESS REQUIRED</b><span>Sign in with an analyst or administrator account to view notes.</span></div><button onClick={onSignIn}>SIGN IN ↗</button></div>:
   <section className="surface-panel activity-panel"><div className="panel-head"><span>05 / NOTES — {active?.id||"—"}</span><span>{notes.length} RECORDS</span></div>
    {notes.length?notes.map(note=><article className="note-card" key={note.id}><div className="note-meta"><b>{note.author}</b><span>{note.visibility.toUpperCase()}</span><time>{new Date(note.created_at).toLocaleString()}</time></div><p>{note.body}</p></article>):<div className="empty-state">NO ANALYST NOTES RECORDED FOR THIS CASE.</div>}
   </section>}
 </section>;
}
