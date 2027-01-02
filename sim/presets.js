'use strict';
// Translate SheetData's display strings to the simulator's API model. Keep pristine
// references so a second sheet refresh never uses the previous conversion as input.
window.SitePresets=(()=>{
 // The engine and saved presets use the original identifiers. Scope this
 // translation to tactic fields. The heavy shield trait has a homonym.
 const skillNames=Object.freeze({
    "귀연부동": "부동의 태세",
    "예려합도": "현명한 지혜",
    "은위병행": "은혜와 위엄",
    "미우주무": "사전 준비",
    "유적심입": "깊숙이 유인",
    "풍조화세": "화력 지원",
    "진목횡모": "창끝의 빛",
    "천기중성": "철옹성",
    "시용극적": "적진 관통",
    "주흉전역": "역적 척결",
    "구수어상": "맹수 돌격",
    "결언경도": "거센 파도",
    "신사독행": "신중한 행동"
 });
 const legacy=new RegExp(Object.keys(skillNames).join('|'),'gu');
 const official=new RegExp(Object.values(skillNames).map(s=>s.replace(/ /g,'\\s*')).join('|'),'gu');
 const keys=new Map(Object.entries(skillNames).map(([key,label])=>[label.replace(/\s/g,''),key]));
 const skillLabel=text=>typeof text==='string'?text.replace(legacy,key=>skillNames[key]):text;
 const skillKey=text=>typeof text==='string'?text.replace(official,label=>keys.get(label.replace(/\s/g,''))):text;
 function displayDeck(deck){
   // Do not write through to a Sheets cache or a Firestore edit.
   const heroes=deck.heroes.map(hero=>({...hero,skills:hero.skills.map(skillLabel)}));
   return {...deck,heroes};
 }
 const originals=new WeakMap();
 const clean=v=>String(v??'').replace(/[<>&"'`\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim().slice(0,240);
 const first=v=>String(v||'').split(/\s*(?:\/|→| · )\s*/)[0].trim();
 const displaySkill=v=>clean(v).replace(' · / ',' / ').replace(/ · \(대안 (.+)\)/,' / $1');
 const copy=x=>JSON.parse(JSON.stringify(x));
 const aliases=new Map(Object.entries({'위무 출정':'위의 출정','경(鏡)·용의주도':'반·용의주도','칠진칠종':'칠진칠출','황심의 가호':'황실의 가호'}));
 const baseSkill=sk=>sk.replace(/^영\(影\)·|^반·(?=결사의 다짐|요새 함락)/,'');
 const books=new Map(Object.entries({
   인의:'인의론',신정:'신정후도명',출사:'출사표',상사:'상사문부',국색:'상사문부',
   상권:'맹덕신서',하권:'맹덕신서',맹덕신서상권:'맹덕신서',맹덕신서하권:'맹덕신서',
   동관:'동관한기',한기:'동관한기',공근:'공근신',위섭:'위협',제하:'제하론',무녀:'무녀전',
   풍속:'풍속통의',치국:'치국론',치국논:'치국론',탑상:'탑상책',한녀:'한녀전',속무:'속오',
   한장지략:'한장의 모략',촉무:'촉무흥략',구정:'구정단경',화예:'화예절인',남경:'보남경서',
   풍화:'절의풍화',절의:'절의풍화',관씨:'관씨가서',융중:'융중대',황건:'황건통의',무의:'무의고권'
 }));
 const special=new Map(Object.entries({
   주유:'화계',채문희:'호가십팔박',장비:'신정후도명',순욱:'복한',학소:'묵적천공',
   SP제갈량:'팔진','군 손견':'토역전서',황보숭:'한장의 모략',진궁:'논무',사마의:'대략',
   왕쌍:'유성추보',위연:'삭혈',육항:'간벌진소',제갈근:'명철',SP주유:'세련',조비:'천자',
   마등:'철기웅도',전풍:'권략',오국태:'자훈',악진:'동등',감부인:'한녀전',태사자:'축력',장녕:'황건통의'
 }));
 function allocation(text,unit,attrs,notes){
   const t=text.replaceAll('속도','선공');
   const main=t.match(/(?:전부 |나머지 )(무력|지력|통솔|선공)/)?.[1] ||
     t.match(/^(무력|지력|통솔|선공)(?:$| · | \/ )/)?.[1] ||
     Object.keys(unit.속성배분||{}).at(-1) || attrs[0];
   if(!t||t==='원문 미기재')notes.add('미기재 스탯은 기본값으로 배분했습니다.');
   if(!main)return;
   const bonus=t.match(/선공 \+(\d+)/);
   if(/최저|최고|위|보다|확보|추가|적정|선공 \d|~/.test(t))notes.add('스탯 순위와 목표치는 직접 조정하세요.');
   if(t.includes('절반'))return {선공:25,[t.includes('무력')?'무력':'지력']:25};
   if(bonus&&main!=='선공'){
     const speed=Math.min(50,Number(bonus[1]));
     return {선공:speed,[main]:50-speed};
   }
   return {[main]:50};
 }
 function convert(meta,d,base,catalog,notes){
   const season='시즌 '+d.sid,access=meta.season_access[season];
   if(!access||d.heroes?.length!==3||!Object.hasOwn(meta.formations,d.formation)){
     notes.add('진형이나 편성 정보를 확인하세요.');return;
   }
   const missing=d.heroes.filter(h=>!access.heroes.includes(h.name));
   if(missing.length){notes.add('시즌에서 지원하지 않는 장수 '+missing.map(x=>clean(x.name)).join(', '));return;}
   if(new Set(d.heroes.map(h=>h.name)).size!==3){notes.add('장수 중복을 확인하세요.');return;}
   const out={시즌:season,진형:d.formation,공급:base?.공급||0,옵션:copy(base?.옵션||{})};
   delete out.옵션.진영전환;
   let mirrors=0,shadows=0;
   const predicted=new Set(),refBooks=new Set(),absent=new Set();
   out.장수=d.heroes.map(h=>{
     const name=h.name,g=meta.generals[name],old=base?.장수.find(u=>u.이름===name);
     const unit=old?copy(old):{이름:name,레벨:50,병력:10000,돌파:0};
     const faction=h.variant?.match(/[-—]\s*(위|오|촉|군)(?:웅)? 진영 전환/);
     if(faction)(out.옵션.진영전환??={})[name]=faction[1];
     if(h.variant?.includes('장품형 사용 가능'))notes.add('장수 장비는 일반형을 적용했습니다.');
     if(h.variant?.startsWith('연의-'))notes.add(name+'은 일반형으로 계산합니다.');
     if(h.variant?.includes(' / '))notes.add('장수는 첫 번째 추천을 적용했습니다.');
     if(catalog.skills.get(g.unique_skill)?.predicted)predicted.add(g.unique_skill);
     if(h.skills[0]&&h.skills[0]!==g.unique_skill)notes.add(name+' 고유 전법은 '+g.unique_skill+' 적용');
     const levels=[10,10,10],equipped=new Set([g.unique_skill]);
     unit.전법=[g.unique_skill,...[1,2].map(i=>{
       const text=h.skills[i]||'';
       let sk=first(text).replace(/^경쟁이 높은 서버:\s*/,'').replace(/ 우선$/,'');
       const level=sk.match(/^(\d+)레벨\s+/);
       if(level)sk=sk.slice(level[0].length);
       sk=aliases.get(sk)||sk;
       if(d.sid===4&&sk==='용의주도'&&['축융부인','위연'].includes(name))sk='반·용의주도';
       if(!access.skills.includes(sk)||equipped.has(baseSkill(sk))||sk.startsWith('반·')&&++mirrors>1||
          sk.startsWith('영(影)·')&&++shadows>(access.shadow??Infinity)){
         notes.add(name+' 전법 '+i+' 미적용 ('+clean(text)+')');return '';
       }
       equipped.add(baseSkill(sk));
       if(level?.[1]==='1'&&sk==='재해 이용')levels[i]=1;
       else if(level&&level[1]!=='10')notes.add(sk+'은 10레벨로 계산합니다.');
       if(text.includes('9일차'))notes.add('9일차 개방 전법 '+sk);
       if(/대안|→|\/|일반 환경/.test(text))notes.add('전법은 첫 번째 추천을 적용했습니다.');
       if(catalog.skills.get(sk)?.predicted)predicted.add(sk);
       else if(!catalog.skills.get(sk)?.implemented)notes.add('미구현 전법 '+sk);
       return sk;
     })];
     unit.전법레벨=levels;
     if(name.startsWith('장품 ')){
       unit.병법=copy(catalog.fixed.get(name)||[]);
     }else{
       unit.병법=h.books.slice(0,3).map((line,j)=>{
         let b=first(line).replace(/^(?:금서·|금\.)/,'').replaceAll('*','');
         if(b==='금서')b=special.get(name);
         else if(b==='철기')b=name==='마등'?'철기웅도':'철기령';
         else b=books.get(b)||b;
         if(!catalog.books.has(b)||access.locked_books?.includes(b)){
           notes.add(name+' 병법 확인 필요');
           return /^화본 병법|^고정 병법|^장서각|^옵션은/.test(line)?old?.병법[j]||'':'';
         }
         if(!catalog.books.get(b).implemented)refBooks.add(b);
         const edition=b==='맹덕신서'&&line.match(/(상권|하권)$/)?.[1];
         return '<'+b+'>'+(edition||'선본');
       });
     }
     let {stats,gear,mount}=h;
     if(/^전부 (지력|무력|통솔|속도)$/.test(mount)){
       [stats,gear,mount]=[mount,stats,gear];notes.add('스탯과 장비는 셀 내용을 기준으로 재배치했습니다.');
     }
     const attrs=[...new Set(first(h.attribute).match(/무력|지력|통솔|선공/g))].slice(0,2);
     unit.스탯메모=clean(stats);
     unit.속성배분=allocation(unit.스탯메모,unit,attrs,notes);
     if(attrs.length)for(const [key,n] of [['장비',9],['탈것',7]])unit[key]=Object.fromEntries(attrs.map(a=>[a,n]));
     const specials=['',''],effects=['',''];
     [gear,mount].forEach((value,i)=>{
       const category=i?'탈것':'장비';
       if(!value||value.startsWith('제갈량에게'))return;
       for(const part of value.split(' · ')){
         const x=first(part);
         if(catalog.equip[category+'_특기'].has(x))specials[i]=x;
         else if(catalog.equip[category+'_이펙트'].has(x))effects[i]=x;
         else if(x!=='필수는 아님')absent.add(clean(x));
       }
     });
     unit.장비특기=specials;unit.장비이펙트=effects;
     const troop=h.troop?.match(/^(기병|창병|궁병|방패병)(?: \(전환\))?$/)?.[1];
     if(d.sid===6){
       unit.병종=troop||g.troop;
       unit.병종전환=unit.병종!==g.troop||h.troop?.includes('전환');
     }
     if(h.troop&&(!troop||d.sid!==6&&troop!==g.troop))notes.add('병종은 장수의 기본 병종을 적용했습니다.');
     return unit;
   });
   if(d.sid===6){
     const [card,holder]=(d.staff||'').split(' · ');
     const info=Object.hasOwn(meta.staff_catalog.cards,card)&&meta.staff_catalog.cards[card];
     const subject=out.장수.find(x=>x.이름===holder);
     if(info&&(subject||holder==='장수 무관'&&info.group==='공통')){
       out.막료=[card,holder];
       const missingSkill=info.skill&&!subject?.전법.some(sk=>baseSkill(sk)===info.skill);
       out.막료적용=missingSkill?0:1;
       if(missingSkill)notes.add(card+' 미적용 ('+holder+'의 '+info.skill+' 필요)');
       if(info.troop&&out.장수.some(u=>u!==subject&&u.병종!==info.troop))notes.add(card+'은 병종 전환만 적용됩니다.');
     }else notes.add('막료 미적용');
     out.시트={등급:clean(d.group),원본범위:clean(d.range),평가:clean(d.review),추천:d.heroes.map(h=>({
       g:h.name,troop:clean(h.troop),s1:displaySkill(h.skills[1]),s2:displaySkill(h.skills[2]),stat:clean(h.stats),
       book:h.books.map(clean).join('\n'),eq:clean(h.attribute),e:clean(h.gear),h:clean(h.mount)
     }))};
   }
   if(absent.size)notes.add('장비·탈것 미적용 옵션 '+[...absent].join(', '));
   if(predicted.size)notes.add('예측 전법 '+[...predicted].join(', '));
   if(refBooks.size)notes.add('참고용 병법 '+[...refBooks].join(', '));
   return out;
 }
 function install(meta,decks){
   if(!originals.has(meta))originals.set(meta,{seasons:meta.seasons,sets:meta.season_presets});
   const orig=originals.get(meta),seasons=[],sets={},index=Object.create(null);
   const fixed=new Map();
   for(const set of Object.values(orig.sets))for(const row of Object.values(set))for(const u of row.장수)
     if(u.이름.startsWith('장품 '))fixed.set(u.이름,u.병법);
   const catalog={fixed,skills:new Map(meta.skills.map(x=>[x.name,x])),books:new Map(meta.bingbeops.map(x=>[x.name,x])),
     equip:Object.fromEntries(Object.entries(meta.equip_options).map(([k,v])=>[k,new Set(v.map(x=>x.name))]))};
   for(const label of orig.seasons){
     const sid=Number(label.match(/^시즌 (\d+)/)?.[1]),rows=decks.filter(d=>d.sid===sid);
     if(label.includes('검증')){seasons.push(label);sets[label]=orig.sets[label];continue;}
     const templates=Object.values(orig.sets[label]),next=Object.create(null);
     for(const d of rows){
       const number=d.id.match(/^s\d+-(\d+)(?:-v\d+)?$/)?.[1];
       const unitData={...d,heroes:d.heroes.map(hero=>({...hero,skills:hero.skills.map(skillKey)}))};
       const notes=new Set(),preset=convert(meta,unitData,templates[number-1],catalog,notes);
       const title=clean([d.key==='daily'?'공존 · '+d.group+' · ':'',d.flag,d.tier,d.name].filter(Boolean).join(' '))||'편성 '+clean(d.range);
       let key=title,n=1;
       while(Object.hasOwn(next,key))key=title+' ('+(++n)+')';
       if(preset)next[key]=preset;
       index[d.id]={season:'',key:preset?key:'',title:key,note:[...notes].map(skillLabel).join(' · ')};
     }
     const size=Object.keys(next).length,season=label.replace(/\d+덱\)$/,size+'덱)');
     // A season with no published decks still supports manual composition.
     if(!size){
       const name='시즌 '+sid;
       next['직접 편성']={시즌:name,진형:Object.keys(meta.formations)[0],
         장수:meta.season_access[name].heroes.slice(0,3).map(이름=>({이름,레벨:50,병력:10000,돌파:0}))};
     }
     seasons.push(season);sets[season]=next;
     for(const d of rows)index[d.id].season=season;
   }
   meta.seasons=seasons;meta.season_presets=sets;
   return index;
 }
 return {install,skillNames,skillLabel,skillKey,displayDeck};
})();
