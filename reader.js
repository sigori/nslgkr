'use strict';
const seasonReader=(()=>{
  const chapters=window.SEASON_GUIDE;
  const seasonName=window.SAMGUK.seasons.find(s=>s.id===5).name;
  const index=new Map(chapters.map(c=>[c.id,c]));
  const groups=[
    ['시즌 안내','flag',['overview','timeline']],
    ['동맹과 황성','shield',['siege','outer','palace','fire','plans']],
    ['성장과 보상','scroll',['growth','rewards','generals','skills']],
    ['부대 편성','swords',['matchups','teams','coexist']],
    ['참고 자료','book',['sources']]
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
    overview:()=>`<div class="rg-start">${[['timeline','calendar','1~16일 차 일정'],['palace','shield','황성 공략'],['teams','swords','덱 22개 평가']].map(([id,icon,title])=>`<button data-guide="${id}">${ic(icon,21)}${title}${ic('right',15)}</button>`).join('')}</div>${window.SheetGuide.links(5)}<h2>두 진영의 진군 경로</h2>`,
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
          ${c.refs.length?`<div class="rg-cite"><span>참고 자료</span>${c.refs.map(r=>`<button data-guide="sources/ref-${r}" title="${h(index.get('sources').blocks[1].items[r-1].title)}">${r===16?'한국판 프리뷰':num(r)}</button>`).join('')}${go(index.get('sources'),'','출처 보기')}</div>`:''}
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
    const hits=chapters.filter(c=>raw([c.title,c.headline,c.lead,...c.blocks.map(b=>b.type==='days'?b.rows.map(([n,...fields])=>[n+'일 차',...fields].join('|')).join('|'):[b.text,b.title,b.name,flatten(b.labels||[]),flatten(b.steps||b.rows||b.sides||[])].join('|'))].join('|')).includes(t));
    return hits.length?`<h3>${h(seasonName)} 가이드</h3><div class="rg-links">${hits.map(c=>go(c)).join('')}</div>`:'';
  }
  return {page,menu,sync,image,search};
})();
