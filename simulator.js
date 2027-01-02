'use strict';
// Keep a running battle and manual edits alive when a visitor consults a guide or another deck.
const battlePage=(()=>{
 let frame,activeSeason,ready=false,request=null,previous,sequence=0;
 function snapshot(){
   return {sid:curr,decks:allDecks,pick:request,revision:sequence};
 }
 function send(){
   if(!ready||page!=='simulator'||curr===7)return;
   const app=frame.contentWindow?.StrategyBattle;
   if(!app)return;
   app.receive(snapshot());
   previous=allDecks;
   activeSeason=curr;
   request=null;
 }
 function render(){
   const on=page==='simulator'&&curr!==7;
   document.body.classList.toggle('in-arena',on);
   if(frame)frame.hidden=!on;
   if(!on)return;
   if(location.protocol==='file:'){
     root.innerHTML=`<div class="wrap inner-page"><section class="panel sim-file"><h1>전투 시뮬레이터</h1><p>파일을 직접 열면 브라우저에서 전투 엔진을 불러올 수 없습니다. 압축을 푼 폴더의 ‘홈페이지 실행.cmd’를 실행하거나 웹 서버 주소로 접속하세요.</p><button class="primary" data-page="decks">티어덱 보기</button></section></div>`;
     return;
   }
   if(!frame){
     frame=document.createElement('iframe');
     frame.id='battleFrame';
     frame.title='전투 시뮬레이터 편성과 전보';
     frame.src='./sim/index.html?v=e25f773a0e';
     frame.addEventListener('load',()=>{
       ready=!!frame.contentWindow?.StrategyBattle;
       if(!ready){notify('시뮬레이터를 불러오지 못했습니다. 페이지를 새로고침하세요.');return;}
       send();
     });
     root.after(frame);
   }
   if(request||activeSeason!==curr||previous!==allDecks)send();
 }
 function pick(id,side){
   const d=allDecks.find(x=>x.id===id);
   if(!d||!['left','right'].includes(side))return;
   request={side,id,ticket:++sequence};
   if(box.open)box.close();
   navigate('simulator',d.sid);
 }
 function actions(d){
   return `<div class="sim-pick"><strong>${ic('duel',18)} 모의전</strong><button data-sim="left" data-id="${h(d.id)}">아군으로 편성</button><button data-sim="right" data-id="${h(d.id)}">적군으로 편성</button></div>`;
 }
 return {render,pick,actions};
})();
