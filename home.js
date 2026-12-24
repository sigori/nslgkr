'use strict';
const {seasons,portraits}=window.SAMGUK;
const $ = s=>document.querySelector(s);
const paths={
 stats:'<path d="M3 20h18M5 16v-5h3v5m3 0V4h3v12m3 0V8h3v8"/>',
 duel:'<path d="M4 20V4h16v16zM8 16l8-8m-5 0h5v5M8 8v2m0 4v2h2"/>',
 refresh:'<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>',
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14"/>',
 scroll:'<path d="M5 3h14a2 2 0 0 1 2 2v3h-4M5 3a2 2 0 0 0-2 2v2h4m0-2v12a4 4 0 0 1-4 4h12a3 3 0 0 0 3-3V5c0-1 1-2 2-2M3 21a2 2 0 0 1-2-2v-2h13v2a2 2 0 0 0 2 2M10 8h5m-5 4h4"/>',
 swords:'<path d="M3 3l4 1 12 12-3 3L4 7zM14 20l6-6m-2 4 4 4M14.5 7.5 18 4l3-1-1 4-3.5 3.5M9.5 14.5 6 18M4 14l6 6M6 18l-4 4"/>',
 users:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2c0-3 2-5 6-5h2c4 0 6 2 6 5v2M16 4c4 1 4 7 0 8m2 3c3 1 4 2 4 6"/>',
 cards:'<rect x="3" y="5" width="13" height="17" rx="2" transform="rotate(-10 9 13)"/><path d="m11 3 8 1a2 2 0 0 1 2 2l-1 13M9 10l2.6 3L10 16l-2.6-2.5z"/>',
 search:'<circle cx="10.6" cy="10.6" r="7.6"/><path d="m16.5 16.5 5 5"/>',
 saved:'<path d="M6 3h12c.6 0 1 .4 1 1v17l-7-4.5L5 21V4c0-.6.4-1 1-1Z"/>',
 right:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',go:'<path d="M3 12h17m-7-7 7 7-7 7"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
 flag:'<path d="M5 22V3m0 1c6-4 10 4 16 0v11c-6 4-10-4-16 0"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 setup:'<path d="m12 2 3.5 3.5L12 9 8.5 5.5zM5.5 12 9 15.5 5.5 19 2 15.5zm13 0 3.5 3.5-3.5 3.5-3.5-3.5zM10 10l-1 1m5-1 1 1"/>',
 link:'<path d="M14 3h7v7m0-7L10 14m0-9H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M7 3v4m10-4v4M7 14h2m3 0h2m-7 3h2"/>',
 shield:'<path d="M12 2c-2 2-5 3-9 4 0 8 3 13 9 16 6-3 9-8 9-16-4-1-7-2-9-4Z"/>',
 bow:'<path d="M3 5c12-2 18 4 16 16L3 5zm1 15L21 3M16 3h5v5"/>',
 spear:'<path d="M3 21 16 8m-2-1 7-4-3 8-5 1zM8 13l3 3"/>',
 horse:'<path d="M6 21c0-6 6-6 5-10l-6 3-2-3 5-6-1-3 6 2c6 1 8 9 7 17z"/>',
 back:'<path d="M21 12H4m7-7-7 7 7 7"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4"/>'
};
function ic(key,size=20){return `<svg class="ico i-${key}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key]||''}</svg>`}
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav=[['home','홈','home'],['season','시즌 정보','book'],['decks','티어덱','swords'],['heroes','무장 도감','users'],['skills','전법 도감','scroll'],['packs','카드팩','cards'],['stats','실전 통계','stats'],['simulator','시뮬레이터','duel']];
const raw=s=>String(s).toLowerCase().replace(/[\s·\-_]/g,'');
const root=$('#main'), box=$('#sheet');
let allDecks=sheets.all();
const part=()=>location.hash.split('/')[2]||'';
const isDaily=()=>curr===5&&page==='decks'&&part()==='daily';
const activeKey=()=>isDaily()?'daily':'s'+curr;
const sourceKeys=()=>curr===7&&page!=='stats'?[]:sheets.sources(page,curr,part());
let groupFilter='';
const hasSaved=()=>allDecks.some(d=>book.has(d.id));
const book=new Set();try{JSON.parse(localStorage.getItem('samguk.v1.saved')||'[]').forEach(x=>{if(typeof x==='string'&&x.length<=96)book.add(x)})}catch{}
let curr=5, page='home', prevFocus=null, pageFilter='all',query='', backTo=null;
const get=id=>seasons[id-1], sel=()=>get(curr);
const base=(s,k)=>s[k].filter(x=>!s[k==='heroes'?'exclusiveHeroes':'exclusiveSkills'].includes(x));
const label=s=>s.id>1?`시즌 ${s.id} · ${s.name}`:s.name;
const crew=x=>x.heroes.map(y=>y.name).join(' · ');
// Keep saved sheet values intact. Earlier seasons use the same placeholder.
const deckBook=(sid,label)=>sid===5 && label.trim()==='장서각'?'소장 병법':label;
const hay=d=>raw([d.name,d.tier,d.group,d.flag,d.formation,d.staff,...d.heroes.flatMap(j=>[j.name,j.variant,j.troop,j.gear,j.mount,...j.skills,...j.books.map(t=>deckBook(d.sid,t))])].join('|'));
const pic=(name,extra='')=>window.ATLAS.heroes[name]?.tw?redCliffs.seal(name):!Object.hasOwn(portraits,name)?`<span class="ss-fallback" aria-hidden="true">${h(name.slice(-2))}</span>`:`<img src="${h(portraits[name])}" alt="" class="${extra}" decoding="async">`;
const defaultOrder=[0,1,2,3];
const feat=s=>(s.id===4?[0,2,3,5]:defaultOrder).map(i=>s.decks[i]).filter(Boolean);
function title(text,ico,btn='',link=''){return `<div class="section-head"><h2>${ic(ico,25)}${text}</h2>${btn?`<button class="more" ${link}>${btn}${ic('right',15)}</button>`:''}</div>`}
function navigate(p,id=curr){
 const url='#'+id+'/'+p;
 if(location.hash===url)render();else location.hash=url;
}
function topBar(){
 const links=mobile=>nav.map(([key,t,icon])=>`<button data-page="${key}" class="nav-link" ${key===page?'aria-current="page"':''}>${mobile?ic(icon,22):''}${mobile?({'시즌 정보':'시즌','무장 도감':'무장','전법 도감':'전법','실전 통계':'통계','시뮬레이터':'모의전'}[t]||t):t}</button>`).join('');
 $('#mast').innerHTML=`<button class="brand" data-page="home" aria-label="천하결전 전략실 홈"><img src="./assets/mark.svg" alt=""><span>천하결전</span><b>전략실</b></button><nav class="desktop-links" aria-label="주요 메뉴">${links(false)}</nav><div class="toolbar"><button class="switch" data-info="switch" aria-label="시즌 변경, 현재 시즌 ${curr}">${ic('flag',17)}시즌 ${curr}${ic('down',15)}</button><i></i><button class="tool" data-info="search" aria-label="전체 검색" title="통합 검색 ( / )">${ic('search',23)}</button><button class="tool" data-info="saved" aria-label="저장한 덱" title="저장한 덱">${ic('saved',22)}<em id="savedDot" ${hasSaved()?'':'hidden'}></em></button></div>`;
 $('#mobile').innerHTML=links(true)
}
const hashTier=(t)=>!t?'unset':t==='T0'?'red':t.startsWith('T0.3')?'ochre':t.startsWith('T0')?'green':'gray';
const tierMark=t=>t?`<span class="grade ${hashTier(t)}">${h(t)}</span>`:'';
const bookmark=d=>`<button data-save="${d.id}" class="pin" aria-label="${h(d.name)} 덱 저장" aria-pressed="${book.has(d.id)}" title="저장한 덱에 추가 또는 해제">${ic('saved',21)}</button>`;
function dcard(d,context=false){
 return `<article class="deck"><button class="deck-open" data-deck="${d.id}" aria-label="${h(d.name)} 편성 상세"><span class="deck-top">${tierMark(d.tier)}<strong title="${h(d.name)}">${h(d.name)}</strong></span><span class="trio">${d.heroes.map(j=>`<span class="portrait">${pic(j.name)}<span>${h(j.name)}</span></span>`).join('')}</span><span class="deck-bottom"><span>${ic('setup',19)}${h(d.formation||'진형 미지정')}${context&&d.flag?' · '+h(d.flag):''}</span><span class="open-cta">편성 상세${ic('right',14)}</span></span></button>${bookmark(d)}</article>`
}
const gImage=(url,cls='')=>`<div class="gImage ${cls}"><img src="./assets/${url}" alt="" loading="lazy"></div>`;
function panes(s){
 if(fieldGuide.has(s.id))return window.SAMGUK.fieldGuides[s.id].home.map(([id,t,d,image])=>
   [id,t,d,image.endsWith('.jpg')?gImage(image):`<div class="gImage headshot">${pic(image)}</div>`]);
 if(s.id===5)return [
  ['generals','신규 무장과 전법','무장 6명 · 전법 7종',gImage('pack2.png','newshot')],
  ['timeline','시즌 진행 일정','첫날부터 16일차까지',gImage('chronicle.jpg','smoke')],
  ['palace','황성 공략','비각과 도개교 진입 경로',gImage('palace.jpg')],
  ['packs','패업 단계별 카드팩','한정팩 6종의 무장과 전법',gImage('pack0.png','newshot')]
 ];
 return [['intro',s.id===1?'기본 무장과 전법':'신규 무장과 전법',`무장 ${base(s,'heroes').length}명 · 전법 ${base(s,'skills').length}종`,`<div class="gImage headshot">${pic(s.heroes[0])}</div>`],
 ['heroes','무장 도감','무장별 추천 편성',`<div class="gImage headshot">${pic(s.heroes[1])}</div>`],
 ['decks','덱 편성표',`${s.decks.length}개 덱의 전법과 병법`,`<div class="gImage headshot">${pic(s.decks[0]?.heroes[0].name||s.heroes[0]||'')}</div>`]]
}
function guides(s){
 return `<div class="guides">${panes(s).map(([id,t,n,img])=>{
   const page=['decks','heroes','packs'].includes(id);
   const attr=page?`data-page="${id}"`:fieldGuide.has(s.id)?`data-page="season/${id}"`:s.id===5?`data-guide="${id}"`:`data-info="${id}"`;
   return `<button class="grow" ${attr}>${img}<span><b>${h(t)}</b><small>${h(n)}</small></span>${ic('right',17)}</button>`;
 }).join('')}</div>`
}
function dynasty(s){
 const c=['','','風雲再起','業鑄山河','南郡烽起','漢室隆盛','陳倉之圍','赤壁驚濤'][s.id];
 return `<span class="season-word ${s.name.length>4?'long':''}">${s.name}</span>${c?`<span class="stamp" lang="zh-Hant">${c}</span>`:''}`
}
const pcard=(n,sid)=>`<button class="pcard" data-hero="${h(n)}"${sid?` data-sid="${atlas.context(n,sid)}"`:''}><span>${pic(n)}</span><b>${h(n)}</b></button>`;
function home(){
 const s=sel();
 if(curr===7)return redCliffs.home(s);
 return `<div class="hero"><div class="wrap banner"><div class="lead"><button class="eyebrow" data-info="switch"><span></span>시즌 ${s.id}${s.id===6?' · 대만판 참고':''}<i></i></button>
 <h1>${dynasty(s)}</h1>
 <div class="lead-nums"><span>${s.id===1?'기본':'신규'} 무장 <b>${base(s,'heroes').length}</b>명</span><i></i><span>${s.id===1?'기본':'신규'} 전법 <b>${base(s,'skills').length}</b>종</span><i></i><span>티어덱 <b>${s.decks.length}</b>개</span></div>
 <div class="lead-btns"><button class="primary" data-page="season">시즌 가이드${ic('go',18)}</button><button class="secondary" data-page="${cardPacks.has(s.id)?'packs':'decks'}">${cardPacks.has(s.id)?ic('cards',19)+'카드팩 보기':ic('swords',19)+'티어덱 보기'}</button></div></div></div></div>
 ${s.id===5||s.id===6?`<button class="cb7-compact" data-route="home" data-sid="7"><b>시즌 7 · 적벽경도</b> 대만판 사전 가이드 <span> · 신규 무장과 일차별 일정</span> ${ic('right',15)}</button>`:''}
 <div class="wrap main-home">
 <div class="primary-decks">${title('시즌 티어덱','swords','전체 보기','data-page="decks"')}<div class="deck-grid slider">${feat(s).map(d=>dcard(d)).join('')}</div><div class="pager" aria-label="덱 페이지">${feat(s).map((d,i)=>`<button aria-label="${i+1}번째 덱" data-slide="${i}" class="${i?'':'on'}"></button>`).join('')}</div></div>
 <aside><section>${title('시즌 정보','scroll','전체 보기','data-page="season"')}${guides(s)}</section>
 <section class="new-heroes">${title(s.id===1?'기본 무장':'신규 무장','users','도감 보기','data-page="heroes"')}<div class="mini-portraits">${base(s,'heroes').slice(0,6).map(n=>pcard(n)).join('')}</div></section>
 </aside></div>`;
}

const gridHeroes=(l,sid)=>`<div class="heroes-grid">${l.map(n=>pcard(n,sid)).join('')}</div>`;
const listSkills=l=>`<div class="skills-list">${l.map(t=>`<span>${atlas.link(t)}</span>`).join('')}</div>`;
function intro(s){
 return `<div class="intro"><h3>${s.id===1?'기본':'신규'} 무장 <small>${base(s,'heroes').length}</small></h3>${gridHeroes(base(s,'heroes'))}<h3>${s.id===1?'기본':'신규'} 전법 <small>${base(s,'skills').length}</small></h3>${listSkills(base(s,'skills'))}
 ${s.exclusiveHeroes.length?'<h3>시즌 한정 무장</h3>'+gridHeroes(s.exclusiveHeroes):''}
 ${s.exclusiveSkills.length?'<h3>시즌 한정 전법</h3>'+listSkills(s.exclusiveSkills):''}
 ${s.id===5?`<p class="hint">연의 전법 6종은 한국판 프리뷰, 신규 학습 전법 7종은 대만판 명칭을 기준으로 표기했습니다.</p><button class="out" data-guide="skills">연의 전법과 소장 병법 보기 ${ic('right',16)}</button>`:''}</div>`;
}
function subtitle(t,description){
 return `<div class="subtitle"><div><span class="upper">${label(sel())}</span><h1>${t}</h1><p>${description}</p></div>${page==='packs'?'':`<button data-info="switch" class="outline">${ic('flag',16)}시즌 변경${ic('down',15)}</button>`}</div>`;
}
function seasonPage(){
 const s=sel();
 const key=part();
 if((key==='start'&&curr>=4&&curr<=6)||(key==='staff'&&curr===6)){
   return window.SheetGuide.page(key,curr,sheets.value(key)).replace('</header>',sheets.bar(key)+'</header>');
 }
 if(curr===5)return seasonReader.page();
 if(fieldGuide.has(curr))return fieldGuide.page();
 return `<div class="wrap inner-page">${subtitle('시즌 정보','시즌별 무장과 전법, 추천 편성을 확인하세요.')}
 ${window.SheetGuide.links(curr)}<div class="season-layout"><section class="panel">${intro(s)}</section><aside>${guides(s)}<button data-page="decks" class="primary full">시즌 ${curr} 티어덱 ${s.decks.length}개 보기${ic('go',18)}</button></aside></div></div>`;
}
const noResult=t=>`<div class="empty">${ic('search',27)}<p>${h(t)}</p><button class="outline" data-action="clear">검색 초기화</button></div>`;
function filters(items){return `<div class="chips">${items.map(([k,t])=>`<button aria-pressed="${pageFilter===k}" data-filter="${h(k)}">${h(t)}</button>`).join('')}</div>`}
function field(id,txt){return `<label class="field">${ic('search',20)}<input type="search" id="${id}" autocomplete="off" placeholder="${txt}" aria-label="${txt}"></label>`}
function catalog(){
 if(page==='packs')return cardPacks.catalog();
 if(page==='stats')return fieldStats.view();
 if(page==='decks')return curr===7?redCliffs.decks():sheetCatalog();
 return atlas.catalog();
}
function sheetCatalog(){
 const k=activeKey(),daily=isDaily(),data=sheets.value(k);
 const desc=curr===5?(daily?'출전 시기와 돌파 수준별로 함께 운용할 부대를 확인하세요.':'장수와 전법으로 추천 덱을 찾고, 편성 상세에서 대안 전법과 평가를 확인하세요.'):
    curr===4?'주요 편성과 이적령 획득 시점별 공존 조합을 확인하세요.':curr===6?'티어별 추천 덱과 주성·친위 편성을 막료와 함께 확인하세요.':'같은 덱도 함께 출전하는 부대에 따라 전법과 장비가 달라질 수 있습니다.';
 return `<div class="wrap inner-page ss-catalog">${subtitle('티어덱',desc)}
 <div class="ss-ribbon">${curr===5?`<div class="ss-switch"><button data-page="decks" aria-pressed="${!daily}">티어덱 <b>${sel().decks.length}</b></button><button data-page="decks/daily" aria-pressed="${daily}">일차별 공존덱 <b>${sheets.value('daily').decks.length}</b></button></div>`:
    curr>=4?`<button class="ss-go" data-page="season/${curr===6?'staff':'start'}">${ic(curr===6?'setup':'flag',17)}${curr===6?'막료 효과와 수치':'초반 개척 순서'}${ic('right',14)}</button>`:'<span></span>'}
 ${sheets.bar(k)}</div>
 ${daily?`<details class="ss-notes"><summary>9일·16일 이후 부대 교체와 대안</summary>${data.notes.map(n=>`<h3>${h(n.name)}</h3><p>${h(n.body)}</p>`).join('')}${data.extra?`<p>${h(data.extra)}</p>`:''}</details>`:''}
 <div class="filters">${field('quick','덱, 장수, 전법, 병법, 장비 검색')}<div id="buttons"></div></div><div id="catalog"></div></div>`;
}
function groupName(d){
 if(d.sid===6&&/^(주성|친위) \d+부대/.test(d.group))return d.group.split(' ')[0]+' 공존덱';
 return d.group||'추천 편성';
}
function groupDecks(decks){
 const groups=new Map();
 for(const d of decks){const key=groupName(d);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(d);}
 return [...groups].map(([k,ls])=>`<section class="ss-block"><h2>${h(k.split('\n')[0])}<small>${ls.length}개</small></h2>${k.includes('\n')?`<p>${h(k.split('\n').slice(1).join(' '))}</p>`:''}
 <div class="deck-grid full-grid">${ls.map(d=>dcard(d,true)).join('')}</div></section>`).join('');
}
function updateList(){
 const s=sel(),term=raw(query),tier=d=>d.tier?('T'+d.tier.match(/\d+/)?.[0]):'none';
 let items=[['all','전체']],ls,markup='';
 if(page==='decks'){
  const source=sheets.value(activeKey()).decks;
  const groups=[...new Set(source.map(tier))].sort();
  if(groups.some(t=>t!=='none'))items.push(...groups.map(t=>[t,t==='none'?'등급 미표기':t+'대']));
  items.push(['liked','저장한 덱']);
  const names=[...new Set(source.map(groupName))];
  if(!names.includes(groupFilter))groupFilter='';
  ls=source.filter(d=>(!groupFilter||groupName(d)===groupFilter)&&(pageFilter==='all'||tier(d)===pageFilter||pageFilter==='liked'&&book.has(d.id))&&hay(d).includes(term));
  markup=groupDecks(ls);
  $('#buttons').innerHTML=`<label class="ss-select"><select id="group-select" aria-label="편성 그룹"><option value="">모든 편성</option>${names.map(n=>`<option value="${h(n)}" ${groupFilter===n?'selected':''}>${h(n.split('\n')[0])}</option>`).join('')}</select>${ic('down',16)}</label>`+filters(items);
 }else if(page==='packs'){
  return cardPacks.update(term);
 }else{
  return atlas.update(term);
 }
 $('#catalog').innerHTML=`<div class="found" role="status">총 <b>${ls.length}</b>${page==='heroes'?'명':'개'}</div>`+(ls.length?markup:noResult(pageFilter==='liked'&&!hasSaved()?'덱의 책갈피를 눌러 저장해 보세요.':'조건에 맞는 결과가 없습니다.'));
}
function render(keep=false){
 const retain=keep===true;
 const x=window.scrollX,y=window.scrollY,typing=document.activeElement?.id==='quick',caret=typing?$('#quick').selectionStart:0;
 const sg=retain?document.querySelector('[data-sg-show][aria-pressed="true"]')?.dataset.sgShow:null;
 const expanded=retain&&document.querySelector('.ss-notes')?.open;
 if(box.open&&!retain)box.close();
 let [num,v]=location.hash.slice(1).split('/');
 page=nav.some(r=>r[0]===v)?v:'home';curr=seasons.some(s=>s.id===Number(num))?Number(num):5;
 if(!retain){atlas.reset();pageFilter='all';query='';groupFilter='';topBar();}
 root.innerHTML=page==='home'?home():page==='season'?seasonPage():page==='simulator'?(curr===7?redCliffs.simulatorGuide():''):catalog();
 battlePage.render();
 if($('#quick')){$('#quick').value=query;updateList();}
 if($('.slider')){$('.slider').addEventListener('scroll',()=>{const sl=$('.slider'),idx=Math.round(3*sl.scrollLeft/Math.max(1,sl.scrollWidth-sl.clientWidth)); document.querySelectorAll('[data-slide]').forEach((b,i)=>b.classList.toggle('on',i===idx))},{passive:true})}
 document.title=(page==='home'?label(sel()):nav.find(a=>a[0]===page)[1])+' | 천하결전 전략실';
 if(retain){
   if(sg)[...document.querySelectorAll('[data-sg-show]')].find(b=>b.dataset.sgShow===sg)?.click();
   if(expanded&&$('.ss-notes'))$('.ss-notes').open=true;
   if(typing&&$('#quick')){$('#quick').focus({preventScroll:true});$('#quick').setSelectionRange(caret,caret);}
   window.scrollTo(x,y);
 }else{
   window.scrollTo(0,0);
   if(page==='season'&&curr===5&&part()!=='start')seasonReader.sync();
   if(page==='stats')fieldStats.afterRender();
   sheets.refresh(sourceKeys());
 }
 if(page==='season'&&fieldGuide.has(curr)&&$('.fg-guide'))fieldGuide.sync(retain);
}
function onSheetUpdate(changed){
 allDecks=sheets.all();
 if($('#savedDot'))$('#savedDot').hidden=!hasSaved();
 if(page!=='stats'&&sourceKeys().some(k=>changed.includes(k)))render(true);
 if(box.open&&box.dataset.mode==='search')searchAll($('#globalQuery').value);
 if(box.open&&box.dataset.mode==='saved')info('saved');
 if(box.open&&['person','ability'].includes(box.dataset.mode)){
    const y=box.scrollTop,other=$('.at-more')?.open;
    if(box.dataset.mode==='person')heroInfo(box.dataset.heroView,backTo,Number(box.dataset.heroSeason));
    else abilityInfo(box.dataset.ability,backTo,Number(box.dataset.abilitySeason),...atlas.rankState());
    if(other&&$('.at-more'))$('.at-more').open=true;
    box.scrollTop=y;
 }
 if(box.open&&box.dataset.mode==='deckpop'){
    const id=box.dataset.openDeck;
    if(allDecks.some(d=>d.id===id)){const y=box.scrollTop,back=backTo;detail(id,back);box.scrollTop=y;}
    else box.close();
 }
}
function notify(msg){$('#toast').textContent=msg;$('#toast').classList.add('on');clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('#toast').classList.remove('on'),1800)}
function save(id){
 if(book.has(id))book.delete(id);else book.add(id);
 let stored=true;
 try{localStorage.setItem('samguk.v1.saved',JSON.stringify([...book]))}catch{stored=false}
 document.querySelectorAll('[data-save="'+id+'"]').forEach(x=>x.setAttribute('aria-pressed',String(book.has(id))));
 $('#savedDot').hidden=!hasSaved();
 if($('#quick')&&pageFilter==='liked')updateList();
 if(box.open&&box.dataset.mode==='saved')info('saved');
 notify((book.has(id)?'덱을 저장했습니다.':'저장 목록에서 삭제했습니다.')+(stored?'':' 이 창에서만 유지됩니다.'))
}
function modal(t,body,k='info',eyebrow=label(sel()),back=null){
 backTo=back;
 if(!box.open)prevFocus=document.activeElement;
 box.className='pop '+k;box.dataset.mode=k;
 box.innerHTML=`<div class="pop-top"><div>${back?`<button class="return" data-action="back">${ic('back',16)} 돌아가기</button>`:`<small>${h(eyebrow)}</small>`}<h2 id="dialogTitle">${t}</h2></div><button aria-label="닫기" class="tool" data-action="close">${ic('close',24)}</button></div><div class="pop-body">${body}</div>`;
 if(!box.open)box.showModal();box.scrollTop=0;document.body.classList.add('modal-open');
 (box.querySelector('input')||box.querySelector('[data-action=close]')).focus({preventScroll:true})
}
function detail(id,override){
 const d=allDecks.find(x=>x.id===id);if(!d)return;
 const l=label(get(d.sid)),back=override===undefined?backFn():override;
 box.dataset.openDeck=id;
 modal(`${tierMark(d.tier)} ${h(d.name)}`,`<div class="combobar"><span>${ic('setup',18)}${h(d.formation)}${back?' · '+l:''}</span>${bookmark(d)}</div>
 <div class="ss-deck-meta"><span>${d.key==='daily'?'일차별 공존덱 · ':''}${h([d.group,d.flag].filter(Boolean).join(' · '))}</span>${sheets.managed(d.id)?'<strong>관리자 편성</strong>':sheets.source(d.key,d.range,'시트 위치')}</div>
 ${battlePage.actions(d)}${fieldStats.link(d)}
 ${d.headline?`<p class="ss-headline">${h(d.headline)}</p>`:''}
 ${d.note||d.staff?`<p class="notebox">${h([d.note,d.staff?'막료 '+d.staff:''].filter(Boolean).join(' / '))}</p>`:''}
 <div class="details">${d.heroes.map(j=>`<div class="member"><div class="ss-person"><button class="at-person" data-hero="${h(j.name)}" data-sid="${d.sid}"><span class="member-pic">${pic(j.name)}</span><strong>${h(j.name)}${ic('right',13)}</strong></button><small>${h(j.troop)||'병종 미표기'}</small>${j.variant?`<div class="ss-variant">${h(j.variant.replace(j.name+' · ','').replace(j.name+'-','').replace(j.name+' — ',''))}</div>`:''}
 </div><div class="member-desc"><label>전법</label>${j.skills.map((v,i)=>`<div class="${!i?'native':''}" data-text="${h(v)}">${v?atlas.linked(v,d.sid):'―'}</div>`).join('')}</div><div class="member-desc books"><label>병법</label>${j.books.map(t=>`<div>${h(deckBook(d.sid,t))||'―'}</div>`).join('')}</div>
 <div class="member-desc"><label>스탯</label>${h(j.stats)||'―'}</div>
 <div class="member-desc"><label>장비 능력치</label>${h(j.attribute)||'―'}</div>
 <div class="member-desc"><label>장비</label>${h(j.gear)||'―'}</div>
 <div class="member-desc"><label>탈것</label>${h(j.mount)||'―'}</div></div>`).join('')}</div>
 <p class="ss-hint">첫 줄은 고유 전법, 아래 두 줄은 추천 전법과 대안입니다. 무장이나 전법을 누르면 도감이 열립니다.</p>
 ${d.review?`<p class="notebox"><strong>시트 평가</strong>　${h(d.review)}</p>`:''}`,'deckpop',l,back)
}
function compact(d){
 return `<div class="compact"><button data-deck="${d.id}"><span class="little">${d.heroes.map(j=>pic(j.name)).join('')}</span><span><strong>${h(d.name)}</strong><small>S${d.sid} · ${h(crew(d))}</small><small class="ss-compact-group">${h(d.group.split('\n')[0])}</small></span></button>${bookmark(d)}</div>`
}
function heroInfo(name,override,sid=curr){
 if(!Object.hasOwn(window.ATLAS.heroes,name))return;
 const prev=override===undefined?backFn():override;
 modal(h(name),atlas.person(name,sid),'person',label(get(sid))+' · 무장 도감',prev);
 box.dataset.heroView=name;box.dataset.heroSeason=sid;
}
function abilityInfo(name,override,sid=curr,lv,rank){
 if(!Object.hasOwn(window.ATLAS.skills,name))return;
 const prev=override===undefined?backFn():override;
 modal(h(name),atlas.ability(name,sid,lv,rank),'ability',label(get(sid))+' · 전법 도감',prev);
 box.dataset.ability=name;box.dataset.abilitySeason=sid;
}
function backFn(){
 if(!box.open)return null;
 const mode=box.dataset.mode,q=$('#globalQuery')?.value||'',name=box.dataset.heroView,sid=Number(box.dataset.heroSeason),index=Number(box.dataset.packView),prev=backTo;
 const id=box.dataset.openDeck,skill=box.dataset.ability,season=Number(box.dataset.abilitySeason),state=atlas.rankState(),y=box.scrollTop,other=$('.at-more')?.open;
 const restore=cb=>()=>{backTo=null;box.dataset.mode='reset';cb();if(other&&$('.at-more'))$('.at-more').open=true;box.scrollTop=y};
 if(mode==='person')return restore(()=>heroInfo(name,prev,sid));
 if(mode==='ability')return restore(()=>abilityInfo(skill,prev,season,...state));
 if(mode==='field-decks')return restore(()=>fieldStats.presets(box.dataset.fieldKey,prev));
 if(mode==='deckpop')return restore(()=>allDecks.some(d=>d.id===id)?detail(id,prev):box.close());
 if(mode==='packpop')return restore(()=>cardPacks.detail(index,prev));
 return ['saved','intro','search'].includes(mode)?restore(()=>info(mode,q)):null;
}
function searchAll(q){
 const t=raw(q);const pl=$('#matches');
 if(!t){pl.innerHTML=`<p class="hint">추천 검색어</p><div class="chips">${[sel().heroes[0],sel().decks[0]?.name,sel().skills[0],'적벽경도','남만 방패','도개교','시즌 진행 일정','대만판','연의 사건'].filter(Boolean).map(x=>`<button data-word="${h(x)}">${h(x)}</button>`).join('')}</div>`;return}
 const ds=allDecks.filter(d=>hay(d).includes(t)).sort((a,b)=>Number(b.sid===curr)-Number(a.sid===curr));
 const hs=Object.keys(window.ATLAS.heroes).filter(n=>raw(n).includes(t)||window.ATLAS.heroes[n].aliases?.some(k=>raw(k).includes(t))).sort((a,b)=>Number(atlas.available(b,curr))-Number(atlas.available(a,curr)));
 const extras=[['초반 개척 순서 개간 주력 2부대','초반 개척 순서','start',curr>=4?curr:5],['진창지위 막료 '+sheets.value('staff').items.map(x=>x.name).join(' '),'진창지위 막료','staff',6],['일차별 공존덱 공존안','일차별 공존덱','daily',5]].filter(([w])=>raw(w).includes(t));
 const hints=extras.map(([,name,key,sid])=>`<button class="ss-go" data-route="${key==='daily'?'decks':'season'}/${key}" data-sid="${sid}">${ic('book',17)}${h(name)}${ic('right',15)}</button>`).join('');
 pl.innerHTML=hints+fieldGuide.search(t)+seasonReader.search(t)+(hs.length?`<h3>무장 ${hs.length}명</h3>${gridHeroes(hs,curr)}`:'')+atlas.search(t)+cardPacks.search(t)+(ds.length?`<h3>모든 시즌 편성 ${ds.length}개</h3>${ds.map(compact).join('')}`:'')||'<p class="hint">검색 결과가 없습니다. 다른 무장이나 전법을 입력해 보세요.</p>'
}
function info(key,q=''){
 const s=sel();
 if(key==='toc')return fieldGuide.has(curr)?fieldGuide.menu():seasonReader.menu();
 if(key==='intro')return modal('무장과 전법',intro(s),'intro');
 if(key==='switch')return modal('시즌 선택',`<div class="choose">${[...seasons].reverse().map(z=>`<button data-season="${z.id}" aria-pressed="${curr===z.id}"><strong>S${z.id}</strong><b>${h(z.name)}</b><small>${z.id===7?'대만 W5':'덱 '+z.decks.length+'개'}</small>${curr===z.id?ic('check'):ic('right',15)}</button>`).join('')}</div>`,'chooser','천하결전 전략실');
 if(key==='saved')sheets.refresh([...new Set(allDecks.filter(d=>book.has(d.id)).map(d=>d.key))]);
 if(key==='saved')return modal('저장한 덱',allDecks.some(d=>book.has(d.id))?[...book].reverse().map(x=>allDecks.find(d=>d.id===x)).filter(Boolean).map(compact).join('')+'<p class="hint">이 브라우저에 저장됩니다.</p>':'<div class="empty">'+ic('saved',32)+'<p>덱의 책갈피를 눌러 나만의 목록을 만드세요.</p><button class="outline" data-page="decks">티어덱 보기</button></div>','saved','모든 시즌');
 if(key==='search'){
  sheets.refresh('all');
  modal('통합 검색',field('globalQuery','무장, 전법, 덱, 카드팩, 공략 검색')+'<div id="matches"></div>','search','시즌 1–7');$('#globalQuery').value=q;return searchAll(q)
 }
 if(key==='about')return modal('자료 안내',`<p>전투 시뮬레이터는 이 기기에서 계산합니다. 일부 전법과 병법은 추정치나 미구현 효과가 있어 실제 전투와 차이가 날 수 있습니다. 시뮬레이션 결과는 실전 승률 집계에 포함되지 않습니다.</p><p>천하결전 전략실은 비공식 공략 사이트입니다. 시즌 1~6의 덱 편성과 시즌 5의 일차별 공존덱을 따로 모았습니다. 시즌 5 ‘${h(get(5).name)}’은 시트의 W3 탭과 연결됩니다. 같은 장수여도 출전 조건에 따라 구분합니다. 등급은 편성에 대한 평가이며 승률을 뜻하지 않습니다. 등급이 없는 편성은 별도 등급을 매기지 않았습니다.</p><p>시즌 5의 경기 구역, 난세의 봉화, 패업 결산과 연의 전법 명칭은 한국판 프리뷰를 따릅니다. 해외 서버의 일정과 수치는 따로 표시합니다. 시즌 1·2·4의 카드팩과 주요 정보는 한국판 게임 화면을 바탕으로 정리했습니다. 한국 공식 공략소와 카페의 소개를 추가하고 대만판 자료는 구분해 표시했습니다. 진창지위와 적벽경도는 대만판 기준입니다. 시즌 7의 한글 명칭은 가칭이며 대만판 편성 예시는 티어 및 모의전 집계에서 제외합니다. 카드팩에는 금색 등급의 무장과 전법만 실었습니다. 시즌 5 카드 구성은 대만판 자료이며 한정팩 이름은 시즌 4 한국판, 신규 학습 전법 이름은 대만판 한자음을 사용했습니다. 상단 삽화는 AI로 제작했습니다.</p><p>티어덱과 시뮬레이터는 같은 편성 목록을 사용합니다. 관리자가 공개한 변경분은 원본 시트보다 우선합니다. 변경된 편성은 실시간으로 받고, 직접 조정한 모의전은 프리셋을 다시 선택할 때까지 유지합니다.</p><p>보고 있는 페이지의 원본 탭은 처음 열 때와 이후 15분마다 확인합니다. 확인 시각은 한국 시간 기준이며 원본 편집 시각과 다를 수 있습니다. 연결이 끊기면 최근에 확인한 자료를 표시합니다. 시즌 가이드 본문과 카드팩, 도감은 별도 자료입니다.</p><h3>자료와 저장 방식</h3><p>즐겨찾기, 최근에 확인한 시트와 공개 편성은 이 브라우저에 저장됩니다. 브라우저의 사이트 데이터를 지우면 함께 삭제됩니다. 편성과 모의전 결과는 계산 서버로 전송하지 않습니다.</p><p>이 홈페이지는 GitHub Pages에서 제공하며 편성 자료를 갱신할 때 Google Sheets에 접속합니다. 실전 통계에는 전투별 원본과 유저 이름을 포함하지 않습니다.</p><h3>도감의 자료 기준</h3><p>시즌별 목록에는 해당 시즌까지 등장한 항목과 해당 시즌의 한정 항목이 표시됩니다. 통합 검색은 모든 시즌을 조회합니다. 장품 무장의 고유 전법은 일반형을 기준으로 안내합니다.</p><p>한국판 카드와 해외판 참고 자료를 구분했습니다. 무장마다 기록된 레벨이 다르므로 능력치를 비교할 때 기준 레벨을 먼저 확인하세요. 전법 효과는 해당 카드에 표시된 단계 기준입니다. 돌파표에서 굵은 숫자는 실측값, ≈ 기호는 계산값입니다. 단계를 선택하면 해당 열만 강조되고 본문 수치는 그대로 유지됩니다.</p>${sheets.dashboard()}<button class="out" data-guide="sources">${h(get(5).name)} 가이드 출처 ${ic('right',16)}</button><br><a class="out" href="https://newslg.biligames.com/news/#news_detail_id=181789724882900186" target="_blank" rel="noopener">대만 공식 카드팩 공지 ${ic('link',15)}</a>`,'article','천하결전 전략실')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset;
 if(a.fs){fieldStats.click(b);return;}
 if(a.refresh)sheets.refresh(a.refresh==='all'?'all':[a.refresh],true);
 else if(a.route)navigate(a.route,Number(a.sid));
 else if(a.guide)navigate('season/'+a.guide,5);
 else if(a.readImage)seasonReader.image(a.readImage);
 else if(a.page)navigate(a.page);
 else if(a.info)info(a.info);
 else if(a.season)navigate(page,Number(a.season));
 else if(a.sim)battlePage.pick(a.id,a.sim);
 else if(a.deck)detail(a.deck);
 else if(a.hero)heroInfo(a.hero,undefined,Number(a.sid)||(box.open&&box.dataset.mode==='packpop'?Number(box.dataset.packSeason):curr));
 else if(a.ability)abilityInfo(a.ability,undefined,Number(a.sid)||curr);
 else if(a.rank!==undefined||a.level)atlas.stage(a);
 else if(a.save)save(a.save);
 else if(a.pack!==undefined)cardPacks.detail(Number(a.pack),box.open&&box.dataset.mode==='packpop'?backTo:undefined);
 else if(a.filter){pageFilter=a.filter;updateList();$('#buttons [aria-pressed=true]')?.focus({preventScroll:true})}
 else if(a.action==='close')box.close();
 else if(a.action==='back'&&backTo)backTo();
 else if(a.action==='clear'){atlas.reset();query='';groupFilter='';$('#quick').value='';pageFilter='all';updateList()}
 else if(a.word){$('#globalQuery').value=a.word;searchAll(a.word)}
 else if(a.slide!=null){const sl=$('.slider');sl.scrollTo({left:sl.children[Number(a.slide)].offsetLeft-sl.children[0].offsetLeft,behavior:'smooth'})}
});
document.addEventListener('input',e=>{if(e.target.dataset.fsInput)fieldStats.input(e.target);else if(e.target.id==='quick'){query=e.target.value;updateList()}else if(e.target.id==='globalQuery')searchAll(e.target.value)});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!box.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target.tagName!=='INPUT'){e.preventDefault();info('search')}});
box.addEventListener('click',e=>{if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}});
box.addEventListener('close',()=>{if(!box.open){document.body.classList.remove('modal-open');prevFocus?.focus({preventScroll:true});backTo=null}});
document.addEventListener('change',e=>{if(e.target.dataset.fsChange)fieldStats.change(e.target);else if(e.target.id==='at-select'){atlas.choose(e.target.value);updateList();$('#at-select')?.focus({preventScroll:true})}else if(e.target.id==='group-select'){groupFilter=e.target.value;updateList();$('#group-select')?.focus({preventScroll:true});}});
window.addEventListener('hashchange',render);
const autoCheck=()=>{if(!document.hidden)sheets.refresh(sourceKeys());};
document.addEventListener('visibilitychange',autoCheck);
window.addEventListener('online',()=>sheets.refresh(sourceKeys(),false,true));
setInterval(autoCheck,60000);
render();
sheets.connect();
