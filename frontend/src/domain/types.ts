export type Evidence = { id:string; reference:string; kind:string; source:string; occurred_at:string; description:string; content?:Record<string,unknown> };
export type IncidentEvent = { id:string; occurred_at:string; service:string; event_type:string; title:string; detail:string; evidence_reference?:string|null };
export type HypothesisEvidenceLink = { id:string; reference:string; kind:string; source:string; occurred_at:string; description:string; stance:"supports"|"contradicts"; rationale:string };
export type CaseAnalysis = {
 summary:{relationship_count:number;method:string};
 graph:{nodes:Array<{id:string;reference:string}>;edges:Array<{source:string;target:string;reason:string;strength:number;shared_identifiers:string[]}>};
 hypotheses:Array<{id:string;title:string;explanation:string;is_primary:boolean;supporting_evidence:number;contradicting_evidence:number;confidence:number;evidence_links:HypothesisEvidenceLink[]}>;
 findings:{root_cause_candidate:string|null;confidence:number;confidence_band:string;supporting_evidence:number;contradicting_evidence:number;basis:string}
};
export type CaseItem = {uuid?:string;id:string;title:string;category:string;severity:"CRITICAL"|"HIGH"|"MEDIUM"|"LOW";status:"IN REVIEW"|"NEW"|"RESOLVED";date:string;time:string;impact:string;summary:string;signals:number;isDemo:boolean};
export type CaseDetail = {evidence:Evidence[];events:IncidentEvent[]};
