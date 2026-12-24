'use strict';
window.SheetData=(()=>{
 const source='https://docs.google.com/spreadsheets/d/1y_3I_Sohxp9CkKEErvKIlK3ma7NN6OqkgISXgTv8iU8';
 const specs={
   s1:[241191934,'A1:AC160','시즌 1 편성'],s2:[1162403201,'A1:AD180','풍운재기 편성'],
   s3:[94881447,'A1:AJ200','천하의 패업 편성'],s4:[477689712,'A1:X352','남군의 봉화 편성'],
   s5:[1627112711,'A1:Y205','한실의 융성 티어덱'],s6:[1627112713,'A1:X110','진창지위 편성'],
   daily:[1627112712,'A1:Y320','한실의 융성 일차별 공존덱'],
   start:[1933619849,'A1:Z160','개척 순서'],staff:[1933619850,'A1:K26','진창지위 막료']
 };
 const url=key=>source+'/export?format=csv&gid='+specs[key][0]+'&range='+specs[key][1];
 const link=(key,range='')=>source+'/edit#gid='+specs[key][0]+(range?'&range='+encodeURIComponent(range):'');
 const skills=new Map();
 for(const s of window.SAMGUK.seasons)for(const d of s.decks)for(const m of d.heroes)if(m.skills[0])skills.set(m.name,m.skills[0]);
 // Keep the original 139 IDs, including guide and saved links. Extra occurrences have their own detail.
 const legacy={
   s1:[1,2,3,4,5,1,2,6,7,8,9,2,10,11,12],
   s2:[1,2,3,4,5,6,7,3,8,9,1,10,11,12,13,14,15,2,4,9,6,16,17,4,18,19,2,17,4,18],
   s3:[1,2,3,4,5,6,7,4,8,9,2,7,4,8,10,11,9,12]
 };
 function csv(str){
   if(typeof str!=='string'||!str||str.length>1200000||/^\s*</.test(str))throw Error('CSV가 아닙니다.');
   str=str.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
   let out=[],row=[],buf='',inside=false;
   for(let i=0;i<str.length;i++){
     let ch=str[i];
     if(ch==='"'&&(inside||buf.length===0)){
       if(inside&&str[i+1]==='"'){buf+='"';i++;}else inside=!inside;
     }else if(!inside&&(ch===','||ch==='\n')){
       row.push(buf.trim());buf='';
       if(ch==='\n'){out.push(row);row=[];}
     }else buf+=ch;
     if(buf.length>6000||row.length>64||out.length>1200)throw Error('시트 형식을 확인하세요.');
   }
   if(inside)throw Error('잘린 셀');
   if(row.length||buf){row.push(buf.trim());out.push(row);}
   return out;
 }
 const plain=x=>(x||'').trim().replace(/[ \t]+/g,' ').replace(/^(?:[-—–]|별도 평가 없음)$/,'');
 const display=x=>plain(x).replace(/\/\s*\n/g,' / ').replace(/\s*\n\s*/g,' · ').replace(/\s*\/\s*/g,' / ');
 const person=x=>plain(x).split(/\n|\/| *[—-] *(?:위|오|촉|군웅?) *진영/)[0].trim().replace(/^(?:연의-)/,'').replace(/^천거 /,'장품 ').replace(/\s*\((?:일반|대보비)\)$/,'');
 const col=n=>n>=26?col(Math.floor(n/26)-1)+col(n%26):String.fromCharCode(65+n);
 function hash(text){
   let n=2166136261;
   for(const ch of text)n=Math.imul(n^ch.codePointAt(0),16777619);
   return (n>>>0).toString(36);
 }
 function assignIds(key,list,initial){
   const used=new Set(),fallback=key==='daily'?'day':key;
   if(!initial){
     list.forEach((d,i)=>{
       const number=legacy[key]?.[i]||i+1, id=fallback+'-'+number;
       d.id=used.has(id)?id+'-v'+(i+1):id;
       used.add(d.id);
     });
     return;
   }
   // Reserve exact matches first. A moved or regraded deck retains its own ID.
   const team=d=>d.heroes.map(x=>x.name).sort().join('|');
   for(const make of [
     d=>[d.name,d.group,team(d),d.range].join('~'),
     d=>[d.name,d.group,team(d)].join('~'),
     d=>[d.name,team(d)].join('~'),
     d=>[d.group,team(d)].join('~'),
     d=>[d.name,d.range].join('~')
   ]){
     const next=list.filter(d=>!d.id),prev=initial.decks.filter(d=>!used.has(d.id));
     const index=arr=>{const map=new Map();for(const d of arr){const k=make(d);map.set(k,map.has(k)?null:d);}return map;};
     const a=index(next),b=index(prev);
     for(const [k,d] of a){const old=b.get(k);if(d&&old){d.id=old.id;used.add(d.id);}}
   }
   for(const d of list)if(!d.id){
     const id=fallback+'-new-'+hash([d.group,team(d),d.name].join('~'));
     d.id=used.has(id)?id+'-'+d.range.split(':')[0]:id;used.add(d.id);
   }
 }
 function title(x){
   const lines=x.split('\n').map(plain).filter(Boolean),head=lines.shift();
   const match=head.match(/(?:^|\s)(T\d+(?:\.\d+)?[+-]?)(?=\s|$)/);
   let name=head,flag='';
   if(match){const cut=head.indexOf(match[1]);flag=head.slice(0,cut).trim();name=head.slice(cut+match[1].length).trim();}
   else{
     const prefix=head.match(/^(?:(?:주력 )?\d+부대(?: 우선 추천| 대안 [AB])?|평가 변동|모든 돌파 단계|카운터 덱)(?:\s*·\s*|\s+)/);
     if(prefix){flag=prefix[0].replace(/\s*·?\s*$/,'');name=head.slice(prefix[0].length);}
   }
   return {name:name||head,tier:match?.[1]||'',flag,headline:lines.join('\n')};
 }
 function dailyPlan(rows){
   const notes=[];
   for(let i=0;i<rows.length;i++){
     const name=rows[i][0]||'';
     if(/^9일 후 · \d+안$/.test(name)||name==='친위 2부대'){
       const body=plain(rows[i+1]?.[0]);
       if(body&&body!=='편성명')notes.push({name:name==='친위 2부대'?'16일 후 · '+name:name,body});
     }
   }
   return notes;
 }
 function fromRows(key,rows,initial){
   if(!Object.hasOwn(specs,key)||!Array.isArray(rows))throw Error('알 수 없는 자료');
   if(key==='start'||key==='staff')return window.SheetGuide.parse(key,rows);
   const decks=[],sid=key==='daily'?5:Number(key[1]);
   let phase='',extra='',dailyNote='';
   for(let i=0;i<rows.length;i++){
     const row=rows[i],heading=plain(row[0]);
     if(key==='daily'){
       if(/^13일 (?:이전|이후)/.test(heading)){phase=heading;extra='';dailyNote='';}
       if(heading.startsWith('추가 대안'))extra=' · 대안';
       if(extra&&heading.includes('세부 편성표가 비어'))dailyNote=heading;
     }
     if(!row.includes('편성명'))continue;
     let group='',slot=0;
     for(let c=0;c<row.length;c++){
       if(row[c]!=='편성명')continue;
       const val=(r,j=1)=>plain(rows[i+r]?.[c+j]);
       for(const [r,label] of ['편성명','진형',null,null,'장수명','병종','전법 1','전법 2','스탯','병법','장비 능력치','장비','탈것',null,'평가'].entries()){
         if(label&&val(r,0)!==label)throw Error('열 구조 변경 '+col(c)+(i+r+1));
       }
       if(!val(0)||!val(1)||!['비고','막료'].includes(val(13,0)))throw Error('편성 누락');
       const high=val(-1,0);
       if(key==='daily')group=phase+extra;
       else if(high&&!/^원본|^출처|^http/.test(high)){
         group=high.replace(/^S5\s+/,'').replace(/\s+1 → 2 → 3 → 4 → 5$/,'');slot=0;
       }
       if(!group&&sid===3)group='출전 순서와 대안';
       if(!group&&sid===4)group='주요 편성';
       slot++;
       const d={...title(val(0)),sid,key,range:col(c)+(i+1)+':'+col(c+3)+(i+15),
         group,slot,formation:display(val(1)),heroes:[],note:val(13,0)==='비고'?val(13):'',staff:val(13,0)==='막료'?display(val(13)):'',review:val(14)};
       if(sid===6&&/^(주성|친위) \d+부대$/.test(group))d.name=group+' '+d.name;
       for(let j=1;j<=3;j++){
         const original=val(4,j),name=person(original);
         if(!name||!val(6,j)||!val(7,j)||[4,6,7].some(n=>/^#(?:REF!|N\/A|VALUE!|ERROR!)/.test(val(n,j))))throw Error('편성 미완성 '+d.range);
         const troop=display(val(5,j)),attribute=display(val(10,j)),equipment=display(val(11,j));
         d.heroes.push({name,variant:original===name?'':display(original),troop:({기:'기병',궁:'궁병',방패:'방패병',창:'창병'})[troop]||troop,
            skills:[skills.get(name)||'',display(val(6,j)),display(val(7,j))],
            books:val(9,j).split('\n').map(plain).filter(Boolean),stats:display(val(8,j)),attribute,gear:equipment,mount:display(val(12,j))});
       }
       decks.push(d);
     }
   }
   if(!decks.length||initial&&decks.length<initial.decks.length*.7)throw Error('편성 수 급감');
   assignIds(key,decks,initial);
   const data={decks};
   if(key==='daily'){data.notes=dailyPlan(rows);data.extra=dailyNote||rows.find(r=>r[0]?.includes('세부 편성표가 비어'))?.[0]||'';}
   return data;
 }
 return {specs,url,link,csv,fromRows};
})();
