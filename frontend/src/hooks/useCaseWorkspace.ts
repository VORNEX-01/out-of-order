import { useEffect, useState } from "react";
import type { CaseAnalysis, CaseDetail, CaseItem } from "../domain/types";
import { demoCases } from "../domain/demoCases";
import { fetchJson } from "../services/api";

export function useCaseWorkspace() {
  const [cases, setCases] = useState<CaseItem[]>(demoCases);
  const [selected, setSelected] = useState("INC-0248");
  const [detail, setDetail] = useState<CaseDetail | null>(null);
  const [analysis, setAnalysis] = useState<CaseAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [online, setOnline] = useState(false);
  const [revision, setRevision] = useState(0);
  const reload = () => setRevision((value) => value + 1);

  useEffect(() => {
    const controller = new AbortController();
    fetchJson<Array<Record<string, unknown>> | { results?: Array<Record<string, unknown>> }>(
      "/cases/?page_size=50", controller.signal
    )
      .then((payload) => {
        const rows = Array.isArray(payload) ? payload : payload.results ?? [];
        const mapped = rows.map((row): CaseItem => {
          const detectedAt = new Date(String(row.detected_at));
          return {
            uuid: String(row.id),
            id: String(row.reference),
            title: String(row.title),
            category: String(row.category),
            severity: String(row.severity || "medium").toUpperCase() as CaseItem["severity"],
            status: String(row.status || "new").replace("_", " ").toUpperCase() as CaseItem["status"],
            date: detectedAt.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric", timeZone: "UTC" }).toUpperCase(),
            time: detectedAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" }) + " UTC",
            impact: String(row.impact_label || "Under review"),
            summary: String(row.summary),
            signals: Number(row.evidence_count || 0),
            isDemo: Boolean(row.is_demo),
          };
        });
        setCases(mapped);
        if (mapped.length) {
          setSelected((current) => mapped.some((item) => item.id === current) ? current : mapped[0].id);
        }
        setOnline(true);
      })
      .catch(() => setOnline(false));
    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    const current = cases.find((item) => item.id === selected);
    if (!current?.uuid) {
      setDetail(null);
      setAnalysis(null);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setDetail(null);
    setAnalysis(null);
    Promise.all([
      fetchJson<CaseDetail>("/cases/" + current.uuid + "/", controller.signal),
      fetchJson<CaseAnalysis>("/cases/" + current.uuid + "/analysis/", controller.signal),
    ])
      .then(([caseDetail, caseAnalysis]) => {
        setDetail(caseDetail);
        setAnalysis(caseAnalysis);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setDetail(null);
          setAnalysis(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [selected, cases, revision]);

  return { cases, selected, setSelected, detail, analysis, loading, online, reload };
}
