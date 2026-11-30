import type { CaseAnalysis, CaseDetail, CaseItem } from "../../domain/types";

export function downloadCaseReport(format:"json"|"md",item:CaseItem|undefined,detail:CaseDetail|null,analysis:CaseAnalysis|null){
 if(!item)return;
 const report={
  product:"OUT OF ORDER — INCIDENT INTELLIGENCE",
  report_type:"preliminary_investigation_record",
  generated_at:new Date().toISOString(),
  case:{reference:item.id,title:item.title,category:item.category,severity:item.severity,status:item.status,impact:item.impact,summary:item.summary},
  timeline:detail?.events||[],
  evidence:detail?.evidence||[],
  analysis:analysis||null,
  limitations:"Illustrative MVP output. Correlation is not causation. Findings require analyst review.",
 };
 const markdown=[
  "# OUT OF ORDER — Investigation Record",
  "",
  `**Case:** ${item.id} — ${item.title}`,
  `**Severity:** ${item.severity} | **Status:** ${item.status} | **Impact:** ${item.impact}`,
  "",
  "## Case summary",
  item.summary,
  "",
  "## Preliminary finding",
  analysis?.findings.root_cause_candidate||"No supported root-cause candidate is currently available.",
  "",
  analysis? `Confidence: ${analysis.findings.confidence}% (${analysis.findings.confidence_band}). This is a rule-based assessment, not a statistical probability.` : "Analysis is not available.",
  "",
  "## Timeline",
  ...(detail?.events||[]).map(event=>`- ${event.occurred_at} — ${event.service}: ${event.title}. ${event.detail}`),
  "",
  "## Evidence index",
  ...(detail?.evidence||[]).map(record=>`- **${record.reference}** (${record.kind}) — ${record.source}. ${record.description}`),
  "",
  "## Hypotheses",
  ...(analysis?.hypotheses||[]).map(h=>`- **${h.title}** — ${h.confidence}% confidence; ${h.supporting_evidence} supporting / ${h.contradicting_evidence} contradicting records. ${h.explanation}`),
  "",
  "## Limitations",
  "Illustrative MVP output. Correlation is not causation. Findings require analyst review.",
  "",
  `Generated: ${report.generated_at}`,
 ].join("\n");
 const content=format==="json"?JSON.stringify(report,null,2):markdown;
 const blob=new Blob([content],{type:format==="json"?"application/json;charset=utf-8":"text/markdown;charset=utf-8"});
 const url=URL.createObjectURL(blob);
 const anchor=document.createElement("a");
 anchor.href=url;anchor.download=`${item.id.toLowerCase()}-investigation.${format}`;
 document.body.appendChild(anchor);anchor.click();anchor.remove();URL.revokeObjectURL(url);
}
