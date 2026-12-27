(()=>{const card=document.getElementById('weather');if(!card)return;
const head=card.querySelector('.brief-weather-head > div'),out=document.getElementById('wx');
const el=(t,x,c)=>{const e=document.createElement(t);e.textContent=x||'';if(c)e.className=c;return e};
const icon=s=>/thunder/i.test(s)?'⛈️':/snow|flurr/i.test(s)?'❄️':/rain|shower|drizzle/i.test(s)?'🌧️':/fog/i.test(s)?'🌫️':/cloud|overcast/i.test(s)?'☁️':'☀️';
const nws=u=>fetch(u,{headers:{accept:'application/geo+json'}}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
async function load(){
 out.textContent='Loading forecast…';
 try{
  const pt=await nws('https://api.weather.gov/points/37.8092,-85.4669');
  const [week,hours]=await Promise.all([nws(pt.properties.forecast),nws(pt.properties.forecastHourly)]);
  const now=hours.properties.periods.filter(p=>new Date(p.endTime)>new Date()),first=(now.length?now:hours.properties.periods)[0];
  const cur=el('div','','brief-weather-current'),txt=el('span',first.shortForecast);txt.append(el('br'),el('small','Wind '+first.windSpeed));
  cur.append(el('span',icon(first.shortForecast),'brief-condition'),el('strong',first.temperature+'°'),txt);
  out.textContent=week.properties.periods[0].detailedForecast;
  head.querySelector('.brief-weather-current')?.remove();out.before(cur);
  const tabs=el('div','','brief-weather-tabs'),strip=el('div','','brief-forecast-strip');
  const show=(list,label,b)=>{tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));strip.replaceChildren(...list.map(p=>{const c=el('div','','brief-forecast-cell');c.title=p.detailedForecast||p.shortForecast;c.append(el('span',label(p)),el('span',icon(p.shortForecast),'brief-condition'),el('strong',p.temperature+'°'),el('small',p.shortForecast),el('small','Rain '+(p.probabilityOfPrecipitation?.value||0)+'%'));return c}))};
  const views=[['Hour by hour',now.slice(0,12),p=>new Date(p.startTime).toLocaleTimeString('en-US',{hour:'numeric',timeZone:'America/New_York'})],['Week ahead',week.properties.periods,p=>p.name]];
  views.forEach(([n,l,f])=>{const b=el('button',n);b.onclick=()=>show(l,f,b);tabs.append(b)});
  card.append(tabs,strip);tabs.firstChild.click();
 }catch(e){out.textContent='The National Weather Service did not answer. ';const b=el('button','Try again','btn small');b.onclick=load;out.append(b)}
}
load()})();