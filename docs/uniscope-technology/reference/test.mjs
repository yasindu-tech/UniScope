import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {evaluate,compare,scaled} from './technology.mjs'
const load=k=>JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))
const s=load('subjects'),dist=load('districts').order,schools=load('institutions')
const current=load('technology-2025'),previous=load('technology-2024')
const base={examYear:2025,oneSitting:true,attempts:1,examEligible:true,historyClear:true,cgp:30,priorValidCGP:false,olEvidenceReady:true,ol:{eng:'C',math:'C',sci:'C',sin:'C'},district:'Galle',z:'1.6004'}
const al=(str)=>str.split(' ').map(item=>{const [id,grade='S']=item.split(':');return {id,grade}})
const run=(str,opts={},b=current)=>evaluate({...base,examYear:b.examYear,al:al(str),...opts},b,s)
const row=(str,code,opts={},b=current)=>run(str,opts,b).offerings[code]
let checks=0
function eq(a,b){assert.deepEqual(a,b);checks++}
eq(s.third.length,11)
eq(new Set(dist).size,25)
for(const [b,total,nqc] of [[current,60,245],[previous,66,250]]){
 const entries=Object.entries(b.offerings)
 eq(entries.length,total)
 eq(entries.filter(([,e])=>b.courses[e.course].type==='core').length,29)
 eq(entries.filter(([,e])=>b.courses[e.course].type==='review').length,4)
 eq(entries.flatMap(([,e])=>Object.values(e.cutoffs)).filter(x=>x==='NQC').length,nqc)
 for(const [code,entry] of entries){
  eq(code,entry.course+entry.institution)
  assert(schools[entry.institution])
  eq(Object.keys(entry.cutoffs),dist)
  if(entry.course==='022')eq(entry.pool,'any')
  for(const d of dist){
   const m=entry.cutoffs[d]
   if(m==='NQC'){eq(compare(b,code,d,2).status,'nqc');continue}
   assert.match(m,/^-?\d\.\d{4}$/)
   eq(compare(b,code,d,m).gap10000,0)
   eq(compare(b,code,d,((scaled(m)-1)/10000).toFixed(4)).status,'above')
   eq(compare(b,code,d,((scaled(m)+1)/10000).toFixed(4)).gap10000,1)
  }
 }
 for(const main of s.main)for(const t of s.third)for(const district of dist){
  const x=run(main+' sft '+t,{district},b).offerings
  const eligible=k=>Object.entries(x).filter(([code,v])=>code.startsWith(k)&&v.academic==='pass').length
  eq(eligible('102'),main==='et'?9:0)
  eq(eligible('103'),main==='bst'?11:0)
  eq(eligible('104'),t==='ict'?9:0)
  eq(eligible('038'),0)
  eq(eligible('101'),0)
  const high=run(t+':C sft '+main+':C',{district},b).offerings
  eq(high['101R'].academic,['acc','math','bus','ag','econ','geo','ict'].includes(t)?'pass':'fail')
  eq(high['026G'].academic,t==='math'?'pass':'fail')
  eq(high['038K'].academic,t==='ict'?'pass':'fail')
  eq(high['105D'].academic,t==='eng'?'pass':'fail')
  eq(high['085Z'].academic,t==='art'?'review':'fail')
  eq(high['029W'].academic,t==='eng'?'review':'fail')
 }
}
const a='et sft ict'
eq(run(a).offerings,run('ict et sft').offerings)
eq(row(a,'102F').comparison.gap10000,0)
eq(row(a,'102E').comparison.status,'nqc')
eq(row(a,'102C',{z:null}).comparison.status,'score_optional')
eq(row(a,'102C',{district:null}).comparison.status,'district_needed')
eq(row(a,'102F',{attempts:4}).academic,'fail')
eq(row(a,'102F',{oneSitting:false}).academic,'fail')
eq(row(a,'102F',{historyClear:null}).academic,'review')
eq(row(a,'102F',{resultStream:'BST'}).academic,'review')
eq(run(a,{cgp:29}).registration,'fail')
eq(run(a,{cgp:29,priorValidCGP:true}).registration,'pass')
eq(row('et sft:F ict','102C').academic,'fail')
eq(row('et sft ict:C','038R',{ol:{eng:'C'}}).academic,'review')
eq(row('et sft ict:C','038R',{ol:{math:'S',eng:'C'}}).academic,'fail')
eq(row('et sft ict:C','038R',{olEvidenceReady:false}).readiness,'fail')
eq(row('et sft ict:C','038R').academic,'pass')
eq(row('et sft ict:C','101R').academic,'fail')
eq(row('et sft:C ict:C','101R').academic,'fail')
eq(row('et sft math','024G',{ol:{eng:'S',sci:'C',math:'F'}}).academic,'pass')
eq(row(a,'024G',{ol:{eng:'S',sci:'C',math:'S'}}).academic,'fail')
eq(row(a,'137A',{ol:{eng:'S',sci:'C',math:'C',tam:'A'}}).academic,'review')
eq(row(a,'081E').test,'review')
eq(row(a,'141D',{tests:{'sports-common':true}}).readiness,'pass')
eq(row(a,'082L',{tests:{'sports-common':false}}).readiness,'fail')
eq(row(a,'082D'),undefined)
eq(row(a,'082D',{},previous).test,'review')
eq(row(a,'121P'),undefined)
eq(row(a,'121P',{},previous).academic,'pass')
eq(compare(previous,'141D','Galle','2').status,'no_row')
eq(compare(previous,'026G','Matara','1.7311').gap10000,0)
eq(scaled('-.1250'),-1250)
for(const bad of ['et et ict','et bst sft','et sft GIT','et sft generalEnglish','et ict','et sft phy'])assert.throws(()=>run(bad))
assert.throws(()=>scaled('1.54321'))
const matched=Object.entries(run(a).offerings).filter(([,v])=>v.type==='core'&&v.academic==='pass'&&v.comparison.status==='met')
eq(matched.length,9)
eq(new Set(matched.map(([k])=>k.at(-1))).size,6)
console.log('Passed',checks,'equality checks across both cycles, all 25 districts and all 22 Technology triples.')
