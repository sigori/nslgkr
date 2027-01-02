'use strict';
const cardPacks=(()=>{
 // The Korean preview confirms the 12 W3 lineups. Keep the short names as lookup keys.
 const season5=window.PACKS.map(p=>({...p,short:p.ko,ko:p.ko.replace(/^명장([1-4])$/,'시즌 명장 $1')}));
 const all=[...season5,...window.KR_PACKS,...window.SAMGUK.koreanPacks];
 const season=p=>p.sid||(p.art?4:5);
 const seasonIds=[1,2,4,5];
 const has=sid=>seasonIds.includes(sid);
 const names=['무장','전법'];
 const byName=(cn,sid)=>all.findIndex(p=>p.cn===cn&&season(p)===sid);
 const limited=window.KR_PACKS.map(k=>byName(k.cn,5));
 const list=sid=>sid===4?window.KR_PACKS.map(k=>byName(k.cn,4)):sid===5?[0,1,2,3,4,5,...limited]:all.flatMap((p,i)=>p.sid===sid?[i]:[]);
 const find=(sid,name)=>list(sid).find(i=>all[i].ko===name||all[i].short===name)??-1;
 const keywords=p=>[p.ko,p.short,p.cn,p.alias,p.stage,p.g,p.cn==='神機妙算'?'신묘한 전략':''].filter(Boolean);
 const match=(p,term)=>[...keywords(p),...[...p.hero,...p.skill].flatMap(e=>[e.k,e.z])].some(v=>v&&raw(v).includes(term));
 const group=i=>i<2?'reward':i<6?'named':'phase';
 const source=sid=>`<a class="pack-src" target="_blank" rel="noopener noreferrer" href="https://newslg.biligames.com/news/#news_detail_id=${sid===4?'181785391853085372':'181789724882900186'}">대만판 ${h(get(sid).name)} 공지 ${ic('link',14)}</a>`;
 const edition=sid=>sid===5?'한국판 예고':'한국판';
 function catalog(){
   const known=has(curr);
   const description=curr===1?'패업 단계에 따라 열리는 한정팩 6종입니다. 한국판 금색 무장과 전법을 각각 7개씩 확인할 수 있습니다.':
     curr===2?'한국판 결산 카드팩 2종과 패업 한정팩 6종입니다. 금색 무장과 전법을 확인하고 시즌 1과 구성을 비교하세요.':curr===4?'한국판 패업 한정팩 6종입니다. 각 팩의 금색 무장 8명과 전법 8종을 확인하세요.':curr===5?'한국판 예고에 공개된 패업·축록 2종, 시즌 명장 4종, 패업 단계별 한정팩 6종입니다.':'이 시즌에는 등록된 카드팩이 없습니다. 아래에서 자료가 있는 시즌을 선택하세요.';
   const selector=`<nav class="pack-seasons" aria-label="카드팩 시즌">${seasonIds.map(sid=>`<button data-season="${sid}" aria-pressed="${sid===curr}"><span>시즌 ${sid}</span>${sid>2?`<small>${h(get(sid).name)}</small>`:''}</button>`).join('')}</nav>`;
   return `<div class="wrap inner-page pack-page">${subtitle([1,4].includes(curr)?'패업 한정 카드팩':'카드팩',description)}${selector}${known?`
     <div class="filters">${field('quick','팩 이름, 무장, 전법 검색')}<div id="buttons"></div></div>
     <div id="catalog"></div><p class="hint">목록 순서와 실제 해금 순서는 다를 수 있습니다. ${curr===5?'팩을 선택하면 무장과 전법, 대만판 참고 자료를 볼 수 있습니다.':'한국판 게임 화면을 기준으로 정리했습니다.'}</p>`:''}</div>`;
 }
 // Keep each capture intact. Display its eight gold slots in the original reading order.
 function art(p,kind,n){
   const a=p.art[kind], x=a.x+Math.round((a.end-a.x)*(n%6)/5)+1, y=(n<6?a.top:a.next)+1;
   const width=131,height=204;
   return `<span class="kr-art" style="background-image:url('./${a.src}');background-size:${100*a.width/width}% ${100*a.height/height}%;background-position:${100*x/(a.width-width)}% ${100*y/(a.height-height)}%" aria-hidden="true"></span>`;
 }
 const tabMatch=(p,term)=>p.skill.some(j=>raw(j.k).includes(term));
 function card(p,i,term){
   const showSkill=curr!==5&&(pageFilter==='skill'||(term&&pageFilter==='all'&&tabMatch(p,term)));
   const kind=showSkill?'skill':'hero';
   const hits=term?[...p.hero,...p.skill].filter(j=>raw(j.k).includes(term)||j.z&&raw(j.z).includes(term)).map(j=>j.k):[];
   return `<button class="pack ${p.art?'kr-pack':p.sid?'fg-pack':''}" data-pack="${i}" aria-label="${h(p.ko)} 카드팩 상세">
     <small>${h(p.g)} · ${edition(season(p))}</small>
     <h3>${h(p.ko)}</h3>
     ${p.stage?`<span class="fg-stage">${h(p.stage)}에서 해금</span>`:''}
     ${p.sid?localPreview(p,kind):p.art?`<div class="kr-preview">${p[kind].map((j,n)=>`<span class="kr-mini">${art(p,kind,n)}<b>${h(j.k)}</b></span>`).join('')}</div>`:
       `<div class="pack-imgs">${p.hero.map(j=>`<span>${pic(j.k)}</span>`).join('')}</div>`}
     ${hits.length?`<div class="pack-hits">${hits.map(h).join(' · ')}</div>`:''}
     <p>무장 ${p.hero.length}명 · 전법 ${p.skill.length}종${ic('go',19)}</p></button>`;
 }
 function update(term){
   const options=curr!==5?[['all','전체'],['hero','무장'],['skill','전법']]:[['all','전체'],['phase','패업 단계 한정'],['reward','패업·축록'],['named','명장']];
   const ids=list(curr).filter(i=>{
     const p=all[i];
     if(curr!==5&&pageFilter!=='all')return [...keywords(p),...p[pageFilter].map(e=>e.k)].some(n=>raw(n).includes(term));
     return (pageFilter==='all'||group(i)===pageFilter)&&match(p,term);
   });
   $('#buttons').innerHTML=filters(options);
   $('#catalog').innerHTML=`<div class="found" role="status">총 <b>${ids.length}</b>개</div>`+(ids.length?`<div class="pack-grid ${curr===4?'kr-grid':''}">${ids.map(i=>card(all[i],i,term)).join('')}</div>`:noResult('조건에 맞는 카드팩이 없습니다.'));
 }
 function search(term){
   return seasonIds.slice().sort((a,b)=>Number(b===curr)-Number(a===curr)||b-a).map(sid=>{
     const ids=list(sid).filter(i=>match(all[i],term));
     return ids.length?`<h3>${h(get(sid).name)} 카드팩 · ${edition(sid)}</h3><div class="chips">${ids.map(i=>`<button data-pack="${i}">${h(all[i].ko)}</button>`).join('')}</div>`:'';
   }).join('');
 }
 function differences(kr,tw,local){
   return ['hero','skill'].map((kind,n)=>{
     const base=kr[kind].map(j=>j.k),now=tw[kind].map(j=>j.k);
     const added=local?now.filter(v=>!base.includes(v)):tw[kind].filter(v=>v.added).map(j=>j.k);
     const removed=local?base.filter(v=>!now.includes(v)):tw.removed[n];
     return `<div><b>${names[n]}</b>${added.length||removed.length?`<p><span>추가</span> ${added.map(h).join(' · ')||'없음'}</p><p><span>제외</span> ${removed.map(h).join(' · ')||'없음'}</p>`:`<p>${now.length}${n?'종':'명'} 모두 동일</p>`}</div>`;
   }).join('');
 }
 function compare(p){
    const krId=byName(p.cn,4),twId=byName(p.cn,5);
    if(krId<0)return '';
    const kr=all[krId],tw=all[twId];
    const regional=kr.regional.map(([a,b],i)=>a.length?`<p class="pack-exception">시즌 4 ${names[i]} 차이　한국판 ${a.map(h).join(' · ')} · 대만판 ${b.map(h).join(' · ')}</p>`:'').join('');
    return `<section class="pack-compare"><h3>시즌별 구성 비교</h3>
      <p>한국판 ${h(get(4).name)} → ${h(get(5).name)} 예고</p><div class="pack-diffs">${differences(kr,tw,true)}</div>
      <div class="pack-actions"><button class="outline" data-pack="${p.art?twId:krId}">시즌 ${p.art?'5':'4'} ${h(p.ko)} 보기 ${ic('right',15)}</button></div>
      <details><summary>대만판 시즌 4·5 비교</summary>${regional}<div class="pack-diffs">${differences(kr,tw,false)}</div>${source(4)}</details></section>`;
 }
 function grid(p,kind){
   return `<div class="kr-cards">${p[kind].map(({k},n)=>{
      const tag='button';
      const attr=kind==='hero'?` data-hero="${h(k)}" aria-label="${h(k)} 도감 보기"`:` data-ability="${h(k)}" data-sid="4" aria-label="${h(k)} 도감 보기"`;
      return `<${tag} class="kr-face"${attr}>${art(p,kind,n)}<b>${h(k)}</b></${tag}>`;
   }).join('')}</div>`;
 }
 function localPreview(p,kind){
   if(kind==='skill')return `<div class="fg-pack-skills">${p.skill.map(j=>`<span>${h(j.k)}</span>`).join('')}</div>`;
   return `<div class="kr-preview fg-preview">${p.hero.map(j=>`<span class="kr-mini">${pic(j.k)}<b>${h(j.k)}</b></span>`).join('')}</div>`;
 }
 function localDetail(p){
   const prev=find(1,p.ko),next=find(2,p.ko),other=p.sid===1?next:prev;
   const stage=window.SAMGUK.fieldGuides[1].pages.milestones.blocks.find(b=>b.type==='stages').items
       .findIndex(([name,,,pack])=>name===p.stage&&pack===p.ko)+1;
   return `<p class="hint">한국판 · ${h(p.g)} · 금색 등급</p>
      ${stage?`<button class="fg-pack-stage" data-route="season/milestones/stage${stage}" data-sid="1">${ic('flag',16)}${stage}단계 · ${h(p.stage)}에서 해금 ${ic('right',14)}</button>`:''}
      <h3>무장 ${p.hero.length}명</h3>${gridHeroes(p.hero.map(j=>j.k),p.sid)}
      <h3>전법 ${p.skill.length}종</h3><div class="skills-list fg-local-skills">${p.skill.map(j=>`<span>${atlas.link(j.k,j.k,p.sid)}</span>`).join('')}</div>
      ${other<0?'':`<section class="pack-compare"><h3>시즌별 구성 비교</h3>
      <p>한국판 시즌 1 → 시즌 2 · ${h(p.ko)}</p>
      <div class="pack-diffs">${differences(all[prev],all[next],true)}</div>
      <div class="pack-actions"><button class="outline" data-pack="${other}">시즌 ${all[other].sid} ${h(p.ko)} 보기 ${ic('right',15)}</button></div></section>`}`;
 }
 function taiwanReference(p,i){
   const banner=p.alias?'':`<img class="picture" loading="lazy" src="./assets/pack${i}.png" alt="대만판 ${h(p.ko)} 공식 배너">`;
   return `<details><summary>대만판 명칭과 ${banner?'배너':'공지'}</summary>
     <p class="hint">대만판 카드팩 <strong lang="zh-Hant">${h(p.cn)}</strong></p>
     <div class="terms">${p.skill.map(j=>`<span>${h(j.k)}<small lang="zh-Hant">${h(j.z)}</small></span>`).join('')}</div>
     ${banner}${source(5)}</details>`;
 }
 function detail(i,previous){
   const p=all[i];if(!p)return;
   const back=previous===undefined?backFn():previous;
   const title=h(p.ko);
   const body=p.sid?localDetail(p):p.art?`<p class="hint">한국판 패업 한정 · 금색 등급</p><h3>무장 8명</h3>${grid(p,'hero')}<h3>전법 8종</h3>${grid(p,'skill')}
     <p class="hint">대만판 대응 명칭 <strong lang="zh-Hant">${h(p.cn)}</strong> (${h(p.alias)})</p>${compare(p)}`:
     `<p class="hint">${edition(5)} · ${h(p.g)} · 금색 등급</p>
      <h3>무장 ${p.hero.length}명</h3>${gridHeroes(p.hero.map(j=>j.k))}
      <h3>전법 ${p.skill.length}종</h3><div class="terms">${p.skill.map(j=>`<span>${atlas.link(j.k,j.k,5)}</span>`).join('')}</div>
      ${p.alias?compare(p):''}
      ${taiwanReference(p,i)}`;
   modal(title,body,'packpop',label(get(season(p)))+' · 카드팩',back);
   box.dataset.packView=i;
   box.dataset.packSeason=season(p);
   box.classList.toggle('kr-detail',!!p.art);
 }
 const containing=(n,sid,kind)=>list(sid).filter(i=>all[i][kind].some(j=>j.k===n)).map(i=>[i,all[i].ko]);
 return {catalog,update,search,detail,containing,find,has,edition};
})();
