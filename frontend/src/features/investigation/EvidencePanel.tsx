import { useMemo, useState } from "react";
import { FileText, ChevronRight, Search } from "lucide-react";
import type { Evidence } from "../../domain/types";

type Props={evidence:Evidence[];loading:boolean};

export function EvidencePanel({evidence,loading}:Props){
 const [showAll,setShowAll]=useState(false);
 const [selected,setSelected]=useState<string|null>(null);
 const [query,setQuery]=useState("");
 const [kind,setKind]=useState("ALL");
 const kinds=useMemo(()=>Array.from(new Set(evidence.map(item=>item.kind.toUpperCase()))),[evidence]);
 const filtered=evidence.filter(item=>(kind==="ALL"||item.kind.toUpperCase()===kind)&&[item.reference,item.kind,item.source,item.description].join(" ").toLowerCase().includes(query.toLowerCase()));
 const visible=showAll?filtered:filtered.slice(0,4);
 return <div className="evidence-panel">
  <div className="panel-title"><span><FileText size={15}/> EVIDENCE INDEX</span><small>{filtered.length} / {evidence.length} RECORDS</small></div>
  <div className="evidence-tools"><label><Search size={13}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search reference, source, description"/></label><select value={kind} onChange={event=>setKind(event.target.value)}><option value="ALL">ALL TYPES</option>{kinds.map(value=><option key={value} value={value}>{value}</option>)}</select></div>
  {loading?<div className="loading-line">INDEXING SOURCE MATERIAL...</div>:visible.map((item,index)=><div className="evidence-item" key={item.id}>
   <button className={"evidence-row "+(selected===item.id?"evidence-selected":"")} onClick={()=>setSelected(current=>current===item.id?null:item.id)}>
    <div className="evidence-index">{String(index+1).padStart(2,"0")}</div><div><b>{item.reference}</b><small>{item.kind.toUpperCase()} / {item.source}</small><p>{item.description}</p><em>{selected===item.id?"CLOSE SOURCE RECORD":"INSPECT SOURCE RECORD"}</em></div>
   </button>
   {selected===item.id&&<pre className="raw-evidence">{JSON.stringify(item.content||{description:item.description,occurred_at:item.occurred_at},null,2)}</pre>}
  </div>)}
  {!loading&&!filtered.length&&<div className="loading-line">{evidence.length?"NO RECORDS MATCH THE CURRENT FILTER.":"NO EVIDENCE RECORDS AVAILABLE."}</div>}
  {filtered.length>4&&<button className="show-evidence" onClick={()=>setShowAll(value=>!value)}>{showAll?"COLLAPSE INDEX":"SHOW ALL "+filtered.length+" RECORDS"} <ChevronRight size={13}/></button>}
 </div>;
}
