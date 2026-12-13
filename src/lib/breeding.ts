export const DEFAULT_GESTATION_DAYS=31 // configurable estimate, not a guarantee
export function dueDate(mating:string,days=DEFAULT_GESTATION_DAYS){const d=new Date(mating+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
export function reminderDates(due:string,offsets=[7,3,0]){return offsets.map(o=>{const d=new Date(due+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-o);return d.toISOString().slice(0,10)})}
export type Parents={id:string;fatherId?:string;motherId?:string}
/** Warns for parent/child or siblings (shared known parent). */
export function relatedWarning(a:Parents,b:Parents){
 if(a.id===b.fatherId||a.id===b.motherId||b.id===a.fatherId||b.id===a.motherId)return 'parent-child'
 if((a.fatherId&&a.fatherId===b.fatherId)||(a.motherId&&a.motherId===b.motherId))return 'siblings'
 return null}
export const occupancy=(count:number,cap:number)=>({count,cap,full:count>=cap})
