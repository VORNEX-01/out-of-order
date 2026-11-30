import { motion } from "framer-motion";
import { ArrowUpRight, Search } from "lucide-react";
import type { CaseItem } from "../../domain/types";

type Props = {
  cases: CaseItem[];
  selected: string;
  onSelect: (reference: string) => void;
  query: string;
  onQueryChange: (value: string) => void;
  filter: string;
  onFilterChange: (value: string) => void;
};

export function CaseArchive({cases,selected,onSelect,query,onQueryChange,filter,onFilterChange}:Props) {
  return <section className="archive" id="archive">
    <div className="section-topline"><span>02 / CASE REGISTER</span><span>{String(cases.length).padStart(2,"0")} RECORDED INCIDENTS</span></div>
    <div className="archive-heading"><h2>THE OPEN<br/><em>FILES.</em></h2><p>Each record begins with a discrepancy.<br/>The investigation begins where the logs disagree.</p></div>
    <div className="archive-controls">
      <label className="search-field"><Search size={16}/><input value={query} onChange={event=>onQueryChange(event.target.value)} placeholder="SEARCH THE REGISTER"/></label>
      <div className="filter-tabs">{["ALL","IN REVIEW","NEW","RESOLVED"].map(value=><button key={value} onClick={()=>onFilterChange(value)} className={filter===value?"active":""}>{value}</button>)}</div>
    </div>
    <div className="case-register">
      <div className="register-head"><span>REF / SUBJECT</span><span>CLASSIFICATION</span><span>STATUS</span><span>OPEN</span></div>
      {cases.map((item,index)=><motion.button key={item.id} className={"register-row "+(selected===item.id?"current":"")} onClick={()=>onSelect(item.id)} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:.45,delay:index*.05}}>
        <span className="register-subject"><small>{item.id} · {item.date}</small><strong>{item.title}</strong><em>{item.category}</em></span>
        <span className={"classify "+item.severity.toLowerCase()}><i/>{item.severity}</span>
        <span className={"status-word "+item.status.toLowerCase().replace(" ","-")}>{item.status}</span>
        <span className="row-arrow"><ArrowUpRight size={18}/></span>
      </motion.button>)}
      {!cases.length&&<div className="no-records">NO RECORDS MATCH THIS QUERY.</div>}
    </div>
    <div className="register-foot"><span>REGISTER UPDATED ON SELECTION</span><span>ALL TIMES UTC · ILLUSTRATIVE CASE DATA</span></div>
  </section>;
}
