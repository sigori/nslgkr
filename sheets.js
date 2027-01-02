'use strict';
const sheets=(()=>{
 const core=window.SheetData,initial=window.SHEET_SNAPSHOT,keys=Object.keys(core.specs),state={},pending=new Map();
 const ttl=15*60*1000, cacheKey=k=>'samguk.sheets.2.'+k;
 const seasons=window.SAMGUK.seasons;
 const deckKeys=keys.filter(k=>/^s\d$/.test(k));
 // The published document contains only public deck changes. Keep the CSV and
 // the overlay independent, so a late refresh can never undo a removal.
 const deckTabs=[...deckKeys,'daily'], cacheName='samguk.decks.public.1';
 const endpoint='https://firestore.googleapis.com/v1/projects/nslgkr-admin/databases/(default)/documents/publicDecks/current';
 let live={revision:0,edits:{}},mode='waiting',checking=null,subscription=null,watching=false,checked=0;
 const fields=(v,names)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===names.length&&names.every(k=>Object.hasOwn(v,k));
 const strings=(v,names,n=200)=>names.every(k=>typeof v[k]==='string'&&v[k].length<=n);
 const heroFields=['name','variant','troop','stats','attribute','gear','mount'];
 const deckFields=['name','tier','flag','headline','group','formation','note','staff','review'];
 const list=(a,n)=>Array.isArray(a)&&a.every(s=>typeof s==='string'&&s.length<=n);
 function validDeck(id,d){
   return fields(d,['id','key','sid','slot','range','heroes',...deckFields])&&d.id===id
     &&Number.isInteger(d.sid)&&d.sid>=1&&d.sid<=6&&(d.key==='s'+d.sid||d.sid===5&&d.key==='daily')
     &&Number.isInteger(d.slot)&&d.slot>=1&&d.slot<=99&&typeof d.range==='string'
     &&(id.startsWith('manual-')?d.range==='':id.startsWith((d.key==='daily'?'day':d.key)+'-')&&/^[A-Z]{1,3}\d{1,5}:[A-Z]{1,3}\d{1,5}$/.test(d.range))
     &&strings(d,deckFields,3000)&&d.name.trim()&&d.formation.trim()
     &&Array.isArray(d.heroes)&&d.heroes.length===3&&d.heroes.every(h=>
       fields(h,[...heroFields,'skills','books'])&&strings(h,heroFields)&&h.name.trim()
        &&list(h.skills,200)&&h.skills.length===3&&list(h.books,100)&&h.books.length<=3);
 }
 function validated(v){
   if(!Number.isSafeInteger(v?.revision)||v.revision<1||!v.edits||typeof v.edits!=='object'||Array.isArray(v.edits))throw Error('편성 목록 오류');
   for(const [id,x] of Object.entries(v.edits)){
     if(id.length>96||!/^(?:manual-[a-z0-9-]{12,80}|(?:s[1-6]|day)-[a-zA-Z0-9-]+)$/.test(id)||
       x!==null&&(!fields(x,['position','deck','followSheet'])||typeof x.followSheet!=='boolean'||
        !Number.isSafeInteger(x.position)||x.position<1||x.position>999999||!validDeck(id,x.deck)))throw Error('편성 형식 오류');
   }
   return {revision:v.revision,edits:v.edits};
 }
 try{live=validated(JSON.parse(localStorage.getItem(cacheName)));}catch{}
 const managed=id=>Object.hasOwn(live.edits,id)&&live.edits[id]?.followSheet===false;
 function effective(key,base){
   if(!deckTabs.includes(key)||!live.revision)return base;
   const seen=new Set(),decks=[];
   for(const d of base.decks){
     seen.add(d.id);
     const entry=live.edits[d.id];
     if(entry===null)continue;
     if(!entry||entry.followSheet)decks.push(d);
     else if(entry.deck.key===key)decks.push(entry.deck);
   }
   const extras=Object.values(live.edits).filter(v=>v&&v.deck.key===key&&!seen.has(v.deck.id));
   extras.sort((a,b)=>a.position-b.position||a.deck.id.localeCompare(b.deck.id));
   for(const x of extras)decks.push(x.deck);
   return {...base,decks};
 }
 function publish(value){
   const candidate=validated(value);
   if(candidate.revision<=live.revision)return false;
   live=candidate;
   try{localStorage.setItem(cacheName,JSON.stringify(live));}catch{}
   const changed=[];
   for(const k of deckTabs){
     const before=state[k].value;
     commit(k,state[k].source);
     if(JSON.stringify(before.decks)!==JSON.stringify(state[k].value.decks))changed.push(k);
   }
   if(changed.length)onSheetUpdate(changed);
   return changed.length>0;
 }
 function updateMode(next){
   checked=Date.now();
   if(mode===next)return;
   mode=next;
   for(const k of deckTabs)paint(k);
 }
 // REST fallback for browsers or networks on which the live listener is unavailable.
 function readValue(v,depth=0){
   if(depth>14||!v)throw Error('편성 응답 오류');
   if(Object.hasOwn(v,'nullValue'))return null;
   if(Object.hasOwn(v,'stringValue'))return v.stringValue;
   if(Object.hasOwn(v,'integerValue'))return Number(v.integerValue);
   if(Object.hasOwn(v,'booleanValue'))return v.booleanValue;
   if(v.arrayValue)return (v.arrayValue.values||[]).map(x=>readValue(x,depth+1));
   if(v.mapValue)return Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,readValue(x,depth+1)]));
   throw Error('편성 응답 형식 오류');
 }
 function checkPublic(force=false){
   if(checking)return checking;
   if(!force&&(mode==='live'||Date.now()-checked<60000))return Promise.resolve(false);
   checking=(async()=>{
     const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),11000);
     try{
       const r=await fetch(endpoint,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal});
       if(r.status===404&&!live.revision){if(mode!=='live')updateMode('ready');return false;}
       if(!r.ok)throw Error('편성 연결 실패');
       const {fields:f}=await r.json();
       const applied=publish({revision:readValue(f.revision),edits:readValue(f.edits)});
       if(mode!=='live')updateMode('ready');
       return applied;
     }catch{
       if(mode!=='live')updateMode('offline');
       return false;
     }finally{clearTimeout(timer);checking=null;}
   })();
   return checking;
 }
 async function listen(){
   if(watching||subscription||document.hidden||navigator.onLine===false)return;
   watching=true;
   const fallback=()=>{if(mode!=='live')checkPublic(true);};
   const watchdog=setTimeout(fallback,7000);
   try{
     const [app,db]=await Promise.all([import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
       import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js')]);
     const name='nslgkr-public';
     const instance=app.getApps().find(a=>a.name===name)||app.initializeApp({projectId:'nslgkr-admin'},name);
     const ref=db.doc(db.getFirestore(instance),'publicDecks','current');
     const failed=()=>{clearTimeout(watchdog);subscription?.();subscription=null;updateMode('offline');fallback();};
     subscription=db.onSnapshot(ref,{includeMetadataChanges:true},snap=>{
       if(snap.metadata.fromCache){if(mode==='live')updateMode('offline');return;}
       clearTimeout(watchdog);
       try{
         if(snap.exists())publish(snap.data());
         else if(live.revision)throw Error('최신 편성 확인 불가');
         updateMode('live');
       }catch{failed();}
     },failed);
   }catch{clearTimeout(watchdog);fallback();}
   finally{watching=false;}
 }
 function connect(){
   if(!/^https?:$/.test(location.protocol))return;
   const resume=()=>{if(!document.hidden){listen();if(mode==='offline')checkPublic(true);}};
   window.addEventListener('storage',e=>{
     if(e.key===cacheName&&e.newValue)try{publish(JSON.parse(e.newValue));}catch{}
   });
   window.addEventListener('online',resume);
   window.addEventListener('offline',()=>updateMode('offline'));
   window.addEventListener('pagehide',()=>{subscription?.();subscription=null;mode='waiting';});
   window.addEventListener('pageshow',resume);
   document.addEventListener('visibilitychange',resume);
   setInterval(()=>{if(!document.hidden&&navigator.onLine!==false&&mode!=='live')checkPublic();},60000);
   if(navigator.onLine===false)updateMode('offline');
   resume();
 }
 function commit(key,value){
   state[key].source=value;
   value=effective(key,value);
   if(deckTabs.includes(key))value={...value,decks:value.decks.map(SitePresets.displayDeck)};
   if(deckKeys.includes(key))seasons[Number(key[1])-1].decks=value.decks;
   state[key].value=value;
 }
 function parse(key,text){return core.fromRows(key,core.csv(text),initial[key].value);}
 function cached(key){
   try{
     const data=JSON.parse(localStorage.getItem(cacheKey(key))||'null');
     if(data&&Number.isFinite(data.at)&&data.at>=initial[key].at&&data.at<=Date.now()+30000){
       return {value:parse(key,data.text),at:data.at};
     }
   }catch{}
 }
 for(const key of keys){
   const cache=cached(key);
   state[key]={...(cache||initial[key]),checked:cache?.at||0,status:cache?'ok':'backup'};
   commit(key,state[key].value);
 }
 const value=key=>state[key].value;
 const all=()=>deckKeys.concat('daily').flatMap(k=>value(k).decks);
 const sources=(page,sid,part)=>{
   if(page==='packs')return [];
   if(page==='stats')return ['s4'];
   if(page==='simulator')return deckKeys.concat('daily');
   if(sid===5&&['heroes','skills'].includes(page))return ['s5','daily'];
   if(page==='season'&&part==='start'&&sid>=4)return ['start'];
   if(page==='season'&&part==='staff'&&sid===6)return ['staff','s6'];
   if(sid===5&&((page==='decks'&&part==='daily')||(page==='season'&&part==='coexist')))return ['daily','s5'];
   return ['s'+sid];
 };
 function time(ms){
   const parts=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(ms);
   const v=Object.fromEntries(parts.map(t=>[t.type,t.value]));
   return v.month+'.'+v.day+' '+v.hour+':'+v.minute;
 }
 const source=(key,range='',label='원본 시트')=>`<a class="ss-source" href="${core.link(key,range)}" rel="noopener noreferrer" target="_blank" aria-label="${h(core.specs[key][2])} ${h(label)} 새 창에서 열기">${h(label)}${ic('link',13)}</a>`;
 function status(k){
   const x=state[k],b=x.status==='busy',name=core.specs[k][2];
   const deck=deckTabs.includes(k), disconnected=deck&&mode==='offline';
   const indicator=disconnected?'편성 연결 지연 · ':deck&&mode==='live'?'덱 실시간 · ':'';
   const stateText=b?'시트 확인 중':x.status==='error'?'연결 실패 · 저장본 '+time(x.at):x.status==='backup'?'저장본 '+time(x.at):'확인 '+time(x.at);
   return `<span class="ss-state ${x.status}" role="status" title="${deck?'관리자 편성과 시트 확인 · ':''}한국 시간 기준"><i></i>${indicator}${stateText}</span>
     <button class="ss-refresh" data-refresh="${k}" aria-label="${h(name)} 새로고침" title="최신 자료 확인" ${b?'disabled':''}>${ic('refresh',16)}</button>${source(k)}`;
 }
 const bar=k=>`<div class="ss-sync" data-sync="${k}">${status(k)}</div>`;
 const dashboard=()=>`<div class="ss-manage"><h3>시트 연결</h3>${keys.map(k=>`<div><b>${h(core.specs[k][2])}</b>${bar(k)}</div>`).join('')}<button class="outline" data-refresh="all">${ic('refresh',16)}전체 새로고침</button></div>`;
 function paint(key){
   for(const el of document.querySelectorAll('[data-sync="'+key+'"]'))el.innerHTML=status(key);
   const btn=document.querySelector('[data-refresh="all"]');if(btn)btn.disabled=keys.some(k=>state[k].status==='busy');
 }
 async function fetchKey(key,force){
   if(!Object.hasOwn(state,key))return false;
   const x=state[key];
   if(pending.has(key))return pending.get(key);
   if(!force&&Date.now()-x.checked<(x.status==='error'?120000:ttl))return false;
   const run=async()=>{
     x.status='busy';paint(key);
     const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),14000);
     try{
       const latest=force?null:cached(key);
       let next,at;
       if(latest&&Date.now()-latest.at<ttl){next=latest.value;at=latest.at;}
       else{
         const response=await fetch(core.url(key),{signal:ctl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
         if(!response.ok||!response.headers.get('content-type')?.toLowerCase().startsWith('text/csv'))throw Error('시트 접근 불가');
         const text=await response.text();
         next=parse(key,text);at=Date.now();
         try{localStorage.setItem(cacheKey(key),JSON.stringify({at,text}));}catch{}
       }
       const changed=JSON.stringify(x.source)!==JSON.stringify(next);
       if(changed)commit(key,next);
       Object.assign(x,{status:'ok',at,checked:at});
       return changed;
     }catch{
       x.checked=Date.now();x.status='error';return false;
     }finally{
       clearTimeout(timer);paint(key);
     }
   };
   const p=run().finally(()=>pending.delete(key));pending.set(key,p);return p;
 }
 async function refresh(which,force=false,reconnect=false){
   const list=which==='all'?keys:[...new Set(which)];
   const changed=[];
   const updated=force&&list.some(k=>deckTabs.includes(k))?checkPublic(true):false;
   let offset=0;
   async function next(){
     while(offset<list.length){
       const k=list[offset++];if(await fetchKey(k,force||(reconnect&&state[k].status==='error')))changed.push(k);
     }
   }
   await Promise.all(Array.from({length:Math.min(3,list.length)},next));
   if(changed.length)onSheetUpdate(changed);
   if(force){
     const feedChanged=await updated;
     const failed=list.filter(k=>state[k]?.status==='error').length;
     notify(updated&&mode==='offline'?'공개 편성 연결 실패 · 마지막 확인 자료를 유지합니다.':
       failed?(list.length===1?'시트를 불러오지 못해 저장본을 표시합니다.':failed+'개 탭은 기존 자료를 유지합니다.'):
       changed.length||feedChanged?'변경된 내용을 반영했습니다.':'최신 자료를 확인했습니다.');
   }
 }
 return {bar,dashboard,refresh,sources,value,all,source,managed,connect};
})();
