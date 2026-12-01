import type { CaseItem } from "./types";
export const demoCases: CaseItem[] = [
 {id:"INC-0248",title:"The duplicate charge",category:"PAYMENT INTEGRITY",severity:"CRITICAL",status:"IN REVIEW",date:"NOV 28, 2026",time:"14:32:08 UTC",impact:"$18,420",summary:"A retry loop appears to have crossed the payment boundary. 34 customers report duplicate captures.",signals:128,isDemo:true},
 {id:"INC-0247",title:"Inventory afterimage",category:"DATA CONSISTENCY",severity:"HIGH",status:"IN REVIEW",date:"NOV 27, 2026",time:"09:16:42 UTC",impact:"612 units",summary:"Warehouse counts diverge from the order ledger after a delayed synchronization window.",signals:86,isDemo:true},
 {id:"INC-0246",title:"A quiet disappearance",category:"ORDER LIFECYCLE",severity:"HIGH",status:"NEW",date:"NOV 26, 2026",time:"22:04:19 UTC",impact:"19 orders",summary:"Successful payment events have no corresponding order records in the primary service.",signals:64,isDemo:true},
 {id:"INC-0245",title:"The eleven-minute gap",category:"SERVICE DEGRADATION",severity:"MEDIUM",status:"RESOLVED",date:"NOV 24, 2026",time:"11:51:03 UTC",impact:"11m 42s",summary:"A queue consumer stopped acknowledging messages while upstream health checks stayed green.",signals:43,isDemo:true}
];
