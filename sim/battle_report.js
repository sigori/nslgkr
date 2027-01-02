/* 한 경기의 원본 순서와 슬롯 키를 유지한다. 텍스트는 표시용이며 집계에는 쓰지 않는다. */
function showBattleReport(host, report, runs, portraits = {}, gameNo = 1) {
  const html = value => String(value ?? "").replace(/[&<>"']/g, ch =>
    ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[ch]));
  const number = n => Number(n).toLocaleString("ko-KR", {maximumFractionDigits:2});
  const {units, turns} = report;
  const ids = Object.keys(units);
  const sideName = side => side === "왼쪽" ? "아군" : "적군";
  const tone = side => side === "왼쪽" ? "ally" : side === "오른쪽" ? "enemy" : "wide";
  const bySide = ["왼쪽", "오른쪽"].map(side => [side, ids.filter(id => units[id].side === side)]);
  const end = turns[turns.length - 1];
  const label = turn => turn ? turn + "턴" : "포진";
  const nameOf = id => sideName(units[id].side) + "·" + units[id].name;
  const button = (action, label, opts="") => `<button type="button" data-act="${action}" ${opts}>${label}</button>`;
  const result = report.winner ? sideName(report.winner)+" 승리" : "무승부";
  const context = `${number(runs)}회 중 ${number(gameNo)}번째 경기 · 시드 ${report.seed} · ${label(end.turn)} · ${result}`;
  const timeline = turns.flatMap(t => t.sections.flatMap(g => g.events.map(e => ({t,g,e}))));
  const bySeq = new Map(timeline.map(item => [item.e.seq, item]));
  // 같은 타격으로 이어진 피격 반응·분담·후속 타격을 원본 번호로 묶는다.
  const roots = new Map(), family = new Map();
  for (const {e} of timeline) {
    const root = e.parent ? roots.get(e.parent) : (e.kind==="attack" ? e.seq : null);
    if (!root) continue;
    roots.set(e.seq, root);
    family.set(root, (family.get(root)||0)+1);
  }
  let back = null;
  const isChoseon = e => e.kind==="cast" && e.skill==="초선차전";
  const isGuard = e => !!e.guard || e.kind==="guard" || /금성의 철벽|연의·경무장|철옹성|병령/.test(e.skill || "");
  const choseon = timeline.filter(x => isChoseon(x.e));
  const bonus = choseon.filter(x => x.e.branch==="융중대").length;
  const filters = {
    all:["모든 기록", () => true],
    skill:["시전·발동", e => ["setup","prepare","cast","trigger"].includes(e.kind) || (e.kind==="guard" && e.skill==="금성의 철벽")],
    failed:["실패·행동 불가", e => ["blocked","fail"].includes(e.kind)],
    damage:["타격·손실", e => ["attack","damage","critical","dodge","defeat"].includes(e.kind)],
    heal:["회복", e => e.kind==="heal"],
    status:["상태·해제", e => ["opening","effect","release"].includes(e.kind)],
    defense:["방어 전법", isGuard],
    choseon:["초선차전·융중대",isChoseon]
  };
  const state = {turn:"all", unit:"", kind:"all", q:"", compact:false, expanded:false, page:"info", trace:0};
  let showing=[], copiedTimer, renderId=0;
  host.innerHTML=`
    <div class="br-headline">
      <span class="br-result br-${tone(report.winner)}">${html(result)}</span>
      <span>${number(runs)}회 중 <b>${number(gameNo)}번째 경기</b> · 시드 ${html(report.seed)} · ${label(end.turn)} 종료</span>
      <div class="br-export">
        ${button("copy","전체 로그 복사",'id="copyLogBtn"')}
        ${button("filtered","선택 로그 복사")}
        ${button("save","TXT 저장")}
        ${button("json","JSON 저장")}
      </div>
      <span class="br-feedback" role="status"></span>
    </div>
    <div class="br-block">
      <div class="br-arena"></div>
      <div class="br-status"></div>
      <div class="br-nav">
        <div class="br-modes" role="group" aria-label="전보 보기">
          ${button("info","전황 정보",'aria-pressed="true"')}
          ${button("stats","한 경기 통계",'aria-pressed="false"')}
          ${button("chart","병력 변화",'aria-pressed="false"')}
        </div>
        <div class="br-actions">
          ${button("compact","한 열로 보기",'aria-pressed="false"')}
          ${button("expand","모두 접기")}
          ${button("detail","계산 내역 펼치기",'aria-pressed="false"')}
        </div>
      </div>
      <div class="br-tools">
        <select class="br-kind" aria-label="기록 종류">${Object.entries(filters).map(([id,[text]]) =>
          `<option value="${id}">${text}</option>`).join("")}</select>
        <input class="br-query" type="search" aria-label="전법·효과 검색" placeholder="장수·전법·효과 검색" autocomplete="off">
        ${button("reset","필터 초기화")}
        <div class="br-shortcuts">
          ${timeline.some(x=>isGuard(x.e)) ? button("defense","방어 전법",'data-turn="defense" aria-pressed="false"') : ""}
          ${choseon.length ? button("choseon",`초선차전 ${choseon.length}회 · 융중대 ${bonus}회 포함`,'data-turn="choseon" aria-pressed="false"') : ""}
        </div>
        <strong class="br-count" aria-live="polite"></strong>
      </div>
      <div class="br-follow" hidden>
        ${button("back","← 이전 기록")} <span></span>
      </div>
      <div class="br-content">
        <nav id="logTabs" class="br-tabs" aria-label="턴 선택">
          ${["all",...turns.map(t=>String(t.turn))].map(v=>button("turn",v==="all"?"전체":label(Number(v)),`data-turn="${v}" class="br-tab"`)).join("")}
        </nav>
        <div class="br-scroll" id="sampleLog" role="region" tabindex="0" aria-label="선택 경기 전황 기록"></div>
      </div>
    </div>
    <div class="br-foot">
      <span>장수를 누르면 해당 장수가 주거나 받은 효과와 그 시점의 능력치를 볼 수 있습니다.</span>
      <span>‘추정’은 도감 기반 예측 전법입니다. 수치는 이 경기에서 엔진이 계산한 값입니다.</span>
    </div>`;
  const $ = selector => host.querySelector(selector);
  const $$ = selector => host.querySelectorAll(selector);
  const area=$(".br-scroll"), picker=$(".br-kind"), query=$(".br-query");
  const selectedTurn = () => state.turn==="all" ? end : turns.find(x=>String(x.turn)===state.turn);
  const previousTurn = () => state.turn==="all" || !selectedTurn().turn ? null :
      turns.find(x=>x.turn===selectedTurn().turn-1);
  const settled = () => state.turn==="all" && report.casualties;
  const refText = () => settled() ? "전투 종료 후 정산" : state.turn==="all" ? "전투 종료" :
      state.turn==="0" ? "포진 완료" : label(selectedTurn().turn)+" 종료"+(selectedTurn()===end ? " (정산 전)" : "");
  const matchesTurn = t => state.turn==="all" || String(t.turn)===state.turn;
  const rowSide = (g,e) => e.side || units[e.src]?.side || units[e.dst]?.side || g.side;
  const keysMatch = e => !state.unit || state.unit===e.src || state.unit===e.dst || state.unit===e.owner;
  const fmt = (text) => html(text)
    .replace(/\[(아군|적군)·([^\]]+)\]/g, (_,team,n) => `<span class="br-${team==="아군"?"ally":"enemy"}">[${team}·${n}]</span>`)
    .replace(/【([^】]+)】/g,'<b class="br-name">【$1】</b>')
    .replace(/([+\-]?\d[\d,]*(?:\.\d+)?%)/g,'<span class="br-num">$1</span>')
    .replace(/병력 ([\d,]+) (손실|회복)/g,(_,n,k)=>`병력 <strong class="br-${k==="회복"?"gain":"loss"}">${n} ${k}</strong>`);
  // 화면, 검색과 텍스트 저장에는 같은 이름을 사용한다. 원본 JSON은 유지한다.
  function bookText(e,rich=false) {
    const marker="【병법】 ";
    const hero=units[e.src]?.name;
    const exclusive=raw=>!!hero && typeof isHeroBook==="function" && isHeroBook(hero,raw);
    const at=e.skill==="병법" ? e.text.indexOf(marker) : -1;
    if (at<0) {
      if (!rich) return e.text;
      const tag=e.skill?.startsWith("병법-") && e.skill.split("-")[1];
      const text=fmt(e.text);
      return tag && exclusive(tag) ? text.replace('class="br-name"','class="br-name br-exclusive"') : text;
    }
    const cut=at+marker.length;
    const head=e.text.slice(0,cut);
    const list=e.text.slice(cut).split(" · ").map(raw=>{
      const text=typeof bookLabel==="function" ? bookLabel(raw) :
        raw.replace(/^<([^>]+)>/,"$1 ").replace(/(선본|null)$/,"").trim();
      if (!rich) return text;
      return exclusive(raw) ? `<b class="br-exclusive" title="${html(hero)} 전용 병법">${html(text)}</b>` : html(text);
    });
    return (rich ? fmt(head) : head)+list.join(" · ");
  }
  function renderTeams() {
    const after = selectedTurn().after;
    $(".br-arena").innerHTML = bySide.map(([side,group])=>{
      const sum=group.reduce((s,id)=>s+after[id].troops,0);
      const cap=group.reduce((s,id)=>s+units[id].initial,0);
      return `<section class="br-team br-${tone(side)}">
        <header><strong>${sideName(side)}</strong><span>${refText()}</span><b>${number(sum)} <small>/ ${number(cap)}</small></b></header>
        <div class="br-heroes">${group.map(id=>{
          const u=units[id], remaining=after[id].troops;
          const fraction=u.initial?Math.min(100,100*remaining/u.initial):0;
          const portrait=portraits[id] ? `<img alt="" src="${html(portraits[id])}">` : "";
          return button("hero",`${portrait}<span><b>${html(u.name)}</b><small>${html(u.row)} · ${number(remaining)}</small>
            <i><i style="width:${fraction}%"></i></i></span>`,`class="br-hero" data-id="${html(id)}" aria-pressed="${state.unit===id}" aria-label="${html(nameOf(id))} 병력 ${remaining} · 해당 장수 기록과 능력치 보기"`);
        }).join("")}</div>
      </section>`;
    }).join("");
    const info=$(".br-status");
    info.hidden=!state.unit;
    if (!state.unit) {info.replaceChildren(); return;}
    const id=state.unit, u=units[id], z=after[id];
    const counts=settled() ? report.casualties.units[id] : z;
    const stats=Object.entries(z.stats);
    const kv=([k,v])=>`<span>${html(k)} <b>${number(v)}${["무력","통솔","지력","선공"].includes(k)?"":"%"}</b></span>`;
    const effects=z.effects.map(([k,n,d,src])=>`${html(k)} ${n}중첩 (${html(d)}${src && src!==id?" · "+html(nameOf(src)):""})`);
    info.innerHTML=`<div class="br-overview"><b class="br-${tone(u.side)}">${html(nameOf(id))}</b>
      <span>${refText()} · ${html(u.faction)} ${html(u.troop)} · ${u.grade}돌파</span>
      <span>부상 ${number(counts.wounded)} · 사망 ${number(counts.dead)}</span>
      <span>방어 ${z.guard} · 축력 ${z.charge}</span>
      ${stats.slice(0,4).map(kv).join("")} ${button("unitReset","선택 해제")}</div>
      <details><summary>보정 수치와 보유 효과 ${effects.length}개</summary>
      <div class="br-more">${stats.slice(4).map(kv).join("")}</div>
      <p>${effects.join(" · ") || "보유 효과 없음"}</p></details>`;
  }

  function line(g,e) {
    const where=tone(rowSide(g,e));
    const parent=e.parent && bySeq.get(e.parent);
    let extra=e.detail ? html(e.detail) : "";
    if (parent) {
      extra+=button("parent","원인 타격 #"+e.parent,`data-seq="${e.parent}" class="br-cause"`);
    }
    const root = roots.get(e.seq);
    if (root && !state.trace && family.get(root)>1 && ["attack","damage","cast","trigger","guard"].includes(e.kind)) {
      extra+=button("chain","연쇄 "+number(family.get(root))+"건 보기",`data-seq="${e.seq}" class="br-cause"`);
    }
    const seq=`<span class="br-serial">${String(e.seq).padStart(3,"0")}</span>`;
    const estimated=e.estimated && ["setup","trigger","cast","attack","prepare"].includes(e.kind) ?
       '<small class="br-est" title="도감 기반 예측 전법">추정</small>' : "";
    const content=`${seq}<span class="br-copy">${bookText(e,true)}${estimated}</span>`;
    const attrs=`class="br-line lane-${where} k-${html(e.kind)}" data-row="${e.seq}"`;
    if (extra) return `<details ${attrs} ${state.expanded?"open":""}><summary>${content}</summary><div class="br-math">${extra}</div></details>`;
    return `<div ${attrs}>${content}</div>`;
  }
  function filtered() {
    if (state.trace) return timeline.filter(({e})=>roots.get(e.seq)===state.trace);
    const text=SitePresets.skillLabel(state.q).toLowerCase().replace(/\s/g,"");
    return timeline.filter(({t,e})=>matchesTurn(t) && keysMatch(e) && filters[state.kind][1](e) &&
      (!text || (bookText(e)+" "+(e.detail||"")).toLowerCase().replace(/\s/g,"").includes(text)));
  }
  function renderInfo() {
    showing=filtered();
    const byGroup=new Map(), counts=new Map();
    for (const {g,e,t} of showing) {
      if (!byGroup.has(g)) byGroup.set(g,[]);
      byGroup.get(g).push(e);
      counts.set(t,(counts.get(t)||0)+1);
    }
    $(".br-count").textContent=`${number(showing.length)} / ${number(report.count)}건`;
    if (!showing.length) {
      area.innerHTML=`<div class="br-empty">해당 조건의 기록이 없습니다. ${button("reset","필터 초기화")}</div>`;
      return;
    }
    area.innerHTML=turns.filter(t=>counts.has(t)).map(t=>`
      <section class="br-period" data-period="${t.turn}">
        <h3>${label(t.turn)} <small>${number(counts.get(t))}건</small></h3>
        ${t.sections.filter(g=>byGroup.has(g)).map(g=>{
          const list=byGroup.get(g);
          const who=g.side && g.actor ? sideName(g.side)+" · " : "";
          return `<details class="br-group" open>
            <summary class="lane-${tone(g.side)}"><span>${html(who+g.title)}</span> <small>${list.length}</small></summary>
            ${list.map(e=>line(g,e)).join("")}
          </details>`;
        }).join("")}
      </section>`).join("");
  }
  function settlementTable() {
    const c=settled();
    if (!c) return "";
    const cols=["dead_during","wounded_before","converted","dead","wounded"];
    const row=(name,item,cls="")=>`<tr class="${cls}"><th scope="row">${html(name)}</th>${cols.map(k=>
      `<td class="${k==="dead"?"br-leftover":""}">${number(item[k])}</td>`).join("")}</tr>`;
    return `<h3>전투 종료 후 정산 · ${html(c.label)}</h3>
      <p>타격마다 실제 피해의 ${c.during_pct}%가 사망합니다. 남은 부상병의 ${c.after_pct}%가 종료 시 추가로 사망합니다. 최종 사망 수가 결과창의 손실입니다.</p>
      <div class="br-table-wrap"><table class="br-settlement">
      <thead><tr>${["장수","전투 중 사망","정산 전 부상","추가 사망","최종 사망","최종 부상"].map(t=>`<th scope="col">${t}</th>`).join("")}</tr></thead>
      ${bySide.map(([side,team])=>`<tbody class="br-${tone(side)}">
        ${row(sideName(side)+" 합계",c.sides[side],"br-side-row")}
        ${team.map(id=>row(units[id].name,c.units[id])).join("")}</tbody>`).join("")}
      </table></div>`;
  }
  function renderStats() {
    const prior=previousTurn()?.after;
    const group=timeline.filter(x=>matchesTurn(x.t));
    const section=bySide.map(([side,team])=>{
      const body=team.map(id=>{
        const s=selectedTurn().after[id];
        const counts=settled() ? report.casualties.units[id] : s;
        const before=prior?prior[id].troops:units[id].initial;
        const relevant=group.filter(({e})=>e.src===id || e.dst===id);
        const sum=(kind, sideKey, test=()=>true) => relevant.reduce((n,{e})=>
          n+(e.kind===kind && e[sideKey]===id && test(e)?e.amount:0),0);
        const lost=sum("damage","dst");
        const recover=sum("heal","dst");
        const dealt=sum("damage","src",e=>units[e.dst].side!==side);
        const heal=sum("heal","src");
        const rows=[before,dealt,lost,heal,recover,counts.wounded,counts.dead,s.troops];
        return `<tr><th scope="row">${button("inspect",html(units[id].name),`data-id="${html(id)}"`)}</th>${rows.map((v,n)=>`<td class="${["","","br-loss","br-gain","br-gain","","","br-leftover"][n]}">${number(v)}</td>`).join("")}</tr>`;
      }).join("");
      return `<tbody class="br-${tone(side)}"><tr><th class="br-side-row" colspan="9">${sideName(side)}</th></tr>${body}</tbody>`;
    }).join("");
    area.innerHTML=`<div class="br-readout"><h3>${state.turn==="all"?"선택 경기 전체":label(selectedTurn().turn)} · 장수별 병력</h3>
      <p>받은 피해는 치유 전 누적 피해입니다. 부상·사망은 ${refText()} 기준입니다.</p>
      <div class="br-table-wrap"><table><thead><tr>${["장수","시작","준 피해","받은 피해","준 치유","받은 치유","부상","사망","잔여"].map(t=>`<th scope="col">${t}</th>`).join("")}</tr></thead>${section}</table></div>
      <p>시작 병력 − 받은 피해 + 받은 치유 = 잔여 병력. 합동 타격은 실제 타격자 기준이며 전법 보유자 기준의 평균 통계와 다를 수 있습니다.</p>
      ${settlementTable()}
      <h3>전법별 시전·타격·치유</h3>
      <p>시전은 전법 통계에서 집계한 횟수입니다. 타격은 실제로 적 병력이 감소한 횟수입니다. 별도로 세지 않은 시전은 ‘—’로 표시합니다.</p>
      <div class="br-skills">${ids.map(id=>{
        const totals = new Map();
        for (const t of turns.filter(matchesTurn)) {
          for (const [name,count] of Object.entries(t.casts?.[id]||{})) {
            if (!totals.has(name)) totals.set(name,{hits:0,damage:0,heal:0});
            const total=totals.get(name);
            total.casts=(total.casts||0)+count;
          }
        }
        for (const {e} of group) {
          if (e.src!==id || !["damage","heal","attack"].includes(e.kind)) continue;
          const key=e.skill;
          if (!totals.has(key)) totals.set(key,{hits:0,damage:0,heal:0});
          const rec=totals.get(key);
          if (e.kind==="heal") rec.heal+=e.amount;
          if (e.kind==="damage" && units[e.dst].side!==units[id].side) {
            rec.damage+=e.amount;
            if(e.amount>0) rec.hits++;
          }
        }
        return `<section><b class="br-${tone(units[id].side)}">${html(nameOf(id))}</b>
          ${Array.from(totals,([sk,v])=>`<div>${button("skill",html(sk),`data-id="${html(id)}" data-name="${html(sk)}"`)}<span>${v.casts?number(v.casts)+"회":"—"} · ${v.hits}타 · ${number(v.damage)} 피해${v.heal?` · <em>${number(v.heal)} 회복</em>`:""}</span></div>`).join("")||"<p>기록 없음</p>"}</section>`;
      }).join("")}</div></div>`;
  }
  function renderChart() {
    const total=(t,team)=>team.reduce((s,id)=>s+t.after[id].troops,0);
    const cap=Math.max(1,...bySide.map(([,team])=>total(turns[0],team)));
    const peak=turns.slice(1).map((t,i)=>({t,drop: bySide.reduce((n,[,team])=>n+total(turns[i],team)-total(t,team),0)}))
      .sort((a,b)=>b.drop-a.drop)[0];
    area.innerHTML=`<div class="br-readout"><h3>턴별 잔여 병력</h3>
      <p>턴을 선택하면 그 턴의 전황 정보로 이동합니다. 각 막대는 같은 병력 기준으로 표시됩니다.</p>
      <div class="br-chart">
      ${turns.map(t=>`<div class="br-chart-row">${button("openTurn",label(t.turn),`data-turn="${t.turn}"`)}
        ${bySide.map(([side,team])=>{
          const n=total(t,team);
          const prev=t.turn ? total(turns[t.turn-1],team):n;
          return `<div class="br-${tone(side)}"><span>${sideName(side)} <b>${number(n)}</b> <small>${n===prev?"":(n>prev?"+":"")+number(n-prev)}</small></span>
            <i><i style="width:${100*n/cap}%"></i></i></div>`;
        }).join("")}</div>`).join("")}</div>
      ${peak && peak.drop>0?`<p>두 부대의 병력이 가장 많이 줄어든 턴은 <b>${label(peak.t.turn)}</b>입니다. 직전 턴보다 총 ${number(peak.drop)}명 줄었습니다.</p>`:""}
      </div>`;
  }

  function redraw(teams=true) {
    renderId++;
    if (teams) renderTeams();
    const info=state.page==="info";
    $(".br-actions").hidden=!info;
    $(".br-tools").hidden=!info || !!state.trace;
    $(".br-follow").hidden=!state.trace;
    if (state.trace) $(".br-follow span").textContent="타격 #"+state.trace+"에서 이어진 기록 "+family.get(state.trace)+"건";
    $(".br-tabs").hidden=state.page==="chart" || !!state.trace;
    $(".br-content").classList.toggle("br-full", $(".br-tabs").hidden);
    $('[data-act="filtered"]').hidden=!info;
    $$(".br-tab").forEach(b=>{
      b.setAttribute("aria-pressed",String(b.dataset.turn===state.turn));
      b.classList.toggle("active",b.dataset.turn===state.turn);
    });
    $$(".br-modes button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.act===state.page)));
    $$(".br-shortcuts button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.act===state.kind)));
    $('[data-act="compact"]').setAttribute("aria-pressed",String(state.compact));
    $('[data-act="detail"]').setAttribute("aria-pressed",String(state.expanded));
    $('[data-act="detail"]').textContent=state.expanded?"계산 내역 접기":"계산 내역 펼치기";
    $('[data-act="expand"]').textContent="모두 접기";
    area.classList.toggle("is-sequence",state.compact);
    picker.value=state.kind;
    if (query.value!==state.q) query.value=state.q;
    if (info) renderInfo();
    else if(state.page==="stats") renderStats();
    else renderChart();
    area.scrollTop=0;
    area.scrollLeft=0;
  }
  function plain(rows) {
    const lines=["삼국지 천하결전 · 시뮬레이션 전투 전보",context];
    if(rows!==timeline)lines.push([state.turn==="all"?"전체":label(selectedTurn().turn),state.unit?nameOf(state.unit):"",filters[state.kind][0],state.q].filter(Boolean).join(" · "));
    if (state.trace && rows!==timeline) lines.push("타격 #"+state.trace+"에서 이어진 기록");
    let last=null,section=null;
    for(const {t,g,e} of rows){
      if (last!==t) {lines.push("","── "+label(t.turn)+" ──"); last=t;}
      if (section!==g) {lines.push((g.actor?sideName(g.side)+" · ":"")+g.title);section=g;}
      lines.push(`#${e.seq} ${bookText(e)}${e.estimated?" (추정)":""}${e.parent?" ← 타격 #"+e.parent:""}`);
      if(e.detail) lines.push("    "+e.detail);
    }
    return lines.join("\n");
  }
  function notice(text) {
    const msg=$(".br-feedback");
    msg.textContent=text;
    clearTimeout(copiedTimer);
    copiedTimer=setTimeout(()=>{msg.textContent="";},2400);
  }
  function save(value,ext) {
    const file=new Blob([(ext==="txt"?"\ufeff":"")+value], {type:ext==="txt"?"text/plain;charset=utf-8":"application/json;charset=utf-8"});
    const url=URL.createObjectURL(file);
    const a=document.createElement("a");
    a.href=url;
    a.download=`전투전보-시드${report.seed}-${end.turn}턴.${ext}`;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  async function copy(rows) {
    if(!rows.length) {notice("복사할 기록이 없습니다.");return;}
    const value=plain(rows);
    try {
      await navigator.clipboard.writeText(value);
      notice(number(rows.length)+"건 복사 완료");
    } catch {
      const field=document.createElement("textarea");
      field.value=value;
      field.style.cssText="position:fixed;left:-9999px;top:0";
      document.body.append(field);
      field.select();
      const ok=document.execCommand("copy");
      field.remove();
      notice(ok?"복사 완료":"복사 권한을 확인하거나 TXT로 저장하세요.");
    }
  }
  function resetFilters() {
    state.kind="all"; state.unit=""; state.q=""; state.trace=0;
  }
  function seek(n) {
    if(!bySeq.has(n)) return;
    if (!state.trace) {
      resetFilters();
      state.turn=String(bySeq.get(n).t.turn);
      state.page="info";
      redraw();
    }
    const row=area.querySelector(`[data-row="${n}"]`);
    if(!row) return;
    area.querySelector(".br-found")?.classList.remove("br-found");
    row.closest(".br-group").open=true;
    row.classList.add("br-found");
    if(row.tagName==="DETAILS")row.open=true;
    area.scrollTop+=row.getBoundingClientRect().top-area.getBoundingClientRect().top-80;
  }
  host.onclick=ev=>{
    const b=ev.target.closest("button[data-act]");
    if (!b || !host.contains(b)) return;
    const {act,id,turn,seq,name}=b.dataset;
    if(act==="copy")return copy(timeline);
    if(act==="filtered")return copy(showing);
    if(act==="save")return save(plain(timeline),"txt");
    if(act==="json")return save(JSON.stringify({...report,runs,gameNo},null,2),"json");
    if(act==="parent")return seek(Number(seq));
    if(act==="chain"){
      back={...state,scroll:area.scrollTop};
      resetFilters();
      state.trace=roots.get(Number(seq));
      state.turn=String(bySeq.get(Number(seq)).t.turn);
      redraw();
      seek(Number(seq));
      return;
    }
    if(act==="back"&&back){
      const {scroll,...saved}=back;
      Object.assign(state,saved);
      back=null;
      redraw();
      area.scrollTop=scroll;
      return;
    }
    if(state.trace && ["info","hero","stats","chart"].includes(act)){
      back=null;
      state.trace=0;
    }
    if(act==="expand") {
      const list=Array.from($$(".br-group"));
      const opened=list.some(g=>g.open);
      list.forEach(g=>{g.open=!opened;});
      b.textContent=opened?"모두 펼치기":"모두 접기";
      return;
    }
    if(act==="detail") {
      state.expanded=!state.expanded;
      $$("details.br-line").forEach(el=>el.open=state.expanded);
      b.setAttribute("aria-pressed",String(state.expanded));
      b.textContent=state.expanded?"계산 내역 접기":"계산 내역 펼치기";
      return;
    }
    if(act==="compact") {
      state.compact=!state.compact;
      area.classList.toggle("is-sequence",state.compact);
      b.setAttribute("aria-pressed",String(state.compact));
      return;
    }
    if(act==="turn")state.turn=turn;
    if(act==="openTurn"){state.turn=turn;resetFilters();state.page="info";}
    if(act==="reset")resetFilters();
    if(act==="unitReset")state.unit="";
    if(act==="hero"){state.unit=state.unit===id?"":id;state.page="info";}
    if(act==="inspect"||act==="skill"){resetFilters();state.unit=id;state.page="info";state.q=name||"";}
    if(act==="defense" || act==="choseon"){
      const next=state.kind===act?"all":act;
      resetFilters();state.turn="all";state.kind=next;
    }
    if(["info","stats","chart"].includes(act)){
      state.page=act;
      if(act!=="info") resetFilters();
    }
    redraw();
    if(act==="hero")$$( ".br-hero").forEach(x=>{if(x.dataset.id===id)x.focus({preventScroll:true});});
  };
  picker.onchange=()=>{state.kind=picker.value;redraw(false);};
  query.oninput=()=>{
    state.q=query.value;
    const rev=++renderId;
    requestAnimationFrame(()=>{if(renderId===rev && host.contains(query))redraw(false);});
  };
  query.onkeydown=e=>{if(e.key==="Escape"){state.q="";query.value="";redraw(false);}};
  redraw();
}


// 반복 실행의 평균과 별개로, 선택한 한 경기만 같은 입력과 시드로 다시 기록한다.
function mountBattleReports(chooser, host, data, portraits, payload) {
  const runs = data.summary.runs;
  const games = data.game_index || [];
  const first = data.sample_report;
  showBattleReport(host, first, runs, portraits);
  if (!payload || games.length < 2) return;
  const orig = JSON.parse(JSON.stringify(payload));
  chooser.hidden = false;
  chooser.innerHTML = `
    <div class="br-selectors">
      <select aria-label="승패로 경기 찾기" class="br-outcome"></select>
      <div class="br-pick">
        <button type="button" aria-label="이전 경기" class="br-prev">‹</button>
        <select class="br-game" aria-label="전보를 볼 경기"></select>
        <button type="button" aria-label="다음 경기" class="br-next">›</button>
      </div>
    </div>
    <span class="br-replay" role="status"></span>`;
  const node = s => chooser.querySelector(s);
  const list = node(".br-game"), outcome = node(".br-outcome");
  const prev = node(".br-prev"), next = node(".br-next"), status = node(".br-replay");
  const score = g => g.winner || "무승부";
  const labels = {all:"전체", 왼쪽:"아군 승리", 오른쪽:"적군 승리", 무승부:"무승부"};
  for (const [value, label] of Object.entries(labels)) {
    const count = value==="all" ? games.length : games.filter(g => score(g)===value).length;
    if (count) outcome.add(new Option(label+" "+count.toLocaleString("ko-KR")+"경기",value));
  }
  let current = 0, inflight;
  const cache = new Map([[0,first]]);
  function options(index) {
    const fragment = document.createDocumentFragment();
    games.forEach((g,i)=>{
      if(outcome.value!=="all" && score(g)!==outcome.value) return;
      const desc = `${i+1}경기 · ${labels[score(g)]} · ${g.turns}턴`;
      fragment.append(new Option(desc,String(i),false,i===index));
    });
    list.replaceChildren(fragment);
    if (list.selectedIndex<0) list.selectedIndex=0;
  }
  function sync() {
    prev.disabled = list.selectedIndex<=0;
    next.disabled = list.selectedIndex>=list.options.length-1;
  }
  function caption(g) {
    const fmt = n=>n.toLocaleString("ko-KR");
    if (g.dead) return `최종 사망(손실)  아군 ${fmt(g.dead.왼쪽)}  ·  적군 ${fmt(g.dead.오른쪽)}`;
    return `병력 감소  아군 ${fmt(g.loss.왼쪽)}  ·  적군 ${fmt(g.loss.오른쪽)}`;
  }
  async function choose() {
    const index = Number(list.value), g=games[index];
    inflight?.abort();
    const token = inflight = new AbortController();
    const stale = () => inflight!==token || !list.isConnected;
    sync();
    status.classList.remove("br-warn");
    status.textContent = (index+1)+"경기 불러오는 중…";
    try {
      if (!cache.has(index)) {
        const resp=await BattleEngine.request("/api/simulate",{
          method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({...orig,runs:1,seed:g.seed}),signal:token.signal
        });
        if (stale()) return;
        const result=await resp.json();
        if (stale()) return;
        if (!resp.ok || !result.sample_report) throw new Error("경기를 불러오지 못했습니다.");
        const rep=result.sample_report, end=rep.turns[rep.turns.length-1];
        const slots=Object.keys(first.units);
        if (rep.seed!==g.seed || rep.winner!==g.winner || end.turn!==g.turns ||
            rep.loss.왼쪽!==g.loss.왼쪽 || rep.loss.오른쪽!==g.loss.오른쪽 ||
            (g.dead && (rep.casualties?.mode!==first.casualties?.mode ||
              Object.keys(g.dead).some(sd=>rep.casualties?.sides[sd]?.dead!==g.dead[sd]))) ||
            slots.some((id,i)=>rep.units[id]?.name!==first.units[id].name ||
              end.after[id]?.troops!==g.remaining[i])) {
          throw new Error("재현 결과가 달라 기존 전보를 유지합니다. 시뮬레이션을 다시 실행하세요.");
        }
        cache.set(index,rep);
        // 한 번에 최대 세 경기만 보관한다.
        if(cache.size>3) cache.delete([...cache.keys()].find(i=>i!==0&&i!==index&&i!==current));
      }
      if (index!==current) {
        const before=chooser.getBoundingClientRect().top;
        showBattleReport(host, cache.get(index), runs, portraits, index+1);
        window.scrollBy(0,chooser.getBoundingClientRect().top-before);
      }
      current=index;
      status.textContent=caption(g);
    } catch(err) {
      if (stale()) return;
      outcome.value="all";
      options(current);
      sync();
      status.classList.add("br-warn");
      status.textContent=err.message+" 현재 "+(current+1)+"경기를 표시합니다.";
    }
  }
  options(current);
  sync();
  status.textContent=caption(games[current]);
  outcome.onchange=()=>{options(current);choose();};
  list.onchange=choose;
  prev.onclick=()=>{list.selectedIndex--;choose();};
  next.onclick=()=>{list.selectedIndex++;choose();};
}
