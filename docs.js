fetch('/records.json').then(r=>r.json()).then(all=>{
const el=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const link=r=>{const li=el('li'),a=el('a',r.title);a.href=r.url;a.target='_blank';a.rel='noopener';li.append(a);return li};
const cats=l=>[...new Set(l.map(r=>r.category))].sort();
document.querySelectorAll('.ob-docs').forEach(box=>{const only=box.dataset.cats,list=all.filter(r=>r.entity===box.dataset.entity&&(!only||only.split('|').includes(r.category)));
 box.replaceChildren(el('h2','Documents ('+list.length+')'),...cats(list).map((c,i)=>{const d=el('details'),g=list.filter(r=>r.category===c),ul=el('ul');d.open=!i;ul.append(...g.map(link));d.append(el('summary',c+' ('+g.length+')'),ul);return d}))});
const root=document.getElementById('recs');if(!root)return;let cat='All';
const scope=all.filter(r=>({county:r.entity==='Nelson County',bardstown:r.entity==='Bardstown',other:!['Nelson County','Bardstown'].includes(r.entity)}[root.dataset.scope]??true));
const q=el('input');q.className='input';q.placeholder='Search by year, title or government';q.setAttribute('aria-label','Search records');
const chips=el('div','','row'),out=el('div');
function draw(){const t=q.value.toLowerCase(),list=scope.filter(r=>(cat==='All'||r.category===cat)&&(r.title+' '+r.entity+' '+r.year).toLowerCase().includes(t));
 out.replaceChildren(...[...new Set(list.map(r=>r.entity))].map(e=>{const s=el('section'),h=el('div','','section-title'),card=el('div','','card'),ul=el('ul');h.append(el('h2',e));ul.append(...list.filter(r=>r.entity===e).map(r=>{const li=link(r);li.append(' ',el('span',r.category,'small muted'));return li}));card.append(ul);s.append(h,card);return s}));
 if(!list.length)out.append(el('p','No records match.'))}
['All',...cats(scope)].forEach(c=>{const b=el('button',c,'chip'+(c==='All'?' active':''));b.onclick=()=>{cat=c;chips.querySelectorAll('.chip').forEach(x=>x.classList.toggle('active',x===b));draw()};chips.append(b)});
q.oninput=draw;root.replaceChildren(q,chips,out);draw()});