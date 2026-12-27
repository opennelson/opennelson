async function call(url,body,key){
  const r=await fetch(url,{method:body?'POST':'GET',headers:{'content-type':'application/json',...(key&&{authorization:'Bearer '+key})},body:body&&JSON.stringify(body)});
  const j=await r.json();if(!r.ok)throw new Error(j.message);return j;
}
document.querySelectorAll('form[data-api]').forEach(f=>f.onsubmit=async e=>{
  e.preventDefault();const out=f.querySelector('.out'),btn=f.querySelector('button');btn.disabled=true;out.textContent='Working…';
  try{const j=await call(f.dataset.api,Object.fromEntries(new FormData(f)));if(j.url)location.href=j.url;else out.textContent=j.message}
  catch(x){out.textContent=x.message||'Something went wrong.'}
  btn.disabled=false;
});
const line=(box,t)=>{const p=document.createElement('p');p.textContent=t;box.append(p);return p};
const mine=document.getElementById('mine');
if(mine)call('/api/me').then(j=>{mine.hidden=false;line(mine,'Signed in as '+j.email);j.reports.forEach(r=>line(mine,`${r.created.slice(0,10)} · ${r.type} · ${r.road} · ${r.status}`))}).catch(()=>{});
const load=document.getElementById('load');
if(load){
  const v=id=>document.getElementById(id).value,status=document.getElementById('status'),queue=document.getElementById('queue');
  load.onclick=async()=>{try{const list=await call('/api/admin',null,v('key'));queue.textContent='';list.forEach(r=>{const p=line(queue,`#${r.id} ${r.status} · ${r.type} · ${r.road} · ${r.note} `);['open','fixed','hidden'].forEach(s=>{const b=document.createElement('button');b.className='btn';b.textContent=s;b.onclick=()=>call('/api/admin/status',{id:r.id,status:s},v('key')).then(load.onclick);p.append(b)})})}catch(x){status.textContent=x.message}};
  document.getElementById('sendnews').onclick=()=>{if(load.dataset.sure!=='1'){load.dataset.sure='1';status.textContent='Press Send again to confirm.';return}load.dataset.sure='';call('/api/admin/send',{subject:v('subject'),text:v('text')},v('key')).then(j=>status.textContent=j.message).catch(x=>status.textContent=x.message)};
}
const votes=document.getElementById('votes');
if(votes)call('/api/votes').then(list=>{if(!list.length)return;votes.textContent='';list.forEach(v=>{const p=line(votes,`${v.meeting.replace('.pdf','')}: ${v.motion} (${v.result}) `),a=document.createElement('a');a.href=v.url;a.textContent='Minutes';p.append(a)})}).catch(()=>{});
const loadv=document.getElementById('loadv');
if(loadv)loadv.onclick=async()=>{const key=document.getElementById('key').value,box=document.getElementById('vq');try{const list=await call('/api/admin/votes',null,key);box.textContent=list.length?'':'Nothing to review.';list.forEach(v=>{const p=line(box,`${v.meeting}: ${v.motion} (${v.result}) `),a=document.createElement('a');a.href=v.url;a.textContent='Check original ';a.target='_blank';p.append(a);['open','hidden'].forEach(s=>{const b=document.createElement('button');b.className='btn';b.textContent=s==='open'?'Publish':'Discard';b.onclick=()=>call('/api/admin/vote',{id:v.id,status:s},key).then(()=>p.remove());p.append(b)})})}catch(x){box.textContent=x.message}};
