import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import type { CaseAnalysis, CaseItem, Evidence } from "../../domain/types";
import { sendJson } from "../../services/api";

type Tab = "case" | "update" | "evidence" | "event" | "evidenceEdit" | "note" | "hypothesis" | "hypothesisEdit" | "link";
type Props = { caseUuid?: string; caseItem?: CaseItem; hypotheses: CaseAnalysis["hypotheses"]; evidence: Evidence[]; onSaved: () => void };
const tabs: {id:Tab;label:string}[] = [
 {id:"case",label:"NEW CASE"},{id:"update",label:"EDIT CASE"},{id:"evidence",label:"INGEST EVIDENCE"},
 {id:"event",label:"RECORD EVENT"},{id:"evidenceEdit",label:"EDIT EVIDENCE"},{id:"note",label:"ANALYST NOTE"},
 {id:"hypothesis",label:"NEW HYPOTHESIS"},{id:"hypothesisEdit",label:"EDIT HYPOTHESIS"},{id:"link",label:"LINK EVIDENCE"},
];

export function WorkflowDesk({caseUuid,caseItem,hypotheses,evidence,onSaved}:Props){
 const [tab,setTab]=useState<Tab>("evidence");
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[success,setSuccess]=useState("");
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const formElement=event.currentTarget;
  const form=new FormData(formElement);
  const value=(key:string)=>String(form.get(key)||"").trim();
  setBusy(true);setError("");setSuccess("");
  try{
   if(tab==="case"){
    await sendJson("/cases/manage/","POST",{
     reference:value("reference"),title:value("title"),category:value("category"),summary:value("summary"),
     severity:value("severity"),status:"new",detected_at:new Date(value("detected_at")).toISOString(),impact_label:value("impact_label"),
    });
    setSuccess("Case file created. Changes recorded in the audit trail.");formElement.reset();onSaved();
   }else if(!caseUuid){throw new Error("Select a case file before adding records.");}
   else if(tab==="update"){
    await sendJson(`/cases/${caseUuid}/manage/`,"PATCH",{
     title:value("title"),category:value("category"),summary:value("summary"),severity:value("severity"),
     status:value("status"),impact_label:value("impact_label"),
    });
    setSuccess("Case file updated. Changes added to the audit trail.");onSaved();
   }else if(tab==="evidence"){
    const raw=value("content");let content:Record<string,unknown>={};
    if(raw){const parsed=JSON.parse(raw);if(!parsed||Array.isArray(parsed)||typeof parsed!=="object")throw new Error("Payload must be a JSON object.");content=parsed;}
    await sendJson("/evidence/ingest/","POST",{
     case:caseUuid,reference:value("reference"),kind:value("kind"),source:value("source"),
     occurred_at:new Date(value("occurred_at")).toISOString(),description:value("description"),content,
    });
    setSuccess("Evidence record ingested and attributed.");formElement.reset();onSaved();
   }else if(tab==="event"){
    await sendJson("/events/ingest/","POST",{
     case:caseUuid,evidence:value("evidence")||null,occurred_at:new Date(value("occurred_at")).toISOString(),
     service:value("service"),event_type:value("event_type"),title:value("title"),detail:value("detail"),
    });
    setSuccess("Timeline event recorded and added to the audit trail.");formElement.reset();onSaved();
   }else if(tab==="evidenceEdit"){
    const raw=value("content");let content:Record<string,unknown>={};
    if(raw){const parsed=JSON.parse(raw);if(!parsed||Array.isArray(parsed)||typeof parsed!=="object")throw new Error("Payload must be a JSON object.");content=parsed;}
    await sendJson(`/evidence/${value("evidence_id")}/`,"PATCH",{
     reference:value("reference"),kind:value("kind"),source:value("source"),
     occurred_at:new Date(value("occurred_at")).toISOString(),description:value("description"),content,
    });
    setSuccess("Evidence updated. Original case ownership was preserved.");onSaved();
   }else if(tab==="note"){
    await sendJson(`/cases/${caseUuid}/notes/`,"POST",{body:value("body"),visibility:value("visibility")});
    setSuccess("Analyst note recorded.");formElement.reset();onSaved();
   }else if(tab==="hypothesis"){
    await sendJson(`/cases/${caseUuid}/hypotheses/`,"POST",{title:value("title"),explanation:value("explanation"),is_primary:form.get("is_primary")==="on"});
    setSuccess("Hypothesis added to the board.");formElement.reset();onSaved();
   }else if(tab==="hypothesisEdit"){
    await sendJson(`/cases/${caseUuid}/hypotheses/${value("hypothesis_id")}/`,"PATCH",{
     title:value("title"),explanation:value("explanation"),is_primary:form.get("is_primary")==="on",
    });
    setSuccess("Hypothesis updated and audit trail recorded.");onSaved();
   }else{
    await sendJson("/hypothesis-evidence/","POST",{hypothesis:value("hypothesis"),evidence:value("evidence"),stance:value("stance"),rationale:value("rationale")});
    setSuccess("Evidence linked to hypothesis.");formElement.reset();onSaved();
   }
  }catch(err){setError(err instanceof Error?err.message:"The operation could not be completed.");}
  finally{setBusy(false);}
 }
 return <section className="workflow-desk">
  <div className="workflow-head"><div><div className="eyebrow">ANALYST OPERATIONS / AUTHENTICATED</div><h2>Work the case<span>.</span></h2><p>Create records and keep the investigation trail accountable.</p></div><div className="workflow-stamp">WRITE<br/>ACCESS</div></div>
  <div className="workflow-tabs" role="tablist" aria-label="Investigation actions">{tabs.map(item=><button type="button" role="tab" aria-selected={tab===item.id} key={item.id} className={tab===item.id?"selected":""} onClick={()=>{setTab(item.id);setError("");setSuccess("");}}>{item.label}</button>)}</div>
  <form className="workflow-form" onSubmit={submit}>
   {tab==="case"&&<><div className="form-grid"><Field label="CASE REFERENCE"><input name="reference" placeholder="INC-0250" required/></Field><Field label="CASE TITLE"><input name="title" placeholder="A concise incident title" required/></Field><Field label="CATEGORY"><input name="category" placeholder="PAYMENT INTEGRITY" required/></Field><Field label="SEVERITY"><select name="severity" defaultValue="medium"><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></Field><Field label="DETECTED AT"><input name="detected_at" type="datetime-local" required/></Field><Field label="IMPACT LABEL"><input name="impact_label" placeholder="e.g. 34 customers"/></Field></div><Field label="INITIAL SUMMARY"><textarea name="summary" rows={3} required placeholder="What is known so far? Separate observations from assumptions."/></Field></>}
   {tab==="update"&&<><div className="form-grid"><Field label="CASE TITLE"><input name="title" defaultValue={caseItem?.title||""} required/></Field><Field label="CATEGORY"><input name="category" defaultValue={caseItem?.category||""} required/></Field><Field label="SEVERITY"><select name="severity" defaultValue={caseItem?.severity.toLowerCase()||"medium"}><option value="critical">Critical</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></Field><Field label="STATUS"><select name="status" defaultValue={caseItem?.status.toLowerCase().replace(" ","_")||"new"}><option value="new">New</option><option value="in_review">In review</option><option value="resolved">Resolved</option></select></Field><Field label="IMPACT LABEL"><input name="impact_label" defaultValue={caseItem?.impact||""}/></Field></div><Field label="CASE SUMMARY"><textarea name="summary" rows={4} defaultValue={caseItem?.summary||""} required/></Field></>}
   {tab==="evidence"&&<><div className="form-grid"><Field label="EVIDENCE REFERENCE"><input name="reference" placeholder="LOG-API-0042" required/></Field><Field label="EVIDENCE TYPE"><select name="kind" defaultValue="log"><option value="log">Application log</option><option value="http">HTTP exchange</option><option value="transaction">Transaction</option><option value="alert">Alert</option><option value="note">Investigation note</option></select></Field><Field label="SOURCE"><input name="source" placeholder="payment-worker-02" required/></Field><Field label="OCCURRED AT"><input name="occurred_at" type="datetime-local" required/></Field></div><Field label="DESCRIPTION"><input name="description" placeholder="Short explanation of what this record contains"/></Field><Field label="RAW PAYLOAD / JSON"><textarea name="content" rows={5} placeholder={'{\n  "request_id": "REQ-...",\n  "status": "timeout"\n}'}/></Field></>}
   {tab==="event"&&<><div className="form-grid"><Field label="EVENT TITLE"><input name="title" placeholder="Payment retry scheduled" required/></Field><Field label="SERVICE"><input name="service" placeholder="payment-worker-02" required/></Field><Field label="EVENT TYPE"><select name="event_type" defaultValue="RETRY"><option>REQUEST</option><option>RETRY</option><option>TIMEOUT</option><option>CAPTURE</option><option>DATABASE_WRITE</option><option>QUEUE_PUBLISH</option><option>QUEUE_ACK</option><option>RECONCILIATION</option><option>ERROR</option><option>RECOVERY</option></select></Field><Field label="OCCURRED AT"><input name="occurred_at" type="datetime-local" required/></Field><Field label="RELATED EVIDENCE (OPTIONAL)"><select name="evidence" defaultValue=""><option value="">No linked evidence</option>{evidence.map(item=><option key={item.id} value={item.id}>{item.reference} — {item.source}</option>)}</select></Field></div><Field label="EVENT DETAIL"><textarea name="detail" rows={3} placeholder="What happened at this point in the system?"/></Field></>}
   {tab==="evidenceEdit"&&<><Field label="RECORD TO UPDATE"><select name="evidence_id" required defaultValue=""><option value="" disabled>Select evidence record</option>{evidence.map(item=><option key={item.id} value={item.id}>{item.reference} — {item.source}</option>)}</select></Field><div className="form-grid"><Field label="NEW REFERENCE"><input name="reference" required placeholder="Updated evidence reference"/></Field><Field label="TYPE"><select name="kind" defaultValue="log"><option value="log">Application log</option><option value="http">HTTP exchange</option><option value="transaction">Transaction</option><option value="alert">Alert</option><option value="note">Investigation note</option></select></Field><Field label="SOURCE"><input name="source" required placeholder="Updated source"/></Field><Field label="OCCURRED AT"><input name="occurred_at" type="datetime-local" required/></Field></div><Field label="DESCRIPTION"><input name="description" placeholder="Updated description"/></Field><Field label="RAW PAYLOAD / JSON"><textarea name="content" rows={4} placeholder="Enter the replacement JSON object"/></Field></>}
   {tab==="note"&&<><Field label="ANALYST OBSERVATION"><textarea name="body" rows={6} required placeholder="Record what you observed, what remains uncertain, and what should be checked next."/></Field><Field label="VISIBILITY"><select name="visibility" defaultValue="team"><option value="team">Team — visible to authenticated analysts</option><option value="private">Private — only visible to the author</option></select></Field></>}
   {tab==="hypothesis"&&<><Field label="HYPOTHESIS TITLE"><input name="title" placeholder="A testable explanation" required/></Field><Field label="RATIONALE"><textarea name="explanation" rows={5} placeholder="Describe the mechanism and what evidence would falsify it."/></Field><label className="workflow-check"><input name="is_primary" type="checkbox"/> Mark as primary candidate</label></>}
   {tab==="hypothesisEdit"&&<><Field label="HYPOTHESIS TO UPDATE"><select name="hypothesis_id" required defaultValue=""><option value="" disabled>Select hypothesis</option>{hypotheses.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></Field><Field label="UPDATED TITLE"><input name="title" required placeholder="Revised testable explanation"/></Field><Field label="UPDATED RATIONALE"><textarea name="explanation" rows={4} placeholder="What changed in the explanation?"/></Field><label className="workflow-check"><input name="is_primary" type="checkbox"/> Set as primary candidate</label></>}
   {tab==="link"&&<><div className="form-grid"><Field label="HYPOTHESIS"><select name="hypothesis" required defaultValue=""><option value="" disabled>Select hypothesis</option>{hypotheses.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></Field><Field label="EVIDENCE RECORD"><select name="evidence" required defaultValue=""><option value="" disabled>Select evidence</option>{evidence.map(item=><option key={item.id} value={item.id}>{item.reference} — {item.source}</option>)}</select></Field><Field label="RELATIONSHIP"><select name="stance" defaultValue="supports"><option value="supports">Supports hypothesis</option><option value="contradicts">Contradicts hypothesis</option></select></Field></div><Field label="ANALYST RATIONALE"><textarea name="rationale" rows={4} placeholder="Explain why this record supports or contradicts the hypothesis."/></Field></>}
   {error&&<p className="form-error workflow-message" role="alert">{error}</p>}{success&&<p className="workflow-success" role="status"><Check size={14}/>{success}</p>}
   <div className="workflow-submit-row"><span>{tab==="case"?"Creates a new case file.":"Action is attributed to the authenticated analyst and recorded in the audit trail."}</span><button className="red-button" disabled={busy}>{busy?"SAVING…":"SAVE RECORD"} <ArrowUpRight size={14}/></button></div>
  </form>
 </section>;
}
function Field({label,children}:{label:string;children:ReactNode}){return <label className="workflow-field"><span>{label}</span>{children}</label>}
