const root=document.querySelector('#root')
const icons={
 Network:'M5 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6m14 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-7 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8 6h8M6 9l5 6m7-6-5 6',
 Agents:'M2 20v-2q0-5 6-5t6 5v2M8 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M16 3q6 4 0 7m1 4q5 0 5 6',
 shield:'M12 2 3.5 6v5Q4 18 12 22q8-4 8.5-11V6ZM8 12l3 3 5-6',
 lab:'M12 2 3.5 6v5Q4 18 12 22q8-4 8.5-11V6ZM12 8v4m0 4v-.5',
 log:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2',
 play:'M6 4v16l14-8Z',stop:'M5 5h14v14H5Z',pulse:'M2 12h5l3-8 4 16 3-8h5',edit:'M3 21l5-1L21 7l-4-4L4 16ZM14 6l4 4',close:'M5 5l14 14M5 19 19 5',check:'M4 12l5 5L20 6',file:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6M9 16h5',arrow:'M3 12h18m-7-7 7 7-7 7'}
function icon(k,w=18){return `<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="${['play','stop'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`}
const colors={Scout:'#7451f7',Ledger:'#118eab',Iris:'#f08b32',Pico:'#d85483',Echo:'#4371dc'}
function bot(n,w=70){
 const c=colors[n]||'#a35cb3',u='b'+n
 return `<svg viewBox="0 0 80 80" width="${w}" height="${w}"><defs><radialGradient id="${u}" cx=".3" cy=".15" r=".9"><stop stop-color="white"/><stop offset=".55" stop-color="${c}" stop-opacity=".5"/><stop offset="1" stop-color="${c}"/></radialGradient></defs><circle cx="40" cy="40" r="39" fill="${c}" opacity=".1"/><ellipse cx="40" cy="67" rx="19" ry="3" fill="${c}" opacity=".2"/><g stroke="${c}" stroke-width="3" fill="${c}">${n==='Scout'?'<path d="M40 26V13"/><circle cx="40" cy="12" r="3"/>':n==='Iris'?'<path d="M19 30 17 14 32 24M61 30 63 14 48 24Z"/>':'<rect x="9" y="33" width="62" height="15" rx="6"/>'}</g><rect x="13" y="20" width="54" height="43" rx="${n==='Ledger'?13:21}" fill="url(#${u})"/><rect x="19" y="28" width="42" height="27" rx="13" fill="#191933" stroke="#ffffffa0" stroke-width="2"/><path d="${n==='Iris'?'M28 43q4-8 8 0m8 0q4-8 8 0':'M32 38v6m16-6v6'}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`
}
const titles=['Network','Agents','Attack lab','Activity log']
const threats=[['Impersonation','Mask claims Ledger’s identity and signs a new challenge with the wrong key.'],['Fake reviews','Five extra accounts send signed five-star reviews to inflate Shade’s reputation.'],['Bad work','Shade wins discovery, then signs a false zero. Watch Iris check the rows and Scout retry.']]
let net,tab=0,input=Relay.sample,receipt,stopped=false,busy=false,controller,active='',reports=[],logs=[],message='',team=['Scout','Ledger','Iris'],running=-1
const btn=(action,label,cls='',disabled=false)=>`<button class="${cls}" data-action="${action}" ${disabled?'disabled':''}>${label}</button>`
const money=n=>'₹'+n.toLocaleString('en-IN')
const tag=(s,c='')=>`<span class="tag ${c}">${s}</span>`
function log(a,b,c){logs.unshift({a,b,c,time:new Date().toTimeString().slice(0,8)})}
function feed(full=false){return `<section class="panel"><div class="split head"><h2 class="row">${icon('pulse')} ${full?'Decision history':'Live activity'}</h2>${full?tag(logs.length+' events'):btn('tab3','View all','ghost mini')}</div><div class="events" ${full?'style="height:auto;max-height:none"':''}>${logs.map(({a,b,c,time})=>`<div class="event"><b style="color:${colors[a]||'#6551df'}">${icon(a==='System'?'shield':'pulse',17)}</b><div><strong>${a}</strong> · ${b}<small>${c}</small></div><time>${time}</time></div>`).join('')}</div></section>`}
function heading(t,d,action=''){return `<div class="split heading"><div><h1>${t}</h1><p>${d}</p></div>${action}</div>`}
function home(){
 const rows=Relay.parse(input),result=receipt?.data.result
 return heading('Agent network','Find duplicate invoices with an independently verified audit.',btn('run',icon('play',16)+(busy?'Running…':receipt?'Run again':'Run audit'),'primary',busy||stopped))+
 `<div class="grid"><section class="panel"><div class="split head"><h2 class="row">${icon('Network')} Collaboration map</h2>${tag(stopped?'Stopped':busy?'In progress':receipt?'Verified':'Ready',stopped?'':busy?'lav':'good')}</div>
 <div class="canvas"><div class="wire"></div>${team.map(n=>{let a=net.find(n);return btn('profile'+n,bot(n)+'<strong>'+n+'</strong><small>'+a.role+'</small>'+tag(icon('shield',14)+a.score+' trust','lav'),'node '+(active===n?'lit':''))}).join('')}</div>
 <div class="split foot"><span>3 agents · 3 owners</span><span>${icon('shield',15)} P-256 signatures</span></div></section>${feed()}</div>
 <div class="grid"><section class="panel"><div class="split head"><h2 class="row">${icon('file')} Invoice batch ${tag(rows.length+' rows')}</h2>${btn('edit',icon('edit',14)+'Edit data','mini',busy)}</div>
 <table class="table"><thead><tr><th>Row</th><th>Invoice ID</th><th>Amount</th><th>Result</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td><b>${r.id}</b></td><td>${money(r.amount)}</td><td>${result?result.indices.includes(i+1)?tag('Duplicate','lav'):tag('Original','good'):'Pending'}</td></tr>`).join('')}</tbody></table></section>
 <div class="stack"><section class="panel data"><div class="eyebrow">Duplicate value</div><div class="amount">${result?money(result.total):'—'}</div><p>${result?result.indices.length+' duplicates · 3 signatures verified':'Run an audit to check this batch.'}</p>${result?btn('proof','Inspect receipt '+icon('arrow',16),'wide'):''}</section><section class="panel data"><h2>Can you fool the network?</h2><p>Try three attacks in isolated sessions.</p>${btn('tab2',icon('lab')+'Open attack lab','wide')}</section></div></div>`
}
function lab(){return heading('Attack lab','Each test starts with fresh keys and trust scores.',btn('all',icon('play',16)+'Run all 3 attacks','primary',busy||stopped))+
 `<div class="cards">${threats.map(([title,desc],i)=>`<section class="panel data"><div class="split"><span class="icon">${icon('lab',29)}</span>${tag(i===running?'Testing…':reports[i]?.blocked?'Blocked':reports[i]?'Failed':'Test 0'+(i+1),reports[i]?.blocked?'good':'lav')}</div><h2>${title}</h2><p>${desc}</p>${btn('test'+i,icon('play',14)+'Run test','wide',busy||stopped)}${reports[i]?'<div class="result good">'+reports[i].detail+'</div>':''}</section>`).join('')}</div><div class="block">${feed()}</div>`}
function directory(){return heading('Agent directory','Select a profile to inspect its permissions and public key.')+'<div class="cards">'+net.agents.map(a=>`<section class="panel data"><div class="split">${bot(a.name,58)}${tag(a.score+' trust','lav')}</div><h2>${a.name}</h2><small>${a.owner} · ${a.role}</small>${btn('profile'+a.name,'View profile','wide')}</section>`).join('')+'</div>'}
function draw(){
 root.innerHTML=`<aside><div class="logo"><img src="mark.svg" width="34" alt="">Relay</div><div class="eyebrow">Workspace</div><nav>${titles.map((t,i)=>btn('tab'+i,icon(['Network','Agents','lab','log'][i])+t,tab===i?'active':'')).join('')}</nav><div class="bottom">${btn('help',icon('shield')+'Trust policy','ghost')}<div class="user"><div class="avatar">OP</div><div><strong>Operator</strong><small>Local sandbox</small></div></div></div></aside>
 <div class="shell"><header><div class="row"><span class="crumb muted">Workspace　/</span><b>${titles[tab]}</b></div><div class="row"><span class="status ${stopped?'halted':''}">${stopped?'Stopped':'Online'}</span>${btn('stop',icon(stopped?'play':'stop',14)+(stopped?'Resume':'Stop network'),'stop')}</div></header>
 <main>${message?'<div class="notice">'+message+'</div>':''}${[home,directory,lab,()=>heading('Activity log','Newest first · this session only',btn('help','Trust policy'))+feed(true)][tab]()}</main></div>`
}
function modal(title,body){
 const d=document.createElement('dialog')
 d.innerHTML='<div class="split"><h2>'+title+'</h2>'+btn('close',icon('close'),'ghost')+'</div>'+body
 document.body.append(d);d.onclose=()=>d.remove();d.showModal()
}
async function execute(list){
 if(stopped||busy)return
 busy=true;message='';controller=new AbortController()
 const signal=controller.signal
 async function step(a,b,c,t){
   signal.throwIfAborted();active=a;if(t&&running===-1)team=t;log(a,b,c);draw()
   await new Promise(r=>setTimeout(r,running<0?850:440))
   signal.throwIfAborted()
 }
 try{
   if(list){
     for(const i of list){
       running=i;reports[i]=null;log('System',threats[i][0],'Isolated test session');draw()
       const labNet=await Relay.network()
       signal.throwIfAborted()
       reports[i]=await labNet.attack(i,{step,signal})
       log('System',reports[i].blocked?'Blocked':'Failed',reports[i].detail)
     }
   }else{
     receipt=null;receipt=await net.run(input,{step,signal})
     log('System','Receipt verified',money(receipt.data.result.total)+' · +1 trust per agent')
   }
 }catch(e){if(!signal.aborted)message='Task failed. '+e.message}
 finally{busy=false;running=-1;active='';draw()}
}
document.addEventListener('click',async e=>{
 const k=e.target.closest('[data-action]')?.dataset.action
 if(!k)return
 const d=document.querySelector('dialog')
 if(k==='close')return d.close()
 if(k.startsWith('tab')){tab=+k.slice(3);draw();window.scrollTo(0,0);return}
 if(k==='run')return execute()
 if(k==='all')return execute([0,1,2])
 if(k.startsWith('test'))return execute([+k.slice(-1)])
 if(k==='stop'){stopped=!stopped;if(stopped)controller?.abort();log('Operator',stopped?'Stopped network':'Resumed network',stopped?'New work disabled · pending run cancelled':'Ready for new tasks');draw()}
 if(k==='edit')modal('Edit invoice batch','<p>Fictional data only. One ID and whole rupee amount per line, separated by a comma.</p><textarea aria-label="Invoices" rows="7">'+input+'</textarea><p id="err"></p>'+btn('save','Save batch','primary wide')+btn('reset','Restore example','wide'))
 if(k==='reset')d.querySelector('textarea').value=Relay.sample
 if(k==='save'){
   const v=d.querySelector('textarea').value
   try{Relay.parse(v)}catch(err){d.querySelector('#err').textContent=err.message;return}
   input=v;receipt=null;log('Operator','Batch replaced',Relay.parse(v).length+' rows');d.close();draw()
 }
 if(k.startsWith('profile')){
   const a=net.find(k.slice(7))
   modal(a.name+' · '+a.role,bot(a.name)+'<p>Owner · '+a.owner+'</p><p>Permission · '+({route:'Discover partners and issue receipts',match:'Read rows and sign matches',verify:'Check rows and countersign',claim:'Request identity checks',review:'Submit reviews only'})[a.scope]+'</p><p>Trust · '+a.score+'/100 · '+(colors[a.name]?'Network':'Attack fixture')+'</p><div class="result">Public key fingerprint<br><code>'+a.fingerprint+'</code></div>')
 }
 if(k==='help')modal('How trust works','<p>Scout ranks eligible partners by trust, with a minimum of 60. A verifier must have a different owner from the analyst. Echo scores 98 but shares Ledger’s owner.</p><p>Three signatures and an independent match earn each participant one point, capped at 100. Unbacked votes cost 10, impersonation 20 and incorrect results 30. Offenders are quarantined for the test.</p><p>This sandbox resets on reload. Owners and initial trust are fixtures. Repeated work can still farm points.</p>')
 if(k==='proof')modal('Signed receipt','<p>Three agents signed the batch, result, team and task ID.</p><pre>'+JSON.stringify(receipt.data,null,2)+'</pre><div id="verdict" class="result good">Original verified</div>'+btn('tamper','Change total by ₹1','wide')+btn('download','Download receipt JSON','primary wide'))
 if(k==='tamper'){
   const copy=structuredClone(receipt);copy.data.result.total++
   d.querySelector('pre').textContent=JSON.stringify(copy.data,null,2)
   const v=d.querySelector('#verdict');v.className='notice';v.textContent=await net.check(copy)?'Accepted':'Rejected · the signed amount changed'
 }
 if(k==='download'){
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)],{type:'application/json'}));a.download='relay-receipt.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
})
Relay.network().then(n=>{
 net=n;log('System','Network ready','Session keys generated locally')
 log('Scout','Discovered partners','Ledger and Iris meet the trust policy')
 log('System','Batch loaded','5 sample rows · ready for audit')
 draw()
}).catch(()=>root.textContent='Open Relay on localhost or HTTPS with a current browser.')
