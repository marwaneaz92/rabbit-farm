import {useEffect,useState,useCallback} from 'react'
import {all,put,del,uid} from './db'
import {t,Lang} from './i18n'
import {dueDate,relatedWarning,occupancy} from './lib/breeding'
type Rabbit={id:string;name:string;sex:'M'|'F';breed:string;dob:string;status:string;cageId?:string;fatherId?:string;motherId?:string}
type Cage={id:string;number:string;name:string;capacity:number}
type Mating={id:string;doeId:string;buckId:string;date:string;due:string;result:'pending'|'pregnant'|'failed'}
type Move={id:string;rabbitId:string;from?:string;to?:string;at:string}
const STAT=['Active','Pregnant','Breeding','Nursing','Young','Sold','Deceased','Quarantined']
export default function App(){
 const [lang,setLang]=useState<Lang>('en');const [tab,setTab]=useState('dash')
 const [R,setR]=useState<Rabbit[]>([]);const [C,setC]=useState<Cage[]>([]);const [M,setM]=useState<Mating[]>([]);const [V,setV]=useState<Move[]>([])
 const [err,setErr]=useState('')
 const load=useCallback(async()=>{try{setR(await all('rabbits'));setC(await all('cages'));setM(await all('matings'));setV(await all('movements'))}catch(e){setErr('Database error')}},[])
 useEffect(()=>{load()},[load])
 const T=(k:string)=>t(lang,k)
 const save=async(s:any,v:any)=>{try{await put(s,v);await load()}catch{setErr('Save failed')}}
 return <div dir={lang==='ar'?'rtl':'ltr'}><main>
  <h2>🐇 {T('app')}</h2><small>{T('tag')}</small>
  <select value={lang} onChange={e=>setLang(e.target.value as Lang)}><option value="en">English</option><option value="ar">العربية</option></select>
  {err&&<p className="err">{err}</p>}
  {tab==='dash'&&<Dash {...{R,C,M,T}}/>}
  {tab==='rabbits'&&<Rabbits {...{R,C,V,T,save,del:async(id:string)=>{await del('rabbits',id);load()}}}/>}
  {tab==='cages'&&<Cages {...{R,C,T,save,del:async(id:string)=>{if(R.some(r=>r.cageId===id)){setErr('Cage has rabbits');return}await del('cages',id);load()}}}/>}
  {tab==='breeding'&&<Breeding {...{R,M,T,save}}/>}
  {tab==='more'&&<div className="card warn">{['Health','Feeding','Finance','Photos','CCTV','Learning','Tasks','Reports','Settings'].map(x=><p key={x}>{x} — {T('planned')}</p>)}</div>}
 </main>
 <nav>{['dash','rabbits','cages','breeding','more'].map(k=><button key={k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{T(k==='dash'?'dash':k)}</button>)}</nav></div>}
function Dash({R,C,M,T}:any){const due=M.filter((m:Mating)=>m.result==='pregnant')
 return <><div className="card">{T('rabbits')}: <b>{R.length}</b></div><div className="card">{T('cages')}: <b>{C.length}</b></div>
 {due.map((m:Mating)=><div className="card" key={m.id}>{m.doeId} → {T('due')}: {m.due}</div>)}</>}
function Rabbits({R,C,T,save,del}:any){
 const [f,setF]=useState<any>({sex:'F',status:'Active'});const [q,setQ]=useState('');const [e,setE]=useState('')
 const submit=async()=>{if(!f.name?.trim()){setE(T('required'));return}setE('')
  const rid=f.id??uid('RB');const cur=f.id?R.find((r:Rabbit)=>r.id===f.id):null
  if(f.cageId&&f.cageId!==cur?.cageId){const c=C.find((c:Cage)=>c.id===f.cageId);const n=R.filter((r:Rabbit)=>r.cageId===f.cageId).length
   if(c&&occupancy(n,c.capacity).full&&!confirm(T('full')))return
   await put('movements',{id:uid('MV'),rabbitId:rid,from:cur?.cageId,to:f.cageId,at:new Date().toISOString()})}
  await save('rabbits',{...f,id:rid});setF({sex:'F',status:'Active'})}
 return <><div className="card"><input placeholder={T('name')} value={f.name??''} onChange={e=>setF({...f,name:e.target.value})}/>
  <select value={f.sex} onChange={e=>setF({...f,sex:e.target.value})}><option value="F">{T('female')}</option><option value="M">{T('male')}</option></select>
  <input placeholder={T('breed')} value={f.breed??''} onChange={e=>setF({...f,breed:e.target.value})}/>
  <input type="date" value={f.dob??''} onChange={e=>setF({...f,dob:e.target.value})}/>
  <select value={f.status} onChange={e=>setF({...f,status:e.target.value})}>{STAT.map(s=><option key={s}>{s}</option>)}</select>
  <select value={f.cageId??''} onChange={e=>setF({...f,cageId:e.target.value||undefined})}><option value="">{T('cage')}: —</option>{C.map((c:Cage)=><option key={c.id} value={c.id}>#{c.number} {c.name}</option>)}</select>
  <select value={f.fatherId??''} onChange={e=>setF({...f,fatherId:e.target.value||undefined})}><option value="">Father: —</option>{R.filter((r:Rabbit)=>r.sex==='M'&&r.id!==f.id).map((r:Rabbit)=><option key={r.id} value={r.id}>{r.name}</option>)}</select>
  <select value={f.motherId??''} onChange={e=>setF({...f,motherId:e.target.value||undefined})}><option value="">Mother: —</option>{R.filter((r:Rabbit)=>r.sex==='F'&&r.id!==f.id).map((r:Rabbit)=><option key={r.id} value={r.id}>{r.name}</option>)}</select>
  {e&&<p className="err">{e}</p>}<button onClick={submit}>{T('save')}</button></div>
  <input placeholder={T('search')} value={q} onChange={e=>setQ(e.target.value)}/>
  {R.filter((r:Rabbit)=>(r.name+r.id).toLowerCase().includes(q.toLowerCase())).map((r:Rabbit)=><div className="card" key={r.id}><b>{r.name}</b> <small>{r.id}</small><br/>{r.sex==='M'?'♂':'♀'} {r.breed} · {r.status} · {C.find((c:Cage)=>c.id===r.cageId)?.name??'—'}
   <br/><button className="s" onClick={()=>setF(r)}>Edit</button> <button className="s" onClick={()=>confirm('?')&&del(r.id)}>{T('del')}</button></div>)}</>}
function Cages({R,C,T,save,del}:any){const [f,setF]=useState<any>({capacity:4});const [e,setE]=useState('')
 const submit=async()=>{if(!f.number?.trim()||!f.name?.trim()){setE(T('required'));return}
  if(C.some((c:Cage)=>c.number===f.number&&c.id!==f.id)){setE('Duplicate number');return}setE('')
  await save('cages',{...f,capacity:Math.max(1,+f.capacity||1),id:f.id??uid('CG')});setF({capacity:4})}
 return <><div className="card"><input placeholder={T('number')} value={f.number??''} onChange={e=>setF({...f,number:e.target.value})}/>
  <input placeholder={T('name')} value={f.name??''} onChange={e=>setF({...f,name:e.target.value})}/>
  <input type="number" min={1} value={f.capacity} onChange={e=>setF({...f,capacity:e.target.value})}/>{e&&<p className="err">{e}</p>}<button onClick={submit}>{T('save')}</button></div>
  {C.map((c:Cage)=>{const rs=R.filter((r:Rabbit)=>r.cageId===c.id);return <div className="card" key={c.id}><b>#{c.number} {c.name}</b> {rs.length}/{c.capacity}
   <div>{rs.map((r:Rabbit)=>r.name).join(', ')}</div><button className="s" onClick={()=>setF(c)}>Edit</button> <button className="s" onClick={()=>del(c.id)}>{T('del')}</button></div>})}</>}
function Breeding({R,M,T,save}:any){const [f,setF]=useState<any>({});const [e,setE]=useState('')
 const doe=R.find((r:Rabbit)=>r.id===f.doeId),buck=R.find((r:Rabbit)=>r.id===f.buckId)
 const rel=doe&&buck?relatedWarning(doe,buck):null
 const submit=async()=>{if(!f.doeId||!f.buckId||!f.date){setE(T('required'));return}setE('')
  await save('matings',{id:uid('MT'),doeId:f.doeId,buckId:f.buckId,date:f.date,due:dueDate(f.date),result:'pending'});setF({})}
 return <><div className="card warn">{T('notice')}</div><div className="card">
  <select value={f.doeId??''} onChange={e=>setF({...f,doeId:e.target.value})}><option value="">{T('doe')}</option>{R.filter((r:Rabbit)=>r.sex==='F').map((r:Rabbit)=><option key={r.id} value={r.id}>{r.name}</option>)}</select>
  <select value={f.buckId??''} onChange={e=>setF({...f,buckId:e.target.value})}><option value="">{T('buck')}</option>{R.filter((r:Rabbit)=>r.sex==='M').map((r:Rabbit)=><option key={r.id} value={r.id}>{r.name}</option>)}</select>
  <input type="date" value={f.date??''} onChange={e=>setF({...f,date:e.target.value})}/>
  {rel&&<p className="warn">⚠ {T('related')} ({rel})</p>}{f.date&&<p>{T('due')}: {dueDate(f.date)}</p>}
  {e&&<p className="err">{e}</p>}<button onClick={submit}>{T('save')}</button></div>
  {M.map((m:Mating)=><div className="card" key={m.id}>{R.find((r:Rabbit)=>r.id===m.doeId)?.name} × {R.find((r:Rabbit)=>r.id===m.buckId)?.name} · {m.date} · {m.result}
   {m.result==='pending'&&<><br/><button className="s" onClick={()=>save('matings',{...m,result:'pregnant'})}>{T('confirm')}</button> <button className="s" onClick={()=>save('matings',{...m,result:'failed'})}>{T('failed')}</button></>}
   {m.result==='pregnant'&&<><br/>{T('due')}: {m.due}</>}</div>)}</>}
