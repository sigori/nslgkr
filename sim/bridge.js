'use strict';

function formatSeason(label) {
  return label.replace('W3 ', '한실의 융성 ').replace('W2 ', '남군의 봉화 ').replace('W4 ', '');
}

// A worker can be discarded even during a long Python call. Never re-use events
// from a previous worker or leave old previews waiting after a restart.
const BattleEngine=(()=>{
  const by=id=>document.getElementById(id);
  // A response is a private structured clone. Localize the displayed fields
  // after the engine returns so saved exports and searchable events agree.
  function displayResult(record){
    if(!record||typeof record!=='object')return record;
    for(const key of Object.keys(record)){
      if(key==='troop'||key==='병종')continue;
      const v=record[key];
      if(typeof v==='string')record[key]=SitePresets.skillLabel(v);
      else if(v&&typeof v==='object')displayResult(v);
    }
    return record;
  }
  const pending=new Map();
  let worker=null, online=false, sequence=0;
  function stop(err){
    online=false;
    by('battleBtn').disabled=true;
    worker?.terminate();
    worker=null;
    for(const job of pending.values())job.reject(err);
    pending.clear();
  }
  function fail(reason){
    console.error('전투 엔진',reason);
    stop(new Error('전투 엔진을 불러오지 못했습니다.'));
    by('engineNote').hidden=false;
    by('engineText').textContent='전투 엔진을 불러오지 못했습니다. 연결 상태와 브라우저의 WebAssembly 지원을 확인하세요.';
    by('retryEngine').hidden=false;
  }
  function start(){
    by('engineText').textContent='전투 엔진을 준비하고 있습니다. 처음 실행할 때 약 12MB를 불러옵니다.';
    by('engineNote').hidden=false;
    by('retryEngine').hidden=true;
    let current;
    try {current=worker=new Worker('./engine-worker.js');} catch(e){fail(e);return;}
    current.onerror=e=>{if(current===worker)fail(e.message);};
    current.onmessage=({data})=>{
      if(current!==worker)return;
      if(data.event==='failed'){fail(data.reason);return;}
      if(data.event==='ready'){
        online=true;
        by('engineNote').hidden=true;
        by('battleBtn').disabled=false;
        return;
      }
      if(data.event==='progress'){
        if(!by('cancelBattle').hidden)by('statusText').textContent=`${data.done} / ${data.total}회 계산 중`;
        return;
      }
      const job=pending.get(data.id);
      if(!job)return;
      pending.delete(data.id);
      if(data.reason)job.reject(new Error(SitePresets.skillLabel(data.reason)));
      else job.resolve({ok:!data.value.error,json:async()=>displayResult(data.value)});
    };
  }
  function request(path,{body,signal}){
    if(!worker)return Promise.reject(new Error('전투 엔진을 다시 실행하세요.'));
    const id=++sequence;
    const abort=()=>{
      const job=pending.get(id);
      pending.delete(id);
      job?.reject(new DOMException('중지','AbortError'));
    };
    return new Promise((resolve,reject)=>{
      pending.set(id,{resolve,reject});
      if(signal?.aborted){abort();return;}
      signal?.addEventListener('abort',abort,{once:true});
      worker.postMessage({id,path,body});
    }).finally(()=>{pending.delete(id);signal?.removeEventListener('abort',abort);});
  }
  function restart(){
    stop(new DOMException('중지','AbortError'));
    start();
    for(const side of ['left','right'])if(STATE[side])refreshPreview(side);
  }
  by('retryEngine').onclick=restart;
  by('cancelBattle').onclick=restart;
  return {request,start,get ready(){return online;}};
})();

window.StrategyBattle=(()=>{
  let initial,booting=false,mounted=false,snapshot,source,season,map;
  const sides=['left','right'], by=id=>document.getElementById(id);
  const active={left:0,right:0};
  // A fresh preset gets a new state object. Manual edits mutate it in place.
  // Tracking by object also works after swapping the two teams.
  const loaded=new WeakMap(),retained=new WeakSet();
  const selected=side=>Object.entries(map).find(([,d])=>d.key&&d.season===by(side+'-season').value&&d.key===by(side+'-preset').value);
  function highlight(side,n){
    active[side]=n;
    Array.from(by(side+'-nav').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)));
  }
  function gotoCard(side,n){
    const grid=by(side+'-cards'), card=grid.children[n];
    if(!card||!grid.clientWidth)return;
    grid.scrollLeft=card.offsetLeft-grid.children[0].offsetLeft;
    highlight(side,n);
  }
  function focusTeam(side){
    for(const s of sides)document.body.classList.toggle('focus-'+s,s===side);
    for(const button of by('battleSides').children)button.setAttribute('aria-pressed',String(button.dataset.team===side));
    gotoCard(side,active[side]);
  }
  function sideRendered(side,st){
    const nav=by(side+'-nav'),note=by(side+'-preset-note');
    const current=selected(side)?.[1];
    if(!loaded.has(st))loaded.set(st,JSON.stringify(st));
    note.textContent=retained.has(st)?'직접 편성은 유지했습니다. 최신 구성을 적용하려면 프리셋을 다시 선택하세요.':current?.note||'';
    note.hidden=!note.textContent;
    const team=side==='left'?'아군':'적군';
    const button=document.querySelector('[data-team="'+side+'"]');
    button.textContent=team+' · '+st.장수.map(u=>u.이름).join(' ');
    button.title=by(side+'-preset').value;
    by('useRealGrade').closest('label').hidden=!sides.some(s=>by(s+'-season').value===META.seasons[0]);
    nav.replaceChildren(...st.장수.map((u,i)=>{
      const b=document.createElement('button');
      b.type='button';b.textContent=(i+1)+' '+u.이름;
      b.onclick=()=>gotoCard(side,i);
      return b;
    }));
    highlight(side,active[side]);
    gotoCard(side,active[side]);
  }
  function sync(){
    const {sid,decks,pick}=snapshot;
    const fresh=!source,changed=source!==decks;
    if(changed){
      const previous={};
      if(!fresh)for(const side of sides){
        const key=by(side+'-preset').value,label=by(side+'-season').value;
        previous[side]={id:selected(side)?.[0],key,label,preset:META.season_presets[label]?.[key]};
      }
      map=SitePresets.install(META,decks);
      source=decks;
      // Reconcile by document ID, not by display name or row index.
      if(!fresh)for(const side of sides){
        const {id,key,label,preset}=previous[side],entry=map[id],st=STATE[side];
        const group=entry?.season||META.seasons.find(x=>x.split(' (')[0]===label.split(' (')[0]&&x.includes('검증')===label.includes('검증'));
        const next=entry?.key&&META.season_presets[group]?.[entry.key];
        const changedPreset=id&&(!next||JSON.stringify(preset)!==JSON.stringify(next));
        const lostEmpty=!id&&key==='직접 편성'&&!Object.hasOwn(META.season_presets[group]||{},key);
        const editing=loaded.get(st)!==JSON.stringify(st)||!by('cancelBattle').hidden
          ||by(side+'-cards').contains(document.activeElement);
        by(side+'-season').innerHTML=buildOptions(META.seasons,group,formatSeason);
        if((changedPreset||lostEmpty)&&!editing&&!retained.has(st)){
          chooseDeck(side,entry?.key||undefined);
          continue;
        }
        availableDecks(side,entry?.key||key);
        if(retained.has(st)||changedPreset||lostEmpty||(editing&&id&&entry?.key!==key)){
          retained.add(st);
          const select=by(side+'-preset'),option=new Option('직접 편성 유지','',true,true);
          option.disabled=true;
          select.add(option,0);select.value='';
        }
        sideRendered(side,st);
      }
      if(!fresh)renderAccess();
    }
    const target=pick&&map[pick.id];
    const valid=decks.filter(d=>d.sid===sid&&map[d.id]?.key).map(d=>map[d.id]);
    if(fresh||(!pick&&season!==sid)){
      let a=valid[0],b=valid[1]||a;
      if(target?.key){
        const other=valid.find(d=>d!==target)||target;
        [a,b]=pick.side==='left'?[target,other]:[other,target];
      }
      for(const [i,side] of sides.entries()){
        const entry=i===0?a:b;
        active[side]=0;
        populateSideControls(side,entry?.key,entry?.season||META.seasons.find(s=>s.startsWith('시즌 '+sid+' (')&&!s.includes('검증')));
      }
      focusTeam(pick?.side||'left');
      window.scrollTo(0,0);
    }else if(pick&&target?.key){
      active[pick.side]=0;
      populateSideControls(pick.side,target.key,target.season);
      focusTeam(pick.side);
      window.scrollTo(0,0);
    }
    if(pick&&!target?.key){
      by('engineText').textContent=target?.note||'아직 적용할 수 없는 편성입니다.';
      const msg=by(pick.side+'-deck-message');
      msg.textContent=by('engineText').textContent;
      focusTeam(pick.side);
    }
    season=sid;
  }
  function mount(){
    BattleEngine.start();
    for(const s of sides){
      const grid=by(s+'-cards');
      grid.addEventListener('scroll',()=>{
        if(grid.clientWidth&&grid.scrollWidth>grid.clientWidth){
          const step=grid.children[1].offsetLeft-grid.children[0].offsetLeft;
          if(step>0)highlight(s,Math.max(0,Math.min(2,Math.round(grid.scrollLeft/step))));
        }
      },{passive:true});
    }
    for(const btn of by('battleSides').children)btn.onclick=()=>focusTeam(btn.dataset.team);
    by('runsInput').oninput=e=>document.querySelectorAll('.chip').forEach(c=>c.classList.toggle('active',c.dataset.runs===e.target.value));
    sync();
    mounted=true;
  }
  function receive(data){
    snapshot=data;
    if(mounted){sync();return;}
    if(booting||!initial)return;
    booting=true;
    initial().catch(err=>{
      console.error(err);
      by('engineNote').hidden=false;
      by('engineText').textContent='편성 정보를 불러오지 못했습니다.';
      by('retryEngine').hidden=false;
      by('retryEngine').onclick=()=>location.reload();
    });
  }
  function connect(init){
    initial=init;
    if(self===parent)location.replace('../index.html#5/simulator');
    else if(snapshot)receive(snapshot);
  }
  return {connect,receive,mount,sideRendered};
})();
