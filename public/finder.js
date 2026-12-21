function dataset(){
 return $(view==='compare'?'compareYear':'year').value==='2025/26'?nextCutoffs:cutoffs;
}
function allowedCourses(stream,subject,include,grade,ol){
 const ids=[stream];
 if(subject==='ICT')ids.push('104');
 if(include&&['A','B','C'].includes(grade)){
  if(subject==='ICT'&&ol==='yes')ids.push('038');
  if(subject==='Mathematics')ids.push('026');
 }
 return ids;
}
function optionsFor(ids,year,idx,mark){
 const data=year==='2025/26'?nextCutoffs:cutoffs;
 const other=data===cutoffs?nextCutoffs:cutoffs;
 return ids.flatMap(id=>Object.entries(data[id]).map(([k,values])=>{
  const value=values[idx];
  return {k,id,value,other:other[id][k][idx],diff:value===null?null:Math.round(mark*10000)-Math.round(value*10000)};
 })).sort((a,b)=>(b.value??-Infinity)-(a.value??-Infinity)||a.id.localeCompare(b.id));
}
function setupFinder(){
 const form=$('matchForm');
 function sync(){
  const include=$('bsc').checked,third=$('third').value,isICT=third==='ICT',math=third==='Mathematics';
  $('bscCheck').hidden=!include;
  $('gradeWrap').hidden=!(math||isICT);
  $('olWrap').hidden=!isICT;
  const current=allowedCourses($('stream').value,third,include,$('grade').value,$('ol').value);
  const credit=['A','B','C'].includes($('grade').value);
  const rule=isICT?'Rajarata and Vavuniya (038) require at least C in A/L ICT and O/L credits in both English and Maths. Moratuwa IT does not accept this subject combination.':math?'Moratuwa IT (026) requires at least C in A/L Mathematics for this combination. Mathematics alone does not meet the subject rule for 038.':'Neither BSc IT route accepts this subject combination. Choose ICT or Mathematics only if you took that subject.';
  const qualified=current.includes('038')||current.includes('026');
  const check=qualified?'BSc IT included. ':!math&&!isICT?'':!$('grade').value||isICT&&credit&&!$('ol').value?'BSc IT excluded until grades are confirmed. ':'BSc IT excluded. ';
  $('bscNote').textContent=check+rule;
  $('assumption').textContent='Assumes A/L passes in '+($('stream').value==='102'?'ET':'BST')+', Science for Technology and '+third+'. '+(isICT?'Includes BICT.':'BICT requires ICT.')+'';
  return current;
 }
 function results(){
  const ids=sync(),idx=Number($('district').value),year=$('year').value;

  if(score===null)return;
  const options=optionsFor(ids,year,idx,score),met=options.filter(x=>x.diff!==null&&x.diff>=0),above=options.filter(x=>x.diff!==null&&x.diff<0).reverse(),nqc=options.filter(x=>x.diff===null);
  const count=new Set(met.map(x=>x.k)).size;
  const label={'102':'ET','103':'BST','104':'BICT','038':'BSc IT (ICT)','026':'Moratuwa IT'};
  $('total').textContent=count?count+(count===1?' university match':' university matches'):'No cutoffs met';
  $('criteria').textContent=districts[idx]+' · '+year+' · Z-score '+fmt(score)+' · '+ids.map(id=>label[id]).join(' + ')+' · '+met.length+' '+(met.length===1?'cutoff':'cutoffs')+' met';
  function makeTable(group){
   return '<table class="options"><thead><tr><th>University & course</th><th>'+year+'</th><th>'+(year==='2025/26'?'2024/25':'2025/26')+'</th><th>My gap</th></tr></thead><tbody>'+group.map(x=>{
    const gap=x.diff===null?'—':x.diff===0?'Exact':(x.diff>0?'+':'−')+fmt(Math.abs(x.diff)/10000);
    return '<tr><td>'+degreeLink(x.id+x.k)+'<span>'+label[x.id]+' · '+x.id+x.k+'</span></td><td><b>'+fmt(x.value)+'</b></td><td>'+fmt(x.other)+'</td><td class="'+(x.diff===null?'':x.diff>=0?'positive':'negative')+'">'+gap+'</td></tr>';
   }).join('')+'</tbody></table>';
  }
  const groups=new Map();
  for(const entry of met){
   if(!groups.has(entry.k))groups.set(entry.k,[]);
   groups.get(entry.k).push(entry);
  }
  function matchRow({id,k,value,diff}){
   const code=id+k,[kind,text]=programmes[code],areas=text.split('|');
   const gap=diff===0?'Exact match':'+'+fmt(diff/10000)+' above';
   return '<div class="matchCourse"><div class="row"><div><h3>'+disciplines[id]+'</h3><div class="uniMeta">'+shortTitles[id]+' · '+code+'</div></div>'+saveButton(code)+'</div>'+
    '<p class="areas"><strong>'+kind+'</strong> '+areas.slice(0,2).join(' · ')+(areas.length>2?' <b>+'+(areas.length-2)+' more</b>':'')+'</p>'+
    '<div class="matchFoot"><div><span class="minimum">Cutoff <strong>'+fmt(value)+'</strong></span><span class="gap">'+gap+'</span></div>'+
    '<button data-detail="'+code+'" class="more" aria-label="View details for '+full(k)+' '+shortTitles[id]+'">View details</button></div></div>';
  }
  let html=met.length?'<div class="matchesGrid">'+[...groups].map(([k,entries])=>
   '<article class="university"><div class="topline">'+emblem(k)+'<div><h2>'+full(k)+'</h2><span class="met">'+icon('check')+entries.length+(entries.length===1?' cutoff met':' cutoffs met')+'</span></div></div>'+
   entries.map(matchRow).join('')+'</article>').join('')+'</div>':
   '<p class="empty">Your score was below the published cutoffs for these courses. You can still apply for courses whose entry requirements you meet.</p>';
  if(above.length||nqc.length)html+='<p class="hint">My gap is your score minus the '+year+' cutoff. The other year is shown for comparison.</p>';
  if(above.length)html+='<details '+(met.length?'':'open')+'><summary>Above my score ('+above.length+')</summary>'+makeTable(above)+'</details>';
  if(nqc.length)html+='<details><summary>No numerical cutoff ('+nqc.length+')</summary><p>NQC means “No Qualified Candidates”. These entries are excluded from matches.</p>'+makeTable(nqc)+'</details>';
  $('results').innerHTML=html;
 }
 form.onsubmit=e=>{
  e.preventDefault();
  const raw=$('score').value.trim();
  if(!/^[+-]?(?:\d+(?:\.\d{1,4})?|\.\d{1,4})$/.test(raw)){
   $('invalid').hidden=false;$('score').focus();return;
  }
  score=Number(raw);$('invalid').hidden=true;
  $('compareYear').value=$('year').value;
  course=courses.find(c=>c[0]===$('stream').value);
  results();
  location.hash='results';
 };
 function invalidate(){
  score=null;
  $('check').href='#check';
  $('results').replaceChildren();
  $('invalid').hidden=true;
 }
 $('score').oninput=invalidate;
 $('edit').onclick=()=>{location.hash='check'};
 $('reset').onclick=()=>{$('score').value='';invalidate();location.hash='check'};
 for(const name of ['stream','third','district','year','grade','ol','bsc']){
  $(name).onchange=()=>{
   if(name==='third'){$('grade').value='';$('ol').value=''}
   invalidate();sync();
  };
 }
 sync();
}
