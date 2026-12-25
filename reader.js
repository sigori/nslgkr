'use strict';
// Edition names are shown separately from stable sheet keys and season numbers.
const seasonEdition=(()=>{
  const {listing,refs}=window.SAMGUK.editions;
  const edition=(sid)=>listing[sid-1];
  const alias=(sid,t)=>[edition(sid)[0],edition(sid)[1],edition(sid)[2],edition(sid)[4],'시즌 '+sid].some(s=>raw(s).includes(t));
  function tag(sid,isTW){
    return sid>=6||isTW?`<span class="ed-badge">대만판 ${h(edition(sid)[0])}${sid>=6?' · 참고':''}</span>`:'';
  }
  function line(sid){
    const [code,,name]=edition(sid);
    return `${worldBook.entry(sid,true)}<nav class="ed-short" aria-label="같은 시즌의 대만 자료">
      <span><span class="ed-label">대만판</span> <strong lang="zh-Hant">${h(code)} · ${h(name)}</strong></span>
      <button data-sid="${sid}" data-route="season/taiwan">${sid>=6?'시즌 비교':'한국판과 비교'} ${ic('right',15)}</button></nav>`;
  }
  function matrix(sid){
    const row=([code,kr,tw,tip],i)=>`<button type="button" data-sid="${i+1}" data-route="season/taiwan">
      <span class="ed-id">${h(code)}</span><span><b>${h(kr)} <small lang="zh-Hant">${h(tw)}</small></b><span>${h(tip)}</span></span>${ic('right',16)}</button>`;
    return `<nav class="ed-list" aria-label="시즌별 한국판과 대만판 비교">
      <h2>다른 시즌 비교</h2><p>현재 대만 공략소의 분류입니다. 진창지위와 적벽경도는 대만판 기준으로 정리했습니다.</p>
      <div>${listing.map((r,i)=>i+1===sid?'':row(r,i)).join('')}</div></nav>`;
  }
  function footer(sid,page){
    const ids=page.refs||[];
    const entry=key=>{
      const [from,title,url]=refs[key];
      if(!url.startsWith('https://'))return '';
      return `<a href="${h(url)}" target="_blank" rel="noopener noreferrer"><span>${h(from)}</span>${h(title)} ${ic('link',13)}</a>`;
    };
    const desc=page.edition==='tw'||sid>=6?'대만판 참고 자료':ids.length?'참고 자료':'한국판 게임 내 안내';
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
// Taiwan W5 uses the site's seventh season number. It has guide and atlas data only.
const redCliffs=(()=>{
  const guide=window.SAMGUK.fieldGuides[7];
  const unit=n=>window.ATLAS.heroes[n], ability=n=>window.ATLAS.skills[n];
  const info=key=>guide.pages[key];
  const to=(key)=>`data-sid="7" data-route="season/${key}"`;
  const action=(key,text)=>`<button type="button" ${to(key)} class="cb7-action">${h(text)} ${ic('right',15)}</button>`;
  const tag=(tw)=>`<span class="cb7-han" lang="zh-Hant">${h(tw)}</span>`;
  function seal(n){
    const letter=n==='미부인'?'미':'선';
    return `<i class="cb7-seal" data-cb-name="${h(n)}" aria-hidden="true"><em>${letter}</em></i>`;
  }
  function introduction(n){
    const v=unit(n);
    return `<button class="cb7-portrait" data-hero="${h(n)}" data-sid="7">
      <span class="cb7-portrait-ink">${seal(n)}</span>
      <span><small>${h(v.faction)} · ${h(v.troop)} · ${h(v.focus)} 추천</small>
      <strong>${h(n)} ${tag(v.tw)}</strong><span>${h(v.role)}</span>
      <b>${h(v.skill)} · ${h(ability(v.skill).rate)} ${ic('right',14)}</b></span></button>`;
  }
  function milestones(){
    const days=info('timeline').blocks[0].items;
    return `<nav class="cb7-miles" aria-label="주요 개방일">
     ${[[4,'자원 관문'],[6,'중앙 진입'],[8,'거점 개방'],[9,'1차 정산'],[10,'2차 전장']].map(([d,label])=>
       `<button type="button" ${to('timeline/day'+d)}><span><b>${d}</b>일 차</span><strong>${label}</strong><small>${digits(days[d-1][1])}:00</small></button>`).join('')}
     <span>대만 현지 시각 · 일차를 선택하면 세부 일정이 열립니다.</span></nav>`;
  }
  function home(s){
    return `<div class="hero cb7-hero">${river()}<div class="wrap banner">
      <div class="lead"><button class="eyebrow" data-info="switch"><span></span>시즌 7 · 대만판 W5<i></i></button>
        <h1>${dynasty(s)}</h1>
        <div class="lead-nums"><span>신규 무장 <b>2</b>명</span><i></i><span>전법 <b>7</b>종</span><i></i><span>시즌 인연 <b>3</b>종</span></div>
        <div class="lead-btns"><button class="primary" ${to('overview')}>시즌 가이드 ${ic('go',18)}</button>
          <button class="secondary" ${to('timeline')}>${ic('calendar',18)}일차별 일정</button></div>
      </div></div></div>
      ${worldBook.entry(s.id)}
      <div class="wrap main-home cb7-start">
      <div><section>${title('신규 무장','users','전용 병법과 인연',to('roster'))}
      <div class="cb7-preview">${s.heroes.map(introduction).join('')}</div></section>
      <section>${title('주요 일정','calendar','전체 일정',to('timeline'))}${milestones()}</section>
      <section>${title('신규 전법','scroll','효과 보기',to('tactics'))}
        <div class="cb7-list">${[...s.heroes.map(n=>unit(n).skill),...s.skills].map(n=>{
          const v=ability(n);
          return `<button data-ability="${h(n)}" data-sid="7"><span>${h(v.owners[0]||v.bond||'학습')}</span>
           <b>${h(n)}</b><small>${h(v.type)} · ${h(v.rate)}</small>${ic('right',15)}</button>`;
        }).join('')}</div>
      </section></div>
      <aside><section>${title('시즌 정보','book','목차 보기',to('overview'))}${guides(s)}</section>
      <section>${title('동맹 준비','flag')}<div class="cb7-more">
        ${[['bonds','인연 무장 수에 따른 효과'],['ships','전선과 부품 비교'],['naval','동맹 수전 기술과 전직'],['rewards','패업·등극 정원 계산'],['taiwan','대만판 출처와 시즌 비교']].map(p=>action(...p)).join('')}
        </div><p class="cb7-source">대만 공략소의 W5 자료입니다. 한글 명칭은 가칭이며 한국 서버의 일정은 미정입니다.</p></section></aside>
      </div>`;
  }
  function generalCards(items){
    return items.map(n=>{
      const v=unit(n);
      return `<div class="cb7-general">
        <div class="cb7-ghead">${introduction(n)}<div><h3>${atlas.link(v.skill,v.skill,7)} ${tag(ability(v.skill).tw)}</h3>
         <p>${h(n==='미부인'?'무력 1위의 연타를 돕습니다. 추격 피해, 회유, 추격 전법 발동률은 각각 따로 판정해 중첩합니다.':'방권을 받은 무장은 병력을 넘겨받고 유선의 피해를 대신 부담할 수 있습니다. 턴 종료 시 남은 지의만큼 적을 공격합니다.')}</p></div></div>
        <p class="cb7-nudge">${h(v.tip)}</p>
        <h3>전용 병법</h3><dl class="cb7-terms">${v.books.map(b=>`<div><dt>${h(b.name)}</dt><dd>${h(b.effect)}</dd></div>`).join('')}</dl>
        <h3>무장 인연</h3><dl class="cb7-terms">${v.bonds.map(b=>`<div><dt>${h(b.name)}</dt><dd><b>${h(b.heroes.join(' · '))}</b><br>${h(b.effect)}</dd></div>`).join('')}</dl>
      </div>`;
    }).join('');
  }
  function techniques({items,title}){
    return `<h2>${h(title)}</h2><div class="cb7-effects">${items.map(n=>{
      const v=ability(n);
      return `<article class="cb7-skill">
        <div class="cb7-bar"><h3>${atlas.link(n,n,7)} ${tag(v.tw)}</h3><strong>${h(v.type)} · ${h(v.rate)}</strong></div>
        <div class="cb7-meta">${h(v.owners[0]?v.owners[0]+' 고유':v.bond?v.bond+' 인연':'학습 전법')}<i></i>${h(v.level)}</div>
        <p>${h(v.effect)}</p>${v.detail?`<p>${h(v.detail)}</p>`:''}
        ${v.bond?action('bonds',v.bond+' 인연 무장 보기'):''}</article>`;
    }).join('')}</div>`;
  }
  function teamList(items){
    return `<div class="cb7-teams">${items.map(t=>`<article><span>${h(t.key)}</span><h2>${h(t.title)}</h2>
      <div class="heroes-grid">${t.units.map(n=>pcard(n,7)).join('')}</div>
      <p>${h(t.plan)}</p><p class="cb7-nudge">${h(t.check)}</p></article>`).join('')}</div>`;
  }
  function decks(){
    const c=info('teams');
    return `<div class="wrap inner-page cb7-decks">${subtitle('대만판 편성 예시',c.lead)}
      ${teamList(c.blocks[0].items)}<div class="cb7-endlinks">${action('teams','상대별 운용과 출처') }${action('tactics','신규 전법 7종') }</div>
      ${seasonEdition.footer(7,c)}</div>`;
  }
  function simulatorGuide(){
    return `<div class="wrap inner-page cb7-sim">${subtitle('시즌 7 모의전 준비 중','현재 모의전은 시즌 1~6을 지원합니다. 미부인·유선과 수전 부품은 대만판 가이드에서 확인할 수 있습니다.')}
      <div class="cb7-endlinks"><button class="primary" ${to('roster')}>신규 무장 보기 ${ic('go',17)}</button>
       <button class="outline" data-route="simulator" data-sid="6">시즌 6 모의전으로 이동</button></div></div>`;
  }
  // The illustration is decorative, not a map of pass locations.
  function river(){
    const junk=(x,y,k,fill)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="${fill}" stroke="${fill}" stroke-linejoin="round">
      <path d="M-132 -23 Q-25 -5 108 -25 L86 -5 -78 -1 -112 -8Z"/>
      <path d="M-116 -18 Q-63 -2 102 -21" stroke="#ead6ac" fill="none" stroke-width="2"/>
      <path d="M-86 -17V-36h36v18m-42 -17q23 -1 23 -10 4 7 26 8l-8 5h-35zm26 -8v-5m-13 13h5v5h-5zm14 0h6v5h-6z" fill-rule="evenodd"/>
      <path d="M-32 -15V-192M58 -20V-145M-87 -19v-83M-119 -20l87 -160 131 156M-88 -93l83 73 64 -116 44 115M-65 -17l33 -150 58 150" stroke-width="1.4" fill="none"/>
      <path d="M-35 -12v-186h4v184m88 0v-136h3v133m-148 -77h2v69h-2Z"/>
      <g fill="#a9452d" stroke="none">
        <path d="M-31 -199q17 -6 34 0t37 -7q-9 16 -31 14l14 5q-10 2 -23 -1t-31 4Z"/>
        <path d="M59 -148q20 -4 27 0t21 -1q-19 12 -48 9Zm-146 46q10 -4 16 0t17 -1q-4 6 -33 7Z"/>
      </g>
      <g fill="url(#rcCanvas)" stroke-width="1.8">
        <path d="M-43 -170 Q-112 -90 -78 -43 L13 -32 Q-5 -89 4 -156Z"/>
        <path d="M54 -129 Q9 -77 26 -41L96 -35Q83 -83 88 -119Z"/>
      </g>
      <g fill="none" stroke-width="1.5">
        <path d="M-55 -154L2 -143M-65 -138L1 -127M-76 -121L0 -111M-85 -103L0 -95M-89 -85L3 -78M-89 -68L6 -60M-84 -53L11 -43M-42 -169L-59 -40M-19 -164L-23 -38M-32 -167L-32 -36"/>
        <path d="M46 -117L88 -106M37 -105L87 -94M30 -93L87 -82M24 -80L88 -70M22 -67L90 -58M22 -54L94 -45M54 -128L45 -40M72 -124L72 -37"/>
      </g>
      <path d="M-80 -21L-85 -8 -30 -10 -26 -20H78L74 -7H-51" stroke-width="2"/>
      <path d="M-45 -21h120M-42 -25H76M-39 -27v11m13 -11v11m13 -11v11m13 -11v11m13 -11v11m13 -11v11m13 -11v11m13 -11v11m13 -11v11" stroke-width="1.8" fill="none"/>
      <path d="M-133 2q48 -3 244 -3m-168 8h183M-135 12h110M5 13h34" stroke-width="2" fill="none" opacity=".6"/>
    </g>`;
    return `<svg class="cb7-river" aria-hidden="true" viewBox="0 0 1020 400" preserveAspectRatio="xMaxYMid slice">
      <defs>
        <linearGradient id="rcSky" x2="0" y2="1"><stop stop-color="#efe7d6"/><stop offset=".53" stop-color="#f6ebd5"/><stop offset="1" stop-color="#91b0a4"/></linearGradient>
        <linearGradient id="rcWater" x2="0" y2="1"><stop stop-color="#dddecb"/><stop offset="1" stop-color="#669994"/></linearGradient>
        <linearGradient id="rcCanvas" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#eadab1"/><stop offset=".6" stop-color="#bda77d"/><stop offset="1" stop-color="#8b7354"/></linearGradient>
        <linearGradient id="rcMist"><stop stop-color="#faf4e8"/><stop offset=".52" stop-color="#faf4e8" stop-opacity="0"/></linearGradient>
        <linearGradient id="rcRed" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#cf5c39"/><stop offset="1" stop-color="#de7446" stop-opacity=".5"/></linearGradient>
      </defs>
      <path fill="url(#rcSky)" d="M0 0H1020V400H0Z"/>
      <circle fill="url(#rcRed)" cx="732" cy="125" r="85"/>
      <g fill="#fffae8" opacity=".68"><path d="M487 73h205l-65 4h-96zm137 20h107l-90 3H470zm97 28h172l-162 4zm-23 19h134l-44 3-139 1z"/></g>
      <path fill="#c6cdbb" d="M0 103l92 -17 36 -28 78 30 13 -3 67 33 56 -17 30 8 40 -12 22 9 78 7 36 21 82 6 50 30 52 -8 49 -13 42 -26 34 -4 36 -26 17 -3 80 -47 40 8v232H0Z"/>
      <path fill="#9cb5a9" d="M0 137l141 -28 118 52 62 -9 39 9 39 -16 33 7 14 9 44 4 36 17 84 2 70 27 72 -19 39 -26 49 -9 16 -24 31 -12 52 -32 30 -27 51 -6v204H0Z"/>
      <path fill="#688e83" d="M0 148l102 9 34 35 30 -9 53 -24 44 26 33 1 84 24 89 -16 20 7 50 2 62 23 75 4 66 -10 69 -35 27 -13 35 -8 16 -34 27 -13 42 -5 32 -36 30 6v184H0Z"/>
      <path fill="#315f58" d="M1020 88l-23 8-38 53-17 1-6 32-24 4-28 19-27 4-63 32 226 1Z"/>
      <path fill="url(#rcWater)" d="M0 238H1020V400H0Z"/>
      <g fill="none" stroke="#f7efd9" stroke-linecap="round" opacity=".65">
        ${Array.from({length:55},(_,i)=>`<path stroke-width="${1+i%3*.7}" d="M${186+(i*137%824)} ${241+((i*53)%155)}h${12+(i*17)%121}"/>`).join('')}
      </g>
      <g fill="none" stroke="#3f645b" stroke-width="2.2" stroke-linecap="round">
        <path d="M485 94q8 -1 14 6 8 -9 15 -10m6 -11q5 -2 9 3 4 -6 12 -6m10 -20q4 -1 8 3 6 -5 10 -4m-125 55q5 -1 9 4 5 -6 10 -6"/>
      </g>
      ${junk(396,246,.2,'#72948a') }
      ${junk(838,252,.3,'#507970')}
      ${junk(470,274,.44,'#426861')}
      ${junk(575,258,.24,'#699188')}
      ${junk(911,302,.56,'#345952')}
      ${junk(681,346,1.26,'#183c3a')}
      <g fill="#203f37"><path d="M883 400l35 -24 28 -3 15 -18 24 -3 23 -25 12 11v62Z"/></g>
      <path fill="url(#rcMist)" d="M0 0H1020V400H0Z"/>
    </svg>`;
  }

  // Clock values are Taiwan wall time. A conversion is not a forecast for the KR realm.
  let korea=false, openingDay='', memberCount=2;
  const digits=t=>String(t).padStart(2,'0');
  const wall=t=>digits((t+Number(korea))%24)+':00';
  const clock=t=>`<time data-cb-hour="${t}">${wall(t)}</time>`;
  const zoneLabel=()=>korea?'한국 환산 시각':'대만 현지 시각';
  const zone=()=>`<div class="cb7-zone">
     <div role="group" aria-label="시간대 선택"><button data-cb-zone="tw" aria-pressed="${!korea}">대만 시각</button>
     <button data-cb-zone="kr" aria-pressed="${korea}">한국 환산</button></div>
     <span role="status"><b data-cb-display>${zoneLabel()}</b> · 한국이 1시간 빠릅니다.</span></div>
     <p class="cb7-help">같은 시각을 두 시간대로 표시합니다. 한국 서버 일정은 아직 미정입니다.</p>`;
  function when(d){
    if(!d||!openingDay)return '';
    const day=Date.parse(openingDay+'T00:00:00Z');
    if(!Number.isFinite(day))return '';
    const instant=new Date(day+(d-1)*86400000);
    return (instant.getUTCMonth()+1)+'월 '+instant.getUTCDate()+'일 ('+'일월화수목금토'[instant.getUTCDay()]+')';
  }
  function calendar(items){
    const points=items.map(([d,t,kind,name,text,key])=>{
      const v=t===null?'':kind==='계산값'?'derived':kind==='정산'?'score':'open';
      return `<li class="cb7-step" id="fg-day${d||'end'}" tabindex="-1">
        <div class="cb7-day"><b>${d?d+'일 차':'최종'}</b><span data-cb-date="${d}">${when(d)}</span>${t===null?'':clock(t)}</div>
        <div class="cb7-body"><small data-kind="${v}">${h(kind)}</small><h3>${h(name)}</h3>
        <p>${h(text)}</p>${key?action(key,info(key).title):''}</div></li>`;
    }).join('');
    return `${zone()}<div class="ws-dates"><button type="button" data-cb-official>${ic('calendar',16)}대만 1월 9일 예정일 적용</button>
       <a href="#7/season/servers/7">합류 대상 서버 확인 ${ic('right',14)}</a></div><div class="cb7-add"><label>서버 개방일 <input id="cb7-open" type="date" min="2000-01-01" max="2099-12-31" value="${h(openingDay)}"></label>
       <button type="button" data-cb-reset>날짜 지우기</button>
       <small id="cb7-date-note" role="status">${openNote()}</small></div>
       <ol class="cb7-days">${points}</ol>${tides()}`;
  }
  function openNote(){
    return openingDay?'1차 정산은 '+when(9)+', 2차 전장 개방은 '+when(10)+'입니다.':'개방일을 입력하면 일차 옆에 날짜가 표시됩니다.';
  }
  function tides(){
    return `<section class="cb7-water"><h3>조석 변화와 야간 제한</h3><div class="cb7-tides">
      <div><b>첫 밀물 주기</b><strong>11일 차 ${clock(12)}부터</strong><span>10일 차 예고에서 24시간 뒤로 계산</span></div>
      <div><b>매일 밀물</b><strong>${clock(11)}~${clock(15)}<br>${clock(18)}~${clock(22)}</strong><span>첫날은 예고 종료 후부터 적용</span></div>
      <div><b>수채·항구 공격 불가</b><strong>${clock(0)}~${clock(9)}</strong><span>야간 공격 제한은 조석 주기와 별개</span></div>
    </div><p>밀물 이외의 시간에는 썰물이 됩니다. 예고가 끝나는 날의 첫 밀물은 ${clock(12)}~${clock(15)}입니다.</p></section>`;
  }
  function synergy(i,n){
    const vals=[
      ['아군 피신', '+'+n*3+'%p','피신 후 위협',15+20*n+'%'],
      ['이상 상태 적에게 주는 피해','+'+3*n+'%','지력·통솔 / 중첩','각 +'+(2+2*n)],
      ['일반 공격 피해','+'+10*n+'%','턴 종료 시 공격 교환',10+15*n+'%']
    ][i];
    return `<span>${vals[0]} <b>${vals[1]}</b></span><span>${vals[2]} <b>${vals[3]}</b></span>`;
  }
  function bonds(items){
    return `<div class="cb7-zone"><div role="group" aria-label="부대 내 인연 무장 수">
      ${[1,2,3].map(n=>`<button data-cb-count="${n}" aria-pressed="${memberCount===n}">${n}명</button>`).join('')}</div>
      <span>부대 내 인연 무장 수</span></div>
      <p class="cb7-help">인연이 활성화됐다고 가정한 계산입니다. 피신 후 위협과 턴 종료 시 공격 교환은 각각 조건을 충족했을 때의 확률입니다.</p>
      ${items.map((t,i)=>`<article class="cb7-bond">
        <div class="cb7-bar"><h3><b data-kingdom="${t.faction}">${t.faction}</b>${h(t.name)} ${tag(t.tw)}</h3>
        ${atlas.link(t.tactic,t.tactic,7)}</div>
        <div role="status" class="cb7-math" data-cb-result="${i}">${synergy(i,memberCount)}</div>
        <p>${h(t.effect)}</p>
        <div class="cb7-members">${t.units.map(n=>`<button type="button" data-hero="${h(n)}" data-sid="7">${h(n)}</button>`).join('')}</div>
        <small>${h(t.tip)}</small></article>`).join('')}`;
  }
  const fields=[
    ['요충지',3,20], ['1차 수채',6,5], ['기타 성지',18,10],
    ['20레벨 주부',2,30], ['18레벨 군부',4,25], ['승리 진영',1,100]
  ];
  const captured=fields.map(()=>0);
  function total(){
    const [a,b,c,d,e,v]=fields.map((f,i)=>f[2]*captured[i]);
    return [['1차 패업',a+b],['최종 추가 패업',c],['패업 합계',a+b+c],['등극',d+e+v]].map(([type,value])=>
      `<span>${type}<b>${value}명</b></span>`).join('');
  }
  function seats(){
    return `<div class="cb7-seats"><h2>우리 진영의 예상 정원</h2><p>앞의 두 칸은 9일 차 정산 시점, 나머지는 시즌 종료 시점의 보유 수를 선택하세요.</p>
      <div class="cb7-pick">${fields.map(([label,limit,count],i)=>`<label>${label}<select data-cb-held="${i}">${Array.from({length:limit+1},(_,n)=>
         `<option value="${n}" ${captured[i]===n?'selected':''}>${i===5?(n?'승리':'미포함'):n+'곳'}</option>`).join('')}</select></label>`).join('')}</div>
      <div class="cb7-totals" role="status" id="cb7-totals">${total()}</div>
      <small>첫 점령 보너스·관원을 제외한 정원입니다. 개인 보상 자격은 진영 내 순위에 따라 달라집니다.</small></div>`;
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    if(btn.hasAttribute('data-cb-zone')){
      korea=btn.dataset.cbZone==='kr';
      document.querySelectorAll('[data-cb-zone]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      document.querySelectorAll('[data-cb-hour]').forEach(b=>b.textContent=wall(Number(b.dataset.cbHour)));
      document.querySelectorAll('[data-cb-display]').forEach(b=>b.textContent=zoneLabel());
    }else if(btn.hasAttribute('data-cb-official')){
      const field=$('#cb7-open');
      const cfg=window.SAMGUK.world;
      field.value=cfg.cycles[cfg.rows.find(row=>row.to===7).cycle].open;
      showDate(field);
    }else if(btn.hasAttribute('data-cb-reset')){
      const field=$('#cb7-open');
      field.value='';
      showDate(field);
      field.focus();
    }else if(btn.hasAttribute('data-cb-count')){
      memberCount=Number(btn.dataset.cbCount);
      document.querySelectorAll('[data-cb-count]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      document.querySelectorAll('[data-cb-result]').forEach(b=>b.innerHTML=synergy(Number(b.dataset.cbResult),memberCount));
    }
  });
  function showDate(el){
    openingDay=el.validity.valid?el.value:'';
    document.querySelectorAll('[data-cb-date]').forEach(b=>b.textContent=when(Number(b.dataset.cbDate)));
    $('#cb7-date-note').textContent=el.validity.valid?openNote():'개방일을 확인해 주세요.';
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='cb7-open')showDate(e.target);
  });
  document.addEventListener('change',e=>{
    const k=e.target.dataset.cbHeld;
    if(k===undefined)return;
    captured[Number(k)]=Number(e.target.value);
    $('#cb7-totals').innerHTML=total();
  });
  function block(b){
    switch(b.type){
      case 'cbMilestones':return milestones();
      case 'cbCalendar':return calendar(b.items);
      case 'cbTide':return zone()+tides();
      case 'cbGenerals':return generalCards(b.items);
      case 'cbTactics':return techniques(b);
      case 'cbBonds':return bonds(b.items);
      case 'cbTeams':return teamList(b.items);
      case 'cbSeats':return seats();
      default:return '';
    }
  }
  return {home,decks,simulatorGuide,seal,block};
})();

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
      case 'cbNext':return `<div class="fg-links"><button data-sid="7" data-route="season/overview"><span><strong>${h(b.title)}</strong><small>${h(b.text)}</small></span>${ic('right',17)}</button></div>`;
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
      default:return redCliffs.block(b);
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
        if(sid===7&&id==='timeline'&&/^\d{1,2}일(차)?$/.test(t)&&Number.parseInt(t,10)>=1&&Number.parseInt(t,10)<=11){
          const day=Number.parseInt(t,10);
          add('timeline/day'+day,day+'일 차 · '+c.blocks[0].items[day-1][3]);continue;
        }
        if((id==='taiwan'&&seasonEdition.alias(sid,t))||includes([c.title,c.headline,c.lead,c.aliases])){add(id,c.title);continue}
        c.blocks.forEach(({type,title,text,items,rows},i)=>{
          if(type==='cbCalendar'){
            for(const [day,,kind,name,description] of items)
              if(includes([kind,name,description,(day||'최종')+'일 차']))add(id+'/day'+(day||'end'),(day?day+'일 차 · ':'')+name);
          }
          else if(type==='battles')items.forEach(x=>{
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
