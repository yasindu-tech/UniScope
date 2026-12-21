const $=id=>document.getElementById(id);
const icons={
edit:'<path d="M4 15 16 3a3.53 3.53 0 0 1 5 5L9 20l-6 1Zm10-10 5 5"/>',
pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
save:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z"/>',
search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
building:'<path d="M2 9h20L12 3 2 9Zm2 9h16M2 21h20M6 9v9M10 9v9M14 9v9M18 9v9"/>',
external:'<path d="M10 5H4v15h15v-6M13 3h8v8m0-8L10 14"/>',
chart:'<path d="M4 3v17h17M9 15v-5m5 5V4m5 11V8"/>',
table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 4v16"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
close:'<path d="m5 5 14 14M5 19 19 5"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
check:'<path stroke-width="3" d="m5 12 5 5 9-10"/>',
gear:'<path d="m10 2-.6 2.4L7 5.5 4.6 5 2.5 8.4l1.9 1.9v3.4l-1.9 1.9L4.6 19l2.4-.5 2.4 1.1L10 22h4l.6-2.4 2.4-1.1 2.4.5 2.1-3.4-1.9-1.9v-3.4l1.9-1.9L19.4 5l-2.4.5-2.4-1.1L14 2Z"/><circle cx="12" cy="12" r="3.3"/>',
leaf:'<path d="M20 3C13 6 6 3 4 11c-2 8 9 12 14 5 2-3 2-10 2-13ZM3 21 15 9"/>',
code:'<path d="m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16"/>',
screen:'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4m-5 0h10"/>',
network:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4m-7 4v-4h14v4"/>',
sort:'<path d="m7 9 5-5 5 5m-10 6 5 5 5-5"/>',asc:'<path d="m6 15 6-6 6 6"/>',desc:'<path d="m6 9 6 6 6-6"/>',
light:'<path d="M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4ZM9 20h6m-4 2h2"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[k]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>{if(el.textContent&&!el.classList.contains('field'))el.setAttribute('aria-label',el.textContent);el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon))});
const districts=['Galle','Matara','Colombo'],colors=['var(--g)','var(--m)','var(--c)'];
const names={A:'Colombo',C:'Sri Jayewardenepura',D:'Kelaniya',E:'Jaffna',F:'Ruhuna',K:'Rajarata',L:'Sabaragamuwa',M:'Wayamba',U:'Uva Wellassa',H:'Eastern',J:'South Eastern',G:'Moratuwa',R:'Vavuniya'};
const full=k=>'ACDEFGR'.includes(k)?'University of '+names[k]+(k==='R'?', Sri Lanka':''):names[k]+' University'+(k==='H'?', Sri Lanka':' of Sri Lanka');
const courses=[
['102','ET','Engineering Technology','Engineering Technology','gear','77','182','At least an S in Engineering Technology, Science for Technology and an approved third A/L subject, such as ICT.'],
['103','BST','Biosystems Technology','Biosystems Technology','leaf','79','182','At least an S in Biosystems Technology, Science for Technology and an approved third A/L subject, such as ICT.'],
['104','BICT','BICT (Technology)','Information Communication Technology','code','81','182–183','For BICT (Hons), at least an S in ICT, Science for Technology and either ET or BST at A/L. This is the technology stream route.'],
['026','IT','IT (Moratuwa)','Information Technology','screen','83','178','Three A/L passes, including a C or higher in Higher Mathematics, Combined Mathematics, Mathematics or Physics. ICT alone cannot fulfil this subject requirement.'],
['038','ICT','ICT (BSc)','Information and Communication Technology','network','102','179','For this BSc in IT, at least a C in A/L Combined Mathematics, Physics or ICT, plus two other A/L passes and O/L credits in English and Mathematics.']
];
let course=courses[0], visible=[0,1,2], table=false, score=null, sortBy=-2, direction=-1;
const small=matchMedia('(max-width:900px)');
const fmt=n=>n===null?'NQC':n.toFixed(4);
const color=i=>'style="--color:'+colors[i]+'"';
const dot=i=>'<i class="dot" '+color(i)+'></i>';
const rows=()=>Object.entries(dataset()[course[0]]);
const largest=r=>Math.max(...visible.map(i=>r[1][i]??-Infinity));
const barPos=n=>n*40+'%';
$('courses').innerHTML=courses.map(([id,abbr,label,title,symbol])=>'<button aria-label="'+abbr+' · '+title+'" title="'+id+' · '+title+'">'+icon(symbol)+'<span class="long">'+label+'</span><span class="short">'+abbr+'</span></button>').join('');
[...$('courses').children].forEach((b,i)=>b.onclick=()=>{course=courses[i];sortBy=-2;direction=-1;refresh()});
$('guide').innerHTML=courses.map(([id,abbr,,title,,pg,source])=>'<div><b>'+id+' · '+abbr+'</b> — '+title+'<span>Entry requirements p. '+pg+' · 2024/25 cutoffs '+(id==='104'?'pp. ':'p. ')+source+'</span></div>').join('');
$('legend').innerHTML=districts.map((d,i)=>'<button class="key" '+color(i)+'><i>'+icon('check')+'</i>'+d+'</button>').join('');
[...$('legend').children].forEach((b,i)=>b.onclick=()=>{
 if(visible.includes(i)) visible=visible.filter(x=>x!==i); else visible=[...visible,i].sort();
 if(sortBy>=0&&!visible.includes(sortBy)){sortBy=-2;direction=-1}
 refresh();
});
$('chartBtn').onclick=()=>{table=false;refresh()};
$('tableBtn').onclick=()=>{table=true;refresh()};
$('source').onclick=()=>$('notes').showModal();
$('dismiss').onclick=()=>$('notes').close();
setupFinder();
function renderTable(list){
 function header(i){
  const name=i<0?'University':districts[i],active=i===sortBy;
  return '<th scope="col" aria-sort="'+(active?(direction>0?'ascending':'descending'):'none')+'"><button data-sort="'+i+'">'+(i>=0?dot(i):'')+name+icon(!active?'sort':direction>0?'asc':'desc')+'</button></th>';
 }
 $('viz').innerHTML='<table aria-label="Minimum Z-scores by district"><thead><tr>'+[-1,...visible].map(header).join('')+'</tr></thead><tbody>'+list.map(([k,nums])=>'<tr><td title="'+full(k)+'">'+degreeLink(course[0]+k)+'</td>'+visible.map(i=>'<td class="'+(score!==null&&nums[i]!==null&&nums[i]<=score?'hit':'')+'">'+fmt(nums[i])+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{
  const idx=Number(b.dataset.sort);direction=idx===sortBy?-direction:idx===-1?1:-1;sortBy=idx;
  refresh();document.querySelector('[data-sort="'+idx+'"]').focus();
 });
}
function renderChart(list){
 const ref=score!==null&&score>=0&&score<=2.5?'<div class="ref" style="'+(small.matches?'left':'bottom')+':'+barPos(score)+'"></div>':'';
 const bars=([k,nums])=>visible.map(i=>{
  const v=nums[i],bar='<span class="'+(v===null?'missing':'bar')+'" style="--color:'+colors[i]+';--v:'+barPos(v)+'">'+(v===null?'<span>NQC</span>':!small.matches&&list.length<=2?'<b>'+fmt(v)+'</b>':'')+'</span>';
  return small.matches?'<div class="mobileTrack">'+bar+ref+'<label>'+fmt(v)+'</label></div>':bar;
 }).join('');
 const grid=[0,.5,1,1.5,2,2.5].map(n=>'<div class="tick" aria-hidden="true" style="bottom:'+barPos(n)+'"><span>'+n.toFixed(1)+'</span></div>').join('');
 const groups=list.map(pair=>{
  const [k,nums]=pair,desc=full(k)+', '+visible.map(i=>districts[i]+' '+fmt(nums[i])).join(', ');
  return '<div class="group" role="img" aria-label="'+desc+'" '+(small.matches?'':'tabindex="0"')+'>'+(small.matches?'<span class="mobileName">'+names[k]+'</span>':'')+bars(pair)+'</div>';
 }).join('');
 const labels=list.map(([k])=>'<span>'+({C:'Sri Jaya-<br>wardenepura',L:list.length>9?'Sabara-<br>gamuwa':'Sabara\u200bgamuwa',J:'South<br>Eastern',U:'Uva<br>Wellassa'}[k]||names[k])+'</span>').join('');
 $('viz').innerHTML='<div class="graph"><div class="plot ' + (list.length<=2?'few':'') + '">'+grid+groups+(small.matches?'':ref)+'</div><div class="labels" aria-hidden="true">'+labels+'</div><div class="tooltip" hidden></div></div>';
 if(small.matches)return;
 const tip=document.querySelector('.tooltip');
 document.querySelectorAll('.group').forEach((b,j)=>{
  const [k,nums]=list[j];
  function show(){
   tip.innerHTML='<b>'+full(k)+'</b>'+visible.map(i=>'<div>'+dot(i)+districts[i]+'<strong>'+fmt(nums[i])+'</strong></div>').join('');
   tip.hidden=false;const x=b.offsetLeft+42;
   tip.style.left=(x+b.offsetWidth+225<b.closest('.graph').clientWidth?x+b.offsetWidth+3:Math.max(0,x-223))+'px';
  }
  b.onmouseenter=b.onfocus=b.onclick=show;b.onmouseleave=b.onblur=()=>tip.hidden=true;
  b.onkeydown=e=>{if(e.key==='Escape')tip.hidden=true};
 });
}
function refresh(){
 drawDegrees();
 if(view!=='compare')return;
 const [id,abbr,,title,,page,,req]=course, list=rows();
 [...$('courses').children].forEach((b,i)=>b.setAttribute('aria-pressed',courses[i]===course));
 [...$('legend').children].forEach((b,i)=>{b.setAttribute('aria-pressed',visible.includes(i));b.disabled=visible.length===1&&visible.includes(i)});
 $('chartBtn').setAttribute('aria-pressed',!table);$('tableBtn').setAttribute('aria-pressed',table);
 $('courseTitle').textContent=title;
 $('meta').textContent=abbr+' · Course '+id+'  ·  '+list.length+(list.length===1?' university':' universities')+'  ·  Minimum Z-scores';
 $('req').textContent=req+' See handbook p. '+page+'.';
 $('chartYear').textContent=$('compareYear').value+' cutoffs';
 const missing=visible.map(i=>[districts[i],list.filter(r=>r[1][i]===null).map(r=>names[r[0]])]).filter(pair=>pair[1].length);
 $('nqc').hidden=!missing.length;
 $('nqc').textContent='NQC means “No Qualified Candidates”. No numerical cutoff for '+missing.map(([d,us])=>d+' at '+us.join(', ')).join(' · ')+'.';
 $('status').hidden=score===null;
 if(score!==null)$('status').textContent='Score comparison only at '+fmt(score)+' — '+visible.map(i=>{
 const values=list.map(r=>r[1][i]).filter(n=>n!==null);return districts[i]+' '+values.filter(n=>n<=score).length+' of '+values.length;
 }).join('  ·  ')+(table?' (highlighted in green)':score<0||score>2.5?' (outside chart range)':' (dashed line)');
 list.sort((a,b)=>{
 if(!table||sortBy===-2)return largest(b)-largest(a)||names[a[0]].localeCompare(names[b[0]]);
 if(sortBy===-1)return direction*names[a[0]].localeCompare(names[b[0]]);
 const x=a[1][sortBy],y=b[1][sortBy];
 return x===null?(y===null?0:1):y===null?-1:direction*(x-y);
 });
 if(table)renderTable(list);else renderChart(list);
 const vals=list.flatMap(([k,v])=>visible.filter(i=>v[i]!==null).map(i=>({k,i,n:v[i]}))).sort((a,b)=>a.n-b.n);
 const lo=vals[0],hi=vals.at(-1);
 let takeaway='';
 if(visible.length>1){
 const [gap,k,min,max]=list.map(([k,ns])=>{
 const ordered=visible.filter(i=>ns[i]!==null).sort((a,b)=>ns[a]-ns[b]);
 const l=ordered[0],h=ordered.at(-1);return [ordered.length===visible.length?ns[h]-ns[l]:-1,k,l,h];
 }).sort((a,b)=>b[0]-a[0])[0];
 const v=dataset()[id][k];
 takeaway='<b>'+full(k)+'</b> had '+(list.length===1?'a':'the widest')+' district gap of <b>'+fmt(gap)+'</b>, from '+fmt(v[min])+' in '+districts[min]+' to '+fmt(v[max])+' in '+districts[max]+'.'+(missing.length?' Only universities with all selected cutoffs are compared.':'');
 }else takeaway='<b>'+districts[lo.i]+'</b> '+(list.length===1?'had a cutoff of <b>'+fmt(lo.n)+'</b> at '+full(lo.k):'had cutoffs ranging from <b>'+fmt(lo.n)+'</b> at '+full(lo.k)+' to <b>'+fmt(hi.n)+'</b> at '+full(hi.k))+'.';
 $('insight').innerHTML=icon('light')+'<div>'+takeaway+'</div>';
}
$('compareYear').onchange=refresh;
initDegrees();
small.addEventListener('change',refresh);refresh();
