// Dependency-free reference for UniScope. Pure functions, no storage or network calls.
const rank = {F:0,S:1,C:2,B:3,A:4}
const yes = value => value===true?'pass':value===false?'fail':'review'
const all = states => states.includes('fail')?'fail':states.includes('review')?'review':'pass'
const grade = (actual,needed) => Object.hasOwn(rank,actual)?yes(rank[actual]>=rank[needed]):'review'
const any = states => states.includes('pass')?'pass':states.includes('review')?'review':'fail'
export function scaled(value) {
  const text=String(value).trim()
  if(!/^[+-]?(?:\d{1,4}(?:\.\d{1,4})?|\.\d{1,4})$/.test(text))throw Error('Use a decimal score with up to four decimal places')
  const [a,b='']=text.replace(/^[+-]/,'').split('.')
  return (text.startsWith('-')?-1:1)*(Number(a)*10000+Number(b.padEnd(4,'0')))
}
export function compare(book,code,district,score){
  if(!Object.hasOwn(book.offerings,code))return {status:'no_row'}
  if(!district)return {status:'district_needed'}
  const row=book.offerings[code]
  if(!Object.hasOwn(row.cutoffs,district))throw Error('District absent from data')
  const mark=row.cutoffs[district]
  if(mark==='NQC')return {status:'nqc'}
  if(score==null||String(score).trim()==='')return {status:'score_optional',mark}
  const gap10000=scaled(score)-scaled(mark)
  return {status:gap10000>=0?'met':'above',mark,gap10000}
}
export function evaluate(profile,book,subjects){
  const {al,ol={},tests={}}=profile
  if(!Array.isArray(al)||al.length!==3||new Set(al.map(a=>a.id)).size!==3)throw Error('Select three different main A/L subjects')
  const main=al.filter(a=>subjects.main.includes(a.id))
  const third=al.filter(a=>subjects.third.includes(a.id))
  if(main.length!==1||third.length!==1||!al.some(x=>x.id==='sft'))throw Error('Check the Technology combination with UGC. Require ET or BST, SFT and one approved third subject.')
  const tech=main[0], t=third[0]
  const checks=[]
  const add=(list,condition,state)=>list.push({condition,state})
  for(const x of al)add(checks,subjects.al[x.id].label+' ≥ S',grade(x.grade,'S'))
  add(checks,'One A/L sitting',yes(profile.oneSitting))
  add(checks,'At most three attempts',Number.isInteger(profile.attempts)&&profile.attempts>0?yes(profile.attempts<=3):'review')
  add(checks,'Exam year matches rule year',profile.examYear==null?'review':yes(profile.examYear===book.examYear))
  add(checks,'Official A/L result confirms admission eligibility',yes(profile.examEligible))
  add(checks,'No disqualifying prior registration or history',yes(profile.historyClear))
  if(profile.resultStream&&profile.resultStream!==tech.id.toUpperCase())add(checks,'Confirm stream on result slip','review')
  const general=all(checks.map(x=>x.state))
  const cg=Number.isFinite(profile.cgp)&&profile.cgp>=0&&profile.cgp<=100?yes(profile.cgp>=30):'review'
  const registration=any([cg,yes(profile.priorValidCGP)])
  const offerings={}
  for(const [code,off] of Object.entries(book.offerings)){
    const course=book.courses[off.course],r=course.requirements
    const reasons=[]
    if(r.main)add(reasons,'Requires '+r.main.toUpperCase(),yes(tech.id===r.main))
    if(r.mainGrade)add(reasons,tech.id.toUpperCase()+' ≥ '+r.mainGrade,grade(tech.grade,r.mainGrade))
    if(r.thirdIn)add(reasons,'Third subject in '+r.thirdIn.map(s=>subjects.al[s].label).join(', '),yes(r.thirdIn.includes(t.id)))
    if(r.thirdGrade)add(reasons,'Third subject ≥ '+r.thirdGrade,grade(t.grade,r.thirdGrade))
    for(const [id,min] of Object.entries(r.ol??{}))add(reasons,'O/L '+subjects.ol[id]+' ≥ '+min,grade(ol[id],min))
    if(r.mathAlternative)add(reasons,'O/L Mathematics ≥ C or A/L Mathematics ≥ S',any([grade(ol.math,'C'),t.id==='math'?grade(t.grade,'S'):'fail']))
    const subjectStatus=all([...al.map(x=>grade(x.grade,'S')),...reasons.map(x=>x.state)])
    if(course.type==='review')add(reasons,'Check UGC applicant options for this route','review')
    const academic=all([general,...reasons.map(x=>x.state)])
    const test=off.testKey?yes(tests[off.testKey]):'pass'
    const documents=r.ol?yes(profile.olEvidenceReady):'pass'
    const readiness=all([academic,test,documents,registration])
    offerings[code]={type:course.type,subjectStatus,academic,test,documents,readiness,reasons,
      comparison:compare(book,code,profile.district,profile.z)}
  }
  return {general,checks,registration,offerings}
}
