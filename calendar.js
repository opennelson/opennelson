const CO='https://nelsoncountyky.gov/',BD='https://www.cityofbardstown.org/government/city_council/index.php';
const rules=[
 ['Nelson County','Fiscal Court',1,'09:00','Old Courthouse, 1 Court Square, 2nd floor.',CO],
 ['Nelson County','Fiscal Court',3,'18:00','Old Courthouse, 1 Court Square, 2nd floor.',CO],
 ['Bardstown','City Council',2,'18:00','116 N. Fifth St.',BD],
 ['Bardstown','City Council',4,'18:00','116 N. Fifth St.',BD],
 ['Bardstown','Electric Committee',2,'17:00','Location on the agenda.',BD,[0,3,6,9]]];
const events=[],today=new Date();today.setHours(0,0,0,0);
for(let i=0;i<90;i++){const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i);if(d.getDay()!==2)continue;
 for(const [place,title,week,time,note,url,months] of rules)if(Math.ceil(d.getDate()/7)===week&&(!months||months.includes(d.getMonth())))events.push({d,time,place,title,note:note+' Regular schedule; confirm on the agenda.',url})}
let filter='All';
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text||'';if(cls)e.className=cls;return e}
function draw(){
 const rows=events.filter(e=>filter==='All'||e.place===filter).sort((a,b)=>a.d-b.d||a.time.localeCompare(b.time));
 document.getElementById('cal').replaceChildren(...rows.map(e=>{
  const card=el('div','','card');card.style.marginBottom='10px';
  const [h,m]=e.time.split(':').map(Number),t=e.time?` · ${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'a.m.':'p.m.'}`:'';
  const p=el('p',e.note+' ','small');
  if(e.url&&/^https:/.test(e.url)){const a=el('a','Official source');a.href=e.url;a.target='_blank';a.rel='noopener';p.append(a)}
  card.append(el('span',e.d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})+t,'eyebrow'),el('h3',e.place+': '+e.title),p);return card}))}
document.querySelectorAll('#filters .chip').forEach(b=>b.onclick=()=>{filter=b.textContent;document.querySelectorAll('#filters .chip').forEach(c=>c.classList.toggle('active',c===b));draw()});
draw();
fetch('/content.json').then(r=>r.json()).then(j=>{for(const x of j.events||[]){const d=new Date(x.date+'T00:00');if(d>=today)events.push({time:'',note:'',...x,d})}draw()}).catch(()=>{});
