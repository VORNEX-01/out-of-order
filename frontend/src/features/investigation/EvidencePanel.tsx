import { useState } from "react";
import { FileText, ChevronRight } from "lucide-react";
import type { Evidence } from "../../domain/types";

type Props={evidence:Evidence[];loading:boolean};

export function EvidencePanel({evidence,loading}:Props){
 const [showAll,setShowAll]=useState(false);
 const [selected,setSelected]=useState<string|null>(null);
 const visible=showAll?evidence:evidence.slice(0,4);
 return <div className="evidence-panel">
  <div className="panel-title"><span><FileText size={15}/> EVIDENCE INDEX</span><small>{evidence.length} RECORDS</small></div>
  {loading?<div className="loading-line">INDEXING SOURCE MATERIAL...</div>:visible.map((item,index)=><div className="evidence-item" key={item.id}>
   <button className={"evidence-row "+(selected===item.id?"evidence-selected":"")} onClick={()=>setSelected(current=>current===item.id?null:item.id)}>
    <div className="evidence-index">{String(index+1).padStart(2,"0")}</div><div><b>{item.reference}</b><small>{item.kind.toUpperCase()} / {item.source}</small><p>{item.description}</p><em>{selected===item.id?"CLOSE SOURCE RECORD":"INSPECT SOURCE RECORD"}</em></div>
   </button>
   {selected===item.id&&<pre className="raw-evidence">{JSON.stringify(item.content||{description:item.description,occurred_at:item.occurred_at},null,2)}</pre>}
  </div>)}
  {!loading&&!evidence.length&&<div className="loading-line">NO EVIDENCE RECORDS AVAILABLE.</div>}
  {evidence.length>4&&<button className="show-evidence" onClick={()=>setShowAll(value=>!value)}>{showAll?"COLLAPSE INDEX":"SHOW ALL "+evidence.length+" RECORDS"} <ChevronRight size={13}/></button>}
 </div>;
}
