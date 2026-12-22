'use strict';
const sheets=(()=>{
 const core=window.SheetData,initial=window.SHEET_SNAPSHOT,keys=Object.keys(core.specs),state={},pending=new Map();
 const ttl=15*60*1000, cacheKey=k=>'samguk.sheets.2.'+k;
 const seasons=window.SAMGUK.seasons;
 const deckKeys=keys.filter(k=>/^s\d$/.test(k));
 function commit(key,value){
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
   const stateText=b?'시트 확인 중':x.status==='error'?'연결 실패 · 저장본 '+time(x.at):x.status==='backup'?'저장본 '+time(x.at):'확인 '+time(x.at);
   return `<span class="ss-state ${x.status}" role="status" title="한국 시간 기준"><i></i>${stateText}</span>
     <button class="ss-refresh" data-refresh="${k}" aria-label="${h(name)} 새로고침" title="시트 새로고침" ${b?'disabled':''}>${ic('refresh',16)}</button>${source(k)}`;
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
       const changed=JSON.stringify(x.value)!==JSON.stringify(next);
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
   let offset=0;
   async function next(){
     while(offset<list.length){
       const k=list[offset++];if(await fetchKey(k,force||(reconnect&&state[k].status==='error')))changed.push(k);
     }
   }
   await Promise.all(Array.from({length:Math.min(3,list.length)},next));
   if(changed.length)onSheetUpdate(changed);
   if(force){
     const failed=list.filter(k=>state[k]?.status==='error').length;
     notify(failed?(list.length===1?'시트를 불러오지 못해 저장본을 표시합니다.':failed+'개 탭은 기존 자료를 유지합니다.'):changed.length?'변경된 내용을 반영했습니다.':'원본 시트와 일치합니다.');
   }
 }
 return {bar,dashboard,refresh,sources,value,all,source};
})();
