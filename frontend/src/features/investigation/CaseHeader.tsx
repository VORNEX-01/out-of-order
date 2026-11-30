import { Clock3 } from "lucide-react";
import type { CaseItem } from "../../domain/types";

export function CaseHeader({item}:{item:CaseItem}){
 return <>
  <div className="case-study-head"><div><div className="case-ref">{item.id} <span>/{item.category}</span></div><h2>{item.title}<sup>†</sup></h2><p>{item.summary}</p></div><div className="case-seal"><span>CASE</span><b>{item.id.slice(-4)}</b><span>{item.severity} PRIORITY</span></div></div>
  <div className="case-facts"><div><small>FIRST DETECTED</small><b><Clock3 size={14}/>{item.time}</b></div><div><small>ESTIMATED IMPACT</small><b>{item.impact}</b></div><div><small>LINKED SIGNALS</small><b>{item.signals} RECORDS</b></div><div><small>CASE STATUS</small><b className="red-text">{item.status}</b></div></div>
 </>;
}
