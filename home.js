'use strict';
const {seasons,portraits}=window.SAMGUK;
const $ = s=>document.querySelector(s);
const paths={
 world:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 12h18M5 6.5a16 16 0 0 0 14 0M5 17.5a16 16 0 0 1 14 0"/>',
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
const sourceKeys=()=>worldBook.scope()?[]:curr===7&&page!=='stats'?[]:sheets.sources(page,curr,part());
let groupFilter='';
const hasSaved=()=>allDecks.some(d=>book.has(d.id));
const book=new Set();try{JSON.parse(localStorage.getItem('samguk.v1.saved')||'[]').forEach(x=>{if(typeof x==='string'&&x.length<=96)book.add(x)})}catch{}
let curr=5, page='home', prevFocus=null, pageFilter='all',query='', backTo=null;
const get=id=>seasons[id-1], sel=()=>get(curr);
const base=(s,k)=>s[k].filter(x=>!s[k==='heroes'?'exclusiveHeroes':'exclusiveSkills'].includes(x));
const label=s=>s.id>1?`시즌 ${s.id} · ${s.name}`:s.name;

// A dated directory. One record per opening/settlement group, even across regions.
const worldBook=(()=>{
  const book=window.SAMGUK.world;
  const {regions,areas,cycles,rows,planned,refs,mainland,cohorts=[]}=book;
  const clockTime=(zone,kr=11)=>String(kr+book.zones[zone][1]-book.zones.kr[1]).padStart(2,'0')+':00';
  const tcRegions=['tw','hk','mo','sg','my'];
  const count=list=>list.reduce((n,r)=>n+r.codes.length,0);
  const fmt=d=>d?d.slice(5).replace('-','.'):null;
  const day=d=>`${+d.slice(5,7)}월 ${+d.slice(8)}일`;
  const stamp=book.checked.replaceAll('-','.')+' '+book.checkedKst+' KST';
  const gameStamp=book.gameChecked.replaceAll('-','.')+' '+book.gameCheckedKst+' KST';
  const labelFor=s=>s===1?'시즌 1':get(s).name;
  const codeRange=codes=>codes.length===1?codes[0]:codes[0]+'~'+codes[codes.length-1].split('-').pop();
  const brand=r=>r.codes[0].startsWith('SP-')?'아시안컵':areas[r.area];
  const size=rows=>rows.map(r=>r.codes).flat();
  const calendarLink=(sid,title)=>`<a class="ws-link" href="#${sid}/season/${sid===7?'timeline':'overview'}">${h(title)} ${ic('right',15)}</a>`;
  const matchesRegion=(r,choice)=>!choice||choice===r.area||
    (Object.hasOwn(regions,choice)&&(r.area==='AS'||(choice==='kr'&&r.area==='KR')||
      (choice==='vn'&&r.area==='VN')||(tcRegions.includes(choice)&&r.area==='TC')));
  const compact=s=>raw(String(s).normalize('NFKC')).replace(/[()[\]#.:/]/g,'');
  const terms=r=>[r.area,areas[r.area],brand(r),...(r.aliases||[]),...r.codes,...r.codes.map(c=>r.area+c)];
  const regionList=r=>Object.keys(regions).filter(k=>matchesRegion(r,k)).map(k=>regions[k]);
  const match=(r,q)=>!q||[...terms(r),...regionList(r),...regionList(r).flatMap(n=>r.codes.map(c=>n+c)),
    labelFor(r.season),'시즌'+r.season,get(r.season).code
  ].some(t=>compact(t).includes(q));
  const codesOf=(r,q)=>{
    const hits=r.codes.filter(c=>[c,r.area+c,...regionList(r).map(n=>n+c)].some(x=>compact(x).includes(q)));
    return q&&hits.length?{...r,codes:hits}:r;
  };
  const scope=()=>page==='season'&&part()==='servers';
  // A season day follows the Korean calendar regardless of the selected display clock.
  const hourMs=3600000;
  const rowByCode=new Map(rows.flatMap(r=>r.codes.map(code=>[code,r])));
  const midnightKst=date=>Date.parse(date+'T00:00:00+09:00');
  function seasonDay(r,now){
    const start=midnightKst(r.start);
    if(!Number.isFinite(start))return '일차 미확인';
    if(now<start+(r.startKst??11)*hourMs)return '개설 예정';
    const next=cycles[r.cycle];
    if(next&&now>=midnightKst(next.open)+11*hourMs)return '전환 확인 필요';
    return Math.floor((now-start)/(24*hourMs))+1;
  }
  const dayTag=r=>`<strong class="ws-day" data-day-code="${h(r.codes[0])}"></strong>`;
  let dayTimer;
  function refreshDays(){
    clearTimeout(dayTimer);
    const root=$('.ws-page');
    if(!root||!root.querySelector('.ws-asof'))return;
    const now=Date.now();
    const rosterLabel=root.querySelector('[data-ws-label]');
    if(rosterLabel)rosterLabel.textContent=status()==='진행'?'서버 목록':'확인 당시 목록';
    const date=new Date(now+9*hourMs).toISOString().slice(0,10);
    root.querySelector('.ws-asof').textContent='시즌 일차 · '+day(date)+' 한국 시각 기준';
    for(const el of root.querySelectorAll('[data-day-code]')){
      const value=seasonDay(rowByCode.get(el.dataset.dayCode),now);
      const active=typeof value==='number';
      el.classList.toggle('ws-pending',!active);
      el.textContent=active?value+'일 차':value;
    }
    // Openings occur on the hour. Update in place so expanded rows stay open.
    dayTimer=setTimeout(refreshDays,hourMs-now%hourMs);
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDays();});
  window.addEventListener('pageshow',refreshDays);
  const status=()=>Date.now()>=Date.parse(book.checked+'T15:00:00Z')?'당시':'진행';
  function nextTime(d){
    return Date.now()>=Date.parse(d+'T02:00:00Z')?'예정일 경과':'예정';
  }
  function pretty(r){
    const prefix=r.codes[0].split('-')[0];
    return (r.area===prefix||prefix==='SP'?'':r.area+' ')+codeRange(r.codes);
  }
  function concise(records){
    const sets=new Map();
    for(const r of records){
      const key=r.area+':'+r.codes[0].split('-')[0];
      if(!sets.has(key))sets.set(key,{area:r.area,codes:[]});
      sets.get(key).codes.push(...r.codes);
    }
    return [...sets.values()].flatMap(group=>{
      const batches=[];
      for(const c of group.codes){
        const end=batches.at(-1)?.at(-1);
        if(end&&Number(c.split('-')[1])===Number(end.split('-')[1])+1)batches.at(-1).push(c);
        else batches.push([c]);
      }
      return batches.map(codes=>pretty({area:group.area,codes}));
    });
  }
  function entry(sid,guide=false){
    const current=rows.filter(r=>r.season===sid);
    const incoming=rows.filter(r=>r.to===sid);
    const next=incoming.length?cycles[incoming[0].cycle].open:null;
    const info=concise(current.length?current:incoming);
    const label=current.length?`시즌 ${sid} 서버`:`시즌 ${sid} 합류 예정`;
    const text=info.map((x,i)=>`<span class="ws-part">${!i&&!current.length?fmt(next)+' · ':''}${h(x)}</span>`).join('<span class="ws-sep" aria-hidden="true"> · </span>');
    return `<div class="ws-entry ${guide?'ws-guide':'wrap ws-home'}">
      <a href="#${sid}/season/servers/${sid}" class="ws-direct">
        <b>${ic('world',18)}${label}</b><span>${text}</span>
        <small>${fmt(book.checked)} 기준${ic('right',14)}</small>
      </a>
      ${tcShortcut(sid)}
      <a href="#${sid}/season/servers" class="ws-every">전체 서버 보기 ${ic('go',16)}</a>
    </div>`;
  }
  function search(q){
    const key=compact(q);
    if(!key)return '';
    const all=[...rows,...planned];
    const r=all.find(x=>x.codes.some(c=>[c,x.area+c].some(v=>compact(v)===key)));
    const locationKey=Object.keys(regions).find(k=>compact(regions[k])===key);
    const containsNumber=/\d/.test(key);
    const headline=['서버','서버현황','서버목록','진행서버','시즌별서버','전세계서버','글로벌서버','서버일정','공용서버','서버검색'].includes(key);
    const matchSet=all.filter(x=>match(x,key));
    const exact=r&&r.codes.find(c=>[c,r.area+c].some(v=>compact(v)===key));
    const relevant=containsNumber&&key.length>=3&&matchSet.length&&matchSet.some(x=>terms(x).some(t=>compact(t).includes(key)));
    const short=['as','tc','kr','vn','sp','번체권','아시안컵','아시아컵'].includes(key);
    let suffix='',caption='';
    if(exact){suffix='/'+exact;caption=r.area+' '+exact+' · '+labelFor(r.season)+(planned.includes(r)?' 개설 예정':'');}
    else if(locationKey){suffix='/all/'+locationKey;caption=regions[locationKey]+'에서 이용하는 서버';}
    else if(relevant||short){
      const selected=matchSet.map(x=>codesOf(x,key));
      const ids=size(selected);
      if(ids.length===1){suffix='/'+ids[0];caption=ids[0]+' · '+labelFor(selected[0].season)+(planned.includes(matchSet[0])?' 개설 예정':'');}
      else if(['as','tc','kr','vn','번체권'].includes(key)){suffix='/all/'+(key==='번체권'?'TC':key.toUpperCase());caption=areas[suffix.split('/')[2]]+' 서버';}
      else if(ids.length&&selected.length===1){suffix='/'+selected[0].season;caption=pretty(selected[0])+' · '+labelFor(selected[0].season);}
    }else if(['중국','중국본토','w15'].includes(key)){suffix='/cn';caption='중국 본토 시즌 전환';}
    if(!caption&&containsNumber){
      const previous=cohorts.find(x=>x.former.some(c=>[c,'TC'+c].some(v=>compact(v)===key)));
      if(previous){
        suffix='/'+previous.season+'/TC';
        caption='번체권 이전 번호 · '+labelFor(previous.season)+' '+previous.batch+'차';
      }
    }
    const tcMatch=tcExact(key);
    const route=tcKey(key)||(tcMatch&&(!exact||r.area==='TC'))?tcRoute(key,tcMatch):'';
    const link=route?`<button class="ss-go" data-sid="${curr}" data-route="${h(route)}">${ic('world',17)}${h(tcHint(key,tcMatch))}${ic('right',15)}</button>`:'';
    if(!caption&&!headline)return link;
    return link+`<button class="ss-go" data-sid="${curr}" data-route="season/servers${h(suffix)}">${ic('world',17)}${h(caption||'시즌별 서버 현황')}${ic('right',15)}</button>`;
  }
  const secureSource=url=>url.startsWith('https://');
  function sources(ids){
    return `<div class="ws-refs">${ids.map(k=>{
      const [from,title,url,date]=refs[k];
      if(!secureSource(url))return '';
      return `<a rel="noopener noreferrer" target="_blank" href="${h(url)}"><small>${h(from)} · ${fmt(date)}</small><span>${h(title)} ${ic('link',13)}</span></a>`;
    }).join('')}</div>`;
  }
  function cnInfo(){
    const c=mainland;
    return `<article class="ws-other">
      <div class="ws-kicker">중국 본토 · 별도 운영</div>
      <h2>시나리오 선택 서버</h2>
      <p>W15는 전환 전 번호입니다. 전구 안에서 시나리오를 선택하므로 한국·번체판의 시즌 1~7 집계와 구분합니다.</p>
      <p>12월 25일 운영진이 1차 69개 서버의 매칭 완료를 발표했습니다. 공지상 시작은 12월 26일 중국 10시(한국 11시)입니다. 실제 개방 여부는 확인 중입니다.</p>
      <ul>
        <li><b>12월 23일 · 선행 전구 z19-001</b><div>${c.first.join(' · ')}<p>세 서버는 결수하비(决水下邳)로 전환했습니다.</p></div></li>
        <li><b>12월 26일 · A차</b><div>z19-002 · W15-0001~0061 중 선행 3개 제외<p>58개 서버가 결수하비 또는 이사쟁공(二士争功)을 선택합니다.</p></div></li>
        <li><b>12월 26일 · B차</b><div>z8-009 · W15-0062~0072<p>11개 서버가 같은 두 시나리오를 선택합니다. A차와 B차는 서로 매칭되지 않습니다.</p></div></li>
        <li><b>12월 12일 · BLG 테마</b><div lang="zh-Hans">${c.blg.map(x=>'BLG-'+x).join(' · ')}</div></li>
      </ul>${sources(c.refs)}</article>`;
  }
  const option=(v,label,cur)=>`<option value="${h(v)}"${cur===v?' selected':''}>${h(label)}</option>`;
  const peek=()=>location.hash.split('/').slice(3,5);
  const regionValid=k=>Object.hasOwn(areas,k)||Object.hasOwn(regions,k);
  // TC notices can describe different stages of the same cohort.
  // Keep prior IDs, unverified assignments and opening notices out of the current count.
  const tcRows=book.tcList;
  const tcTime=r=>rowByCode.get(r.codes[0]);
  const tcScreenDate=tcTime(tcRows.find(r=>r.g==='now')).screenDate;
  const tcTabs={
    now:['현재 명단','게임에서 확인한 TC 서버',`개설일이 1일 차이며 한국 시각 자정에 일차가 바뀝니다. 혼잡도는 ${day(tcScreenDate)} 서버 선택 화면을 기준으로 하며 접속 시 달라질 수 있습니다.`],
    track:['합류 후보','한국 W2와 비교할 서버','두 서버의 번호와 개설일은 게임에서 확인했습니다. 같은 날 시즌을 시작해도 한국과의 통합이 확정되는 것은 아닙니다.'],
    open:['개설 이력','개설 공지만 확인한 서버','현재 시즌과 전환 후 번호가 확인되지 않아 현재 명단에서 제외했습니다.'],
    old:['이전 번호','과거 시즌 전환 기록','전환 전 번호를 모았습니다. 같은 이용자 집단이 여러 시즌에 걸쳐 다른 번호로 등장할 수 있습니다.'],
    void:['취소 제보','개설 취소 관련 현지 기록','대만 이용자 제보로, 현재 명단에서 제외했습니다.']
  };
  const tcShortcut=(sid=curr)=>`<a class="ws-tc" href="#${sid}/season/servers/tc">TC 서버 목록${ic('right',15)}</a>`;
  const tcTokens=r=>[...r.codes,...r.more,...r.codes.map(v=>'TC'+v),...(r.g==='now'?['시즌'+tcTime(r).season]:[])];
  const tcExact=k=>k&&tcRows.find(r=>tcTokens(r).some(c=>compact(c)===k));
  const tcKey=k=>['tc','tc서버','tc목록','tc서버목록','번체권','번체권서버','대만서버','대만서버목록'].includes(k);
  const tcCode=(r,k)=>r?.codes.find(c=>[c,'TC'+c,...(c.startsWith('S1-')?['TC-'+c.slice(3)]:[])].some(v=>compact(v)===k))||r?.codes[0];
  const tcHint=(k,r)=>tcKey(k)?'TC 서버 목록':r?'TC '+tcTabs[r.g][0]+' · '+tcCode(r,k):'';
  function tcRoute(k,r){
    if(tcKey(k))return 'season/servers/tc';
    if(r)return 'season/servers/tc/'+(r.track&&/^w2200[1-6]$/.test(k)?'track':encodeURIComponent(tcCode(r,k)));
    return '';
  }
  function tcArticle(r){
    const links=r.refs.map(([key,label])=>{
      const [origin,title,url]=refs[key];
      if(!secureSource(url))return '';
      return `<a href="${h(url)}" target="_blank" rel="noopener noreferrer" title="${h(origin+' · '+title)}">${h(label)}${ic('link',12)}</a>`;
    }).join('');
    const tags=r.codes.map(x=>`<span>${h(x)}</span>`).join('');
    return `<article class="tc-item">
      <div class="tc-codes">${tags}</div>
      <div class="tc-copy"><h3>${h(r.title)}${r.track?'<small>합류 미정</small>':''}</h3>
        ${r.g==='now'?`<div class="tc-stamp">${dayTag(tcTime(r))}<time datetime="${tcTime(r).start}">${day(tcTime(r).start)} ${clockTime('kr',tcTime(r).startKst)} 개설</time><span data-status="${h(tcTime(r).seenStatus)}">${h(tcTime(r).seenStatus)}</span></div>`:''}
        <p>${h(r.desc)}</p></div>
      <div class="tc-refs">${links}</div>
    </article>`;
  }
  function tcPage(){
    const filter=(peek()[1]||'').replaceAll('%20',' ');
    const tab=Object.hasOwn(tcTabs,filter)?filter:'all';
    const init=tcExact(compact(filter))?filter:'';
    return `<div class="wrap ws-page tc-page">
      <div class="ws-nav"><a href="#${curr}/season/servers">${ic('back',16)}전체 서버 보기</a>
        <a href="#${curr}/season/servers/all/TC">TC 전환 일정${ic('calendar',16)}</a></div>
      <header class="ws-top"><div><h1>TC 서버 목록</h1><p>대만·홍콩·마카오·싱가포르·말레이시아 등 번체권 · <span>게임 목록 ${gameStamp}</span><span class="ws-asof"></span></p></div>
        <div class="ws-count"><span><b>${count(rows.filter(r=>r.area==='TC'))}</b>개</span><small>확인한 서버</small></div>
      </header>
      <div class="tc-lead">${ic('world',19)}<p>한국 <b>S-2018</b>과 함께 공지된 서버는 <b>S-0022</b>와 <b>S-0023</b>입니다. <b>W2-0009</b>와 <b>W1-0014</b>는 게임에서 확인했으며 한국 W2와의 합류는 미정입니다.</p></div>
      <div class="tc-tools">
        <div class="tc-tabs" role="group" aria-label="TC 서버 분류">${[['all',['전체']],...Object.entries(tcTabs)].map(([k,[name]])=>
          `<button type="button" data-tc-group="${k}" aria-pressed="${tab===k}">${name}</button>`).join('')}</div>
        <div class="tc-search"><label>${ic('search',17)}<input id="tc-q" type="search" value="${h(init)}" placeholder="서버 번호나 시즌명 검색" aria-label="TC 서버 번호나 시즌명 검색" maxlength="48" autocomplete="off"></label>
          <button type="button" data-tc-clear aria-label="TC 검색과 분류 초기화">${ic('refresh',14)}초기화</button></div>
      </div>
      <div role="status" class="tc-result" id="tc-msg"></div><div id="tc-results"></div>
      <p class="tc-foot">TC는 번체권 서버입니다. 서버 번호와 개설일은 게임에서, 시즌 이동 대상은 운영진 공지에서 확인했습니다. ‘현지 기록’은 대만 커뮤니티 바하무트의 이용자 자료입니다.</p>
    </div>`;
  }
  function tcShow(tab,urlSync=false){
    const q=$('#tc-q');
    if(!q)return;
    const k=compact(q.value), r=tcExact(k);
    const matches=tcRows.filter(x=>(tab==='all'||tab===x.g||(tab==='track'&&x.track))&&(!k||tcKey(k)||[...tcTokens(x),x.title,tcTabs[x.g][0]].some(v=>compact(v).includes(k))));
    const sections=Object.entries(tcTabs).map(([g,[,title,desc]])=>{
      const subset=tab==='track'?(g==='track'?[...matches].reverse():[]):matches.filter(x=>x.g===g);
      if(!subset.length)return '';
      const stat=count(subset)+'개';
      return `<section data-tc-kind="${g}"><h2>${title}<span>${stat}</span></h2>
        <p>${desc}</p><div class="tc-table">${subset.map(tcArticle).join('')}</div></section>`;
    }).join('');
    for(const b of document.querySelectorAll('[data-tc-group]'))b.setAttribute('aria-pressed',String(b.dataset.tcGroup===tab));
    $('#tc-msg').textContent=k&&matches.length?'검색 결과 '+matches.length+'건':'';
    $('#tc-results').innerHTML=sections||`<div class="ws-blank">${ic('search',20)}<b>일치하는 서버가 없습니다.</b><button type="button" data-tc-clear>전체 목록 보기</button></div>`;
    refreshDays();
    if(urlSync){
      const route=tab!=='all'?'season/servers/tc/'+tab:tcRoute(k,r)||'season/servers/tc';
      const url='#'+curr+'/'+route;
      if(location.hash!==url)history.replaceState(null,'',url);
    }
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='tc-q')tcShow($('.tc-tabs [aria-pressed=true]').dataset.tcGroup,true);
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-tc-group],[data-tc-clear]');
    if(!b)return;
    const q=$('#tc-q');
    if(!q)return;
    q.value='';
    tcShow(b.dataset.tcGroup||'all',true);
    if(b.hasAttribute('data-tc-clear'))q.focus({preventScroll:true});
  });

  function rootPage(){
    if(peek()[0]==='tc')return tcPage();
    const [s,k]=peek(),cn=s==='cn';
    const sid=/^[1-7]$/.test(s)?s:'';
    const code=[...rows,...planned].flatMap(r=>r.codes).find(c=>c===s)||rows.find(r=>r.aliases?.includes(s))?.codes[0]||'';
    const filter=regionValid(k)?k:'';
    return `<div class="wrap ws-page">
      <div class="ws-nav"><a href="#${curr}/season/overview">${ic('back',16)} ${h(label(sel()))} 가이드</a>
      ${tcShortcut()}
      <a href="#${curr}/season/servers${cn?'':'/cn'}">${cn?'아시아 서버':'중국 본토'} ${ic('right',15)}</a></div>
      <header class="ws-top"><div><h1>시즌별 서버 현황</h1>
      <p>${cn?'<span>중국 본토 공지 · '+stamp+'</span>':'게임 서버 목록 · '+gameStamp+'<span class="ws-asof"></span>'}</p></div>
      ${cn?'':`<div class="ws-count"><span><b>${count(rows)}</b>개</span><small>확인한 전체</small></div>`}</header>
      ${cn?cnInfo():`<section class="ws-box" aria-label="아시아 서버 검색">
        <div class="ws-bar">
         <label class="ws-q">${ic('search',19)}<input type="search" autocomplete="off" maxlength="48" aria-label="서버 번호나 지역 검색" placeholder="서버 번호나 지역 검색" id="ws-q" value="${code}"></label>
         <label><span>지역</span><select id="ws-region" aria-label="서비스 지역">
           ${option('','전체 지역',filter)}
           <optgroup label="지역별 · 공용 서버 포함">${Object.entries(regions).map(([key,v])=>option(key,v,filter)).join('')}</optgroup>
           <optgroup label="서버 구분별">${Object.entries(areas).map(([key,v])=>option(key,v+' '+key+'만',filter)).join('')}</optgroup>
         </select></label>
         <label><span>시즌</span><select id="ws-season" aria-label="시즌 선택">${option('','전체 시즌',sid)}${seasons.map(z=>option(String(z.id),label(z),sid)).join('')}</select></label>
         <label><span>시각</span><select id="ws-clock" aria-label="표시 시간대">${Object.entries(book.zones).map(([key,v])=>option(key,v[0]+' 시각','kr')).join('')}</select></label>
         <button type="button" aria-label="검색과 필터 초기화" data-ws-clear>${ic('refresh',15)}초기화</button>
        </div>
        <div class="ws-meta"><span id="ws-message" role="status"></span><button type="button" data-ws-jump>개설·전환 일정 ${ic('down',15)}</button></div>
        <div id="ws-output"></div>
      </section>
      <details class="ws-about" open><summary>지역별 서버 구분과 자료 범위</summary>
        <p><b>KR</b>은 한국, <b>VN</b>은 베트남, <b>TC</b>는 대만·홍콩·마카오·싱가포르·말레이시아 등 번체권입니다.</p>
        <p><b>AS</b>와 <b>아시안컵 SP</b>는 공용 서버입니다. 한국 공지에 나온 7개 지역과 번체판 공지에 추가로 명시된 인도네시아·태국·필리핀·라오스·캄보디아·미얀마까지 13개 지역에서 이용합니다. 여러 지역에 걸쳐도 같은 번호는 한 번만 셉니다.</p>
        <p><b>게임 서버 목록</b> · ${gameStamp}<br>서버 번호와 개설 시각을 게임에서 확인했습니다. 로그인용 항목과 이전 번호는 집계에서 제외했습니다.</p>
        <p><b>공식 공지</b> · ${stamp}<br>정산일과 다음 시즌 일정은 운영진 공지를 따릅니다. 혼잡도는 서버 선택 화면을 확인한 당시의 상태입니다.</p>
        ${sources(book.regionRefs)}
      </details>`}
    </div>`;
  }
  function detail(r,hour){
    const next=r.cycle?cycles[r.cycle]:null;
    const isDue=next&&nextTime(next.open)!=='예정';
    const opened=clockTime($('#ws-clock').value,r.startKst);
    const start=r.start?`<time datetime="${r.start}">${fmt(r.start)} <small>${opened}</small></time>`:'<span class="ws-dim">미확인</span>';
    const closed=next?`<time datetime="${next.close}">${fmt(next.close)} <small>${hour}</small></time>`:'<span class="ws-dim">미공개</span>';
    const schedule=next?`<time datetime="${next.open}">${fmt(next.open)}</time> · ${labelFor(r.to)}${isDue?' (예정일 경과)':''}`:'일정 미공개';
    return `<details class="ws-item" data-codes="${r.codes.join(' ')}">
      <summary><span class="ws-code"><i class="ws-${r.area}">${r.area}</i><b>${codeRange(r.codes)}</b>
        <small>${h(brand(r))}${r.refs.includes('vnAS4Open')?' · 신규':''}${r.codes.length>1?' · '+r.codes.length+'개':''}</small></span>
        <span class="ws-progress">${dayTag(r)}</span>
        <span class="ws-open"><em>개설 </em>${start}</span>
        <span class="ws-close"><em>정산 </em>${closed}</span>
        <span class="ws-next ${next?'':'ws-dim'}"><em>다음 시즌 </em>${schedule}</span>
        ${ic('down',16)}
      </summary>
      <div class="ws-detail">
        ${r.codes.length>1?`<div class="ws-ids">${r.codes.map(id=>`<span>${id}</span>`).join('')}</div>`:''}
        ${r.start?`<p><b>개설</b> · ${day(r.start)} ${opened} · 게임 서버 목록 기준</p>`:''}
        ${r.screen?`<p><b>${r.area==='TC'?'TC':'한국판'} 서버 선택 화면</b> · ${fmt(r.screenDate)} 확인${r.seenStatus?' 당시 '+h(r.seenStatus):''}</p>`:''}
        ${r.note?`<p>${h(r.note)}</p>`:''}
        ${next?`<p><b>정산·전투부대 결성</b> · ${day(next.close)} ${hour}</p>
          <p><b>${h(labelFor(r.to))} 전환</b> · ${day(next.open)} ${hour} ${isDue?'예정일 경과 · 새 번호 확인 필요':'예정'}</p>`:''}
        ${sources(r.refs)}
      </div>
    </details>`;
  }
  function eventGroups(records,newOnes){
    const groups=[];
    for(const r of newOnes)groups.push({open:r.start,to:r.season,rows:[r],new:true});
    for(const r of records){
      const {open,close}=cycles[r.cycle];
      let g=groups.find(x=>!x.new&&x.cycle===r.cycle&&x.to===r.to);
      if(!g){g={open,close,cycle:r.cycle,to:r.to,rows:[]};groups.push(g);}
      g.rows.push(r);
    }
    return groups.sort((a,b)=>a.open.localeCompare(b.open)||a.to-b.to);
  }
  function plans(records,newOnes,hour){
    const groups=eventGroups(records,newOnes);
    return `<section id="ws-plans" tabindex="-1" class="ws-plans">
      <h2>${ic('calendar',20)}개설·전환 일정</h2>
      <p>정산 후에도 다음 시즌이 시작될 때까지는 이전 시즌과 번호로 표시합니다. 같은 날짜에 같은 시즌으로 이동해도 배정되는 전장은 다를 수 있습니다.</p>
      ${groups.length?groups.map(g=>{
       const list=concise(g.rows),next=nextTime(g.open);
       const sourcesForGroup=[...new Set(g.rows.flatMap(x=>x.refs))];
       const ev=g.new?'신규 개설':'시즌 전환';
       const matchDates=g.to!==7&&book.matchDates[g.cycle];
       const zone=$('#ws-clock').value;
       return `<details class="ws-plan"><summary>
          <span class="ws-due"><b>${g.open.replaceAll('-','.')} · ${hour}</b>
            <small>${g.new?'신규 서버':fmt(g.close)+' '+hour+' 정산'}</small></span>
          <span class="ws-dest"><b>${labelFor(g.to)}</b><small>${ev} ${next} · ${count(g.rows)}개</small></span>
          <span class="ws-orig">${list.map(z=>`<b>${h(z)}</b>`).join('')}</span>
          ${ic('down',16)}</summary>
          <div class="ws-detail">
            <p>${g.new?'공식 개설 예정일입니다.':day(g.close)+' '+hour+' 정산·전투부대 결성'}</p>
            ${matchDates?`<p>${day(matchDates[0])} ${hour} 매칭 시작 · ${day(matchDates[1])} ${clockTime(zone,21)} 지역 선점 · ${clockTime(zone,23)} 점검 시작</p>`:''}
            ${g.new?'':`<p>${day(g.open)} ${hour} ${h(labelFor(g.to))} 시작 예정 · 전환 후 새 서버 번호는 미공개입니다.</p>`}
            ${g.to===7?'<p>한실의 융성 W3-0008과 진창지위 W4-0001~0005가 같은 날 합류합니다. 한국판의 개방일은 별도입니다.</p>':''}
            ${calendarLink(g.to,g.to===7?'적벽경도 일차별 일정':'시즌 가이드')}
            ${sources(sourcesForGroup)}
          </div>
        </details>`;
      }).join(''):'<div class="ws-blank">이 조건에서 확인된 개설·전환 일정이 없습니다.</div>'}
    </section>`;
  }
  function historyFor(sid,region,term,hour){
    const selected=cohorts.filter(g=>(!sid||g.season===sid)&&matchesRegion(g,region)&&match({...g,codes:g.former},term));
    if(!selected.length)return '';
    return `<section class="ws-plans ws-history" aria-label="번체권 시즌 전환 이력">
      <h2>${ic('calendar',20)}번체권 시즌 전환 이력</h2>
      <p>공식 공지의 이전 서버 번호를 표시합니다. 현재 서버 수에는 새 번호를 확인한 경우만 포함합니다.</p>
      ${selected.map(g=>`<details class="ws-plan" data-previous="${g.former.join(' ')}">
        <summary>
          <span class="ws-due"><b>${day(g.start)} ${hour}</b><small>시즌 ${g.season} · ${g.batch}차</small></span>
          <span class="ws-dest"><b>${h(labelFor(g.season))}</b><small>전환 후 시즌</small></span>
          <span class="ws-orig"><small>이전 번호</small>${concise([{area:g.area,codes:g.former}]).map(code=>`<b>${h(code)}</b>`).join('')}</span>
          ${ic('down',16)}
        </summary>
        <div class="ws-detail">
          <p>이전 서버 ${g.former.map(h).join(' · ')}가 ${h(labelFor(g.season))} 시즌에 함께 진입했습니다.</p>
          ${sources(g.refs)}
        </div>
      </details>`).join('')}
    </section>`;
  }
  function list({sync=false}={}){
    if(!$('#ws-output'))return;
    const term=compact($('#ws-q').value);
    const sid=Number($('#ws-season').value),region=$('#ws-region').value;
    const zone=$('#ws-clock').value,hour=clockTime(zone);
    const historyBlock=historyFor(sid,region,term,hour);
    const matchSet=items=>items.filter(r=>matchesRegion(r,region)&&match(r,term)).map(r=>codesOf(r,term));
    const permitted=matchSet(rows);
    const timeline=permitted.filter(r=>r.to&&(!sid||sid===r.to||sid===r.season));
    const fresh=matchSet(planned).filter(r=>!sid||sid===r.season);
    const current=permitted.filter(r=>!sid||sid===r.season);
    const total=count(current);
    if(sync){
      const id=[...rows,...planned].flatMap(x=>x.codes).find(x=>compact(x)===term);
      const pk=id&&!sid?id:sid||'all';
      const url='#'+curr+'/season/servers'+(sid||region||id?'/'+pk:'')+(region?'/'+region:'');
      if(location.hash!==url)history.replaceState(null,'',url);
    }
    $('#ws-message').innerHTML=!total&&historyBlock?`이전 번호로 검색 · ${book.zones[zone][0]} 시각`:`<span data-ws-label></span> <b>${total}개</b> · ${book.zones[zone][0]} 시각`;
    const listTop=`<div class="ws-columns"><span>시즌</span><span>지역 · 서버 번호</span><span>시즌 일차</span><span>개설일</span><span>정산일</span><span>다음 시즌</span><span></span></div>`;
    const body=seasons.map(s=>{
      const rr=current.filter(r=>r.season===s.id);
      const arrive=timeline.filter(r=>r.to===s.id);
      const showNext=!rr.length&&(!total||(!term&&s.id===7))&&(arrive.length||fresh.some(r=>r.season===s.id));
      if(!rr.length&&!showNext)return '';
      const onlyNew=showNext&&fresh.some(r=>r.season===s.id);
      const waiting=showNext?eventGroups(arrive,fresh.filter(r=>r.season===s.id)).map(g=>
        `<div class="ws-wait"><b>${fmt(g.open)} ${hour}</b> <span>${h(concise(g.rows).join(' · '))} ${g.new?'개설':'합류'} ${nextTime(g.open)}</span></div>`
      ).join(''):'';
      return `<section class="ws-band" data-ws-sid="${s.id}">
        <h2><a href="#${s.id}/season/overview">
          <small>${s.id===1?'S1':'시즌 '+s.id+(s.id>=3?' · '+s.code:'')}</small><b>${s.name}${ic('right',14)}</b>
          <span>${rr.length?count(rr)+'개':onlyNew?'개설 예정':'합류 예정'}</span></a></h2>
        <div>${rr.length?rr.map(r=>detail(r,hour)).join(''):waiting}</div>
      </section>`;
    }).join('');
    const tcMatch=!body&&term&&(!region||region==='TC'||tcRegions.includes(region))&&tcExact(term);
    const tcHit=tcMatch&&tcMatch.g!=='now'?`<div class="tc-found"><a href="#${curr}/${h(tcRoute(term,tcMatch))}">${h(tcHint(term,tcMatch))}${ic('right',15)}</a><p>${h(tcMatch.desc)}</p></div>`:'';
    const empty=tcHit||(historyBlock?'':!body?`<div class="ws-blank">${ic('search',21)}<b>조건에 맞는 서버가 없습니다.</b><span>공개 자료에서 확인한 번호만 표시합니다.</span><button type="button" data-ws-clear>전체 서버 보기</button></div>`:'');
    const special=region&&regionValid(region)?`<p class="ws-filterhint">${Object.hasOwn(regions,region)?
      regions[region]+'에서 이용할 수 있는 공용 서버'+(tcRegions.includes(region)?'와 번체권 서버':region==='kr'?'와 한국 서버':region==='vn'?'와 베트남 서버':'')+'를 표시합니다.':areas[region]+' 번호만 표시합니다.'}</p>`:'';
    $('#ws-output').innerHTML=`${special}${body?listTop:''}${body||empty}${body?'':historyBlock}
      <div class="ws-note">${ic('book',15)}<span>개설일이 1일 차이며 한국 시각 자정에 일차가 바뀝니다. 서버 번호를 누르면 개별 번호와 출처를 볼 수 있습니다. 개설일은 2026년, 1월 일정은 2027년 기준입니다.</span></div>
      ${plans(timeline,fresh,hour)}${body?historyBlock:''}`;
    refreshDays();
  }
  function sync(){
    if(peek()[0]==='tc'){
      document.title='TC 서버 목록 | 천하결전 전략실';
      tcShow($('.tc-tabs [aria-pressed=true]').dataset.tcGroup);return;
    }
    document.title=(peek()[0]==='cn'?'중국 본토 서버 일정':'시즌별 서버 현황')+' | 천하결전 전략실';
    list();
  }
  document.addEventListener('input',evt=>{if(evt.target.id==='ws-q')list({sync:true});});
  document.addEventListener('change',evt=>{if(['ws-season','ws-region','ws-clock'].includes(evt.target.id))list({sync:true});});
  document.addEventListener('click',evt=>{
    const jump=evt.target.closest('[data-ws-jump]');
    if(jump){
      evt.preventDefault();
      const dest=$('#ws-plans');dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'});return;
    }
    if(evt.target.closest('[data-ws-clear]')){
      for(const k of ['#ws-q','#ws-season','#ws-region'])$(k).value='';
      list({sync:true});$('#ws-q').focus({preventScroll:true});
    }
  });
  return {scope,entry,search,rootPage,sync};
})();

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
 const inServers=worldBook.scope();
 const serverLink=`<a class="server-shortcut" href="#${curr}/season/servers" aria-label="서버 목록" ${inServers?'aria-current="page"':''}>${ic('world',18)}<span>서버<span class="server-long"> 목록</span></span></a>`;
 const links=mobile=>nav.map(([key,t,icon])=>`<button data-page="${key}" class="nav-link" ${key===page&&!inServers?'aria-current="page"':''}>${mobile?ic(icon,22):''}${mobile?({'시즌 정보':'시즌','무장 도감':'무장','전법 도감':'전법','실전 통계':'통계','시뮬레이터':'모의전'}[t]||t):t}</button>`).join('');
 $('#mast').innerHTML=`<button class="brand" data-page="home" aria-label="천하결전 전략실 홈"><img src="./assets/mark.svg" alt=""><span>천하결전</span><b>전략실</b></button><nav class="desktop-links" aria-label="주요 메뉴">${links(false)}</nav><div class="toolbar">${serverLink}<button class="switch" data-info="switch" aria-label="시즌 변경, 현재 시즌 ${curr}">${ic('flag',17)}시즌 ${curr}${ic('down',15)}</button><i></i><button class="tool" data-info="search" aria-label="전체 검색" title="통합 검색 ( / )">${ic('search',23)}</button><button class="tool" data-info="saved" aria-label="저장한 덱" title="저장한 덱">${ic('saved',22)}<em id="savedDot" ${hasSaved()?'':'hidden'}></em></button></div>`;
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
 ${worldBook.entry(s.id)}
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
 if(worldBook.scope())return worldBook.rootPage();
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
   if(worldBook.scope())worldBook.sync();
   else if(page==='season'&&curr===5&&part()!=='start')seasonReader.sync();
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
 if(!t){pl.innerHTML=`<p class="hint">추천 검색어</p><div class="chips">${[sel().heroes[0],sel().decks[0]?.name,sel().skills[0],'서버 현황','적벽경도','남만 방패','도개교','시즌 진행 일정','대만판','연의 사건'].filter(Boolean).map(x=>`<button data-word="${h(x)}">${h(x)}</button>`).join('')}</div>`;return}
 const ds=allDecks.filter(d=>hay(d).includes(t)).sort((a,b)=>Number(b.sid===curr)-Number(a.sid===curr));
 const hs=Object.keys(window.ATLAS.heroes).filter(n=>raw(n).includes(t)||window.ATLAS.heroes[n].aliases?.some(k=>raw(k).includes(t))).sort((a,b)=>Number(atlas.available(b,curr))-Number(atlas.available(a,curr)));
 const extras=[['초반 개척 순서 개간 주력 2부대','초반 개척 순서','start',curr>=4?curr:5],['진창지위 막료 '+sheets.value('staff').items.map(x=>x.name).join(' '),'진창지위 막료','staff',6],['일차별 공존덱 공존안','일차별 공존덱','daily',5]].filter(([w])=>raw(w).includes(t));
 const hints=extras.map(([,name,key,sid])=>`<button class="ss-go" data-route="${key==='daily'?'decks':'season'}/${key}" data-sid="${sid}">${ic('book',17)}${h(name)}${ic('right',15)}</button>`).join('');
 pl.innerHTML=worldBook.search(t)+hints+fieldGuide.search(t)+seasonReader.search(t)+(hs.length?`<h3>무장 ${hs.length}명</h3>${gridHeroes(hs,curr)}`:'')+atlas.search(t)+cardPacks.search(t)+(ds.length?`<h3>모든 시즌 편성 ${ds.length}개</h3>${ds.map(compact).join('')}`:'')||'<p class="hint">검색 결과가 없습니다. 다른 무장이나 전법을 입력해 보세요.</p>'
}
function info(key,q=''){
 const s=sel();
 if(key==='toc')return fieldGuide.has(curr)?fieldGuide.menu():seasonReader.menu();
 if(key==='intro')return modal('무장과 전법',intro(s),'intro');
 if(key==='switch')return modal('시즌 선택',`<button type="button" class="ws-chooser" data-route="season/servers" data-sid="${curr}">${ic('world',18)}시즌별 서버 현황${ic('right',16)}</button><div class="choose">${[...seasons].reverse().map(z=>`<button data-season="${z.id}" aria-pressed="${curr===z.id}"><strong>S${z.id}</strong><b>${h(z.name)}</b><small>${z.id===7?'대만 W5':'덱 '+z.decks.length+'개'}</small>${curr===z.id?ic('check'):ic('right',15)}</button>`).join('')}</div>`,'chooser','천하결전 전략실');
 if(key==='saved')sheets.refresh([...new Set(allDecks.filter(d=>book.has(d.id)).map(d=>d.key))]);
 if(key==='saved')return modal('저장한 덱',allDecks.some(d=>book.has(d.id))?[...book].reverse().map(x=>allDecks.find(d=>d.id===x)).filter(Boolean).map(compact).join('')+'<p class="hint">이 브라우저에 저장됩니다.</p>':'<div class="empty">'+ic('saved',32)+'<p>덱의 책갈피를 눌러 나만의 목록을 만드세요.</p><button class="outline" data-page="decks">티어덱 보기</button></div>','saved','모든 시즌');
 if(key==='search'){
  sheets.refresh('all');
  modal('통합 검색',field('globalQuery','서버 번호, 무장, 전법, 덱, 공략 검색')+'<div id="matches"></div>','search','시즌 1–7');$('#globalQuery').value=q;return searchAll(q)
 }
 if(key==='about')return modal('자료 안내',`<p>전투 시뮬레이터는 이 기기에서 계산합니다. 일부 전법과 병법은 추정치나 미구현 효과가 있어 실제 전투와 차이가 날 수 있습니다. 시뮬레이션 결과는 실전 승률 집계에 포함되지 않습니다.</p><p>천하결전 전략실은 비공식 공략 사이트입니다. 시즌 1~6의 덱 편성과 시즌 5의 일차별 공존덱을 따로 모았습니다. 시즌 5 ‘${h(get(5).name)}’은 시트의 W3 탭과 연결됩니다. 같은 장수여도 출전 조건에 따라 구분합니다. 등급은 편성에 대한 평가이며 승률을 뜻하지 않습니다. 등급이 없는 편성은 별도 등급을 매기지 않았습니다.</p><p>시즌 5의 경기 구역, 난세의 봉화, 패업 결산과 연의 전법 명칭은 한국판 프리뷰를 따릅니다. 해외 서버의 일정과 수치는 따로 표시합니다. 시즌 1·2·4의 카드팩과 주요 정보는 한국판 게임 화면을 바탕으로 정리했습니다. 한국 공식 공략소와 카페의 소개를 추가하고 대만판 자료는 구분해 표시했습니다. 진창지위와 적벽경도는 대만판 기준입니다. 시즌 7의 한글 명칭은 가칭이며 대만판 편성 예시는 티어 및 모의전 집계에서 제외합니다. 카드팩에는 금색 등급의 무장과 전법만 실었습니다. 시즌 5 카드 구성은 대만판 자료이며 한정팩 이름은 시즌 4 한국판, 신규 학습 전법 이름은 대만판 한자음을 사용했습니다. 상단 삽화는 AI로 제작했습니다.</p><p>티어덱과 시뮬레이터는 같은 편성 목록을 사용합니다. 관리자가 공개한 변경분은 원본 시트보다 우선합니다. 변경된 편성은 실시간으로 받고, 직접 조정한 모의전은 프리셋을 다시 선택할 때까지 유지합니다.</p><p>보고 있는 페이지의 원본 탭은 처음 열 때와 이후 15분마다 확인합니다. 확인 시각은 한국 시간 기준이며 원본 편집 시각과 다를 수 있습니다. 연결이 끊기면 최근에 확인한 자료를 표시합니다. 시즌 가이드 본문과 카드팩, 도감은 별도 자료입니다.</p><h3>자료와 저장 방식</h3><p>즐겨찾기, 최근에 확인한 시트와 공개 편성은 이 브라우저에 저장됩니다. 브라우저의 사이트 데이터를 지우면 함께 삭제됩니다. 편성과 모의전 결과는 계산 서버로 전송하지 않습니다.</p><p>이 홈페이지는 GitHub Pages에서 제공하며 편성 자료를 갱신할 때 Google Sheets에 접속합니다. 실전 통계에는 전투별 원본과 유저 이름을 포함하지 않습니다.</p><h3>도감의 자료 기준</h3><p>시즌별 목록에는 해당 시즌까지 등장한 항목과 해당 시즌의 한정 항목이 표시됩니다. 통합 검색은 모든 시즌을 조회합니다. 장품 무장의 고유 전법은 일반형을 기준으로 안내합니다.</p><p>한국판 카드와 해외판 참고 자료를 구분했습니다. 무장마다 기록된 레벨이 다르므로 능력치를 비교할 때 기준 레벨을 먼저 확인하세요. 전법 효과는 해당 카드에 표시된 단계 기준입니다. 돌파표에서 굵은 숫자는 실측값, ≈ 기호는 계산값입니다. 단계를 선택하면 해당 열만 강조되고 본문 수치는 그대로 유지됩니다.</p>${sheets.dashboard()}<button class="out" data-guide="sources">${h(get(5).name)} 가이드 출처 ${ic('right',16)}</button><br><a class="out" href="https://newslg.biligames.com/news/#news_detail_id=181789724882900186" target="_blank" rel="noopener">대만 공식 카드팩 공지 ${ic('link',15)}</a>`,'article','천하결전 전략실')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset;
 if(a.fs){fieldStats.click(b);return;}
 if(a.refresh)sheets.refresh(a.refresh==='all'?'all':[a.refresh],true);
 else if(a.route){if(a.route.startsWith('season/servers')&&box.open)box.close();navigate(a.route,Number(a.sid));}
 else if(a.guide)navigate('season/'+a.guide,5);
 else if(a.readImage)seasonReader.image(a.readImage);
 else if(a.page)navigate(a.page);
 else if(a.info)info(a.info);
 else if(a.season)navigate(worldBook.scope()?'season/servers/'+Number(a.season):page,Number(a.season));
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
