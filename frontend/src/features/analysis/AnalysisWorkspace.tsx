import { Crosshair, Fingerprint, Network } from "lucide-react";
import type { CaseAnalysis } from "../../domain/types";

type Props={analysis:CaseAnalysis|null};

export function AnalysisWorkspace({analysis}:Props){
 const nodes=analysis?.graph.nodes??[];
 const edges=analysis?.graph.edges??[];
 const position=(id:string)=>{const index=nodes.findIndex(node=>node.id===id);return{x:index%2===0?54:246,y:42+Math.floor(index/2)*88};};
 return <div className="analysis-section">
  <div className="analysis-heading"><span>04 / CORRELATION & FINDINGS</span><span className="method-note">{analysis?.summary.method?.replaceAll("_"," ")||"EXPLAINABLE RULE-BASED ANALYSIS"}</span></div>
  <div className="analysis-grid">
   <div className="connection-panel">
    <div className="panel-title"><span><Network size={15}/> CONNECTIONS</span><small>{analysis?.summary.relationship_count??"—"} LINKS</small></div>
    {nodes.length>0&&<svg className="network-map" viewBox="0 0 300 220" role="img" aria-label="Evidence relationship graph">
     {edges.map((edge,index)=>{const from=position(edge.source),to=position(edge.target);return <line key={index} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={edge.strength>=.8?"#c94b40":"#82776b"} strokeWidth={Math.max(1,edge.strength*3)} strokeDasharray={edge.strength<.5?"4 4":"none"}/>})}
     {nodes.map((node,index)=>{const point=position(node.id);return <g key={node.id}><circle cx={point.x} cy={point.y} r="17" fill="#24201e" stroke={index===0?"#e15a4f":"#b9aa98"} strokeWidth="1.5"/><text x={point.x} y={point.y+3} textAnchor="middle" fill="#eee9df" fontSize="7" fontFamily="DM Mono">{String(index+1).padStart(2,"0")}</text><text x={point.x} y={point.y+31} textAnchor="middle" fill="#c7bfb4" fontSize="8" fontFamily="DM Mono">{node.reference}</text></g>})}
    </svg>}
    {edges.length?edges.map((edge,index)=><div className="connection-row" key={edge.source+edge.target+index}><div><b>{nodes.find(node=>node.id===edge.source)?.reference??"UNKNOWN"}</b><span>↔</span><b>{nodes.find(node=>node.id===edge.target)?.reference??"UNKNOWN"}</b></div><small>{edge.reason.replaceAll("_"," ").toUpperCase()} · {Math.round(edge.strength*100)}% LINK STRENGTH</small>{edge.shared_identifiers.length>0&&<em>SHARED: {edge.shared_identifiers.join(" / ")}</em>}</div>):<p className="empty-analysis">Correlation data will appear when analysis is available.</p>}
   </div>
   <div className="finding-panel">
    <div className="panel-title"><span><Crosshair size={15}/> PRELIMINARY FINDING</span><small>{analysis?.findings.confidence_band?.toUpperCase()??"PENDING"}</small></div>
    <div className="finding-score"><strong>{analysis?analysis.findings.confidence+"%":"—"}</strong><span>CONFIDENCE<br/>NOT CERTAINTY</span></div>
    <h3>{analysis?.findings.root_cause_candidate??"No supported root-cause candidate yet"}</h3>
    <p>{analysis?analysis.findings.supporting_evidence+" supporting records · "+analysis.findings.contradicting_evidence+" contradicting records":"A finding requires linked evidence and a recorded hypothesis."}</p>
    {analysis&&<small className="finding-basis">{analysis.findings.basis}</small>}
   </div>
  </div>
  <div className="hypothesis-register">
   <div className="panel-title"><span><Fingerprint size={15}/> WORKING HYPOTHESES</span><small>{analysis?.hypotheses.length??0} RECORDED</small></div>
   {analysis?.hypotheses.length?analysis.hypotheses.map(hypothesis=><article className="hypothesis-row" key={hypothesis.id}>
    <div><span>{hypothesis.is_primary?"LEAD HYPOTHESIS":"ALTERNATE HYPOTHESIS"}</span><b>{hypothesis.title}</b><p>{hypothesis.explanation}</p>
     <div className="hypothesis-evidence">{hypothesis.evidence_links.map(link=><div className={"hypothesis-evidence-row "+link.stance} key={link.id}><span>{link.stance==="supports"?"SUPPORTS":"CONTRADICTS"}</span><b>{link.reference}</b><small>{link.rationale||link.description}</small></div>)}</div>
    </div>
    <div className="hypothesis-counts"><strong>{hypothesis.confidence}%</strong><small>CONFIDENCE</small><small className="support">+{hypothesis.supporting_evidence} SUPPORT</small><small className="contradict">−{hypothesis.contradicting_evidence} CONTRADICT</small></div>
   </article>):<p className="empty-analysis">No hypotheses have been recorded for this case.</p>}
  </div>
 </div>;
}
