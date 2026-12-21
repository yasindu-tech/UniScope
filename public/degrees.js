const marks={
  "A": [
    "logos/uoc.png",
    "UOC",
    "#711968"
  ],
  "C": [
    "logos/usj.png",
    "USJ",
    "#941942"
  ],
  "D": [
    "logos/uok.png",
    "UOK",
    "#b63522"
  ],
  "E": [
    "logos/uoj.png",
    "UOJ",
    "#9e2524"
  ],
  "F": [
    "logos/uor.png",
    "UOR",
    "#275197"
  ],
  "G": [
    "logos/uom.png",
    "UOM",
    "#1c4772"
  ],
  "H": [
    "logos/eusl.png",
    "EUSL",
    "#98442e"
  ],
  "J": [
    "logos/seusl.jpg",
    "SEUSL",
    "#10745b"
  ],
  "K": [
    "logos/rusl.png",
    "RUSL",
    "#a23045"
  ],
  "L": [
    "logos/susl.png",
    "SUSL",
    "#175b54"
  ],
  "M": [
    "logos/wusl.jpg",
    "WUSL",
    "#126264"
  ],
  "R": [
    "logos/uov.png",
    "UOV",
    "#6b2e68"
  ],
  "U": [
    "logos/uwu.jpg",
    "UWU",
    "#694994"
  ]
};
const titles={
 '102':'Bachelor of Engineering Technology Honours',
 '103':'Bachelor of Biosystems Technology Honours',
 '104':'Bachelor of Information and Communication Technology Honours',
 '026':'Bachelor of Science Honours in Information Technology',
 '038':'Bachelor of Science in Information Technology'
};
const shortTitles={'102':'BET (Hons)','103':'BBST (Hons)','104':'BICT (Hons)','026':'BSc (Hons) IT','038':'BSc IT'};
const disciplines={'102':'Engineering Technology','103':'Biosystems Technology','104':'Information & Communication Technology','026':'Information Technology','038':'Information Technology'};
const categories=[['102','ET','Engineering Technology','gear'],['103','BST','Biosystems Technology','leaf'],['104','BICT','BICT','code'],['IT','BSc IT','BSc IT','screen'],['all','All','All','building']];
let view='check',category='all',saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem('uniscope-saved')||'[]').filter(code=>Object.hasOwn(programmes,code)))}catch{}
const courseOf=code=>code.slice(0,3);
const schoolOf=code=>code.slice(-1);
const cutoffOf=code=>dataset()[courseOf(code)][schoolOf(code)][+$('district').value];
const duration=id=>id==='038'?'3 years · Honours option':'4 years';
function emblem(k){
 const [url,ab,color]=marks[k];
 return '<span class="crest" style="--ink:'+color+'" aria-hidden="true"><span>'+ab+'</span><img referrerpolicy="no-referrer" data-crest="'+k+'" src="'+url+'" alt=""></span>';
}
function degreeLink(code){
 const k=schoolOf(code);
 return '<button class="unilink" data-detail="'+code+'">'+emblem(k)+names[k]+'</button>';
}
function saveButton(code){
 const is=saved.has(code);
 return '<button class="mark" data-save="'+code+'" aria-pressed="'+is+'" aria-label="'+(is?'Remove from saved':'Save')+' '+full(schoolOf(code))+' '+shortTitles[courseOf(code)]+'" title="'+(is?'Remove from saved':'Save programme')+'">'+icon('save')+'</button>';
}
function card(code){
 const [kind,text,,links]=programmes[code],areas=text.split('|'),id=courseOf(code),k=schoolOf(code);
 const query=$('keyword').value.trim().toLowerCase();
 if(query)areas.sort((a,b)=>Number(b.toLowerCase().includes(query))-Number(a.toLowerCase().includes(query)));
 const notes=areas.slice(0,2).join(' · ')+(areas.length>2?' <b>+'+(areas.length-2)+' more</b>':'');
 return '<article class="degree" data-code="'+code+'"><div class="topline">'+emblem(k)+'<div><h3>'+full(k)+'</h3><div class="uniMeta">'+shortTitles[id]+' <span>·</span> '+code+'</div></div>'+saveButton(code)+'</div>'+
 '<div class="summary"><h4>'+kind+'</h4><p>'+notes+'</p></div>'+
 '<div class="bottomline"><span class="duration">'+duration(id)+'</span><div class="links"><button data-detail="'+code+'" class="more" aria-label="View details for '+full(k)+' '+code+'">View details</button><a href="'+links[0][1]+'" aria-label="Official course page for '+full(k)+' '+code+'" target="_blank" rel="noopener noreferrer" title="Official course page">'+icon('external')+'</a></div></div></article>';
}
function drawDegrees(){
 $('savedN').textContent=saved.size;
 $('catalog').hidden=!['browse','saved'].includes(view);
 $('comparison').hidden=view!=='compare';
 $('home').hidden=view!=='check';
 $('matches').hidden=view!=='results';
 for(const id of ['check','compare','saved','browse']){
  if(view===id||view==='results'&&id==='check')$(id).setAttribute('aria-current','page');
  else $(id).removeAttribute('aria-current');
 }
 if($('catalog').hidden)return;
 $('catalogTitle').textContent=view==='saved'?'Saved programmes':'Degree programmes';
 const query=$('keyword').value.trim().toLowerCase(),sort=$('order').value;
 const matches=Object.keys(programmes).filter(code=>{
  const id=courseOf(code),k=schoolOf(code);
  if(view==='saved'&&!saved.has(code))return false;
  if(category!=='all'&&(category==='IT'?!['038','026'].includes(id):id!==category))return false;
  const data=[full(k),names[k],marks[k][1],code,titles[id],disciplines[id],shortTitles[id],courses.find(c=>c[0]===id)[1],programmes[code][1]].join(' ').toLowerCase();
  return query.split(/\s+/).every(word=>data.includes(word));
 });
 matches.sort((a,b)=>{
  const degree=sort==='degree'?shortTitles[courseOf(a)].localeCompare(shortTitles[courseOf(b)]):0;
  return degree||full(schoolOf(a)).localeCompare(full(schoolOf(b)))||a.localeCompare(b);
 });
 const universities=new Set(matches.map(schoolOf)).size;
 $('subtitle').textContent=matches.length+' programme'+(matches.length===1?'':'s')+' across '+universities+(universities===1?' university':' universities');
 [...$('filters').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.category===category));
 $('grid').innerHTML=matches.length?matches.map(card).join(''):'<div class="empty"><h3>'+(view==='saved'&&!saved.size?'Your shortlist is empty':'No matching programmes')+'</h3><p>'+(view==='saved'&&!saved.size?'Select the bookmark on a programme to save it in this browser.':'Try another university, subject or specialization.')+'</p><button id="clearFilters">Browse all programmes</button></div>';
}
function showDegree(code,reset=true){
 const [kind,text,note,links]=programmes[code],id=courseOf(code),k=schoolOf(code),uni=full(k);
 const subject=courses.find(c=>c[0]===id);
 const applies=allowedCourses($('stream').value,$('third').value,$('bsc').checked,$('grade').value,$('ol').value).includes(id);
 const caption=view==='compare'?'See the entry requirements above.':applies?'Included for your subjects, assuming the required passes.':id==='038'||id==='026'?($('bsc').checked?'Your selected subjects or confirmed grades do not meet the BSc check.':'Enable BSc IT in the finder and enter grades to check this course.'):'Outside your selected subject combination.';
 const related=Object.keys(programmes).filter(other=>schoolOf(other)===k&&other!==code);
 const v=cutoffOf(code);
 const title=titles[id]+(kind==='Degree title'?' in '+text:'');
 const withScores=view==='results'||view==='compare';
 const scoreline=score===null||!applies||view!=='results'?'':v===null?' No published cutoff for this district.':score>=v?' Your score met the selected cutoff.':' Your score was below the selected cutoff.';
 $('detailBody').innerHTML='<div class="topline">'+emblem(k)+'<div><h3>'+uni+'</h3><div class="uniMeta">'+code+' · '+duration(id)+'</div></div>'+saveButton(code)+'<button id="closeDetail" aria-label="Close details" class="mark">'+icon('close')+'</button></div>'+
 '<h2 id="detailTitle">'+title+'</h2>'+(kind==='Degree title'?'':'<h4>'+kind+'</h4><div class="tags">'+text.split('|').map(x=>'<span>'+x+'</span>').join('')+'</div>')+'<p>'+note+'</p>'+
 '<h3>Entry requirements</h3><p>'+subject[7]+' <a target="_blank" rel="noopener" href="https://www.ugc.ac.lk/downloads/admissions/Handbook_2025_26/student_handbook_english.pdf#page='+(+subject[5]+7)+'">UGC p. '+subject[5]+'</a></p>'+
 (withScores?'<div class="elig">'+icon('info')+'<span>'+caption+scoreline+' General UGC requirements still apply.</span></div>'+
 '<h3>District cutoffs</h3><table><thead><tr><th>District</th><th>2025/26</th><th>2024/25</th></tr></thead><tbody>'+districts.map((d,i)=>'<tr class="'+(i===+$('district').value?'selectedRow':'')+'"><td>'+d+'</td><td>'+fmt(nextCutoffs[id][k][i])+'</td><td>'+fmt(cutoffs[id][k][i])+'</td></tr>').join('')+'</tbody></table>'+
 '<p class="hint">NQC means no numerical cutoff. The UGC cutoff applies to the course. Specialization selection can depend on grades and places.</p>':'')+
 '<h3>Official university links</h3><div class="official">'+links.map(([title,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+icon('external')+title+'</a>').join('')+'</div>'+
 (related.length?'<h3>Other programmes here</h3><div class="related">'+related.map(x=>'<button data-detail="'+x+'">'+shortTitles[courseOf(x)]+' · '+disciplines[courseOf(x)]+'</button>').join('')+'</div>':'');
 $('closeDetail').onclick=()=>$('detail').close();
 if(!$('detail').open)$('detail').showModal();
 if(reset){$('detail').scrollTop=0;$('closeDetail').focus({preventScroll:true})}
}
function route(){
 const page=location.hash.slice(1);
 const routes={programmes:'browse',saved:'saved',compare:'compare',results:score===null?'check':'results'};
 view=Object.hasOwn(routes,page)?routes[page]:'check';
 if(page==='results'&&score===null)history.replaceState(null,'','#check');
 if($('detail').open)$('detail').close();
 if($('notes').open)$('notes').close();
 document.title=({check:'Score checker',results:'Your university matches',browse:'Degree programmes',saved:'Saved programmes',compare:'Compare cutoffs'})[view]+' · UniScope';
 $('check').href=score!==null&&view!=='results'&&view!=='check'?'#results':'#check';
 if(view==='saved'||view==='browse'){category='all';$('keyword').value=''}
 refresh();
 window.scrollTo(0,0);
 if(view==='results')$('total').focus({preventScroll:true});
}
function initDegrees(){

 document.addEventListener('error',e=>{
  const img=e.target;if(!img.dataset?.crest)return;
  img.remove();
 },true);
 document.addEventListener('load',e=>{
  const img=e.target;if(img.dataset?.crest)img.parentNode?.classList.add('loaded');
 },true);
 $('filters').innerHTML=categories.map(([id,short,long,sym])=>'<button data-category="'+id+'">'+icon(sym)+'<span class="wide">'+long+'</span><span class="narrow">'+short+'</span></button>').join('');
 history.scrollRestoration='manual';
 window.addEventListener('hashchange',route);
 route();
 $('keyword').oninput=drawDegrees;
 $('order').onchange=drawDegrees;
 $('guideBtn').onclick=()=>$('notes').showModal();
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b){
   const card=e.target.closest('article[data-code]');
   if(card&&!e.target.closest('a')&&!window.getSelection()?.toString())showDegree(card.dataset.code);
   return;
  }
  if(b.dataset.category){category=b.dataset.category;drawDegrees()}
  if(b.id==='clearFilters'){category='all';$('keyword').value='';if(view==='saved'&&!saved.size)location.hash='programmes';else drawDegrees()}
  if(b.dataset.detail)showDegree(b.dataset.detail);
  const code=b.dataset.save;
  if(code){
   if(saved.has(code))saved.delete(code);else saved.add(code);
   try{localStorage.setItem('uniscope-saved',JSON.stringify([...saved]))}catch{}
   drawDegrees();
   if($('detail').open)showDegree(code,false);
   const resultButton=$('results').querySelector('[data-save="'+code+'"]');
   if(resultButton)resultButton.outerHTML=saveButton(code);
   const root=$('detail').open?$('detail'):view==='results'?$('results'):$('grid');
   root.querySelector('[data-save="'+code+'"]')?.focus({preventScroll:true});
  }
 });
 for(const dlg of document.querySelectorAll('dialog'))dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
}
