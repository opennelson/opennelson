const $=i=>document.getElementById(i),h=new Date().getHours();
if($('hi'))$('hi').textContent=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+', Nelson.';
if($('today'))$('today').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
let items=[{title:'City, county to purchase 527 acres for new industrial park',place:'Kentucky Standard',url:'https://www.pmg-ky2.com/kystandard/news/city-county-to-purchase-527-acres-for-new-industrial-park/article_e53cf303-4c78-526a-84f1-cb72cb98a790.html'},{title:'County election results, Nov. 3, 2026',place:'Nelson County Gazette',url:'https://nelsoncountygazette.com/election-2026-results-county-election-results-nov-3-2026/'}],i=0,on=true;
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
function lead(){const s=items[i=(i+items.length)%items.length],a=$('lead'),t=el('h3',s.title);t.style.cssText='color:#fff;font-size:clamp(1.4rem,4vw,2.4rem)';const r=el('strong','Read original reporting ↗');r.style.color='#ffbc45';a.href=s.url;a.replaceChildren(el('span',s.place,'small'),t,r)}
function all(){lead();$('stories').replaceChildren(...items.slice(1,7).map(s=>{const a=el('a','','card');a.href=s.url;a.target='_blank';a.rel='noopener';a.append(el('span',s.place,'small muted'),el('h3',s.title));return a}))}
all();fetch('/news.json').then(r=>r.json()).then(j=>{const ok=j.filter(s=>/^https:/.test(s.url));if(ok.length){items=ok;i=0;all()}}).catch(()=>{});
$('prev').onclick=()=>{i--;lead()};$('nxt').onclick=()=>{i++;lead()};$('pause').onclick=e=>{on=!on;e.target.textContent=on?'Pause':'Play'};setInterval(()=>{if(on){i++;lead()}},7000);

document.querySelectorAll('.meet').forEach(e=>{const w=e.dataset.weeks.split(',').map(Number),d=new Date();d.setHours(0,0,0,0);while(!(d.getDay()===2&&w.includes(Math.ceil(d.getDate()/7))))d.setDate(d.getDate()+1);const t=e.dataset.time||(Math.ceil(d.getDate()/7)===1?'9:00 a.m.':'6:00 p.m.');e.textContent=d.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})+' · '+t});
