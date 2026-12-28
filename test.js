const assert=require('node:assert/strict')
const {network,parse,match,audit,sample}=require('./network')
;(async()=>{
 const n=await network(), proof=await n.run(sample)
 assert.deepEqual(proof.data.team,['Scout','Ledger','Iris'])
 assert.deepEqual(proof.data.result,{indices:[3,5],total:2000})
 assert.equal(n.find('Ledger').score,95)
 assert.equal(await n.check(proof),true)
 const fake=structuredClone(proof)
 fake.data.result.total++
 assert.equal(await n.check(fake),false)
 console.log('PASS discovery, independent review, rewards and signed receipt')
 assert.throws(()=>parse('123,-2'))
 for(let i=1;i<=100;i++){
   const rows=Array.from({length:i},(_,j)=>({id:String(j%7),amount:j%3+1}))
   assert.deepEqual(audit(rows),match(rows))
 }
 const c=new AbortController()
 await assert.rejects(n.run(sample,{signal:c.signal,step:async()=>c.abort()}),{name:'AbortError'})
 assert.equal(n.find('Ledger').score,95)
 console.log('PASS input, 100 cross-checks and stop before reward')
 for(const i of [0,1,2]){
   const t=await network(), r=await t.attack(i)
   assert.equal(r.blocked,true)
   assert.deepEqual([r.before,r.after],[[55,35],[97,97],[97,67]][i])
   if(i===0)assert.equal(t.find('Ledger').score,94)
   if(i===1)assert.equal(t.agents.filter(a=>a.score===40&&a.held).length,5)
   if(i===2){
     assert.equal(t.find('Shade').held,true)
     assert.equal(await t.check(r.receipt),true)
     assert.deepEqual(r.receipt.data.team,['Scout','Ledger','Iris'])
   }
   console.log('PASS',r.detail)
 }
})().catch(e=>{console.error(e);process.exitCode=1})
