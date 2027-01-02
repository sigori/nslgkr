'use strict';
const atlas=(()=>{
 const {heroes,skills,levels}=window.ATLAS;
 const order=['무력','지력','통솔','선공'];
 const aliases={...SitePresets.skillNames,'황실의 가호':'황심의 가호','위무 출정':'위의 출정','경(鏡)·용의주도':'반·용의주도'};
 const seasonsByName=new Map(), seasonal=new Set();
 for(const s of window.SAMGUK.seasons){
   for(const n of [...s.heroes,...s.skills]){
     if(!seasonsByName.has(n))seasonsByName.set(n,[]);
     seasonsByName.get(n).push(s.id);
   }
   for(const n of [...s.exclusiveHeroes,...s.exclusiveSkills])seasonal.add(n);
 }
 for(const [n,v] of Object.entries(skills)){
   if(!v.owners.length)continue;
   const starts=v.owners.flatMap(w=>seasonsByName.get(w)||[]);
   seasonsByName.set(n,[Math.min(...starts)]);
 }
 const first=n=>seasonsByName.get(n)?.[0];
 const available=(n,sid)=>seasonal.has(n)?seasonsByName.get(n).includes(sid):first(n)<=sid;
 const context=(n,sid)=>available(n,sid)?sid:first(n)||sid;
 const special=n=>skills[n]?.bond?'인연':/^영\(影\)/.test(n)?'그림자':n.startsWith('반·')?'반대':n.startsWith('연의·')?'연의':'진영';
 const family=n=>skills[n].owners.length?'고유':seasonal.has(n)?special(n):'학습';
 const seasonText=n=>seasonal.has(n)?'시즌 '+seasonsByName.get(n).join('·')+' 한정':'시즌 '+first(n)+'부터';
 const troopIcon={'방패병':'shield','궁병':'bow','창병':'spear','기병':'horse'};
 const provenance=v=>v.source==='한국판 명칭'?'한국판 명칭':v.tw?'대만판 W5':v.source==='해외판 기반 예상'?'해외판 참고':v.source==='원본 전법 참고'?'원본 참고':'';
 const tag=(text,cls='')=>`<span class="at-tag ${cls}">${h(text)}</span>`;
 const troop=t=>`<span class="at-troop">${troopIcon[t]?ic(troopIcon[t],15):''}${h(t)}</span>`;
 const unique=ls=>[...new Set(ls.filter(Boolean))];
 // Match whole tactic names, longest first, preserving all original sheet punctuation.
 const names=Object.keys(skills).concat(Object.keys(aliases).filter(n=>skills[aliases[n]]));
 const escapeRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=new RegExp('(?<![가-힣a-zA-Z0-9·])('+names.sort((a,b)=>b.length-a.length).map(n=>escapeRe(n).replace(/ +/g,'\\s*')).join('|')+')(?![가-힣a-zA-Z0-9])','gu');
 const byText=new Map(names.map(n=>[n.replace(/\s/g,''),aliases[n]||n]));
 function matches(t){
   return Array.from(String(t||'').matchAll(pattern),m=>({word:m[0],index:m.index,key:byText.get(m[0].replace(/\s/g,''))}));
 }
 const link=(n,text=n,sid=curr)=>`<button class="at-link" data-ability="${h(n)}" data-sid="${sid}">${h(text)}</button>`;
 function linked(t,sid){
   let offset=0,result='';
   for(const {word,index,key} of matches(t)){
     result+=h(t.slice(offset,index))+link(key,SitePresets.skillLabel(word),sid);
     offset=index+word.length;
   }
   return result+h(t.slice(offset));
 }
 const indexed=new WeakMap();
 function deckSkills(d){
   if(!indexed.has(d))indexed.set(d,new Set(d.heroes.flatMap(m=>m.skills.flatMap(t=>matches(t).map(v=>v.key)))));
   return indexed.get(d);
 }
 const uses=(d,n)=>Object.hasOwn(heroes,n)?d.heroes.some(m=>m.name===n):deckSkills(d).has(n);
 const loaded=(sid,isHero)=>Object.keys(isHero?heroes:skills).filter(n=>available(n,sid));
 let second='';
 function reset(){second=''}
 const isHeroes=()=>page==='heroes';
 function catalog(){
   const hero=isHeroes();
   return `<div class="wrap inner-page at-catalog">${subtitle(hero?'무장 도감':'전법 도감',curr===7?(hero?'신규 무장 두 명은 대만판 기준입니다. 이름을 눌러 고유 전법과 전용 병법을 확인하세요.':'신규 전법 7종은 대만판 기준입니다. 구분에서 인연을 선택하면 시즌 한정 전법만 볼 수 있습니다.'):hero?'무장의 능력치와 성장치, 고유 전법, 전용 병법, 인연을 확인하세요.':'전법의 효과와 발동률을 확인하고 돌파 단계별 수치를 비교하세요.')}
    <div class="filters">${field('quick',hero?'무장, 고유 전법, 병법, 인연 검색':'전법명, 효과, 보유 무장 검색')}<div id="buttons"></div></div>
    <div id="catalog"></div></div>`;
 }
 function select(id,label,items,current){
   return `<label class="ss-select"><select id="${id}" aria-label="${label}">${['',...items].map(k=>`<option value="${h(k)}" ${current===k?'selected':''}>${h(k||label)}</option>`).join('')}</select>${ic('down',16)}</label>`;
 }
 const haystack=(n,isHero)=>{
   const v=isHero?heroes[n]:skills[n];
   return raw((isHero?[n,...(v.aliases||[]),v.troop,v.faction,v.skill,...v.books.map(b=>b.name),...v.bonds.map(b=>b.name)]:
    [n,...(v.aliases||[]),v.bond,v.detail,family(n),v.type,v.trait,v.effect,...v.owners,...Object.keys(aliases).filter(k=>aliases[k]===n)]).join('|'));
 };
 function heroCard(n){
   const v=heroes[n],badge=seasonal.has(n)?'한정':first(n)===curr&&curr>1?'신규':'';
   return `<button class="at-hero" data-hero="${h(n)}"><span class="at-photo">${pic(n).replace('<img ','<img loading="lazy" ')}${badge?tag(badge,badge==='한정'?'at-gold':'at-fresh'):''}</span>
     <span class="at-caption"><span class="at-row"><b>${h(n)}</b>${troop(v.troop)}</span>
     <span class="at-sub"><i class="at-nation" data-country="${h(v.faction)}">${h(v.faction)}</i>${h(v.skill||'고유 전법 미확인')}</span></span></button>`;
 }
 function skillCard(n){
   const v=skills[n],owner=v.owners[0];
   return `<button class="at-skill" data-ability="${h(n)}" aria-label="${h([n,v.type,v.rate,provenance(v)].filter(Boolean).join(' · '))}">
    <span class="at-row">${tag(v.type||'유형 미확인','at-type')}<b>${h(n)}</b>${v.rate?`<strong>${h(v.rate)}</strong>`:''}</span>
    <span class="at-excerpt">${h(v.effect||'상세 효과 미확인')}</span>
    <span class="at-foot">${owner?`<span class="at-avatar">${pic(owner)}</span>${h(owner)} · 고유`:h(family(n)+' 전법')}${v.trait?' · '+h(v.trait):''}${levels[n]?tag('돌파표','at-pale'):provenance(v)?tag(provenance(v),'at-pale'):''}${ic('right',15)}</span></button>`;
 }
 function update(term){
   const hero=isHeroes(),names=loaded(curr,hero);
   const options=[['all','전체']];
   if(curr>1)options.push(['new','신규']);
   if(names.some(n=>seasonal.has(n)))options.push(['only','한정']);
   if(!hero)options.push(['table','돌파표']);
   if(curr!==7)options.push(['indeck','편성 수록']);
   const primary=hero?['위','촉','오','군']:unique(names.map(n=>skills[n].type)).sort();
   const secondary=hero?Object.keys(troopIcon):unique(['학습','고유','진영','연의','그림자','반대','인연'].filter(f=>names.some(n=>family(n)===f)));
   const decks=allDecks.filter(d=>d.sid===curr);
   const shown=names.filter(n=>{
     const v=hero?heroes[n]:skills[n];
     if(groupFilter&&groupFilter!==(hero?v.faction:v.type))return false;
     if(second&&second!==(hero?v.troop:family(n)))return false;
     if(term&&!haystack(n,hero).includes(term))return false;
     if(pageFilter==='new')return first(n)===curr&&(!seasonal.has(n)||!!skills[n]?.bond);
     if(pageFilter==='only')return seasonal.has(n);
     if(pageFilter==='table')return !!levels[n];
     if(pageFilter==='indeck')return decks.some(d=>uses(d,n));
     return true;
   });
   const priority=n=>skills[n]?.bond?curr:seasonal.has(n)?curr-.5:first(n);
   shown.sort((a,b)=>Number(raw(b)===term)-Number(raw(a)===term)||Number(raw(b).includes(term))-Number(raw(a).includes(term))||priority(b)-priority(a)||(!hero&&skills[a].owners.length-skills[b].owners.length)||a.localeCompare(b,'ko'));
   $('#buttons').innerHTML=`<div class="at-selects">${select('group-select',hero?'모든 진영':'모든 유형',primary,groupFilter)}${select('at-select',hero?'모든 병종':'모든 구분',secondary,second)}</div>`+filters(options);
   $('#catalog').innerHTML=`<div class="found at-found" role="status"><span>총 <b>${shown.length}</b>${hero?'명':'종'}</span>
    ${term||groupFilter||second||pageFilter!=='all'?`<button data-action="clear">${ic('refresh',14)} 초기화</button>`:''}</div>`+
    (shown.length?`<div class="${hero?'at-heroes':'at-skills'}">${shown.map(hero?heroCard:skillCard).join('')}</div>`:noResult('조건에 맞는 결과가 없습니다.'));
 }
 function search(term){
   const ls=Object.keys(skills).filter(n=>raw(n).includes(term)||skills[n].aliases?.some(a=>raw(a).includes(term))||Object.keys(aliases).some(a=>aliases[a]===n&&raw(a).includes(term)));
   ls.sort((a,b)=>Number(available(b,curr))-Number(available(a,curr))||a.length-b.length);
   return ls.length?`<h3>전법 ${ls.length}종</h3><div class="chips">${ls.map(n=>`<button data-ability="${h(n)}" data-sid="${available(n,curr)?curr:first(n)}">${h(n)}</button>`).join('')}</div>`:'';
 }

 function related(n,sid){
   if(sid===7&&first(n)===7){
     const v=heroes[n]||skills[n];
     const k=heroes[n]?'roster':v.bond?'bonds':'tactics';
     return `<div class="cb7-atlas"><span class="cb7-han" lang="zh-Hant">${h(v.tw)}</span>
      <button data-sid="7" data-route="season/${k}">시즌 7 ${h(window.SAMGUK.fieldGuides[7].pages[k].title)} ${ic('right',14)}</button>
      <button data-sid="7" data-route="season/teams">편성 예시 ${ic('right',14)}</button></div>`;
   }
   const found=allDecks.filter(d=>uses(d,n)), here=found.filter(d=>d.sid===sid), other=found.filter(d=>d.sid!==sid);
   const content=here.length?here.map(compact).join(''):'<p class="hint">이번 시즌 티어덱에 수록된 편성이 없습니다.</p>';
   return `<h3>시즌 ${sid} 편성 <small>${here.length}개</small></h3>${content}${other.length?`<details class="at-more"><summary>다른 시즌 편성 ${other.length}개</summary>${other.map(compact).join('')}</details>`:''}`;
 }
 function packs(n,sid,kind){
   const list=cardPacks.containing(n,sid,kind);
   if(!list.length)return '';
   return `<h3>시즌 ${sid} 카드팩 <small>${cardPacks.edition(sid)}</small></h3><div class="chips">${list.map(([id,title])=>`<button data-pack="${id}">${h(title)}</button>`).join('')}</div>`;
 }
 function heroLink(n,sid,current=''){
   if(n===current||!Object.hasOwn(heroes,n))return `<span>${h(n)}</span>`;
   return `<button data-hero="${h(n)}" data-sid="${available(n,sid)?sid:first(n)}">${h(n)}${ic('right',12)}</button>`;
 }
 const note=v=>`<p class="at-source">${h([v.source,v.note].filter(Boolean).join(' · '))}</p>`;
 const effect=v=>`<p class="at-desc">${h(v.effect||'효과 원문 미확인')}</p>`;
 function person(n,sid){
   const v=heroes[n];if(!v)return '';
   const skill=skills[v.skill];
   return `<div class="at-profile">
    <div class="at-cover">${pic(n)}</div>
    <div><div class="at-line">${tag(v.faction,'at-type')}${troop(v.troop)}<small>${seasonText(n)}</small></div>
    ${v.statLabel?`<div class="at-label">${h(v.statLabel)} 능력치 <span>레벨당 성장치</span></div>
     <div class="at-stats">${order.map(k=>`<div>${k}<b>${v.stats[k]??'―'}</b><small>${v.growth[k]!=null?'+'+v.growth[k].toFixed(2):'―'}</small></div>`).join('')}</div>`:'<p class="hint">기본 능력치 미확인</p>'}</div>
   </div>${note(v)}
   ${v.tw?`<div class="cb7-atlas"><span class="cb7-han" lang="zh-Hant">${h(v.tw)}</span><b>${h(v.role)} · ${h(v.focus)} 추천</b></div>`:''}
   <h3>고유 전법</h3>
   ${skill?`<button class="at-native" data-ability="${h(v.skill)}" data-sid="${sid}"><span class="at-row"><b>${h(v.skill)}</b>${tag(skill.type||'고유')}<strong>${h(skill.rate)}</strong>${ic('right',16)}</span>
   <span class="at-excerpt">${h(skill.effect||'효과 원문 미확인')}</span></button>`:'<p class="hint">고유 전법 미확인</p>'}
   <h3>전용 병법</h3>${v.books.map(b=>`<div class="at-book"><b>${ic('book',17)}${h(b.name)}</b>${effect(b)}</div>`).join('')||'<p class="hint">확인된 전용 병법이 없습니다.</p>'}
   <h3>인연 <small>${v.bonds.length||''}</small></h3>${v.bonds.map(b=>`<div class="at-bond"><b>${h(b.name)}</b> <small>${h(b.condition)}</small><div class="at-members">${b.heroes.map(m=>heroLink(m,sid,n)).join('')}</div>${effect(b)}</div>`).join('')||'<p class="hint">확인된 인연이 없습니다.</p>'}
   ${packs(n,sid,'hero')}${related(n,sid)}`;
 }
 function table(n,lv,rank){
   const set=levels[n],options=Object.keys(set).sort((a,b)=>b-a);
   const level=options.includes(String(lv))?String(lv):options[0];
   const rows=set[level],stages=[0,1,2,3,4,5];
   const multiple=rows.some(r=>r.cells.some(c=>c.calc?.length===2));
   const owner=skills[n].owners.length>0;
   const show=c=>c.seen!=null?`<b>${c.seen}</b>`:c.calc.map(num=>`<span>≈${num}</span>`).join('');
   return `<div class="at-levels"><h3>${owner?'무장 승품':'전법 돌파'}별 수치</h3><div>${options.map(k=>`<button data-level="${k}" aria-pressed="${k===level}">${k}레벨</button>`).join('')}</div></div>
   <table data-current-level="${level}" data-current-rank="${rank}" aria-label="${h(n)} ${level}레벨 단계별 수치"><thead><tr>${stages.map(i=>`<th scope="col"><button data-rank="${i}" aria-pressed="${i===rank}">${i}${owner?'품':'돌'}</button></th>`).join('')}</tr></thead>
   ${rows.map(r=>`<tbody><tr><th colspan="6" scope="rowgroup">${h(r.title)}<small>${h(r.rule==='두 가정 병기'?'증가 규칙 미확인':r.rule)}</small></th></tr>
   <tr>${r.cells.map((c,i)=>`<td class="${i===rank?'at-selected':''}">${show(c)}</td>`).join('')}</tr></tbody>`).join('')}</table>
   <div class="at-key"><b>실측</b> 카드 표시값　<span>≈ 계산값</span>　단계를 누르면 열이 강조됩니다.</div>
   ${multiple?'<p class="at-key">값이 두 개면 위는 고정, 아래는 단계마다 0단계 수치의 3%씩 증가한다고 가정한 값입니다.</p>':''}`;
 }
 function ability(n,sid,lv,rank=0){
   const v=skills[n];if(!v)return '';
   const baseName=n.replace(/^(영\(影\)|반|연의)·/,'');
   const variants=loaded(sid,false).filter(t=>t!==n&&t.replace(/^(영\(影\)|반|연의)·/,'')===baseName);
   return `<div class="at-line">${tag(family(n)+' 전법','at-type')}${[v.type,v.trait,v.level].filter(Boolean).map(k=>tag(k)).join('')}<small>${seasonText(n)}</small></div>
    <div class="at-effect"><div class="at-row"><b>${ic('scroll',18)} ${v.source==='원본 전법 참고'?'원본 전법 효과':'전법 효과'}</b><strong>발동률 ${h(v.rate||'미확인')}</strong></div>${effect(v)}${v.detail?`<p class="at-desc">${h(v.detail)}</p>`:''}</div>
    ${note(v)}
    ${v.owners.length?`<div class="at-meta"><b>보유 무장</b><div class="at-members">${v.owners.map(m=>heroLink(m,sid)).join('')}</div></div>`:''}
    ${v.troops.length?`<div class="at-meta"><b>적합 병종</b><div class="at-line">${v.troops.map(troop).join('')}</div></div>`:''}
    ${v.obtain&&!v.obtain.startsWith('시즌 5 카드팩')&&v.obtain!=='고유 전법'?`<div class="at-meta"><b>획득 정보</b><span>${h(v.obtain)}</span></div>`:''}
    ${variants.length?`<div class="at-meta"><b>관련 전법</b><div class="at-line">${variants.map(t=>link(t,t,sid)).join('')}</div></div>`:''}
    ${levels[n]?`<section id="at-ranks">${table(n,lv,rank)}</section>`:`<p class="at-unseen">${v.owners.length?'승품':'돌파'} 단계별 실측 자료는 아직 없습니다.</p>`}
    ${packs(n,sid,'skill')}${related(n,sid)}`;
 }
 function rankState(){
   const p=$('#at-ranks table')?.dataset;
   return [p?.currentLevel,Number(p?.currentRank)||0];
 }
 function stage(a){
   const [lv,rank]=rankState();
   $('#at-ranks').innerHTML=table(box.dataset.ability,a.level||lv,a.rank==null?rank:Number(a.rank));
   $('#at-ranks [data-'+(a.level?'level':'rank')+'][aria-pressed=true]')?.focus({preventScroll:true});
 }
 return {catalog,update,search,reset,choose(v){second=v},person,ability,rankState,stage,link,linked,matches,available,loaded,uses,context};
})();
