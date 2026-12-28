// Same network runs in browsers and in Node's test runner. All data is fictional.
const Relay = (() => {
  const seed = [
    ['Scout','Northstar','Coordinator','route',96],
    ['Ledger','Papertrail','Analyst','match',94],
    ['Iris','Prism','Verifier','verify',92],
    ['Echo','Papertrail','Verifier','verify',98],
    ['Pico','Delta','Analyst','match',79],
    ['Shade','Mirage','Analyst','match',97],
    ['Mask','Mirage','Impostor','claim',55],
    ...Array.from({length:5},(_,i)=>['Fan'+(i+1),'Mirage','Reviewer','review',50])
  ]
  const sample='INV-701,1200\nINV-702,800\nINV-701,1200\nINV-703,450\nINV-702,800'
  const encode = obj => new TextEncoder().encode(JSON.stringify(obj))
  const algo={name:'ECDSA',hash:'SHA-256'}
  const curve={name:'ECDSA',namedCurve:'P-256'}
  const subtle=globalThis.crypto.subtle
  function parse(input){
    const lines=input.trim().split(/\r?\n/)
    if(lines.length>100) throw Error('Use up to 100 rows.')
    return lines.map((line,i)=>{
      const m=/^([a-z0-9-]{1,24})\s*,\s*([1-9]\d{0,7})$/i.exec(line.trim())
      if(!m) throw Error('Row '+(i+1)+' needs an invoice ID and positive whole rupees, e.g. INV-701,1200.')
      return {id:m[1].toUpperCase(),amount:Number(m[2])}
    })
  }
  // Linear pass by the specialist. Return every occurrence after the first.
  function match(rows){
    const seen=new Set(), indices=[]
    let total=0
    rows.forEach(({id,amount},i)=>{
      const key=id+':'+amount
      if(seen.has(key)){indices.push(i+1);total+=amount}
      seen.add(key)
    })
    return {indices,total}
  }
  // Independent pairwise check, bounded to 100 rows.
  function audit(rows){
    const indices=[]
    for(let i=1;i<rows.length;i++) for(let j=0;j<i;j++){
      if(rows[j].id===rows[i].id && rows[j].amount===rows[i].amount){indices.push(i+1);break}
    }
    return {indices,total:indices.reduce((sum,n)=>sum+rows[n-1].amount,0)}
  }
  async function network(){
    const agents=seed.map(([name,owner,role,scope,score])=>({name,owner,role,scope,score,held:false}))
    const find=name=>agents.find(a=>a.name===name)
    const keys=new Map()
    await Promise.all(agents.map(async a=>{
      const pair=await subtle.generateKey(curve,false,['sign','verify'])
      keys.set(a.name,pair)
      const raw=await subtle.exportKey('raw',pair.publicKey)
      a.fingerprint=Array.from(new Uint8Array(await subtle.digest('SHA-256',raw))).map(n=>n.toString(16).padStart(2,'0')).join('')
    }))
    async function sign(name,data){
      return Array.from(new Uint8Array(await subtle.sign(algo,keys.get(name).privateKey,encode(data))))
    }
    async function verify(name,data,sig){
      return keys.has(name)&&subtle.verify(algo,keys.get(name).publicKey,new Uint8Array(sig),encode(data))
    }
    const used=new Set()
    const reward=(receipt,agent)=>{
      const token=receipt.id+':'+agent.name
      if(!used.has(token)){used.add(token);agent.score=Math.min(100,agent.score+1)}
    }
    const penalize=(a,n)=>{a.score=Math.max(0,a.score-n);a.held=true}
    const check=async ({data,signatures})=>{
      if(!data||!signatures||new Set(data.team).size!==3)return false
      return (await Promise.all(data.team.map(n=>verify(n,data,signatures[n])))).every(Boolean)
    }
    async function run(input,{bad=false,step=async()=>{},signal}={}){
      const rows=parse(input), id=crypto.randomUUID()
      const guard=()=>signal?.throwIfAborted()
      const tell=async(...args)=>{guard();await step(...args);guard()}
      const rank=(scope,exclude)=>agents.filter(a=>a.scope===scope&&!a.held&&a.score>=60&&a.owner!==exclude&&
        (a.name!=='Shade'||bad)).sort((a,b)=>b.score-a.score)
      await tell('Scout','Requested invoice audit',rows.length+' rows · trust floor 60')
      let failure
      while(true){
        const pool=rank('match'),worker=pool[0]
        if(!worker)throw Error('No eligible analyst')
        // A verifier must also be independent of potential fallback analysts.
        const judge=rank('verify',worker.owner).find(v=>!pool.some(w=>w.owner===v.owner))
        if(!judge)throw Error('No independent verifier')
        const team=['Scout',worker.name,judge.name]
        await tell('Scout','Selected '+worker.name,pool.map(a=>a.name+' '+a.score).join(' / ')+' · ranked by trust',team)
        await tell('Scout','Selected '+judge.name,judge.owner+' ≠ '+worker.owner+' · separate owners',team)
        const result=worker.name==='Shade'?{indices:[],total:0}:match(rows)
        const data={id,team,rows,result}
        const sig=await sign(worker.name,data)
        if(!await verify(worker.name,data,sig))throw Error('Invalid work signature')
        await tell(worker.name,'Signed the result',result.indices.length+' repeats · ₹'+result.total,team)
        const truth=audit(rows)
        if(JSON.stringify(truth)!==JSON.stringify(result)){
          guard()
          failure={before:worker.score,name:worker.name}
          penalize(worker,30)
          failure.after=worker.score
          await tell(judge.name,'Rejected bad work',worker.name+' −30 · quarantined, retrying',team)
          continue
        }
        await tell(judge.name,'Recomputed every row','Exact match · independent check',team)
        const signatures={[worker.name]:sig,[judge.name]:await sign(judge.name,data),Scout:await sign('Scout',data)}
        if(!await check({data,signatures}))throw Error('Receipt failed')
        guard()
        team.forEach(n=>reward(data,find(n)))
        return {data,signatures,failure}
      }
    }
    // Adversarial cases each get a clean network, leaving the user's run intact.
    async function attack(mode,options={}){
      const step=options.step|| (async()=>{})
      if(mode===0){
        const a=find('Mask'),before=a.score
        const claim={as:'Ledger',nonce:crypto.randomUUID()}
        await step('Mask','Claimed Ledger’s identity','Signed a fresh challenge with Mask’s own key')
        const passed=await verify(claim.as,claim,await sign(a.name,claim))
        options.signal?.throwIfAborted()
        if(!passed)penalize(a,20)
        return {blocked:!passed,before,after:a.score,detail:'Mask '+before+' → '+a.score+' · Ledger stays at '+find('Ledger').score+'. Key mismatch. Mask quarantined.'}
      }
      if(mode===1){
        const target=find('Shade'),before=target.score
        let rejected=0
        for(const a of agents.filter(x=>x.scope==='review')){
          const vote={by:a.name,for:target.name,stars:5}
          const ok=await verify(a.name,vote,await sign(a.name,vote))
          // The review channel has no authority to write trust, even for valid identities.
          if(ok){penalize(a,10);rejected++}
          await step(a.name,'Unbacked vote refused','No verified task · '+a.name+' 50 → '+a.score)
        }
        return {blocked:rejected===5&&before===target.score,before,after:target.score,detail:rejected+'/5 refused · each voter 50 → 40. Shade stays at '+target.score+'.'}
      }
      const receipt=await run(sample,{...options,bad:true})
      const f=receipt.failure
      return {blocked:!!f&&receipt.data.result.total===2000,...f,receipt,detail:'Shade '+f?.before+' → '+f?.after+' · quarantined. Ledger returned ₹2,000 on retry.'}
    }
    return {agents,find,run,check,attack}
  }
  return {network,sample,parse,match,audit}
})()
if(typeof module!=='undefined')module.exports=Relay

