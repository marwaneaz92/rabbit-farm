// Phase 1 persistence: IndexedDB (survives app restart). SQLite via Capacitor plugin is planned for Phase 2.
export type Store='rabbits'|'cages'|'matings'|'movements'
const STORES:Store[]=['rabbits','cages','matings','movements']
let dbp:Promise<IDBDatabase>|null=null
const open=()=>dbp??=new Promise((res,rej)=>{const r=indexedDB.open('rfm',1)
 r.onupgradeneeded=()=>STORES.forEach(s=>r.result.createObjectStore(s,{keyPath:'id'}))
 r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})
const tx=async<T,>(s:Store,m:IDBTransactionMode,f:(o:IDBObjectStore)=>IDBRequest<T>)=>{const d=await open()
 return new Promise<T>((res,rej)=>{const q=f(d.transaction(s,m).objectStore(s));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
export const all=<T,>(s:Store)=>tx<T[]>(s,'readonly',o=>o.getAll())
export const put=(s:Store,v:{id:string;[k:string]:unknown})=>tx(s,'readwrite',o=>o.put(v))
export const del=(s:Store,id:string)=>tx(s,'readwrite',o=>o.delete(id))
export const uid=(p:string)=>p+'-'+crypto.randomUUID().slice(0,8).toUpperCase()
