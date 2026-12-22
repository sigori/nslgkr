'use strict';
// Only public roster keys and pre-aggregated counts are available in the browser.
const fieldStats=(()=>{
 const data=window.FIELD_STATS, state={rule:'standard',tab:'rank',split:false,term:'',min:0,sort:'used',offset:0,key:'',opponent:''};
 const size=10, chase='추격 남만', nan='SP제갈량 · 맹획 · 축융부인', flame=' (오의 불길)';
 const labels={
   [nan]:['남만 방패','축융부인 맹획 SP제갈량'],[chase]:[chase,'축융부인 맹획 SP제갈량'],
   '손권 · 육손 · 주태':['주태·손권·육손','주태 손권 육손','태손육'],
   '여포 · 전풍 · 좌자':['좌자·전풍·여포','좌자 전풍 여포','좌전여'],
   '위연 · 장비 · 주태':['주태·장비·위연','주태 장비 위연','촉 주태 주장위 주위장'],
   '사마의 · 조비 · 조조':['조조·조비·사마의','조조 조비 사마의','조조사'],
   '사마의 · 조조 · 황보숭':['황보숭·사마의 방패','황보숭 조조 사마의','황태위'],
   '순욱 · 왕이 · 조조':['조조·순욱·왕이','조조 순욱 왕이','조순이'],
   '노숙 · 손권 · 육손':['손권·노숙·육손','손권 노숙 육손','오염 손노육'],
   'SP제갈량 · 왕이 · 조조':['조조·제갈량·왕이','조조 SP제갈량 왕이','조제왕'],
   '손권 · 육손 · 조조':['쌍황 육손','조조 손권 육손','오염'],
   '순욱 · 제갈량 · 조조':['책략 치명타 제갈량','조조 순욱 제갈량'],
   '관우 · 관은병 · 좌자':['좌자·관우·관은병','좌자 관우 관은병'],
   '원술 · 하후돈 · 황보숭':['대황보숭·하후돈','황보숭 하후돈 원술'],
   '등애 · 우금 · 태사자':['특수 장궁 덱','태사자 등애 우금','태등우'],
   '원술 · 초선 · 황보숭':['초선 한 방패','황보숭 초선 원술']
 };
 const baseKey=k=>k.endsWith(flame)?k.slice(0,-flame.length):k;
 const names=k=>labels[baseKey(k)]?.[1].split(' ')||baseKey(k).split(' · ');
 const name=k=>(labels[baseKey(k)]?.[0]||names(k).join('·'))+(k.endsWith(flame)?' · 오의 불길':'');
 const match=(k,q)=>raw([name(k),...names(k),labels[baseKey(k)]?.[2]||''].join('|')).includes(raw(q));
 const fmt=n=>Number(n).toLocaleString('ko-KR'), pct=(w,n,d=1)=>n?(w*100/n).toFixed(d)+'%':'—';
 const used=r=>r.n+2*r.m;
 const set=()=>data.sets[state.rule];
 const keys=()=>state.split?set().axis:set().top, pairs=()=>state.split?set().matrix:set().pairs;
 const tone=(w,n)=>n<5?'few':w*5>=4*n?'strong':w*5>=3*n?'good':w*5>=2*n?'even':w*5>=n?'weak':'poor';
 const levels={strong:'승',good:'우세',even:'반반',weak:'열세',poor:'패',few:'표본 부족'};
 function keyFor(d){
   const roster=d.heroes.map(u=>u.name).sort().join(' · ');
   return roster===nan&&/추격/.test(d.name)?chase:roster;
 }
 const decksFor=k=>allDecks.filter(d=>d.sid===4&&keyFor(d)===k);
 const avatars=k=>`<span class="fs-avatars">${names(k).map(n=>`<span>${pic(n)}</span>`).join('')}</span>`;
 const btn=(action,label,extra='',cls='')=>`<button type="button" class="${cls}" data-fs="${action}" ${extra}>${label}</button>`;
 const pressed=ok=>`aria-pressed="${!!ok}"`;
 const option=(a,b,c)=>`<option value="${a}"${a===c?' selected':''}>${b}</option>`;
 const tagged=k=>`<strong>${h(name(k))}</strong>${k==='위연 · 장비 · 주태'?'<small class="fs-tag">촉 주태</small>':''}`;
 const badge=(n,w)=>`<span class="fs-rate ${tone(w,n)}">${pct(w,n)}</span>`;
 const search=(target,placeholder,value)=>`<label class="fs-find">${ic('search',18)}<input type="search" data-fs-input="${target}" aria-label="${placeholder}" placeholder="${placeholder}" autocomplete="off" value="${h(value)}"></label>`;
 function link(d){
   if(!data||d.sid!==4)return '';
   const k=keyFor(d),r=set().rows.find(x=>x.k===k);
   if(!r||!r.n)return '';
   return btn('from-deck',`${ic('stats',17)}<span>시즌 4 · 조합 전체 <b>${fmt(r.n)}전</b></span><b>${pct(r.w,r.n)}${ic('right',15)}</b>`,`data-key="${h(k)}" title="같은 장수 조합의 실전 통계 보기"`,'fs-link');
 }
 function rules(){
   const a=set(),std=state.rule==='standard';
   modal('실전 통계 집계 기준',`<div class="fs-rules">
    <h3>시즌 4 · 남군의 봉화</h3>
    <p>두 계정에서 수집한 동맹 교전 전보를 대조했습니다. 같은 전보는 한 번만 세고 연속 전투는 개별 교전으로 나눴습니다. 공수 구분이 없는 전보도 포함합니다.</p>
    <h3>병력과 돌파</h3>
    <p>두 부대의 시작 병력 차이를 더 많은 쪽의 병력으로 나눕니다. ${std?'차이가 30% 이상이면':'원장 기준으로 차이가 50%를 넘으면'} 소수 병력이 승리한 경우만 남깁니다. 별도의 최소 병력 제한은 없습니다.</p>
    <p>양쪽 평균 돌파 차이가 3.5 이상이면 저돌파 승리만 포함합니다. 두 조건을 모두 적용하므로 전력 차이가 큰 구간의 승률은 선별된 표본에 해당합니다.</p>
    <h3>무승부와 동일 덱</h3>
    <p>무승부 뒤에 승패가 확인되면 첫 전투 병력과 최종 승패를 사용해 한 건으로 셉니다. ${fmt(a.linked)}건이 포함됐고 미결착 ${fmt(data.pending)}건은 제외했습니다.</p>
    <p>덱별 승률에서 동일 덱끼리의 ${fmt(a.mirror)}전은 제외합니다. 출전 순위에는 양쪽을 한 번씩, 상성표 대각선에는 실제 전투 수를 한 번씩 셉니다. 장수가 1~2명인 출전도 집계에 남아 있습니다.</p>
    <h3>조합과 전법 구분</h3>
    <p>장수 조합으로 묶고 장수 순서와 세부 전법은 합칩니다. 11월 28일 오전 8시 이후 주태·장비·위연은 촉 주태가 확인된 경우만, 추격 남만은 SP제갈량의 군 전환과 추격 편성이 확인된 경우에만 별도 집계했습니다. 그 이전 주태·장비·위연은 제외했습니다.</p>
    <p>상성표의 ‘오의 불길 구분’에서는 장착이 확인된 편성을 분리한 뒤 출전 상위 17개와 지정 조합 3개를 표시합니다. 장착 여부가 불분명한 전보는 기본 조합에 남습니다.</p>
    <h3>승률과 돌파 구간</h3>
    <p>승률은 승리 수를 승패가 집계된 전투 수로 나눈 값입니다. 5전 미만은 표본 부족으로 표시합니다. 돌파 구간은 해당 덱 장수의 평균이며 왼쪽 경계를 포함합니다. 마지막 구간은 5돌파까지 포함합니다.</p>
    <p>표본은 해당 기간의 교전 기록입니다. 실전 통계와 모의전 결과는 서로 합산하지 않습니다.</p></div>`,'fs-pop','자료 안내');
 }
 function summary(){
   const a=set();
   return `<div class="fs-summary">${[['집계 전투',a.total,'전'],['승률 반영',a.total-a.mirror,'전'],['동일 덱 대결',a.mirror,'전'],['관측 덱',a.rows.length,'종']].map(([t,v,u])=>`<div><span>${t}</span><strong>${fmt(v)}<small>${u}</small></strong></div>`).join('')}</div>`;
 }
 function view(){
   if(!data)return '<div class="wrap inner-page">실전 통계를 불러오지 못했습니다.</div>';
   const cutoff=data.asof.slice(0,16).replace('T',' ').replaceAll('-','.');
   return `<div class="wrap fs-page">
    <header class="fs-head"><div><div class="fs-kicker">${ic('flag',16)} 시즌 4 · 남군의 봉화</div><h1>실전 통계</h1>
       <p>동맹 교전 · 2026.11.26 ~ ${h(cutoff.slice(5))} 집계 <span>한국 시간</span></p></div>
       <div class="fs-tools"><label><span>병력 차이</span><select data-fs-change="rule" aria-label="병력 차이 기준">${option('standard','30% 이상',state.rule)}${option('ledger','50% 초과 · 원장',state.rule)}</select></label>${btn('rules',ic('book',16)+' 집계 기준')}</div>
    </header>
    ${curr===4?'':`<div class="fs-availability"><span>시즌 ${curr} 실전 통계는 아직 집계 전입니다. <b>시즌 4</b> 기록을 표시합니다.</span>${btn('scope','시즌 4로 이동'+ic('right',14))}</div>`}
    ${summary()}
    <div class="fs-tabs">${btn('rank','덱별 승률',pressed(state.tab==='rank'))}${btn('matrix','공수 통합 상성표',pressed(state.tab==='matrix'))}<span>병력 차이 ${state.rule==='standard'?'30% 이상':'50% 초과'}는 소수 병력 승리만 포함</span></div>
    <section id="fs-body">${state.tab==='rank'?ranking():grid()}</section>
   </div>`;
 }
 function filtered(){
   const a=set().rows.filter(r=>r.n>=state.min&&match(r.k,state.term));
   const compare={used:(a,b)=>used(b)-used(a),valid:(a,b)=>b.n-a.n,rate:(a,b)=>(b.n?b.w/b.n:-1)-(a.n?a.w/a.n:-1)||b.n-a.n};
   return a.sort(compare[state.sort]);
 }

 function ranking(){
   return `<div class="fs-layout"><section class="fs-board"><div class="fs-filters">
    ${search('decks','덱 이름 또는 무장 검색',state.term)}
    <select aria-label="최소 전투 수" data-fs-change="min">${[0,5,30,100,500].map(n=>option(n,n?`${n}전 이상`:'전체 표본',state.min)).join('')}</select>
    <select aria-label="덱 정렬" data-fs-change="sort">${option('used','출전순',state.sort)}${option('valid','전투 수순',state.sort)}${option('rate','승률순',state.sort)}</select>
   </div><div id="fs-ranks">${list()}</div></section>
   <aside id="fs-profile">${profile()}</aside></div>`;
 }
 function list(){
   const rows=filtered();
   if(!rows.length){state.key='';return `<div class="fs-empty"><b>조건에 맞는 덱이 없습니다.</b>${btn('reset','검색 조건 초기화')}</div>`;}
   state.offset=Math.min(state.offset,Math.floor((rows.length-1)/size)*size);
   const batch=rows.slice(state.offset,state.offset+size);
   if(!batch.some(r=>r.k===state.key))state.key=batch[0].k;
   const pageN=state.offset/size+1, total=Math.ceil(rows.length/size);
   return `<div class="fs-cols fs-labels"><span>순위</span><span>장수 조합</span><span>전투 수</span><span>승 / 패</span><span>승률</span></div>
    ${batch.map((r,i)=>btn('select',`<span class="fs-number">${state.offset+i+1}</span>
    <span class="fs-identity">${avatars(r.k)}<span>${tagged(r.k)}<small>출전 ${fmt(used(r))}회${r.n<5?' · 표본 부족':''}</small></span></span>
    <span class="fs-n">${fmt(r.n)}<small>전</small></span><span class="fs-wl"><b>${fmt(r.w)}</b> / ${fmt(r.n-r.w)}</span>
    <span class="fs-pct">${badge(r.n,r.w)}<i><i style="width:${pct(r.w,r.n)==='—'?0:pct(r.w,r.n)}"></i></i></span>`,`data-key="${h(r.k)}" ${pressed(state.key===r.k)} aria-label="${h(name(r.k))} 실전 상세 · ${r.n}전 ${r.w}승 ${r.n-r.w}패 · ${pct(r.w,r.n)}"`,'fs-cols fs-row')).join('')}
    <div class="fs-pages"><span aria-live="polite">${fmt(rows.length)}개 덱 중 ${state.offset+1}–${state.offset+batch.length}</span><div>${btn('prev',ic('back',16),'aria-label="이전 덱 목록" '+(pageN===1?'disabled':''))}<b>${pageN} / ${total}</b>${btn('next',ic('go',16),'aria-label="다음 덱 목록" '+(pageN===total?'disabled':''))}</div></div>
    <p class="fs-footnote">출전은 동일 덱 양쪽을 포함하고, 전투 수와 승률은 동일 덱 대결을 제외합니다. ${state.sort==='rate'&&state.min<5?'소수 표본이 먼저 표시될 수 있습니다. 최소 전투 수로 좁혀 보세요.':''}</p>`;
 }

 function versus(r,full=false){
   const rows=set().rows, vs=r.vs.filter(([i])=>!full||match(rows[i].k,state.opponent)).sort((a,b)=>(b[1]+b[2])-(a[1]+a[2]));
   if(!vs.length)return '<p class="fs-none">해당 상대와의 전투 기록이 없습니다.</p>';
   return (full?vs:vs.slice(0,4)).map(([i,w,l])=>{
     const k=rows[i].k;
     return btn('versus',`<strong>${h(name(k))}</strong><span>${fmt(w)}승 ${fmt(l)}패</span>${w+l<5?'<small>표본 부족</small>':badge(w+l,w)}${ic('right',14)}`,`data-opp="${i}" data-key="${h(r.k)}"`,'fs-versus');
   }).join('');
 }
 function profile(){
   const r=set().rows.find(x=>x.k===state.key);if(!r)return '';
   const k=r.k;
   return `<div class="fs-card">
    <div class="fs-banner"><div><div class="fs-eyeline">${fmt(r.n)}전 · ${fmt(r.w)}승 ${fmt(r.n-r.w)}패</div>
     <h2>${h(name(k))}</h2></div><span>${pct(r.w,r.n)}${r.n<5?'<small>표본 부족</small>':''}</span></div>
    <div class="fs-heroes">${names(k).map(n=>`<span><span>${pic(n)}</span><b>${h(n)}</b></span>`).join('')}</div>
    ${decksFor(k).length?btn('presets','티어덱 편성 보기 '+ic('right',15),`data-key="${h(k)}"`,'fs-open'):''}
    <div class="fs-block"><h3>평균 돌파별 승률</h3>
     ${r.bins.map(([w,l],i)=>`<div class="fs-bin"><b>${i}~${i+1}돌</b><span class="fs-meter"><i style="width:${w+l?pct(w,w+l):0}"></i></span><span>${fmt(w+l)}전</span>${w+l&&w+l<5?'<small>표본 부족</small>':badge(w+l,w)}</div>`).join('')}
    </div>
    <div class="fs-block"><div class="fs-minihead"><h3>상대별 전적</h3>${btn('opponents','전체 '+fmt(r.vs.length)+'개'+ic('right',14))}</div>
     ${versus(r)}</div>
    <p class="fs-footnote">동일 덱 ${fmt(r.m)}전 제외 · ${k===chase?'군 SP제갈량과 추격 편성 확인':k===nan?'추격 남만은 별도 집계':k==='위연 · 장비 · 주태'?'촉 주태 확인분만 포함':'세부 전법과 장수 순서 통합'}</p>
   </div>`;
 }
 function openProfile(){
   modal('덱별 승률',profile(),'fs-pop fs-profile-pop','시즌 4 · 남군의 봉화');
 }
 function mobile(){return window.matchMedia('(max-width: 940px)').matches;}
 function presets(k,back){
   const list=decksFor(k);
   if(!list.length){notify('연결할 수 있는 시즌 4 편성이 없습니다.');return;}
   box.dataset.fieldKey=k;
   modal(h(name(k)),`<p class="fs-preface">전적은 장수 조합 전체를 집계했습니다. 아래는 같은 장수를 사용하는 시즌 4 추천 편성입니다.</p>
    ${list.map(d=>`<div class="fs-reco"><button data-deck="${h(d.id)}"><span><small>${h([d.group,d.flag,d.formation].filter(Boolean).join(' · '))}</small><strong>${h(d.name)}</strong></span>${ic('right',17)}</button>${battlePage.actions(d)}</div>`).join('')}`,'field-decks','시즌 4 · 티어덱',back);
 }
 function opponents(){
   const r=set().rows.find(r=>r.k===state.key);if(!r)return;
   modal(h(name(r.k)),`<div class="fs-opponents">${search('other','상대 덱 또는 무장 검색',state.opponent)}
   <div id="fs-vs">${versus(r,true)}</div></div>`,'fs-pop','시즌 4 · 상대별 전적',mobile()?openProfile:null);
 }
 function pairInfo(k,other,w,l,back,split=false){
   const same=k===other,n=same?w:w+l;
   const block=(key,side,total)=>`<div><small>${side}</small>${avatars(key)}<strong>${h(name(key))}</strong>
    <span>${h(names(key).join(' · '))}</span>
    ${!same&&n?`<b>${fmt(total)}승 · ${pct(total,n)}</b>`:''}</div>`;
   modal(same?'동일 덱 대결':'두 덱의 전적',`<div class="fs-duel">${block(k,'기준 덱',w)}<span>VS</span>${block(other,'상대 덱',l)}</div>
    <div class="fs-verdict">${!n?'두 덱이 맞붙은 기록이 없습니다.':same?`동일 덱 ${fmt(n)}전 · 덱별 승률에서 제외`:`기준 덱 ${fmt(n)}전 ${fmt(w)}승 ${fmt(l)}패 · ${levels[tone(w,n)]}`}</div>
    ${!same&&n>0&&n<5?'<p class="fs-notice">5전 미만이라 상성 판단을 보류했습니다.</p>':''}
    <p class="fs-notice">시즌 4 · 공수 통합 · 병력 차이 ${state.rule==='standard'?'30% 이상':'50% 초과'}는 소수 병력 승리만 포함</p>
    ${split?'<p class="fs-notice">오의 불길 장착을 확인한 전투는 따로 묶었습니다. 나머지 조합에는 장착 여부를 확인하지 못한 전투도 포함됩니다.</p>':''}`,'fs-pop','시즌 4 · 공수 통합',back);
 }
 function cell(i,j,ax,matrix){
   const [w,l]=matrix[i][j],same=i===j,n=same?w:w+l, mode=!n?'none':same?'mirror':tone(w,n);
   const title=`${name(ax[i])} 대 ${name(ax[j])} · ${!n?'기록 없음':same?'동일 덱 '+fmt(n)+'전':fmt(w)+'승 '+fmt(l)+'패 · '+pct(w,n)+' · '+levels[mode]}`;
   const text=!n?'—':same?`동일<small>${fmt(n)}전</small>`:n<5?`${n}전<small>부족</small>`:`${pct(w,n,0)}<small>${fmt(n)}전</small>`;
   return `<td class="fs-${mode}">${n?btn('pair',text,`data-i="${i}" data-j="${j}" aria-label="${h(title)}" title="${h(title)}"`):text}</td>`;
 }
 function grid(){
   const ax=keys(),matrix=pairs();
   const header=k=>k===chase?'추격<br>남만':k===nan?'남만<br>방패':names(k).map(h).join('<br>');
   const legend=['승 80% 이상','우세 60% 이상','반반 40% 이상','열세 20% 이상','패 20% 미만','표본 부족 5전 미만'];
   return `<div class="fs-gridhead"><div class="fs-toggle">${btn('combined','출전 상위 20',pressed(!state.split))}${btn('separate','오의 불길 구분',pressed(state.split))}</div>
    <p>${state.split?'장착 확인분을 분리한 상위 17개와 오의 불길 3개입니다.':'행과 열은 출전순입니다. 오의 불길은 같은 장수 조합에 합산합니다.'}</p></div>
    <div class="fs-legend">${Object.keys(levels).map((c,i)=>`<span><i class="fs-${c}"></i>${legend[i]}</span>`).join('')}</div>
    <div class="fs-grid-note"><span>행 덱 기준 승률 · 칸을 누르면 승패를 볼 수 있습니다.</span><div>${btn('west',ic('back',17),'aria-label="상성표 왼쪽으로"')}${btn('east',ic('go',17),'aria-label="상성표 오른쪽으로"')}</div></div>
    <div class="fs-gridwrap" role="region" tabindex="0" aria-label="공수 통합 상성표 스크롤 영역">
    <table class="fs-grid" aria-label="출전 상위 20개 덱 공수 통합 상성표"><thead><tr><th scope="col">상대 덱 →<br>기준 덱 ↓</th>${ax.map((k,j)=>`<th scope="col" aria-label="${h(name(k))}" title="${h(name(k))}" class="${k.endsWith(flame)?'fs-fire':''}"><small>${j+1}${k.endsWith(flame)?' 불길':''}</small>${header(k)}</th>`).join('')}</tr></thead>
    <tbody>${ax.map((k,i)=>`<tr><th scope="row" class="${k.endsWith(flame)?'fs-fire':''}"><span>${i+1}</span>${h(name(k))}</th>${ax.map((_,j)=>cell(i,j,ax,matrix)).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="fs-footnote">대각선은 동일 덱의 실제 전투 수입니다. —는 기록이 없는 조합입니다. 승률은 반올림해 표시하며 색상 판정은 반올림하기 전 수치를 사용합니다.</p>`;
 }
 function resetList(){
   state.offset=0;state.key='';
   $('#fs-ranks').innerHTML=list();$('#fs-profile').innerHTML=profile();
 }
 function redraw(){
   const node=$('.fs-page');if(node)node.outerHTML=view();
 }
 function select(k,open){
   state.key=k;
   for(const b of document.querySelectorAll('.fs-row'))b.setAttribute('aria-pressed',String(b.dataset.key===k));
   $('#fs-profile').innerHTML=profile();
   if(open&&mobile())openProfile();
 }
 function showKey(k){
   state.term='';state.min=0;state.sort='used';state.tab='rank';state.key=k;
   const i=set().rows.findIndex(r=>r.k===k);
   state.offset=Math.floor(Math.max(0,i)/size)*size;
   state.jump=true;
   if(box.open)box.close();
   if(page==='stats'&&curr===4){render();return;}
   navigate('stats',4);
 }
 function click(b){
   const {fs,key,i,j,opp}=b.dataset;
   if(fs==='rules')rules();
   if(fs==='scope')navigate('stats',4);
   if(fs==='from-deck')showKey(key);
   if(fs==='select')select(key,true);
   if(fs==='presets')presets(key,box.open?openProfile:null);
   if(fs==='opponents'){state.opponent='';opponents();}
   if(fs==='versus'){
     const r=set().rows.find(x=>x.k===key), [,w,l]=r.vs.find(t=>t[0]===Number(opp));
     pairInfo(key,set().rows[Number(opp)].k,w,l,box.open?opponents:null);
   }
   if(fs==='pair')pairInfo(keys()[i],keys()[j],...pairs()[i][j],null,state.split);
   if(fs==='rank'||fs==='matrix'){
     state.tab=fs;redraw();document.querySelector('[data-fs="'+fs+'"]').focus({preventScroll:true});
   }
   if(fs==='combined'||fs==='separate'){
     state.split=fs==='separate';$('#fs-body').innerHTML=grid();
     document.querySelector('[data-fs="'+fs+'"]').focus({preventScroll:true});
   }
   if(fs==='east'||fs==='west'){
     const wrap=$('.fs-gridwrap');
     wrap.scrollBy({left:Math.max(160,wrap.clientWidth*.64)*(fs==='east'?1:-1)});
   }
   if(fs==='reset'){Object.assign(state,{offset:0,key:'',min:0,term:'',sort:'used'});redraw();}
   if(fs==='next'||fs==='prev'){
     state.offset=Math.max(0,state.offset+(fs==='next'?size:-size));state.key='';
     $('#fs-ranks').innerHTML=list();$('#fs-profile').innerHTML=profile();
     $('.fs-board').scrollIntoView({block:'start'});
     $('.fs-row')?.focus({preventScroll:true});
   }
 }
 function input(el){
   if(el.dataset.fsInput==='decks'){state.term=el.value;resetList();}
   if(el.dataset.fsInput==='other'){
     state.opponent=el.value;
     $('#fs-vs').innerHTML=versus(set().rows.find(r=>r.k===state.key),true);
   }
 }
 function change(el){
   const key=el.dataset.fsChange;
   if(key==='rule'){state.rule=el.value;state.offset=0;state.key='';redraw();$('[data-fs-change="rule"]').focus({preventScroll:true});}
   if(key==='sort'||key==='min'){state[key]=key==='min'?Number(el.value):el.value;resetList();}
 }
 function afterRender(){
   if(!state.jump)return;
   state.jump=false;
   const row=$('.fs-row[aria-pressed=true]');
   if(!row)return;
   row.scrollIntoView({block:'nearest'});
   if(mobile())openProfile();
 }
 return {view,link,click,input,change,presets,afterRender};
})();
