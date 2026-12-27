const map=L.map('map').setView([37.81,-85.47],11);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
const who=document.getElementById('who'),N='https://nominatim.openstreetmap.org/';
let pin,spot=null,seq=0;
function say(...lines){who.replaceChildren(...lines.map(t=>{const p=document.createElement('p');p.textContent=t;return p}))}
async function pick(ll){
  const n=++seq;spot=null;fill({road:'',owner:'',lat:'',lng:''});
  pin?pin.setLatLng(ll):pin=L.marker(ll,{icon:L.divIcon({className:'',html:'<div style="width:18px;height:18px;border-radius:50%;background:#FCBA45;border:3px solid #13304E"></div>',iconSize:[18,18]})}).addTo(map);
  say('Looking up that road…');
  try{
    const r=await (await fetch(N+`reverse?format=jsonv2&zoom=17&namedetails=1&lat=${ll.lat}&lon=${ll.lng}`)).json();
    if(n!==seq)return;
    const a=r.address||{},road=a.road||'Unnamed road',ref=(r.namedetails||{}).ref||'';
    if(a.county!=='Nelson County')return say('That spot appears to be outside Nelson County.');
    const owner=/^(KY|US|I|BG)[ -]?\d/.test(ref)?'State: Kentucky Transportation Cabinet (transportation.ky.gov)':(a.city||a.town)==='Bardstown'?'City of Bardstown: (502) 348-5947':(a.city||a.town)?(a.city||a.town)+': contact that city hall':'Nelson County: (502) 348-1800';
    spot={road:road+(ref?' '+ref:''),owner,lat:ll.lat.toFixed(5),lng:ll.lng.toFixed(5)};fill(spot);
    say(road+(ref?' ('+ref+')':''),'Likely maintainer: '+owner,'Estimated from map data. Private roads may not be marked.');
  }catch(e){if(n===seq)say('Lookup failed. Try again in a moment.')}
}
map.on('click',e=>pick(e.latlng));
document.getElementById('find').onsubmit=async e=>{
  e.preventDefault();const q=document.getElementById('addr').value.trim();if(!q)return;
  try{
    const r=await (await fetch(N+'search?format=jsonv2&limit=1&bounded=1&viewbox=-85.75,38.02,-85.20,37.55&q='+encodeURIComponent(q))).json();
    if(!r.length)return say('No match. Try another spelling or tap the map.');
    const ll=L.latLng(+r[0].lat,+r[0].lon);map.setView(ll,16);pick(ll);
  }catch(x){say('Search failed. Try again in a moment.')}
};
function fill(v){const f=document.getElementById('report');for(const k in v)f.elements[k].value=v[k]}
fetch('/api/reports').then(r=>r.json()).then(list=>list.forEach(r=>{const d=document.createElement('div');d.textContent=`${r.type}: ${r.road} (${r.status})`;L.circleMarker([r.lat,r.lng],{radius:8,color:r.status==='fixed'?'#5ED8C4':'#FCBA45',fillOpacity:.8}).bindPopup(d).addTo(map)})).catch(()=>{});
