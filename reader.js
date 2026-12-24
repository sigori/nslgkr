'use strict';
// Edition names are shown separately from stable sheet keys and season numbers.
const seasonEdition=(()=>{
  const {listing,refs}=window.SAMGUK.editions;
  const edition=(sid)=>listing[sid-1];
  const alias=(sid,t)=>[edition(sid)[0],edition(sid)[1],edition(sid)[2],edition(sid)[4],'시즌 '+sid].some(s=>raw(s).includes(t));
  function tag(sid,isTW){
    return sid===6||isTW?`<span class="ed-badge">대만판 ${h(edition(sid)[0])}${sid===6?' · 참고':''}</span>`:'';
  }
  function line(sid){
    const [code,,name]=edition(sid);
    return `<nav class="ed-short" aria-label="같은 시즌의 대만 자료">
      <span><span class="ed-label">대만판</span> <strong lang="zh-Hant">${h(code)} · ${h(name)}</strong></span>
      <button data-sid="${sid}" data-route="season/taiwan">${sid===6?'시즌 비교':'한국판과 비교'} ${ic('right',15)}</button></nav>`;
  }
  function matrix(sid){
    const row=([code,kr,tw,tip],i)=>`<button type="button" data-sid="${i+1}" data-route="season/taiwan">
      <span class="ed-id">${h(code)}</span><span><b>${h(kr)} <small lang="zh-Hant">${h(tw)}</small></b><span>${h(tip)}</span></span>${ic('right',16)}</button>`;
    return `<nav class="ed-list" aria-label="시즌별 한국판과 대만판 비교">
      <h2>다른 시즌 비교</h2><p>현재 대만 공략소의 분류입니다. 진창지위는 대만판 기준으로 정리했습니다.</p>
      <div>${listing.map((r,i)=>i+1===sid?'':row(r,i)).join('')}</div></nav>`;
  }
  function footer(sid,page){
    const ids=page.refs||[];
    const entry=key=>{
      const [from,title,url]=refs[key];
      if(!url.startsWith('https://'))return '';
      return `<a href="${h(url)}" target="_blank" rel="noopener noreferrer"><span>${h(from)}</span>${h(title)} ${ic('link',13)}</a>`;
    };
    const desc=page.edition==='tw'||sid===6?'대만판 참고 자료':ids.length?'참고 자료':'한국판 게임 내 안내';
    return `<footer class="ed-sources"><div class="fg-source">${ic('book',16)} ${desc} · 2026년 12월 기준</div>
      ${ids.length?`<div class="ed-links">${ids.map(entry).join('')}</div>`:''}</footer>`;
  }
  return {alias,tag,line,matrix,footer};
})();

const seasonReader=(()=>{
  const chapters=window.SEASON_GUIDE;
  const seasonName=window.SAMGUK.seasons.find(s=>s.id===5).name;
  const index=new Map(chapters.map(c=>[c.id,c]));
  const groups=[
    ['시즌 안내','flag',['overview','timeline']],
    ['동맹과 황성','shield',['siege','outer','palace','fire','plans']],
    ['성장과 보상','scroll',['growth','rewards','generals','skills']],
    ['부대 편성','swords',['matchups','teams','coexist']],
    ['참고 자료','book',['taiwan','sources']]
  ];
  const key=()=>location.hash.split('/')[2];
  const current=()=>index.get(key())||chapters[0];
  const num=n=>String(n).padStart(2,'0');
  const chapterNo=id=>num(chapters.indexOf(index.get(id))+1);
  const deckOf=id=>allDecks.find(d=>d.id===id);
  const go=(c,cls='',text='')=>`<button type="button" class="${cls}" data-guide="${c.id}">${h(text||c.title)}${ic('right',16)}</button>`;
  const shortcuts=(items)=>`<div class="rg-links">${items.map(i=>go(index.get(i))).join('')}</div>`;
  const entries=()=>groups.map(([name,icon,keys])=>`<section class="rg-group"><h3>${ic(icon,16)}${name}</h3>${keys.map(id=>`<button data-guide="${id}" ${current().id===id?'aria-current="page"':''}><span>${chapterNo(id)}</span>${h(index.get(id).title)}${ic('right',14)}</button>`).join('')}</section>`).join('');
  function menu(){
    modal('가이드 목차',`<nav class="rg-menu" aria-label="${h(seasonName)} 주제 선택">${entries()}</nav>`,'rg-menu-pop','시즌 5 · '+seasonName)
    const active=box.querySelector('[aria-current]');
    if(active)box.scrollTop=Math.max(0,active.offsetTop-box.clientHeight*0.6);
  }
  function table(b){
    return `<table class="rg-table cols-${b.labels.length}"><thead><tr>${b.labels.map(l=>`<th scope="col">${h(l)}</th>`).join('')}</tr></thead>
      <tbody>${b.rows.map(row=>`<tr><th scope="row">${b.labels[0]==='전법'?atlas.linked(row[0],5):h(row[0])}</th>${row.slice(1).map((v,i)=>`<td data-label="${h(b.labels[i+1])}">${b.labels[i+1]==='전법 후보'?v.split(' · ').map(t=>Object.hasOwn(window.ATLAS.skills,'연의·'+t)?atlas.link('연의·'+t,t,5):h(t)).join(' · '):h(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function days(b){
    return `<section class="rg-days"><h2>${h(b.title)}</h2>${b.rows.map(([d,time,source,title,desc])=>`<article class="rg-day" tabindex="-1" id="day-${d}">
      <div><strong>${d}일 차</strong><span>${h(time)}</span></div><div><span class="rg-tag ${source==='유저 예상'?'uncertain':source==='대만 공략소'?'tw':source==='한국판 프리뷰'?'kr':''}">${h(source)}</span>
      <h3>${h(title.replace(/ +\/ +/,' · '))}</h3><p>${h(desc)}</p></div></article>`).join('')}</section>`;
  }
  function deck(b){
    const d=deckOf(b.id);
    if(!d)return `<p class="ss-hint">${h(b.title)} · 현재 시트에 없는 편성입니다.</p>`;
    return `<button class="rg-deck" data-deck="${d.id}" aria-label="${h(b.title)} 편성 상세">
      <span class="rg-row"><span class="little">${d.heroes.map(m=>pic(m.name)).join('')}</span>${tierMark(d.tier)}<strong>${h(b.title)}</strong>${ic('right',18)}</span>
      <span class="rg-desc">${h(b.text)}</span></button>`;
  }
  const references=items=>items.map(({title,text,links},i)=>`<section class="rg-source" id="ref-${i+1}" tabindex="-1"><span>${num(i+1)}</span><div><h3>${h(title)}</h3><p>${h(text)}</p><div class="rg-links">${links.map(([t,url])=>`<a target="_blank" rel="noopener noreferrer" href="${h(url)}">${h(t)}${ic('link',14)}</a>`).join('')}</div></div></section>`).join('');
  function block(b){
    switch(b.type){
      case 'heading':return `<h2>${h(b.text)}</h2>`;
      case 'text':return `<p>${h(b.text)}</p>`;
      case 'note':return `<aside class="rg-note"><h3>${h(b.title)}</h3><p>${h(b.text)}</p></aside>`;
      case 'table':return table(b);
      case 'factions':return `<div class="rg-factions">${b.sides.map(([name,zones])=>`<div>${ic('flag',18)}<b>${h(name)}</b><span>${h(zones)}</span></div>`).join('')}</div>`;
      case 'route':return `<ol class="rg-route ${b.steps.length>3?'long':''}">${b.steps.map(([a,t])=>`<li><b>${h(a)}</b><span>${h(t)}</span></li>`).join('')}</ol>`;
      case 'figure':return `<figure class="rg-figure"><button type="button" aria-label="${h(b.title)} 이미지 확대" data-read-image="${b.n}"><img src="./assets/${b.src}" alt="${h(b.title)}" loading="lazy">${ic('search',17)}</button><figcaption><h3>${h(b.title)}</h3><p>${h(b.text)}</p></figcaption></figure>`;
      case 'days':return days(b);
      case 'hero':return `<div class="rg-person"><button data-hero="${h(b.name)}" aria-label="${h(b.name)} 무장 도감">${pic(b.name)}</button><div><button data-hero="${h(b.name)}">${h(b.name)}${ic('right',16)}</button><b>${atlas.linked(b.title,5)}</b><p>${h(b.text)}</p></div></div>`;
      case 'deck':return deck(b);
      case 'choice':return `<section class="rg-choice"><h3>${h(b.title)}</h3><p>${h(b.text)}</p><div class="rg-links">${b.decks.filter(deckOf).map(id=>`<button data-deck="${id}">${h(deckOf(id).name)}${ic('right',14)}</button>`).join('')}</div></section>`;
      case 'sources':return references(b.items);
      default:throw Error('Unknown guide content: '+b.type);
    }
  }
  function image(n){
    const b=current().blocks.find(item=>item.type==='figure'&&String(item.n)===n);
    if(b)modal(h(b.title),`<img class="picture" src="./assets/${b.src}" alt="${h(b.title)}"><p>${h(b.text)}</p>`,'rg-zoom',seasonName+' · '+current().title)
  }
  const before={
    taiwan:()=>shortcuts(['timeline','fire','skills','rewards']),
    overview:()=>`${seasonEdition.line(5)}<div class="rg-start">${[['timeline','calendar','1~16일 차 일정'],['palace','shield','황성 공략'],['teams','swords','덱 22개 평가']].map(([id,icon,title])=>`<button data-guide="${id}">${ic(icon,21)}${title}${ic('right',15)}</button>`).join('')}</div>${window.SheetGuide.links(5)}<h2>두 진영의 진군 경로</h2>`,
    timeline:()=>`<nav class="rg-calendar" aria-label="일차 바로가기">${Array.from({length:16},(_,i)=>`<button data-guide="timeline/day-${i+1}" aria-label="${i+1}일 차로 이동" class="${[6,8,10].includes(i+1)?'gate':''}">${i+1}</button>`).join('')}</nav><div class="rg-caption"><strong>한국판 · 6일 차 13시</strong> 경기 관문 개방 <small>8·10일 차 내성 관문은 대만 현지 시각</small></div>`,
    palace:()=>shortcuts(['fire','outer','plans']),
    growth:()=>shortcuts(['skills','plans','timeline']),
    plans:()=>shortcuts(['growth','fire','rewards']),
    fire:()=>shortcuts(['plans','rewards','outer']),
    generals:()=>shortcuts(['skills','teams'])+'<h2>신규 무장 6명</h2>',
    skills:()=>shortcuts(['generals','growth','coexist']),
    coexist:()=>`<div class="rg-links"><button data-page="decks/daily">일차별 공존덱 ${sheets.value('daily').decks.length}개 보기${ic('right',16)}</button></div>`,
    teams:()=>`<div class="rg-links"><button data-page="decks">티어덱 전체 보기${ic('right',16)}</button>${go(index.get('coexist'))}</div>`,
    matchups:()=>shortcuts(['teams','coexist'])
  };
  const after={
    taiwan:()=>seasonEdition.matrix(5),
    overview:()=>`<h2>신규 무장과 전법</h2>${gridHeroes(base(sel(),'heroes'))}${shortcuts(['generals','skills'])}`,
    generals:()=>`<h2>시즌 한정 무장</h2>${gridHeroes(sel().exclusiveHeroes)}<h2>신규 학습 전법</h2>${listSkills(base(sel(),'skills'))}<p class="hint">연의 전법 이름은 한국판 프리뷰를 따릅니다. 신규 학습 전법 7종은 대만판 명칭을 한자음으로 옮겼습니다.</p>${shortcuts(['skills'])}`,
    skills:()=>`<h2>시즌 한정 전법</h2>${listSkills(sel().exclusiveSkills)}<div class="rg-links"><button data-page="packs">패업 카드팩 보기${ic('right',16)}</button></div>`,
    timeline:()=>shortcuts(['growth','coexist']),
    palace:()=>shortcuts(['fire']),
    coexist:()=>`<button class="primary full" data-page="decks">티어덱에서 ${sel().decks.length}개 편성 비교${ic('go',17)}</button>`
  };
  function page(){
    const c=current(),i=chapters.indexOf(c);
    const prev=chapters[i-1], next=chapters[i+1];
    return `<div class="wrap rg-guide">
      <aside class="rg-rail"><div class="rg-rail-title">${ic('book',21)}${h(seasonName)} 가이드</div><nav aria-label="시즌 가이드 목차">${entries()}</nav></aside>
      <div class="rg-phone"><button data-info="toc">${ic('book',18)}목차${ic('down',16)}</button><span>${chapterNo(c.id)} &nbsp; ${h(c.title)}</span><button data-guide="overview" aria-label="시즌 개요로 이동">${ic('flag',18)}</button></div>
      <article class="rg-paper rg-${c.id}" aria-labelledby="rg-title">
        <header class="rg-head"><div>시즌 5 <i></i> ${h(seasonName)} <span>/</span> ${chapterNo(c.id)} &nbsp;${h(c.title)}</div>
          <h1 id="rg-title" tabindex="-1">${h(c.headline)}</h1><p>${h(c.lead)}</p></header>
        <div class="rg-content">
          ${before[c.id]?.()||''}${c.blocks.map(block).join('')}${after[c.id]?.()||''}
          ${c.refs.length?`<div class="rg-cite"><span>참고 자료</span>${c.refs.map(r=>`<button data-guide="sources/ref-${r}" title="${h(index.get('sources').blocks[1].items[r-1].title)}">${r===16?'한국판 프리뷰':r===17?'공식 카페':num(r)}</button>`).join('')}${go(index.get('sources'),'','출처 보기')}</div>`:''}
        </div>
        <nav class="rg-turn" aria-label="가이드 이동">${prev?`<button data-guide="${prev.id}">${ic('back',17)}<span><small>이전</small>${h(prev.title)}</span></button>`:'<button data-page="home">'+ic('back',17)+'홈으로</button>'}
        <button data-info="toc" aria-label="전체 목차">${ic('book',19)}</button>
        ${next?`<button data-guide="${next.id}"><span><small>다음</small>${h(next.title)}</span>${ic('go',17)}</button>`:`<button data-guide="overview">가이드 처음으로 ${ic('go',17)}</button>`}</nav>
      </article></div>`;
  }
  function sync(){
    document.title=current().title+' · '+seasonName+' | 천하결전 전략실';
    const target=location.hash.split('/')[3],item=target&&document.getElementById(target);
    const nav=$('.rg-rail nav'),active=nav.querySelector('[aria-current]');
    if(active)nav.scrollTop=Math.max(0,active.offsetTop-nav.clientHeight*.6);
    if(item&&item.matches('.rg-day,.rg-source')){
      item.classList.add('rg-hit');
      item.focus({preventScroll:true});
      const toolbar=$('.mast').offsetHeight+$('.rg-phone').offsetHeight;
      window.scrollTo(0,item.getBoundingClientRect().top+window.scrollY-toolbar-18);
    }else $('#rg-title').focus({preventScroll:true});
  }
  function search(t){
    const flatten=value=>Array.isArray(value)?value.map(flatten).join('|'):value&&typeof value==='object'?flatten(Object.values(value)):String(value);
    const hits=chapters.filter(c=>(c.id==='taiwan' && seasonEdition.alias(5,t))||raw([...(c.aliases||[]),c.title,c.headline,c.lead,...c.blocks.map(b=>b.type==='days'?b.rows.map(([n,...fields])=>[n+'일 차',...fields].join('|')).join('|'):[b.text,b.title,b.name,flatten(b.labels||[]),flatten(b.steps||b.rows||b.sides||[])].join('|'))].join('|')).includes(t));
    return hits.length?`<h3>${h(seasonName)} 가이드</h3><div class="rg-links">${hits.map(c=>go(c)).join('')}</div>`:'';
  }
  return {page,menu,sync,image,search,table};
})();


// The Korean field guides use the same hash router, sheet links, and atlas as the main reader.
const fieldGuide=(()=>{
  const index=window.SAMGUK.fieldGuides;
  const has=sid=>Object.hasOwn(index,sid);
  const guide=()=>index[curr];
  const keys=g=>g.themes.flatMap(([, ,ids])=>ids);
  const key=()=>Object.hasOwn(guide().pages,part())?part():'overview';
  const current=()=>guide().pages[key()];
  const sub=()=>location.hash.split('/')[3]||'';
  const num=n=>String(n).padStart(2,'0');
  const route=(id,sid=curr)=>`data-route="season/${h(id)}" data-sid="${sid}"`;
  const navItem=(id,text,desc)=>`<button ${id==='packs'?'data-page="packs"':route(id)}><span><strong>${h(text)}</strong><small>${h(desc)}</small></span>${ic('right',17)}</button>`;
  const links=items=>`<div class="fg-links">${items.map(a=>navItem(...a)).join('')}</div>`;
  function entries(){
    let order=0;
    return guide().themes.map(([name,icon,ids])=>`<section class="rg-group"><h3>${ic(icon,16)}${h(name)}</h3>${ids.map(id=>`<button ${route(id)} ${id===key()?'aria-current="page"':''}><span>${num(++order)}</span>${h(guide().pages[id].title)}${ic('right',14)}</button>`).join('')}</section>`).join('');
  }
  function menu(){
    modal('가이드 목차',`<nav class="rg-menu" aria-label="${h(guide().name)} 주제 선택">${entries()}</nav>`,'rg-menu-pop',label(sel()));
    const active=box.querySelector('[aria-current]');
    if(active)box.scrollTop=Math.max(0,active.offsetTop-box.clientHeight*.6);
  }
  function page(){
    const id=key(), c=current(), ids=keys(guide()), i=ids.indexOf(id);
    const prev=ids[i-1],next=ids[i+1],pageName=k=>h(guide().pages[k].title);
    return `<div class="wrap rg-guide fg-guide">
      <aside class="rg-rail"><div class="rg-rail-title">${ic('book',21)}${h(guide().name)} 가이드</div><nav aria-label="시즌 가이드 목차">${entries()}</nav></aside>
      <div class="rg-phone"><button data-info="toc">${ic('book',18)}목차${ic('down',16)}</button><span>${num(i+1)} &nbsp; ${pageName(id)}</span><button ${route('overview')} aria-label="시즌 개요로 이동">${ic('flag',18)}</button></div>
      <article class="rg-paper fg-${id}" aria-labelledby="rg-title">
        <header class="rg-head"><div>${h(label(sel()))}<span>/</span>${num(i+1)} &nbsp;${pageName(id)}</div>
        ${seasonEdition.tag(curr,c.edition==='tw')}<h1 id="rg-title" tabindex="-1">${h(c.headline)}</h1><p>${h(c.lead)}</p></header>
        <div class="rg-content">
          ${id==='overview'?seasonEdition.line(curr)+window.SheetGuide.links(curr):''}
          ${c.filter?filterBar(c):''}
          ${c.blocks.map((b,i)=>`<section class="fg-block" id="fg-b${i}" tabindex="-1">${block(b)}</section>`).join('')}
          ${id==='taiwan'?seasonEdition.matrix(curr):''}
          ${seasonEdition.footer(curr,c)}
        </div>
        <nav class="rg-turn" aria-label="가이드 이동">
          ${prev?`<button ${route(prev)}>${ic('back',17)}<span><small>이전</small>${pageName(prev)}</span></button>`:`<button data-page="home">${ic('back',17)}홈으로</button>`}
          <button data-info="toc" aria-label="전체 목차">${ic('book',19)}</button>
          ${next?`<button ${route(next)}><span><small>다음</small>${pageName(next)}</span>${ic('go',17)}</button>`:`<button ${route('overview')}>가이드 처음으로 ${ic('go',17)}</button>`}
        </nav>
      </article></div>`;
  }
  function sync(retain){
    document.title=current().title+' · '+label(sel())+' | 천하결전 전략실';
    updateQuota();
    current().blocks.forEach((b,i)=>{
      const section=$('#fg-b'+i);
      if(!section)return;
      if(curr===2&&key()==='debate'&&i===0)section.dataset.fixed='yes';
      if(b.target==='command'){
        section.querySelectorAll('tbody th').forEach((th,j)=>{
          th.innerHTML=`<button class="fg-stage-link" ${route('command/c'+(j+1))}>${h(th.textContent)} ${ic('right',15)}</button>`;
        });
      }
    });
    applyFilter();
    if(retain)return;
    const nav=$('.rg-rail nav'), active=nav?.querySelector('[aria-current]');
    if(active)nav.scrollTop=Math.max(0,active.offsetTop-nav.clientHeight*.6);
    const [anchor,row]=sub().split('-r');
    let item=document.getElementById('fg-'+anchor);
    if(item?.classList.contains('fg-block')&&/^\d+$/.test(row)){
      const target=item.querySelectorAll('.rg-table tbody tr,.fg-band:not([aria-hidden])')[Number(row)];
      if(target){item=target;item.tabIndex=-1;item.classList.add('fg-hit')}
    }
    if(item?.closest('.fg-guide')){
      item.focus({preventScroll:true});
      const gap=$('.mast').offsetHeight+$('.rg-phone').offsetHeight+14;
      window.scrollTo(0,item.getBoundingClientRect().top+window.scrollY-gap);
    }else $('#rg-title')?.focus({preventScroll:true});
  }
  const quota={rank:120,capital:0,start:0,resource:0};
  const limits={rank:[120,80,40,0],capital:[0,1],start:[0,1,2,3,4,5,6],resource:[0,1,2,3,4,5,6]};
  function updateQuota(){
    const out=$('#fg-total');if(!out)return;
    const {rank,capital,start,resource}=quota;
    const counts=[rank,capital*30,start*10,resource*10];
    out.innerHTML=`<span>추가 패업 정원<small>${counts.join(' + ')}명</small></span><strong>${counts.reduce((a,b)=>a+b,0)}명</strong>`;
  }
  // Count only additional W4 places, outside the existing S1 ranking calculator.
  const gains=[['1레벨 자원 지역 주부',10],['중심 지역 18레벨 성지',20],['중심 지역 16레벨 성지',5]];
  const held=[0,0,0];
  const sumHeld=()=>held.reduce((sum,value,i)=>sum+value*gains[i][1],0);
  function holdings(title){
    return `<h2>${h(title)}</h2><div class="fg-quota ed-count">
      ${gains.map(([name,n],i)=>`<label><span>${h(name)} <small>한 곳당 ${n}명</small></span>
        <input type="number" aria-label="${h(name)} 보유 수" data-held="${i}" min="0" step="1" inputmode="numeric" value="${held[i]}"></label>`).join('')}
      <output aria-live="polite" id="ed-gain"><span>추가 패업 정원<small>대만 W4 · 성지 보너스만 합산</small></span><strong>${sumHeld()}명</strong></output>
    </div>`;
  }
  document.addEventListener('input',e=>{
    if(!e.target.matches('.ed-count [data-held]'))return;
    const inputs=[...document.querySelectorAll('.ed-count [data-held]')];
    let valid=true;
    inputs.forEach((input,i)=>{
      const n=Number(input.value);
      const ok=input.validity.valid && Number.isSafeInteger(n*100) && Number.isInteger(n) && n>=0;
      input.setAttribute('aria-invalid',String(!ok));
      if(ok)held[i]=n;else valid=false;
    });
    $('#ed-gain strong').textContent=valid?sumHeld()+'명':'0 이상 정수 입력';
  });
  function calculator(){
    const choose=(id,title,choices)=>`<label>${title}<select data-fg-quota="${id}">${limits[id].map((val,i)=>`<option value="${val}" ${quota[id]===val?'selected':''}>${choices?choices[i]:val+'곳'}</option>`).join('')}</select></label>`;
    return `<div class="fg-quota">${choose('rank','패업 점수 순위',['1위 · 등극','2위 · 격돌','3위 · 격돌','순위 가산 없음'])}${choose('capital','사직 점령',['미점령','점령'])}
      ${choose('start','시작 지역 주부')}${choose('resource','자원 지역 주부')}<output id="fg-total" aria-live="polite"></output></div>`;
  }
  document.addEventListener('change',e=>{
    const k=e.target.dataset?.fgQuota;
    if(k&&Object.hasOwn(limits,k)&&limits[k].includes(Number(e.target.value))){
      quota[k]=Number(e.target.value);updateQuota();
    }
  });
  function stageList(items){
    return `<ol class="fg-stages">${items.map(([title,cond,desc,pack,time,story],i)=>{
      const packId=pack?cardPacks.find(curr,pack):-1;
      return `<li id="fg-stage${i+1}" tabindex="-1"><span class="fg-no">${num(i+1)}</span><div><h3>${h(title)}${time?`<small>${h(time)}</small>`:''}</h3>
        <b>${h(cond)}</b><p>${h(desc)}</p>${packId>=0?`<button data-pack="${packId}">${ic('cards',17)}${h(pack)} 카드팩 ${ic('right',14)}</button>`:''}
        ${story?`<details><summary>난세의 봉화 · 사건 보상</summary><p>${h(story[0])}</p><strong>${h(story[1])}</strong></details>`:''}</div></li>`;
    }).join('')}</ol>`;
  }
  function jobs(){
    const rows=guide().themes.flatMap(([, ,ids])=>ids).map(id=>{
      const c=guide().pages[id],skills=c.blocks.find(b=>b.type==='skills')?.items;
      return skills?navItem(id,c.title,skills.map(r=>r.name).join(' · ')):'';
    });
    return `<div class="fg-links">${rows.join('')}</div>`;
  }
  function skills(items){
    return items.map((s,i)=>`<section class="fg-ability" id="fg-skill${i+1}" tabindex="-1">
      <h2><small>${num(i+1)}</small>${h(s.name)}</h2><div class="fg-cost"><b>${h(s.cost.includes('책서')||!/\d/.test(s.cost)?s.cost:'책서 · '+s.cost)}</b><span>${h(s.period)}</span></div>
      <p>${h(s.text)}</p>${seasonReader.table({labels:['세부 특성','적용 효과'],rows:s.perks})}
      ${s.more?`<p class="fg-foot">${h(s.more)}</p>`:''}</section>`).join('');
  }
  function series({title,rows,labels=['초급','중급','고급']}){
    return `<h2>${h(title)}</h2><div class="fg-series" style="--fg-cols:${labels.length}">
      <div class="fg-band" aria-hidden="true"><b>이름과 적용 조건</b>${labels.map(v=>`<b>${h(v)}</b>`).join('')}</div>
      ${rows.map(([name,rule,...values])=>`<div class="fg-band"><div><b>${h(name)}</b><p>${h(rule)}</p></div>
        ${values.map((v,i)=>`<div class="fg-cell${v?'':' fg-blank'}"><small>${h(labels[i])}</small>${h(v||'—')}</div>`).join('')}</div>`).join('')}</div>`;
  }

  function company({formation,slots,units,roles},i){
    const positions=['위 왼쪽','위 가운데','위 오른쪽','아래 왼쪽','아래 가운데','아래 오른쪽'];
    const places=Array.from({length:6},(_,k)=>{
      const j=slots.indexOf(String(k+1)),name=units[j]?.[0];
      return name?`<button data-hero="${h(name)}" data-sid="4" aria-label="${positions[k]} · ${h(name)} 도감">${pic(name)}<b>${h(name)}</b></button>`:'<span aria-hidden="true"></span>';
    });
    return `<section class="fg-army">
      <h3>수비군 ${i+1} <span>${h(formation)}</span></h3>
      <div><div class="fg-map" role="group" aria-label="${h(formation)} 배치">${places.join('')}</div>
      <div class="fg-rows">${units.map(([name,own,a,b],j)=>`<div class="fg-unit">
        <button data-hero="${h(name)}" data-sid="4"><b>${h(name)}</b><small>${roles[j].map(h).join(' · ')}</small></button>
        <div><span>고유</span>${atlas.link(own,own,4)}<br><span>전법</span>${atlas.link(a,a,4)}<i>·</i>${atlas.link(b,b,4)}</div>
      </div>`).join('')}</div></div></section>`;
  }
  function battles(items){
    const stage=items.find(x=>'c'+x.chapter===sub())||items[0];
    const {chapter,rule,reward,teams,level,total}=stage;
    return `<section id="fg-c${chapter}" tabindex="-1" class="fg-battle">
      <nav aria-label="병력 지휘 장 선택" class="fg-chapters">${items.map(({chapter:n})=>`<button ${route('command/c'+n)} ${chapter===n?'aria-current="step"':''}>${n}장</button>`).join('')}</nav>
      <div class="fg-objective">
        <h2><small>제${chapter}장</small>${h(rule)}</h2>
        <dl><dt>수비군</dt><dd>${level}레벨 · 부대당 ${total.toLocaleString('ko-KR')}명 (무장당 ${(total/3).toLocaleString('ko-KR')}명)</dd>
        <dt>통과 보상</dt><dd>${h(reward)}</dd></dl>
      </div>
      ${teams.map(company).join('')}</section>`;
  }
  // Text remains searchable. The diagram conveys relative positions only.
  function regions(b){
    const xy=[[[281,118],[413,129],[577,301],[513,412],[338,536],[112,293]],
              [[391,205],[476,332],[375,444],[256,427],[194,341],[255,218]],[[337,328]]];
    const text=b.rows.map(([category,names],j)=>`<g class="fg-zone-${j}">${names.split(' · ').map((name,i)=>{
      const [x,y]=xy[j][i];
      return `<text x="${x}" y="${y}">${h(name)}</text>`;
    }).join('')}</g>`).join('');
    return `<h2>${h(b.title)}</h2><div class="fg-region">
      <svg viewBox="0 0 680 625" role="img" aria-label="시즌 1 지역 배치도. 가운데 경기를 여섯 자원 지역과 여섯 시작 지역이 둘러쌉니다." xmlns="http://www.w3.org/2000/svg">
      <path d="M340 7L665 310 340 618 15 310Z" fill="#e0efe9" stroke="#9dbdab" stroke-width="2"/>
      <path d="M353 19L326 160M462 186L525 179M534 341L606 366M427 475L470 495M186 399L147 435M190 177L168 167" fill="none" stroke="#aac6b7" stroke-width="2.2"/>
      <path d="M190 177L326 160 450 170 540 289 531 350 422 482 275 489 131 366 188 288Z" fill="#f6e7c5" stroke="#d0b783" stroke-width="2"/>
      <path d="M326 160L336 241M462 186L394 279M466 429L399 383M306 488L316 409M188 288L255 301M176 405L249 365" fill="none" stroke="#d3bf94" stroke-width="2"/>
      <path d="M255 301L336 241 423 298 399 383 316 409 249 365Z" fill="#16584b"/>
      ${text}</svg>
      <div>${b.rows.map(([cat,names],i)=>`<div><strong><i></i>${h(cat)}</strong><p>${h(names)}</p></div>`).join('')}
      <small>게임 내 천하지도에서 지역의 상대 위치를 옮겼습니다. 실제 경계와 행군 경로는 게임에서 확인하세요.</small></div></div>`;
  }
  function filterBar(c){
    return `<div class="fg-filter">${field('fg-find',c.filter+' 검색')}<output aria-live="polite" id="fg-count"></output></div>`;
  }
  function applyFilter(){
    const input=$('#fg-find');if(!input)return;
    const term=raw(input.value);
    let total=0,shown=0;
    for(const s of document.querySelectorAll('.fg-block')){
      const rows=s.querySelectorAll('.rg-table tbody tr,.fg-band:not([aria-hidden])');
      if(!rows.length||s.dataset.fixed==='yes'){s.hidden=!!term;continue}
      const includeAll=raw(s.querySelector('h2')?.textContent||'').includes(term);
      let count=0;
      for(const row of rows){
        const ok=includeAll||raw(row.textContent).includes(term);
        row.hidden=!ok;
        if(ok)count++;
      }
      total+=rows.length;shown+=count;s.hidden=!count;
    }
    $('#fg-count').textContent=term?(shown?shown+' / '+total+'개':'검색 결과 없음'):'전체 '+total+'개';
  }
  document.addEventListener('input',e=>{if(e.target.id==='fg-find')applyFilter()});
  function block(b){
    switch(b.type){
      case 'regions':return regions(b);
      case 'table':return `<h2>${h(b.title)}</h2>${seasonReader.table(b)}`;
      case 'note':return `<aside class="rg-note"><h3>${h(b.title)}</h3><p>${h(b.text)}</p></aside>`;
      case 'roster':return intro(sel())+`<button data-page="decks" class="primary full">시즌 ${curr} 티어덱 보기 ${ic('go',18)}</button>`;
      case 'quota':return calculator();
      case 'holdings':return holdings(b.title);
      case 'jobs':return jobs();
      case 'series':return series(b.items);
      case 'links':return links(b.items);
      case 'stages':return stageList(b.items);
      case 'skills':return skills(b.items);
      case 'battles':return battles(b.items);
      default:return '';
    }
  }
  function search(t){
    const includes=value=>typeof value==='string'?raw(value).includes(t):value&&typeof value==='object'&&Object.values(value).some(includes);
    const results=[];
    for(const sid of Object.keys(index).map(Number).sort((a,b)=>Number(b===curr)-Number(a===curr))){
      const g=index[sid],hits=[];
      const add=(id,name)=>hits.push(`<button ${route(id,sid)}>${h(name)}${ic('right',14)}</button>`);
      for(const id of keys(g)){
        const c=g.pages[id];
        if((id==='taiwan'&&seasonEdition.alias(sid,t))||includes([c.title,c.headline,c.lead,c.aliases])){add(id,c.title);continue}
        c.blocks.forEach(({type,title,text,items,rows},i)=>{
          if(type==='battles')items.forEach(x=>{
            if(includes([x.chapter+'장',x.rule,x.reward,x.teams]))add(id+'/c'+x.chapter,c.title+' '+x.chapter+'장');
          });
          else if(type==='skills'||type==='stages')items.forEach((x,j)=>{
            if(includes(x))add(id+'/'+(type==='skills'?'skill':'stage')+(j+1),c.title+' · '+(x.name||x[0]));
          });
          else if(type!=='links'&&includes([title,text,items,rows])){
            const cells=rows||items?.rows||[];
            const match=cells.findIndex(includes);
            const row=match>=0&&type!=='regions'?'-r'+match:'';
            add(id+'/b'+i+row,c.title+' · '+(title||items?.title||'')+(row?' · '+cells[match][0]:''));
          }
        });
      }
      if(hits.length)results.push(`<h3>${h(label(get(sid)))} 가이드</h3><div class="rg-links fg-search">${hits.join('')}</div>`);
    }
    return results.join('');
  }
  return {has,page,menu,sync,search};
})();
