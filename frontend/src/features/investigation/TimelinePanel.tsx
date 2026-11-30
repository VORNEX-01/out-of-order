import { motion } from "framer-motion";
import { Clock3 } from "lucide-react";
import type { IncidentEvent } from "../../domain/types";
import { formatUtcTime } from "../../domain/format";

type Props={events:IncidentEvent[];loading:boolean;query:string;onQueryChange:(value:string)=>void;filter:string;onFilterChange:(value:string)=>void};

export function TimelinePanel({events,loading,query,onQueryChange,filter,onFilterChange}:Props){
 const eventTypes=Array.from(new Set(events.map(event=>event.event_type)));
 const visible=events.filter(event=>(filter==="ALL"||event.event_type===filter)&&[event.title,event.detail,event.service,event.event_type].join(" ").toLowerCase().includes(query.toLowerCase()));
 return <div className="timeline-panel">
  <div className="panel-title"><span><Clock3 size={15}/> THE SEQUENCE</span><small>{visible.length} / {events.length} EVENTS</small></div>
  <div className="timeline-tools"><input value={query} onChange={event=>onQueryChange(event.target.value)} placeholder="FILTER EVENTS / SERVICE / TEXT"/><select value={filter} onChange={event=>onFilterChange(event.target.value)}><option value="ALL">ALL EVENT TYPES</option>{eventTypes.map(type=><option key={type} value={type}>{type.toUpperCase()}</option>)}</select></div>
  {loading?<div className="loading-line">RECONSTRUCTING EVENT SEQUENCE...</div>:visible.length?<div className="timeline">{visible.map((event,index)=><motion.article key={event.id} className="event-row" initial={{opacity:0,x:-12}} whileInView={{opacity:1,x:0}} viewport={{once:true}} transition={{delay:index*.08}}><time>{formatUtcTime(event.occurred_at)}</time><i className="event-marker"/><div><b>{event.title}</b><small>{event.service} / {event.event_type.toUpperCase()}</small><p>{event.detail}</p></div></motion.article>)}</div>:<div className="loading-line">NO EVENTS MATCH THIS FILTER.</div>}
 </div>;
}
