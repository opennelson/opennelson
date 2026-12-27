document.addEventListener('submit',e=>{const f=e.target,api=f.dataset.api;if(!api)return;e.preventDefault();
 const v=Object.fromEntries(new FormData(f));let subject,body;
 if(api==='/api/report'){if(!v.lat){f.querySelector('.out').textContent='First tap the road on the map.';return}
  subject='Road report: '+v.type+', '+v.road;body=`Road: ${v.road}\nLikely maintainer: ${v.owner}\nLocation: ${v.lat}, ${v.lng}\nDetails: ${v.note}`}
 else{subject='Subscribe to the Nelson Brief';body='Please add '+v.email+' to the list.'}
 location.href='mailto:opennelson@proton.me?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)});