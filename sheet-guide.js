'use strict';

window.SheetGuide = (() => {
  const kinds = ['전법', '병종', '공통'];
  const labels = {start:'초반 개척 순서', staff:'진창지위 막료'};
  function check(condition, area) {
    if (!condition) throw new Error('시즌 정보 시트를 확인해 주세요. '+area);
  }
  const lines = v => v.split('\n').map(t=>t.trim()).filter(Boolean);
  const empty = v => !v || v==='—' || v==='-';
  function read(rows, cols) {
    check(Array.isArray(rows) && rows.length>4, '자료 없음');
    return rows.map(row=>{
      check(Array.isArray(row), '행 형식');
      return Array.from({length:cols},(_,i)=>{
        const value=String(row[i]??'').trim().replace(/\r\n?/g,'\n');
        check(value.length<5000 && !/^#(REF!|VALUE!|N\/A|DIV\/0!|NAME\?|ERROR!|NUM!|NULL!)/.test(value), '셀 오류');
        return value;
      });
    });
  }

  // A/B/G are independent of the formation tables in K:N.
  function parseStart(rows) {
    const r=read(rows,14);
    check(r[0][0].includes('개척') && r[1][0].includes('주력') && r[1][6].includes('2부대'), '개척 표제');
    const intro=lines(r[0][0]), days=[], teams=[];
    let day;
    for(const row of r.slice(2)){
      const m=row[0].match(/^(\d+)일\s*차$/);
      if(m){
        check(Number(m[1])===days.length+1, '개척 일차');
        day={day:Number(m[1]), main:[], second:[]};
        days.push(day);
      }
      if(!day)continue;
      if(!m && !empty(row[0]))day.main.push(row[0]);
      if(!empty(row[1]))day.main.push(row[1]);
      if(!empty(row[6]))day.second.push(row[6]);
    }
    check(days.length>=4 && days.every(d=>d.main.length && d.second.length),'개척 진행 순서');
    let first=1;
    for(let i=2; i<r.length; i++){
      if(!/^[가-힣]+진$/.test(r[i][10]))continue;
      const heading=r.slice(first,i-1).flatMap(row=>lines(row[10]));
      const heroes=r[i-1].slice(11,14);
      check(heading.length && heroes.every(Boolean),'개척 편성명과 장수 3명');
      const team={title:heading[0], note:heading.slice(1).join('\n'), formation:r[i][10], heroes, rows:[], bonus:''};
      let stat=false, skill=0;
      first=i+1;
      for(let k=i+1;k<r.length;k++){
        const label=r[k][10], values=r[k].slice(11,14);
        if(label==='원정'){team.bonus=values[0];first=k+1;break}
        if(!label && !values.some(Boolean))continue;
        if(label && !['전법','스탯','병법'].includes(label))break;
        if(label==='스탯')stat=true;
        const field=label||'전법';
        team.rows.push([field==='전법'?'전법 '+(++skill):field, ...values]);
        first=k+1;
      }
      check(stat, '편성 스탯');
      teams.push(team);
    }
    check(teams.length>=6,'개척 부대');
    const lead=intro.find(l=>l.startsWith('핵심'))?.replace(/^핵심\s*[:：]\s*/,'')||'주력과 2부대의 일차별 진행 순서를 확인하세요.';
    return {days,teams,lead,credit:intro[1]||'',version:intro[0].match(/Ver\.\s*[0-9.]+/i)?.[0]||''};
  }

  function parseStaff(rows) {
    const r=read(rows,11), fields=r[3];
    check(r[0][0].includes('진창지위') && fields[0]==='막료명' && fields[1]==='분류' &&
      fields[10].includes('장수') && fields.slice(5,10).every((s,i)=>s==='Lv.'+(i+1)),'막료 표제');
    const end=r.findIndex(row=>row[0]==='참고 자료');
    check(end>4 && r[1][1] && r[2][1],'막료 적용 기준');
    const items=[];
    for(const row of r.slice(4,end)){
      if(row.every(v=>!v))continue;
      const [name,cn='']=lines(row[0]), kind=row[1];
      check(name && kinds.includes(kind) && row[2] && row[3] && row[4],'막료 효과');
      const levels=row.slice(5,10);
      while(levels.length && empty(levels.at(-1)))levels.pop();
      check(levels.length>=3 && levels.every(x=>!empty(x)),'막료 레벨');
      // A wrapped measure can be one label, even if the sheet uses two lines.
      const count=lines(levels[0]).length;
      const metrics=lines(row[4]);
      check(levels.every(v=>lines(v).length===count) && (count===1 || count===metrics.length),'막료 수치 항목');
      const values=(count===1?[metrics.join(' ')]:metrics).map((label,index)=>({
        label, levels:levels.map(v=>lines(v)[index])
      }));
      items.push({name,cn,kind,condition:lines(row[2]),effect:row[3],values,decks:lines(row[10])});
    }
    const expected=Number(r[0][1].match(/막료\s*(\d+)종/)?.[1]);
    check(items.length && items.length===expected && new Set(items.map(it=>it.name)).size===items.length,'막료 수량');
    const notes=r.slice(end+1).filter(row=>row[0] && row[1]).map(row=>[row[0],row[1]]);
    return {items,notes,lead:r[1][1],caveat:r[2][1]};
  }
  function parse(key,rows){
    check(key==='start'||key==='staff','알 수 없는 분류');
    return key==='start'?parseStart(rows):parseStaff(rows);
  }

  function links(sid){
    const keys=Number(sid)===6?['start','staff']:[4,5].includes(Number(sid))?['start']:[];
    if(!keys.length)return '';
    return `<nav class="sg-links" aria-label="시즌별 공략">${keys.map(key=>
      `<button type="button" data-page="season/${key}">${ic(key==='start'?'flag':'setup',20)}<strong>${labels[key]}</strong><span>${key==='start'?'일차별 진행과 부대 편성':'효과와 레벨별 수치'}</span>${ic('right',16)}</button>`
    ).join('')}</nav>`;
  }
  const bar=items=>`<div class="sg-tabs" role="group" aria-label="보기 선택">${items.map(([id,title],i)=>
    `<button type="button" data-sg-show="${h(id)}" aria-pressed="${i===0}">${h(title)}</button>`).join('')}</div>`;
  const card=(name,entries)=>`<section class="sg-route"><h2>${name}</h2><ol>${entries.map(t=>
    `<li>${h(t.replace(/가운데 2부대/g,'2부대').replace(/왼쪽 주력/g,'주력'))}</li>`).join('')}</ol></section>`;
  function teamHTML(team){
    const portraits=window.SAMGUK?.portraits||{};
    return `<article class="sg-box"><div class="sg-title"><h2>${h(team.title)}</h2><span>${h(team.formation)}</span></div>
      ${team.note?`<p class="sg-sub">${h(team.note)}</p>`:''}
      <table class="sg-team" aria-label="${h(team.title)}"><thead><tr><th scope="col">장수</th>${team.heroes.map(name=>{
        const src=portraits[name==='축융'?'축융부인':name];
        return `<th scope="col">${src?`<img src="${h(src)}" alt="" loading="lazy">`:''}${h(name)}</th>`;
      }).join('')}</tr></thead><tbody>${team.rows.map(([label,...values])=>
        `<tr><th scope="row">${h(label)}</th>${values.map(v=>`<td>${h(v)||'—'}</td>`).join('')}</tr>`
      ).join('')}</tbody></table>
      ${team.bonus?`<p class="sg-sub">원정　${h(team.bonus)}</p>`:''}</article>`;
  }
  function startHTML(data){
    return bar([...data.days.map(d=>[d.day,d.day+'일 차']),['teams','부대 편성']])+
      data.days.map(({day,main,second},i)=>`<div class="sg-pair" data-sg-group="${day}" ${i?'hidden':''}>
        ${card(day+'일 차 주력',main)}${card(day+'일 차 2부대',second)}</div>`).join('')+
      `<div class="sg-pair" data-sg-group="teams" hidden>${data.teams.map(teamHTML).join('')}</div>
       <p class="sg-credit">${h([data.version,data.credit].filter(Boolean).join(' · '))}</p>`;
  }
  function assigned(name,decks){
    const short=name.split(' · ')[0];
    const slot=/^(주성|친위) \d+$/.test(short);
    const matches=decks.filter(d=>{
      const title=d.group||d.name;
      return slot?title.startsWith(short+'부대'):d.name===short && !/^(주성|친위) \d+부대/.test(title);
    });
    return matches.length===1?`<button data-deck="${h(matches[0].id)}">${h(name)}${ic('right',13)}</button>`:`<span>${h(name)}</span>`;
  }
  function staffHTML(data){
    const decks=window.SAMGUK?.seasons?.find(s=>s.id===6)?.decks||[];
    return `<p class="sg-caveat">${h(data.caveat)}</p>`+
      bar([['all','전체 '+data.items.length],...kinds.map(k=>[k,k+' '+data.items.filter(x=>x.kind===k).length])])+
      `<div class="sg-pair">${data.items.map(item=>`
      <article class="sg-box" data-sg-group="${h(item.kind)}">
        <div class="sg-title"><h2>${h(item.name)} <small lang="zh-Hant">${h(item.cn)}</small></h2><span>${h(item.kind)}</span></div>
        <h3>${h(item.condition.join(' · '))}</h3><p>${h(item.effect)}</p>
        ${item.values.map(v=>`<table class="sg-level"><caption>${h(v.label)}</caption><thead><tr>${v.levels.map((_,i)=>`<th scope="col">Lv.${i+1}</th>`).join('')}</tr></thead><tbody><tr>${v.levels.map(l=>`<td>${h(l)}</td>`).join('')}</tr></tbody></table>`).join('')}
        ${item.decks.length?`<div class="sg-for"><strong>배치</strong>${item.decks.map(name=>assigned(name,decks)).join('')}</div>`:''}
      </article>`).join('')}</div>
      <details class="sg-notes"><summary>막료 운용과 수치 출처</summary>${data.notes.map(([title,body])=>
        `<h3>${h(title)}</h3><p>${h(body)}</p>`).join('')}</details>`;
  }
  function page(key,sid,data){
    const title=key==='start'?labels.start:labels.staff;
    const season=window.SAMGUK?.seasons?.find(s=>s.id===Number(sid));
    return `<article class="wrap sg-page"><button class="sg-back" data-page="season">${ic('back',16)} 시즌 ${h(sid)} ${h(season?.name)} · 시즌 정보</button>
      <header><h1>${title}</h1><p>${h(data.lead)}</p></header>
      ${key==='start'?startHTML(data):staffHTML(data)}
      <nav class="sg-end"><button data-page="season">${ic('back',16)}시즌 정보</button><button data-page="decks">티어덱 보기${ic('right',16)}</button></nav></article>`;
  }
  if(typeof document!=='undefined')document.addEventListener?.('click',event=>{
    const el=event.target.closest('.sg-tabs button[data-sg-show]');
    if(!el)return;
    const page=el.closest('.sg-page'), key=el.dataset.sgShow;
    const reading=page.querySelector('header').getBoundingClientRect().bottom<60;
    page.querySelectorAll('[data-sg-show]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
    page.querySelectorAll('[data-sg-group]').forEach(b=>{b.hidden=key!=='all' && key!==b.dataset.sgGroup});
    if(reading)el.parentElement.scrollIntoView({block:'start'});
  });
  return {parse,page,links};
})();
