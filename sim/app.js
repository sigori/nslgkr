let META = null;
const STATE = {
  left: null,
  right: null,
};

const STAT_OPTS = ["", "무력", "지력", "통솔", "선공"];
const FACTION_OPTS = ["위", "촉", "오", "군"];

const JANGPUM_BB_MAP = {
  "장품 여포": ["<신위>선본", "<만투>선본", "<만전>선본"],
  "장품 전풍": ["<직간>선본", "<선용>선본", "<대파>선본"],
  "장품 장비": ["<거수>선본", "<기동>선본", "<여심>선본"],
  "장품 하후돈": ["<진회>선본", "<피험>선본", "<수토>선본"],
};

function getLockedJangpumBB(u) {
  if (JANGPUM_BB_MAP[u.이름]) return JANGPUM_BB_MAP[u.이름];
  const b0 = (u.병법 && u.병법[0]) || "";
  if (u.이름 === "여포" && b0.includes("신위")) return JANGPUM_BB_MAP["장품 여포"];
  if (u.이름 === "전풍" && b0.includes("직간")) return JANGPUM_BB_MAP["장품 전풍"];
  if (u.이름 === "장비" && b0.includes("거수")) return JANGPUM_BB_MAP["장품 장비"];
  if (u.이름 === "하후돈" && b0.includes("진회")) return JANGPUM_BB_MAP["장품 하후돈"];
  return null;
}

const TECH_GROUPS = [
  {
    title: "기본 속성 (+2/Lv)",
    items: [
      { key: "무용", tip: "출전 무장 무력 +2/Lv (10Lv +20)" },
      { key: "다책", tip: "출전 무장 지력 +2/Lv (10Lv +20)" },
      { key: "철벽", tip: "출전 무장 통솔 +2/Lv (10Lv +20)" },
      { key: "신속", tip: "출전 무장 선공 +2/Lv (10Lv +20)" },
    ],
  },
  {
    title: "병종 강화 (±0.5%/Lv)",
    items: [
      { key: "방어 태세", tip: "방패병 주피/받피 ±0.5%/Lv | 10Lv: 2턴 방패병 받피 -7%" },
      { key: "강궁", tip: "궁병 주피/받피 ±0.5%/Lv | 10Lv: 3턴 궁병 회심·묘책 +10%" },
      { key: "경기", tip: "기병 주피/받피 ±0.5%/Lv | 10Lv: 1턴 기병 피신 +5%" },
      { key: "신의 창", tip: "창병 주피/받피 ±0.5%/Lv | 10Lv: 4턴 창병 관통·간파 +8%" },
    ],
  },
  {
    title: "국가 저항 (-0.5%/Lv)",
    items: [
      { key: "위국 저항", tip: "위국 무장에게 받는 피해 -0.5%/Lv (10Lv -5%)" },
      { key: "촉국 방어", tip: "촉국 무장에게 받는 피해 -0.5%/Lv (10Lv -5%)" },
      { key: "오국 저지", tip: "오국 무장에게 받는 피해 -0.5%/Lv (10Lv -5%)" },
      { key: "혼란 진압", tip: "군웅 무장에게 받는 피해 -0.5%/Lv (10Lv -5%)" },
    ],
  },
  {
    title: "국가 토벌 (+0.5%/Lv)",
    items: [
      { key: "위국 토벌", tip: "위국 무장에게 주는 피해 +0.5%/Lv (10Lv +5%)" },
      { key: "촉국 격파", tip: "촉국 무장에게 주는 피해 +0.5%/Lv (10Lv +5%)" },
      { key: "오국 정벌", tip: "오국 무장에게 주는 피해 +0.5%/Lv (10Lv +5%)" },
      { key: "혼란 평정", tip: "군웅 무장에게 주는 피해 +0.5%/Lv (10Lv +5%)" },
    ],
  },
];

const TECH_PRESETS = {
  max: {
    무용: 10, 다책: 10, 철벽: 10, 신속: 10,
    "방어 태세": 10, 강궁: 10, 경기: 10, "신의 창": 10,
    "위국 저항": 10, "촉국 방어": 10, "오국 저지": 10, "혼란 진압": 10,
    "위국 토벌": 10, "촉국 격파": 10, "오국 정벌": 10, "혼란 평정": 10,
  },
  mine: {
    무용: 10, 다책: 10, 철벽: 10, 신속: 10,
    "방어 태세": 10, 강궁: 10, 경기: 10, "신의 창": 10,
    "위국 저항": 4, "촉국 방어": 4, "오국 저지": 8, "혼란 진압": 10,
    "위국 토벌": 1, "촉국 격파": 1, "오국 정벌": 3, "혼란 평정": 9,
  },
  zero: {
    무용: 0, 다책: 0, 철벽: 0, 신속: 0,
    "방어 태세": 0, 강궁: 0, 경기: 0, "신의 창": 0,
    "위국 저항": 0, "촉국 방어": 0, "오국 저지": 0, "혼란 진압": 0,
    "위국 토벌": 0, "촉국 격파": 0, "오국 정벌": 0, "혼란 평정": 0,
  },
};

function cloneTech(t) {
  return Object.assign({}, TECH_PRESETS.max, t || {});
}

function defaultUnit(name = "축융부인") {
  const g = (META && META.generals[name]) || {};
  return {
    이름: name,
    국가: g.faction || "군",
    레벨: 50,
    돌파: 0,
    병력: 10000,
    속성배분: { 무력: 0, 지력: 0, 통솔: 0, 선공: 0 },
    전법: [g.unique_skill || "", "", ""],
    전법돌파: [0, 0, 0],
    전법레벨: [10, 10, 10],
    병종: g.troop,
    병법: ["", "", ""],
    장비: { stat1: "", val1: 0, stat2: "", val2: 0, special: "", effect: "" },
    탈것: { stat1: "", val1: 0, stat2: "", val2: 0, special: "", effect: "" },
  };
}

function guessMainSubStats(genName) {
  // 무장별 추천 주속성/보조속성 (deck_input.py 기준)
  const speedSupport = new Set(["손권", "전풍"]);
  const intHeroes = new Set(["육손", "SP제갈량", "제갈량", "사마의", "순욱", "조조", "조비", "왕이", "좌자", "주유", "가후", "곽가", "변부인", "장소", "노숙", "유비", "법정", "방통", "강유", "장각", "화타", "진궁", "채문희", "견희", "대교", "소교", "보연사", "장춘화", "장녕", "순유", "정욱", "우길", "서서", "이유", "육항", "제갈근", "목록대왕", "SP주유", "오국태"]);
  const cmdHeroes = new Set(["주태", "맹획", "황보숭", "조인", "동탁", "고순", "원술", "우금", "정보", "황개", "손견", "초선", "학소"]);
  if (speedSupport.has(genName)) return ["선공", "통솔"];
  if (intHeroes.has(genName)) return ["지력", "통솔"];
  if (cmdHeroes.has(genName)) return ["통솔", "지력"];
  return ["무력", "통솔"];
}

function skillGrade(value) {
  return Math.max(0, Math.min(5, Math.trunc(Number(value) || 0)));
}

// 조비와 태사자는 장수 돌파와 전보상 고유전법 승품이 다를 수 있다.
function followsHeroGrade(name) {
  return name !== "태사자" && name !== "조비";
}

// API는 빈 옵션을 생략하므로 탈것만 선택된 경우에도 원래 분류를 복원한다.
function splitEquipment(values, category) {
  const [first = "", second = ""] = values || [];
  if (!second && first && META?.equip_options?.[`탈것_${category}`]?.some(o => o.name === first)
      && !META?.equip_options?.[`장비_${category}`]?.some(o => o.name === first)) return ["", first];
  return [first, second];
}

function presetToState(presetObj, useRealGrades = false, existingTech = null) {
  const facMap = (presetObj.옵션 && presetObj.옵션.진영전환) || {};
  const units = (presetObj.장수 || []).slice(0, 3).map((u) => {
    const g = (META && META.generals[u.이름]) || {};
    const sk = u.전법 || [];
    const bb = u.병법 || [];
    const grade = useRealGrades ? (u.돌파 ?? 0) : 0;
    const [gearSpecial, mountSpecial] = splitEquipment(u.장비특기, "특기");
    const [gearEffect, mountEffect] = splitEquipment(u.장비이펙트, "이펙트");
    const level = u.레벨 || 50;
    const [mainSt, subSt] = guessMainSubStats(u.이름);

    // 장비/탈것 스탯 자동 세팅 (프리셋 명시값 우선, 없으면 주/보조 속성 9/9, 7/7)
    const eqKeys = Object.keys(u.장비 || {});
    const mtKeys = Object.keys(u.탈것 || {});
    const gear = eqKeys.length
      ? {
          stat1: eqKeys[0] || "", val1: u.장비[eqKeys[0]] || 0,
          stat2: eqKeys[1] || "", val2: eqKeys[1] ? (u.장비[eqKeys[1]] || 0) : 0,
          special: gearSpecial, effect: gearEffect,
        }
      : {
          stat1: mainSt, val1: 9,
          stat2: subSt, val2: 9,
          special: gearSpecial, effect: gearEffect,
        };
    const mount = mtKeys.length
      ? {
          stat1: mtKeys[0] || "", val1: u.탈것[mtKeys[0]] || 0,
          stat2: mtKeys[1] || "", val2: mtKeys[1] ? (u.탈것[mtKeys[1]] || 0) : 0,
          special: mountSpecial, effect: mountEffect,
        }
      : {
          stat1: mainSt, val1: 7,
          stat2: subSt, val2: 7,
          special: mountSpecial, effect: mountEffect,
        };

    // 스탯 포인트 자동 배분 (허용 포인트 전량 주속성)
    const pts = 10 * (grade + Math.floor(level / 10));
    const alloc = { 무력: 0, 지력: 0, 통솔: 0, 선공: 0 };
    if (u.속성배분) {
      for (const k of ["무력", "지력", "통솔", "선공"]) alloc[k] = Number(u.속성배분[k]) || 0;
    } else {
      alloc[mainSt] = pts;
    }

    // 전환된 결과를 미리 표기한 시트도 있다. 해제하면 해당 장수의 본래 병종으로 복원한다.
    const fromStaff = u.병종전환 && presetObj.막료?.[1] === u.이름
      && META.staff_catalog?.cards?.[presetObj.막료[0]]?.troop === u.병종;
    return {
      이름: u.이름,
      국가: facMap[u.이름] || g.faction || "군",
      병종: fromStaff ? g.troop : (u.병종 || g.troop),
      병종전환: !!u.병종전환 && !fromStaff,
      전법레벨: [0, 1, 2].map(i => u.전법레벨?.[i] || 10),
      레벨: level,
      돌파: grade,
      병력: u.병력 || 10000,
      속성배분: alloc,
      스탯메모: u.스탯메모 || "",
      전법: [sk[0] || g.unique_skill || "", sk[1] || "", sk[2] || ""],
      전법돌파: [0, 1, 2].map(i => skillGrade(u.전법돌파?.[i] ?? (i === 0 && followsHeroGrade(u.이름) ? grade : 0))),
      병법: [bb[0] || "", bb[1] || "", bb[2] || ""],
      장비: gear,
      탈것: mount,
    };
  });
  while (units.length < 3) units.push(defaultUnit("조조"));
  return {
    시즌: presetObj.시즌 || "시즌 4",
    시트: presetObj.시트,
    막료: presetObj.막료 && [presetObj.막료[0], staffHolder(units, presetObj.막료[1])],
    막료적용: staffLevel(presetObj.막료적용, META.staff_catalog?.cards?.[presetObj.막료?.[0]]),
    추천막료: presetObj.막료?.slice(),
    추천레벨: staffLevel(presetObj.막료적용, META.staff_catalog?.cards?.[presetObj.막료?.[0]]),
    진형: presetObj.진형 || "안형진",
    공급: presetObj.공급 || 0,
    옵션: JSON.parse(JSON.stringify(presetObj.옵션 || {})),
    병종특화: (presetObj.옵션 && presetObj.옵션.병종특화) || "방어",
    군사기술: cloneTech(existingTech),
    장수: units,
  };
}

function maxAllocPoints(u) {
  return 10 * ((Number(u.돌파) || 0) + Math.floor((Number(u.레벨) || 50) / 10));
}

function stateToApiDeck(sideState) {
  const opts = JSON.parse(JSON.stringify(sideState.옵션 || {}));
  const facConv = {};
  for (const u of sideState.장수) {
    const baseFac = (META && META.generals[u.이름] && META.generals[u.이름].faction) || "";
    if (u.국가 && u.국가 !== baseFac) {
      facConv[u.이름] = u.국가;
    }
  }
  if (Object.keys(facConv).length > 0) {
    opts.진영전환 = facConv;
  } else {
    delete opts.진영전환;
  }
  return {
    시즌: sideState.시즌,
    ...(sideState.시즌 === "시즌 6" ? {막료: sideState.막료, 막료적용: sideState.막료적용} : {}),
    진형: sideState.진형,
    공급: sideState.공급 || 0,
    옵션: opts,
    병종특화: sideState.병종특화 || "방어",
    군사기술: cloneTech(sideState.군사기술),
    장수: sideState.장수.map((u) => {
      const eq = {};
      if (u.장비.stat1 && Number(u.장비.val1)) eq[u.장비.stat1] = Number(u.장비.val1);
      if (u.장비.stat2 && Number(u.장비.val2)) eq[u.장비.stat2] = (eq[u.장비.stat2] || 0) + Number(u.장비.val2);
      const mt = {};
      if (u.탈것.stat1 && Number(u.탈것.val1)) mt[u.탈것.stat1] = Number(u.탈것.val1);
      if (u.탈것.stat2 && Number(u.탈것.val2)) mt[u.탈것.stat2] = (mt[u.탈것.stat2] || 0) + Number(u.탈것.val2);
      const specials = [u.장비.special, u.탈것.special].filter(Boolean);
      const effects = [u.장비.effect, u.탈것.effect].filter(Boolean);
      // 전법과 돌파를 같은 슬롯으로 묶은 뒤 함께 압축해 빈칸으로 밀리지 않도록 한다.
      const skills = [];
      const grades = [];
      const levels = [];
      u.전법.forEach((name, i) => {
        if (!name || !name.trim()) return;
        skills.push(name.trim());
        levels.push(u.전법레벨?.[i] || 10);
        grades.push(skillGrade(u.전법돌파?.[i] ?? (i === 0 && followsHeroGrade(u.이름) ? u.돌파 : 0)));
      });
      const alloc = {};
      for (const k of ["무력", "지력", "통솔", "선공"]) {
        const v = Number((u.속성배분 || {})[k]) || 0;
        if (v > 0) alloc[k] = v;
      }
      const out = {
        이름: u.이름,
        레벨: Number(u.레벨) || 50,
        돌파: Number(u.돌파) || 0,
        병력: Number(u.병력) || 10000,
        속성배분: alloc,
        전법: skills,
        전법돌파: grades,
        병법: u.병법.filter(Boolean),
        장비: eq,
        탈것: mt,
      };
      if (sideState.시즌 === "시즌 6" && u.병종) out.병종 = u.병종;
      if (levels.includes(1)) out.전법레벨 = levels;
      if (specials.length) out.장비특기 = specials;
      if (effects.length) out.장비이펙트 = effects;
      return out;
    }),
  };
}

function buildOptions(list, selected, formatter) {
  return list
    .map((item) => {
      const val = typeof item === "string" ? item : item.value;
      const label = formatter ? formatter(item) : typeof item === "string" ? item : item.label;
      const title = typeof item === "object" && item.title ? ` title="${escapeHtml(item.title)}"` : "";
      return `<option value="${escapeHtml(val)}"${val === selected ? " selected" : ""}${title}>${escapeHtml(label)}</option>`;
    })
    .join("");
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function gradeOptions(selected, prefix = "돌파 ") {
  return [0, 1, 2, 3, 4, 5]
    .map((n) => `<option value="${n}"${Number(selected) === n ? " selected" : ""}>${prefix}${n}</option>`)
    .join("");
}

function getUniqueSkillSet() {
  const s = new Set(["성운 대열"]);
  if (META && META.generals) {
    for (const g of Object.values(META.generals)) {
      if (g.unique_skill) s.add(g.unique_skill);
    }
  }
  return s;
}

function getSkillSearchGroups(allowed) {
  const uniqSet = getUniqueSkillSet();
  const impl = [];
  const pred = [];
  const unimpl = [];
  for (const sk of META.skills) {
    if (uniqSet.has(sk.name) || !allowed.includes(sk.name)) continue;
    if (sk.implemented) {
      impl.push({ value: sk.name, label: SitePresets.skillLabel(sk.name), title: sk.effect || "", unimpl: false });
    } else if (sk.predicted) {
      pred.push({ value: sk.name, label: `[예측] ${SitePresets.skillLabel(sk.name)}`, title: sk.effect || "", unimpl: false });
    } else {
      unimpl.push({ value: sk.name, label: `[미구현] ${SitePresets.skillLabel(sk.name)}`, title: sk.effect || "", unimpl: true });
    }
  }
  return [
    { group: "실측 검증 전법", items: impl },
    { group: "도감 원문 예측 전법", items: pred },
    { group: "미구현 전법", items: unimpl },
  ];
}

// 무장 도감·전보의 전용 병법. 스킬 선택 가능 목록과 전용 여부는 서로 다르다.
// 선본은 표시에서만 숨긴다. 원본을 그대로 보관해 등급별 계산과 프리셋을 유지한다.
const HERO_BOOKS = Object.freeze({
  "SP제갈량": ["팔진"], "SP주유": ["세련"], "가후": ["궤도"],
  "감녕": ["겁술", "산림탈기"], "감부인": ["한녀전"], "강유": ["장원", "촉무홍략", "촉무흥략"],
  "견희": ["낙신부"], "고순": ["함진"], "공손찬": ["백마의종", "서좌"],
  "곽가": ["심승론", "십승론", "천투"], "관우": ["오상", "왕예"], "관은병": ["관씨가서"],
  "관평": ["용음"], "군 손견": ["토역전서"], "노숙": ["답상책", "치국론", "탑상책"],
  "능통": ["연습"], "대교": ["상사문부"], "동탁": ["왕신"],
  "등애": ["제하론"], "마등": ["철기웅도"], "마운록": ["풍속통의"],
  "마초": ["마술", "철기령"], "맹획": ["보남경서"], "목록대왕": ["무의고권"],
  "문추": ["무 · 하"], "방덕": ["상마", "초기"], "방통": ["책략"],
  "법정": ["문도", "시책"], "변부인": ["위기만회"], "보연사": ["자혜"],
  "사마의": ["대략"], "서서": ["문공", "장검행"], "서성": ["의성"],
  "서황": ["파군"], "소교": ["공근신", "관문"], "손견": ["무열"],
  "손권": ["동관한기", "후주"], "손상향": ["무녀전"], "손책": ["무구", "패왕전"],
  "순욱": ["복한"], "순유": ["기책"], "악진": ["동등"],
  "안량": ["무·상"], "여몽": ["권학"], "여포": ["도발", "무쌍"],
  "오국태": ["자훈"], "왕쌍": ["유성추보"], "왕이": ["절의풍화"],
  "우금": ["지군"], "우길": ["태평경"], "원소": ["세가"],
  "원술": ["귀제호서"], "위연": ["삭혈", "삭혈서"], "유비": ["국지한서", "인의론"],
  "육손": ["분량", "분영"], "육항": ["간벌진소"], "이유": ["비호"],
  "장각": ["태평도법"], "장녕": ["황건통의", "황천 계승"], "장량": ["태평도법"],
  "장료": ["기전"], "장보": ["태평도법"], "장비": ["신정후도명"],
  "장소": ["사국"], "장춘화": ["예민"], "장품 여포": ["신위"],
  "장품 장비": ["거수"], "장품 전풍": ["직간"], "장품 하후돈": ["진회"],
  "장합": ["임기응변"], "전위": ["어전", "절무"], "전풍": ["권략"],
  "정보": ["호신"], "정욱": ["지용"], "제갈근": ["명철"],
  "제갈량": ["융중대", "출사표"], "조비": ["천자"], "조순": ["표략"],
  "조운": ["신용"], "조인": ["수도"], "조조": ["맹덕신서"],
  "좌자": ["구정단경", "태청"], "주유": ["화계"], "주준": ["치난책"],
  "주창": ["충렬"], "주태": ["불굴", "역전"], "진궁": ["논무", "지지"],
  "채문희": ["호가십팔박"], "초선": ["상련", "화수"], "추씨": ["세속"],
  "축융부인": ["화예의 칼날", "화예절인"], "태사자": ["이현", "축력"], "하후돈": ["위협"],
  "하후연": ["신속"], "학소": ["묵적천공"], "허저": ["전서", "정남권종"],
  "화웅": ["신무"], "화타": ["오금희", "청낭경"], "황개": ["견결"],
  "황보숭": ["한장의 모략", "한장지략"], "황월영": ["기관술", "천공비록"], "황충": ["궁술"]
});

function bookLabel(raw) {
  return String(raw || "").trim().replace(/^<([^>]*)>\s*/, "$1 ")
    .replace(/(?:선본|null)$/u, "").trim().replace(/\s*(상권|하권|수기|잔편|산편)$/, " $1");
}
function isHeroBook(hero, raw) {
  const key = bookLabel(raw).replace(/(상권|하권)$/u, "").replace(/\s+/g, "");
  if (!key) return false;
  return (HERO_BOOKS[hero] || []).some(name => name.replace(/\s+/g, "")===key);
}
function getBingbeopSearchGroups(genName, lockedBooks) {
  const own=[], known=[], all=[], used=new Set();
  const catalog=new Map(META.bingbeops.map(b=>[b.name,b]));
  function add(b, specific) {
    if (lockedBooks.includes(b.name)) return;
    const raw = b.value || ('<' + b.name + '>' + (b.grade || ""));
    const label=bookLabel(raw);
    if (used.has(label)) return;
    used.add(label);
    const exclusive=isHeroBook(genName,raw);
    const entry = { value: raw, label: b.implemented ? label : '[참고] '+label,
      title: b.effect || (catalog.get(b.name)?.grade===b.grade && catalog.get(b.name)?.effect) || "",
      unimpl: !b.implemented, exclusive };
    (exclusive ? own : specific ? known : all).push(entry);
  }
  for (const b of META.general_bingbeops?.[genName] || []) add(b,true);
  for (const b of META.bingbeops) add(b,false);
  // 도감의 선택 항목이 없는 무장도 이름은 확인할 수 있게 한다. 선택값을 만들지 않는다.
  if (!own.length && !JANGPUM_BB_MAP[genName]) {
    for (const label of HERO_BOOKS[genName] || []) {
      if (!lockedBooks.includes(label)) own.push({label, value:"", exclusive:true, readOnly:true});
    }
  }
  return [
    {group: genName+" 전용 병법",items:own},
    {group: genName+" 병법 목록",items:known},
    {group: "전체 병법",items:all},
  ];
}

function attachSearchBox(el, groups, initialValue, onSelect, bookOwner = "") {
  const input = el.querySelector(".sbox-input");
  const clearBtn = el.querySelector(".sbox-clear");
  const menu = el.querySelector(".sbox-menu");
  let currentVal = initialValue || "";
  let blurTimer;
  const restore = () => {
    const text = bookOwner ? bookLabel(currentVal) : SitePresets.skillLabel(currentVal);
    const gold = !!bookOwner && isHeroBook(bookOwner,currentVal);
    input.value = text;
    el.classList.toggle("hero-book",gold);
    el.classList.toggle("has-value",!!text);
    input.title = gold ? bookOwner+" 전용 병법 · "+text : text;
    if (bookOwner) el.querySelector(".book-face").textContent=text || input.placeholder;
  };
  restore();

  const renderMenu = (query) => {
    const q = (query || "").trim().toLowerCase().replace(/\s+/g, "");
    let html = "";
    let count = 0;
    for (const grp of groups) {
      const matched = grp.items.filter((it) => {
        if (!q) return true;
        const hay = (it.value + " " + it.label).toLowerCase().replace(/\s+/g, "");
        return hay.includes(q);
      });
      if (!matched.length) continue;
      html += `<div class="sbox-group">${escapeHtml(grp.group)} (${matched.length})</div>`;
      for (const it of matched) {
        count++;
        if (it.readOnly) {
          html += `<div class="book-missing hero-book" aria-disabled="true">${escapeHtml(it.label)} <small>목록 미등록</small></div>`;
          continue;
        }
        html += `<div class="sbox-item ${it.unimpl ? "unimpl" : ""} ${it.exclusive ? "hero-book" : ""}" data-val="${escapeHtml(it.value)}" title="${escapeHtml(SitePresets.skillLabel(it.title))}">${escapeHtml(it.label)}</div>`;
      }
    }
    if (!count) html = `<div class="sbox-empty">검색 결과 없음</div>`;
    menu.innerHTML = html;
  };

  const commit = (val) => {
    currentVal = val;
    restore();
    el.classList.remove("open");
    clearBattle();
    onSelect(val);
  };

  input.addEventListener("focus", () => {
    clearTimeout(blurTimer);
    document.querySelectorAll(".sbox.open").forEach((x) => { if (x !== el) x.classList.remove("open"); });
    el.classList.add("open");
    renderMenu("");
    input.select();
  });
  input.addEventListener("click", () => {
    if (!el.classList.contains("open")) { el.classList.add("open"); renderMenu(""); input.select(); }
  });
  input.addEventListener("input", () => {
    el.classList.add("open");
    if (bookOwner) el.classList.remove("hero-book");
    renderMenu(input.value);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      restore();
      el.classList.remove("open");
      input.blur();
    } else if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      const first = menu.querySelector(".sbox-item");
      if (first) commit(first.dataset.val);
    }
  });

  menu.addEventListener("mousedown", (e) => {
    const item = e.target.closest(".sbox-item");
    if (item) {
      e.preventDefault();
      commit(item.dataset.val);
    }
  });

  clearBtn.addEventListener("mousedown", e => e.preventDefault());
  clearBtn.addEventListener("click", () => commit(""));

  input.addEventListener("blur", () => {
    blurTimer = setTimeout(() => {
      el.classList.remove("open");
      restore();
    }, 120);
  });
}

function searchBoxHtml(cls, placeholder) {
  const book = cls.startsWith("f-bb");
  const title = escapeHtml(placeholder);
  return `<div class="sbox ${cls}">
    <input class="sbox-input" type="text" aria-label="${title}" placeholder="${title}" autocomplete="off" />
    ${book ? '<span class="book-face" aria-hidden="true"></span>' : ""}
    <button type="button" class="sbox-clear" title="비우기" aria-label="${title} 비우기">×</button>
    <div class="sbox-menu"></div></div>`;
}

function getEquipOptSelect(catKey, selected, placeholder) {
  const list = META.equip_options[catKey] || [];
  const opts = [{ value: "", label: placeholder }];
  for (const o of list) {
    opts.push({
      value: o.name,
      label: o.scope === "전용" ? o.name+" ★" : o.name,
      title: (o.scope === "전용" ? "전용 · " : "")+(o.effect || ""),
    });
  }
  if (selected && !opts.some((o) => o.value === selected)) {
    opts.splice(1, 0, { value: selected, label: selected });
  }
  return buildOptions(opts, selected);
}

function renderTechPanel(side) {
  const tech = STATE[side].군사기술 || cloneTech();
  STATE[side].군사기술 = tech;
  const total = Object.values(tech).reduce((a, b) => a + (Number(b) || 0), 0);
  const btn = document.getElementById(`${side}-tech-btn`);
  if (btn) {
    btn.textContent = total === 160 ? "군사 기술 (만렙)" : total === 0 ? "군사 기술 (0)" : `군사 기술 (${total}/160)`;
  }
  const panel = document.getElementById(`${side}-tech-panel`);
  if (!panel) return;
  const otherSide = side === "left" ? "right" : "left";
  panel.innerHTML = `
    <div class="tech-head">
      <span class="tech-title">${side === "left" ? "아군" : "적군"} 군사 기술 (0~10Lv)</span>
      <div class="tech-presets">
        <button type="button" class="tech-chip" data-preset="max">전부 만렙(10)</button>
        <button type="button" class="tech-chip" data-preset="mine">내 기술(스샷)</button>
        <button type="button" class="tech-chip" data-preset="zero">초기화(0)</button>
        <button type="button" class="tech-chip" data-copy="${otherSide}">${otherSide === "right" ? "적군에 복사" : "아군에 복사"}</button>
      </div>
    </div>
    <div class="tech-grid">
      ${TECH_GROUPS.map(
        (g) => `
        <div class="tech-group">
          <div class="tech-group-title">${escapeHtml(g.title)}</div>
          ${g.items
            .map(
              (it) => `
            <div class="tech-row" title="${escapeHtml(it.tip)}">
              <label>${escapeHtml(it.key)}</label>
              <input type="number" min="0" max="10" step="1" data-tech="${escapeHtml(it.key)}" value="${tech[it.key] ?? 10}" />
            </div>`
            )
            .join("")}
        </div>`
      ).join("")}
    </div>
    <div class="tech-note">10Lv 특수효과: 경기(1턴 기병 피신+5%) · 방어 태세(2턴 방패 받피-7%) · 강궁(3턴 궁병 회심·묘책+10%) · 신의 창(4턴 창병 관통·간파+8%)</div>
  `;

  panel.querySelectorAll("input[data-tech]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const k = inp.dataset.tech;
      const v = Math.max(0, Math.min(10, Math.round(Number(inp.value) || 0)));
      tech[k] = v;
      const sum = Object.values(tech).reduce((a, b) => a + (Number(b) || 0), 0);
      if (btn) btn.textContent = sum === 160 ? "군사 기술 (만렙)" : sum === 0 ? "군사 기술 (0)" : `군사 기술 (${sum}/160)`;
      if (["무용", "다책", "철벽", "신속"].includes(k)) {
        refreshPreview(side);
      }
    });
  });

  panel.querySelectorAll(".tech-chip[data-preset]").forEach((b) => {
    b.addEventListener("click", () => {
      STATE[side].군사기술 = cloneTech(TECH_PRESETS[b.dataset.preset]);
      renderTechPanel(side);
      refreshPreview(side);
    });
  });

  const copyBtn = panel.querySelector(".tech-chip[data-copy]");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const target = copyBtn.dataset.copy;
      STATE[target].군사기술 = cloneTech(STATE[side].군사기술);
      renderTechPanel(target);
      refreshPreview(target);
    });
  }
}

// 사용자가 바꾼 설정은 시트 추천과 분리한다. 지정 장수와 레벨은 좌우별로 유지한다.
function staffHolder(units, preferred) {
  if (preferred && units.some(u => u.이름 === preferred)) return preferred;
  return units[0]?.이름 || "";
}

function staffQualified(u, info) {
  return !!u && (!info.skill || u.전법.some(name => name.replace(/^반·/, "") === info.skill));
}

function staffLevel(choice, info) {
  if (!info || choice === "미적용" || choice === 0) return 0;
  if (choice === "최대") return info.levels.length;
  if (choice === "기본" || choice == null) return 1;
  return Math.min(info.levels.length, Math.max(0, Number(choice) || 0));
}

function staffIssue(st) {
  if (st.시즌 !== "시즌 6" || !st.막료 || !st.막료적용) return "";
  const [name, holder] = st.막료;
  const info = META.staff_catalog.cards[name];
  const candidates = st.장수.filter(u => u.이름 === holder);
  if (candidates.length !== 1) return "지정 장수 한 명을 선택하세요.";
  return staffQualified(candidates[0], info) ? "" : holder + "에게 " + info.skill + " 장착 필요";
}

function updateStaff(side, st) {
  const node = id => document.getElementById(side + "-staff" + id);
  const panel = node("-panel");
  const info = META.staff_catalog?.cards?.[st.막료?.[0]];
  panel.hidden = st.시즌 !== "시즌 6" || !info;
  if (panel.hidden) { node("-detail").open = false; return; }
  const [name, holder] = st.막료;
  const level = st.막료적용;
  const problem = staffIssue(st);
  const catalog = META.staff_catalog;
  node("-name").innerHTML = ["전법", "병종", "공통"].map(type => {
    const matching = Object.entries(catalog.cards).filter(([, c]) => c.group === type);
    return '<optgroup label="' + type + '">' + buildOptions(matching.map(([key, c]) => ({
      value:key, label:key, title:c.condition
    })), name) + "</optgroup>";
  }).join("");
  node("-holder").innerHTML = buildOptions(st.장수.map(u => ({
    value:u.이름, label:u.이름, title:staffQualified(u, info) ? "지정 가능" : info.skill + " 필요"
  })), holder);
  node("").innerHTML = buildOptions([{value:"0", label:"미적용"}, ...info.levels.map((_, i) => ({
    value:String(i + 1), label:"Lv." + (i + 1)
  }))],String(level));
  const troop = info.troop;
  const same = troop && st.장수.every(u => u.이름 === holder || u.병종 === troop);
  const partial = level > 0 && troop && !same;
  const status = problem || (!level ? "미적용" : troop ?
    (same ? troop + " 3명" : troop + " 전환만 적용 · 같은 병종 3명 필요") :
    (info.skill || "아군 전체"));
  const cell = (i, j) => String(info.levels[i][j]) + info.units[j];
  const summary = node("-summary");
  summary.classList.toggle("needs-change", Boolean(problem || partial));
  summary.innerHTML = '<span>' + escapeHtml(status) + '</span>' + (level && !problem && !partial ?
    ' · ' + info.labels.map((label,j) => escapeHtml(label) + ' <strong>' + cell(level - 1,j) + '</strong>').join(' · ') : "") +
    ' <span class="staff-more">효과 보기</span>';
  node("-description").textContent = info.effect;
  node("-table").innerHTML = '<thead><tr><th scope="col">레벨</th>' +
    info.labels.map(label => '<th scope="col">' + escapeHtml(label) + '</th>').join('') +
    '</tr></thead><tbody>' + info.levels.map((_,i) =>
      '<tr' + (i + 1 === level ? ' class="current"' : '') + '><th scope="row">Lv.' + (i+1) + '</th>' +
      info.labels.map((_,j) => '<td>' + cell(i,j) + '</td>').join("") + '</tr>').join("") + '</tbody>';
  node("-origin").href = catalog.url + "&range=A" + info.row + ":K" + info.row;
  node("-origin").textContent = name + " · 막료 시트 ↗";
  node("-reset").title = "시트 추천 복원 · " + st.추천막료.join(" · ");
  node("-note").textContent = problem ? "전법이나 지정 장수를 바꾸거나 막료를 미적용으로 선택하세요." : "";
  return status;
}

function bindStaff(side) {
  const control = id => document.getElementById(side + "-staff" + id);
  control("-name").addEventListener("change", e => {
    const st = STATE[side];
    const name = e.target.value;
    const info = META.staff_catalog.cards[name];
    let best = st.장수.find(u => u.이름 === st.막료[1] && staffQualified(u, info));
    if (name === st.추천막료[0]) best = st.장수.find(u => u.이름 === st.추천막료[1]) || best;
    if (!best) best = st.장수.find(u => staffQualified(u, info));
    st.막료 = [name, best?.이름 || st.막료[1]];
    st.막료적용 = staffLevel(st.막료적용 || 1, info);
    renderSide(side);
  });
  control("-holder").addEventListener("change", e => {
    STATE[side].막료[1] = e.target.value;
    renderSide(side);
  });
  control("").addEventListener("change", e => {
    STATE[side].막료적용 = Number(e.target.value);
    renderSide(side);
  });
  control("-reset").addEventListener("click", () => {
    const st = STATE[side];
    const [name, preferred] = st.추천막료;
    st.막료 = [name, staffHolder(st.장수, preferred)];
    st.막료적용 = st.추천레벨;
    renderSide(side);
  });
}


function renderSheetInfo(side, st) {
  const panel = document.getElementById(`${side}-sheet`);
  updateStaff(side, st);
  const note = st.시트;
  panel.hidden = !note;
  if (!note) { panel.replaceChildren(); panel.open = false; return; }
  const staff = (st.추천막료 || []).join(" · ");
  const url = "https://docs.google.com/spreadsheets/d/1y_3I_Sohxp9CkKEErvKIlK3ma7NN6OqkgISXgTv8iU8/edit#gid=1627112713&range=" + encodeURIComponent(note.원본범위);
  const changes = [];
  const display = v => escapeHtml((v || "").replace(/\n\s*([/(])/g, " $1").replace(/\n/g, " · "));
  const entries = note.추천.map((row, index) => {
    const u = st.장수[index];
    const choices = [];
    if (u?.이름 === row.g) {
      function choice(label, values, current, action) {
        if (values.length !== 2) return;
        const [a, b] = values;
        const next = current === a ? b : a;
        changes.push(() => action(next));
        const book = label.startsWith("병법 ");
        const gold = book && isHeroBook(row.g,next);
        choices.push(`<button type="button" class="sheet-choice${gold?" is-exclusive":""}" data-option="${changes.length - 1}">${escapeHtml(label)} → ${escapeHtml(book ? bookLabel(next) : SitePresets.skillLabel(next))}</button>`);
      }
      for (const slot of [1,2]) {
        const text = row["s" + slot] || "";
        const alt = text.replace(/\n\(대안 (.+?)\)/, " / $1").split("/").map(v => v.trim());
        if (alt.every(x => META.skills.some(y => y.name === x))) {
          choice("전법 " + slot, alt, u.전법[slot], next => {
            u.전법[slot] = next;
            u.전법레벨[slot] = 10;
          });
        }
      }
      row.book.split("\n").forEach((line, i) => {
        const books = line.split("/").map(v => v.trim());
        choice("병법 " + (i + 1), books, (u.병법[i] || "").split(">")[0].slice(1), next => {
          u.병법[i] = `<${next}>선본`;
        });
      });
    }
    return `<div class="sheet-unit">
        <strong>${escapeHtml(row.g)}</strong> · ${display(row.troop)}
        <div>${display(SitePresets.skillLabel(row.s1))} + ${display(SitePresets.skillLabel(row.s2))}</div>
        <div>${row.book.split("\n").map(line=>line.split("/").map(item=>{
          const label=escapeHtml(bookLabel(item));
          return isHeroBook(row.g,item) ? `<span class="is-exclusive">${label}</span>` : label;
        }).join(" / ")).join(" · ")}</div>
        <div>장비 ${display(row.eq)} · ${display(row.e)}</div>
        <div>탈것 ${display(row.h)}</div>
        ${choices.join("")}
      </div>`;
  });
  panel.innerHTML = `<summary>시트 추천과 대안 <span>추천 막료 ${escapeHtml(staff)}</span></summary>
      <p>${display(note.평가)}</p>
      <div class="sheet-units">${entries.join("")}</div>
      <p class="sheet-origin"><a href="${url}" target="_blank" rel="noopener noreferrer">원본 시트 ${escapeHtml(note.원본범위)} ↗</a>
       · 신규 효과는 해외판 자료를 기준으로 계산합니다.</p>`;
  panel.querySelectorAll(".sheet-choice").forEach(btn => {
    btn.addEventListener("click", () => {
      changes[Number(btn.dataset.option)]();
      renderSide(side);
    });
  });
}

function renderSide(side) {
  clearBattle();
  const st = STATE[side];
  renderSheetInfo(side, st);
  document.getElementById(`${side}-formation`).value = st.진형;
  document.getElementById(`${side}-spec`).value = st.병종특화 || "방어";
  renderTechPanel(side);

  const container = document.getElementById(`${side}-cards`);
  const access = META.season_access[st.시즌];
  renderAccess();
  const genNames = access.heroes;
  const formInfo = META.formations[st.진형];

  container.innerHTML = st.장수
    .map((u, idx) => {
      const g = META.generals[u.이름] || { faction: "?", troop: "?", unique_skill: "" };
      const curFac = u.국가 || g.faction || "군";
      const isConverted = g.faction && curFac !== g.faction;
      const rowName = formInfo ? formInfo.slots[String(idx + 1)] || "전열" : "전열";
      const facCls = curFac ? `fac-${curFac}` : "";
      const initial = (u.이름 || "?").replace(/^SP/, "").replace(/^군 /, "");
      const forced = st.막료적용 > 0 && st.막료?.[1] === u.이름 && META.staff_catalog.cards[st.막료[0]].troop;
      const changed = forced || u.병종전환 || (u.병종 && u.병종 !== g.troop);

      const locked = getLockedJangpumBB(u);
      // 장품 원본 이름으로 들어온 구형 프리셋도 고정 세트의 소유자로 판정한다.
      const bookOwner = locked && !JANGPUM_BB_MAP[u.이름] ? "장품 "+u.이름 : u.이름;
      const points = maxAllocPoints(u);
      const left = points - STAT_OPTS.slice(1).reduce((total, k) => total + (u.속성배분?.[k] || 0), 0);
      const gear = (label, prefix) => {
        const obj = u[label];
        return `<div class="gear-box">
          <div class="gear-title">${label}</div>
          ${[1,2].map(n=>{
            const kind = n===1 ? "특기" : "이펙트";
            const prop = n===1 ? "special" : "effect";
            const title = label+" "+n;
            const selected = obj[prop];
            return `<div class="gear-row">
              <select class="mini-select f-${prefix}-s${n}" aria-label="${title} 속성">${buildOptions(STAT_OPTS,obj["stat"+n],v=>v||"속성")}</select>
              <input class="mini-input f-${prefix}-v${n}" aria-label="${title} 수치" type="number" min="0" max="30" value="${obj["val"+n]||0}">
              <label class="gear-choice"><span>${kind}</span>
                <select class="mini-select f-${prefix}-${n===1?'sp':'ef'}" aria-label="${label} ${kind}" title="${escapeHtml(selected||kind)}">${getEquipOptSelect(label+"_"+kind,selected,"없음")}</select>
              </label>
            </div>`;
          }).join("")}
        </div>`;
      };
      return `
      <div class="unit-card" data-side="${side}" data-idx="${idx}" role="group" aria-label="${side==="left"?"아군":"적군"} ${idx+1}번 무장">
        <div class="unit-top">
          <div class="unit-identity">
            <div class="portrait-box ${facCls}" title="${escapeHtml(u.이름)}">
              ${g.portrait ? `<img src="../assets/heroes/${encodeURIComponent(g.portrait)}" alt="" onerror="this.style.display='none'; this.nextElementSibling.hidden=false" />` : ""}
              <span class="portrait-initial" ${g.portrait ? "hidden" : ""}>${u.이름.startsWith("SP") ? "<small>SP</small>" : ""}${escapeHtml(initial)}</span>
              <span class="portrait-row-tag">${escapeHtml(rowName)}</span>
            </div>
            <select class="mini-select f-name" aria-label="무장 이름" title="${escapeHtml(u.이름)}">${buildOptions(genNames, u.이름)}</select>
          </div>
          <div class="stat-panel">
            <div class="stat-grid" id="stats-${side}-${idx}">
              ${STAT_OPTS.slice(1).map(k=> {
                const value = u.속성배분?.[k] || 0;
                return `<div class="stat-cell" data-stat="${k}">
                  <button type="button" class="stat-open" aria-haspopup="dialog" aria-controls="statGuide"
                          aria-label="${escapeHtml(u.이름)} ${k} 설명" title="${STAT_HELP[k]}">
                    <span class="stat-label">${k}</span><output class="stat-total" aria-label="${k} 능력치">–</output>
                  </button>
                  <div class="point-box">
                    <input class="mini-input f-al-${k}" type="number" aria-label="${k} 배분" min="0" max="100" step="1" inputmode="numeric" value="${value}" title="${k}에 배분한 포인트">
                    <div class="point-steps">
                      ${[1,-1].map(dir=>`<button type="button" data-step="${dir}" aria-label="${k} ${dir>0?'증가':'감소'}" title="${k} ${dir>0?'+1':'−1'} · Shift 누르고 클릭하면 5포인트" ${(dir>0 ? left<=0 : value<=0)?"disabled":""}><i></i></button>`).join("")}
                    </div>
                  </div>
                </div>`;
              }).join("")}
            </div>
          </div>
        </div>
        <div class="alloc-head">
          <span class="alloc-rem${left<0?" alloc-over":""}" id="rem-${side}-${idx}">잔여 ${left} / ${points}</span>
          ${u.스탯메모 ? `<span class="alloc-memo" title="${escapeHtml(u.스탯메모)}">추천 ${escapeHtml(u.스탯메모.replace(/^전부 /,""))}</span>` : ""}
          <button type="button" class="stat-more" aria-haspopup="dialog" aria-controls="statGuide"
                  aria-label="${escapeHtml(u.이름)} 스탯 설명" title="스탯 효과와 계산 과정"><span>스탯 설명</span></button>
          <button type="button" class="mini-btn f-alloc-reset" aria-label="스탯 배분 초기화" title="배분 초기화">초기화</button>
        </div>
        <div class="meta-tags">
          <select class="tag-select f-faction ${isConverted ? "fac-converted" : ""}" title="국가 변경" aria-label="국가">
            ${buildOptions(FACTION_OPTS,curFac)}
          </select>
          ${st.시즌 === "시즌 6" ? `<select class="tag-select f-troop ${changed ? "fac-converted" : ""}" ${forced ? "disabled" : ""} title="${forced ? "막료를 끄면 원래 병종으로 돌아갑니다." : changed ? "병종 전환" : "병종 선택"}" aria-label="${escapeHtml(u.이름)} 병종">
            ${buildOptions(["방패병","기병","창병","궁병"], forced || u.병종 || g.troop)}
          </select>` : `<span class="tag" title="병종">${escapeHtml(g.troop || "–")}</span>`}
          <select class="mini-select f-grade" aria-label="무장 돌파" title="무장 돌파">${gradeOptions(u.돌파, "")}</select>
          <input class="mini-input f-level" aria-label="무장 레벨" type="number" min="1" max="50" value="${u.레벨}" title="무장 레벨">
        </div>

        <div class="section-label">전법</div>
        <div class="row-pair">
          <div class="mini-select unique-skill unique-locked" title="고유전법 (무장 고정)">${escapeHtml(SitePresets.skillLabel(u.전법[0] || g.unique_skill || "-"))}</div>
          <select class="mini-select f-skg0" title="고유전법 승품">${gradeOptions(u.전법돌파[0], "승")}</select>
        </div>
        <div class="row-pair">
          ${searchBoxHtml("f-sk1", "전법 1 검색...")}
          <select class="mini-select f-skg1" title="전법 1 돌파">${gradeOptions(u.전법돌파[1], "돌")}</select>
        </div>
        <div class="row-pair">
          ${searchBoxHtml("f-sk2", "전법 2 검색...")}
          <select class="mini-select f-skg2" title="전법 2 돌파">${gradeOptions(u.전법돌파[2], "돌")}</select>
        </div>

        ${[1, 2].map(i => u.전법[i] !== "재해 이용" ? "" : `
          <label class="skill-level">재해 이용
            <select class="tag-select f-level-skill" data-slot="${i}">
              ${buildOptions(["1", "10"], String(u.전법레벨[i]), v => v + "레벨")}
            </select>
          </label>`).join("")}
        <div class="section-label">병법${locked ? ' <small>장품 고정</small>' : ""}</div>
        <div class="book-row">
          ${locked ? locked.map(b => `<div class="book-fixed ${isHeroBook(bookOwner,b)?"is-exclusive":""}" title="${escapeHtml(bookLabel(b))} · 장품 고정 병법">${escapeHtml(bookLabel(b))}</div>`).join("")
            : [0,1,2].map(i=>searchBoxHtml("f-bb"+i,"병법 "+(i+1))).join("")}
        </div>
        ${gear("장비","eq")}
        ${gear("탈것","mt")}
      </div>`;
    })
    .join("");

  bindCardEvents(side);
  StrategyBattle.sideRendered(side,st);
  refreshPreview(side);
}

function bindCardEvents(side) {
  const container = document.getElementById(`${side}-cards`);
  container.querySelectorAll(".unit-card").forEach((card) => {
    const idx = Number(card.dataset.idx);
    const u = STATE[side].장수[idx];

    card.querySelector(".f-name").addEventListener("change", (e) => {
      const newName = e.target.value;
      if (!META.season_access[STATE[side].시즌].heroes.includes(newName)) return renderSide(side);
      const g = META.generals[newName] || {};
      const wasLocked = Boolean(getLockedJangpumBB(u));
      const staff = STATE[side].막료;
      if (staff && staff[1] === u.이름) staff[1] = newName;
      u.이름 = newName;
      u.병종 = g.troop;
      u.병종전환 = false;
      u.국가 = g.faction || "군";
      u.전법[0] = g.unique_skill || "";
      u.스탯메모 = "";
      if (JANGPUM_BB_MAP[newName]) {
        u.병법 = [...JANGPUM_BB_MAP[newName]];
      } else if (wasLocked) {
        u.병법 = ["", "", ""];
      }
      renderSide(side);
    });
    card.querySelector(".f-faction").addEventListener("change", (e) => {
      u.국가 = e.target.value;
      renderSide(side);
    });
    card.querySelector(".f-troop")?.addEventListener("change", (e) => {
      u.병종 = e.target.value;
      u.병종전환 = u.병종 !== META.generals[u.이름]?.troop;
      renderSide(side);
    });
    const updateAllocUI = () => {
      const mx = maxAllocPoints(u);
      const used = (u.속성배분.무력 || 0) + (u.속성배분.지력 || 0) + (u.속성배분.통솔 || 0) + (u.속성배분.선공 || 0);
      const rem = mx - used;
      const remEl = document.getElementById(`rem-${side}-${idx}`);
      if (remEl) {
        remEl.textContent = `잔여 ${rem} / ${mx}`;
        remEl.classList.toggle("alloc-over", rem < 0);
      }
      for(const cell of card.querySelectorAll(".stat-cell")) {
        const points = u.속성배분[cell.dataset.stat] || 0;
        cell.querySelector('[data-step="1"]').disabled = rem<=0;
        cell.querySelector('[data-step="-1"]').disabled = points<=0;
        cell.querySelector("input").setAttribute("aria-invalid",String(rem<0 && points>0));
      }
      if (rem >= 0) refreshPreview(side);
      else {
        ++previewId[side];
        remEl.textContent="초과 "+(-rem)+" / "+mx;
        setStatPreview(side, null, u.이름 + "의 초과한 포인트를 줄이면 다시 계산합니다.");
      }
    };

    card.querySelector(".f-grade").addEventListener("change", (e) => {
      u.돌파 = Number(e.target.value);
      // 독립 설정하는 고유전법은 직접 고른 승품을 유지한다.
      if (followsHeroGrade(u.이름)) {
        u.전법돌파[0] = u.돌파;
        card.querySelector(".f-skg0").value = u.돌파;
      }
      updateAllocUI();
    });
    card.querySelector(".f-level").addEventListener("change", (e) => {
      u.레벨 = Math.max(1,Math.min(50,Math.trunc(Number(e.target.value)||50)));
      e.target.value = u.레벨;
      updateAllocUI();
    });
    card.querySelector(".stat-more").addEventListener("click", () => {
      const stats = statPreviews[side]?.units?.[idx]?.stats || u.속성배분;
      const best = STAT_OPTS.slice(1).reduce((a, b) => (stats?.[b] || 0) > (stats?.[a] || 0) ? b : a);
      openStatGuide(side, idx, best);
    });
    card.querySelectorAll(".stat-cell").forEach(cell => {
      const stKey = cell.dataset.stat;
      cell.querySelector(".stat-open").addEventListener("click", () => openStatGuide(side, idx, stKey));
      const input = cell.querySelector("input");
      input.addEventListener("input", () => {
        const points = Math.min(100, Math.max(0,Math.trunc(Number(input.value)||0)));
        if (input.value!=="" && Number(input.value)!==points) input.value=points;
        u.속성배분[stKey] = points;
        clearBattle();
        updateAllocUI();
      });
      input.addEventListener("blur", () => {input.value=u.속성배분[stKey]||0;});
      cell.querySelectorAll("button[data-step]").forEach(btn => {
        btn.addEventListener("click", (event) => {
          const direction = Number(btn.dataset.step), prev = u.속성배분[stKey] || 0;
          const left = maxAllocPoints(u)-STAT_OPTS.slice(1).reduce((n,k)=>n+(u.속성배분[k]||0),0);
          const delta = Math.min(event.shiftKey ? 5 : 1, direction>0 ? Math.max(0,left) : prev);
          if (!delta) return;
          input.value=prev+direction*delta;
          input.dispatchEvent(new Event("input", {bubbles:true}));
        });
      });
    });
    card.querySelector(".f-alloc-reset").addEventListener("click", () => {
      clearBattle();
      u.속성배분 = { 무력: 0, 지력: 0, 통솔: 0, 선공: 0 };
      ["무력", "지력", "통솔", "선공"].forEach((k) => { card.querySelector(`.f-al-${k}`).value = 0; });
      updateAllocUI();
    });
    card.querySelectorAll(".f-level-skill").forEach(el => {
      el.addEventListener("change", () => { u.전법레벨[Number(el.dataset.slot)] = Number(el.value); });
    });
    const access = META.season_access[STATE[side].시즌];
    [1, 2].forEach((i) => {
      const skGroups = getSkillSearchGroups(allowedSkills(access, idx, STATE[side], i));
      attachSearchBox(card.querySelector(`.f-sk${i}`), skGroups, u.전법[i], (val) => {
        const changedLevel = [u.전법[i], val].some(v => v === "재해 이용" || /^(영\(影\)|반)·/.test(v));
        if (u.전법[i] !== val) u.전법레벨[i] = 10;
        u.전법[i] = val;
        if (changedLevel) return renderSide(side);
        renderSheetInfo(side, STATE[side]);
        refreshPreview(side);
      });
    });
    const bbGroups = getBingbeopSearchGroups(u.이름, access.locked_books);
    const lockedBB = getLockedJangpumBB(u);
    if (lockedBB) {
      u.병법 = [...lockedBB];
    }
    [0, 1, 2].forEach((i) => {
      card.querySelector(`.f-skg${i}`).addEventListener("change", (e) => {
        u.전법돌파[i] = skillGrade(e.target.value);
        refreshPreview(side);
      });
      if (!lockedBB) {
        attachSearchBox(card.querySelector(`.f-bb${i}`), bbGroups, u.병법[i], (val) => {
          u.병법[i] = val;
          renderSheetInfo(side, STATE[side]);
          refreshPreview(side);
        }, u.이름);
      }
    });

    const syncGear = (prefix, targetObj) => {
      card.querySelector(`.f-${prefix}-s1`).addEventListener("change", (e) => { targetObj.stat1 = e.target.value; refreshPreview(side); });
      card.querySelector(`.f-${prefix}-v1`).addEventListener("change", (e) => { targetObj.val1 = Number(e.target.value) || 0; refreshPreview(side); });
      card.querySelector(`.f-${prefix}-s2`).addEventListener("change", (e) => { targetObj.stat2 = e.target.value; refreshPreview(side); });
      card.querySelector(`.f-${prefix}-v2`).addEventListener("change", (e) => { targetObj.val2 = Number(e.target.value) || 0; refreshPreview(side); });
      for (const [key,field,label] of [["sp","special","특기"],["ef","effect","이펙트"]]) {
        card.querySelector(`.f-${prefix}-${key}`).addEventListener("change", e=>{
          targetObj[field]=e.target.value;
          e.target.title=e.target.value||label;
          refreshPreview(side);
        });
      }
    };
    syncGear("eq", u.장비);
    syncGear("mt", u.탈것);
  });
}

const STAT_HELP = {
  무력: "일반 공격과 대부분의 병기 피해를 높입니다. 상대의 통솔이 높을수록 같은 무력으로 주는 피해가 줄어듭니다.",
  지력: "책략 피해를 높이고 받는 책략 피해를 줄입니다. 책략 방어에는 간파 적용 후의 지력과 통솔의 평균을 씁니다. 일부 회복 전법도 지력의 영향을 받습니다.",
  통솔: "일반 공격과 병기 피해를 줄이고, 지력과 함께 책략 피해도 줄입니다. 관통은 병기 방어에 쓰는 통솔을 낮춥니다. 일반 공격의 기본 표적 확률은 진형과 생존 위치로 정해집니다.",
  선공: "같은 편에서는 선공이 높은 순으로 행동합니다. 양측에서 다음 차례인 두 무장 중 선공이 높은 쪽이 먼저 움직일 확률이 높습니다. ‘선봉의 사수’로 줄이는 피해량에도 영향을 줍니다.",
};
const statPreviews = {left: null, right: null};
let statGuide, statChoices;
const statNames = STAT_OPTS.slice(1);

function openingStat(unit, key) {
  // 표시용으로 소수 첫째 자리까지 반올림한 stats를 다시 반올림하면 1점 차이 날 수 있다.
  const info = unit?.stat_details?.[key];
  return info?.steps.at(-1)?.value ?? info?.base ?? unit?.stats?.[key];
}

function setStatPreview(side, units, message = "") {
  statPreviews[side] = {units, message};
  // 요청 중에는 이전 편성의 원장을 열지 않는다. 실패하면 카드의 수치도 지운다.
  if (units || message) {
    document.querySelectorAll(`#${side}-cards .unit-card`).forEach(card => {
      const unit = units?.[Number(card.dataset.idx)];
      card.querySelectorAll(".stat-cell").forEach(cell => {
        const k = cell.dataset.stat;
        const value = openingStat(unit, k);
        const button = cell.querySelector(".stat-open");
        const label = Number.isFinite(value) ? `${k} ${value.toFixed(2)}` : k;
        cell.querySelector(".stat-total").textContent = Number.isFinite(value) ? Math.round(value) : "–";
        button.title = `${label} · ${STAT_HELP[k]}\n${message || "눌러서 계산 과정 보기"}`;
        button.setAttribute("aria-label", `${STATE[side].장수[card.dataset.idx].이름} ${label} 설명`);
      });
    });
  }
  if (statGuide.open && statGuide.dataset.side === side) renderStatGuide();
}

function openStatGuide(side, idx, key) {
  const u = STATE[side].장수[idx];
  const g = META.generals[u.이름];
  const row = META.formations[STATE[side].진형]?.slots[String(idx + 1)] || "";
  Object.assign(statGuide.dataset, {side, idx, key});
  document.getElementById("statGuideTitle").textContent = u.이름 + " 스탯 설명";
  document.getElementById("statGuideUnit").textContent =
    `${side === "left" ? "아군" : "적군"} · ${u.레벨}레벨 · ${u.돌파}돌파 · ${STATE[side].진형} ${row}`;
  const img = document.getElementById("statGuidePortrait");
  img.hidden = !g?.portrait;
  if (g?.portrait) img.src = "../assets/heroes/" + encodeURIComponent(g.portrait);
  renderStatGuide();
  statGuide.showModal();
}

function renderStatGuide() {
  const {side, idx, key} = statGuide.dataset;
  const u = STATE[side].장수[idx];
  const preview = statPreviews[side];
  const data = preview?.units?.[idx];
  const info = data?.stat_details?.[key];
  for (const button of statChoices.children) {
    const k = button.dataset.key;
    const value = openingStat(data, k);
    button.setAttribute("aria-pressed", String(k === key));
    button.querySelector("b").textContent = Number.isFinite(value) ? Math.round(value) : "–";
  }
  statGuide.querySelector(".stat-guide-body").scrollTop = 0;
  document.getElementById("statGuideEffect").textContent = STAT_HELP[key];
  const panel = document.getElementById("statGuideSteps");
  if (!info) {
    panel.textContent = preview?.message || (data ? "계산 과정은 시뮬레이터 서버를 업데이트한 뒤 확인할 수 있습니다." : "능력치를 계산하고 있습니다.");
    return;
  }
  const fmt = value => Number(value).toFixed(2);
  const signed = value => (value >= 0 ? "+" : "−") + fmt(Math.abs(value));
  const end = openingStat(data, key);
  const limit = maxAllocPoints(u);
  const spent = statNames.reduce((n,k) => n + Number(u.속성배분?.[k] || 0), 0);
  panel.innerHTML = `
    <div class="stat-guide-summary">
      <h3>${key} 계산 과정</h3>
      <span>레벨당 ${signed(info.growth)}</span>
    </div>
    <table aria-label="${key} 단계별 변동">
      <thead><tr><th scope="col">적용 항목</th><th scope="col">증감</th><th scope="col">누적</th></tr></thead>
      <tbody>
        <tr><th scope="row">${Number(u.레벨)}레벨 기본</th><td>–</td><td>${fmt(info.base)}</td></tr>
        ${info.steps.map(step => `<tr>
          <th scope="row">${escapeHtml(step.label)}${step.note ? `<small>${escapeHtml(step.note)}</small>` : ""}</th>
          <td class="${step.delta < 0 ? "stat-decrease" : "stat-increase"}">${signed(step.delta)}</td>
          <td>${fmt(step.value)}</td>
        </tr>`).join("")}
      </tbody>
      <tfoot><tr><th scope="row">포진 ${key}</th><td>${signed(end - info.base)}</td><td>${fmt(end)}</td></tr></tfoot>
    </table>
    <div class="stat-guide-points"><b>배분 포인트 ${spent} / ${limit}</b>
      <span>10레벨마다 10점, 돌파마다 10점</span></div>
    <p class="stat-guide-note">표의 각 수치는 소수 둘째 자리까지, 카드에는 정수로 반올림해 표시합니다. 전투 시작 후 전법에 따라 수치가 달라질 수 있습니다.</p>`;
}

function bindStatGuide() {
  statGuide = document.getElementById("statGuide");
  statChoices = statGuide.querySelector(".stat-guide-choices");
  for (const key of statNames) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.key = key;
    button.innerHTML = `${key}<b></b>`;
    button.addEventListener("click", () => {
      statGuide.dataset.key = key;
      renderStatGuide();
    });
    statChoices.append(button);
  }
  statGuide.querySelector(".stat-guide-close").addEventListener("click", () => statGuide.close());
  document.getElementById("statGuidePortrait").addEventListener("error", e => { e.target.hidden = true; });
  statGuide.addEventListener("click", e => {
    if (e.target !== statGuide) return;
    const r = statGuide.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) statGuide.close();
  });
}

const previewId = {left: 0, right: 0};
async function refreshPreview(side) {
  const ticket = ++previewId[side];
  setStatPreview(side, null);
  document.getElementById(`${side}-deck-message`).textContent = "";
  try {
    const preview = stateToApiDeck(STATE[side]);
    // 장수·전법 조정 중에도 기본 속성은 미리 볼 수 있다. 전투 시에는 별도 검증한다.
    if (staffIssue(STATE[side])) preview.막료적용 = 0;
    const resp = await BattleEngine.request("/api/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(preview),
    });
    if (!resp.ok) {
      const error = await resp.json();
      if (ticket === previewId[side]) {
        const message = error.error || "편성을 확인해 주세요.";
        document.getElementById(`${side}-deck-message`).textContent = message;
        setStatPreview(side, null, message);
      }
      return;
    }
    const data = await resp.json();
    if (ticket !== previewId[side]) return;
    setStatPreview(side, data.units);
  } catch (err) {
    if (ticket !== previewId[side]) return;
    setStatPreview(side, null, "능력치를 계산하지 못했습니다. 편성을 확인해 주세요.");
    if (err.name !== "AbortError" && ticket === previewId[side])
      document.getElementById(side+"-deck-message").textContent = "능력치 계산에 실패했습니다. " + err.message;
  }
}

function getActivePresets(side) {
  const seasonEl = side ? document.getElementById(`${side}-season`) : null;
  const seasonKey = seasonEl ? seasonEl.value : META.seasons[0];
  if (seasonKey === "시즌 4 (검증 15덱)") {
    const useReal = document.getElementById("useRealGrade").checked;
    if (useReal && META.real_grade_presets && Object.keys(META.real_grade_presets).length) {
      return META.real_grade_presets;
    }
    return META.presets;
  }
  return (META.season_presets && META.season_presets[seasonKey]) || META.presets;
}

function allowedSkills(access, index, st, slot) {
  const other = st.장수.flatMap((h, i) => h.전법.filter((s, j) => s && (index !== i || slot !== j)));
  const shadows = other.filter(x => x.startsWith("영(影)·")).length;
  const mirrored = other.some(x => x.startsWith("반·"));
  return access.skills.filter(sk => {
    if (sk.startsWith("영(影)·") && access.shadow != null && shadows >= access.shadow) return false;
    if (sk.startsWith("반·") && mirrored) return false;
    return true;
  });
}

function availableDecks(side, wanted) {
  const presets = getActivePresets(side);
  const keys = Object.keys(presets);
  const chosen = keys.includes(wanted) ? wanted : keys[0];
  document.getElementById(`${side}-preset`).innerHTML = buildOptions(keys, chosen);
  return {presets, chosen};
}

function chooseDeck(side, wanted) {
  const useReal = document.getElementById("useRealGrade").checked &&
    document.getElementById(side+"-season").value === META.seasons[0];
  const {presets, chosen} = availableDecks(side, wanted);
  STATE[side] = presetToState(presets[chosen], useReal, STATE[side]?.군사기술);
  document.getElementById(`${side}-deck-message`).textContent = "";
  renderSide(side);
}

function populateSideControls(side, defaultPresetKey, season) {
  document.getElementById(`${side}-season`).innerHTML = buildOptions(META.seasons, season, formatSeason);
  document.getElementById(`${side}-formation`).innerHTML = buildOptions(Object.keys(META.formations), "안형진");
  chooseDeck(side, defaultPresetKey);
}

// 양쪽 편성은 독립적으로 두고, 같은 시즌의 학습 정보는 한 번만 표시한다.
function seasonChanges(key, previous) {
  const access = META.season_access[key];
  const list = (label, current, before) => {
    const added = current.filter(item=>!before.includes(item));
    return added.length ? `<dt>${label}</dt><dd>${escapeHtml(added.map(SitePresets.skillLabel).join(" · "))}</dd>` : "";
  };
  const note = key === "시즌 4" ? "진영 전법 4종을 포함합니다."
    : key === "시즌 5" ? "장품 무장과 연의 전법은 한실의 융성에서만 선택할 수 있습니다."
    : key === "시즌 6" ? "진창지위 막료 14종과 시트에 나온 영 전법 3종을 포함합니다."
    : "이 시즌까지 출시된 무장과 학습 전법을 선택할 수 있습니다.";
  const shadow = access.shadow != null ? ` 영 전법은 부대당 최대 ${access.shadow}개입니다.` : "";
  return `<div class="season-note-head"><strong>${escapeHtml(access.name)}</strong> ${note}${shadow}</div>
    ${previous ? `<dl>${list("추가 무장",access.heroes,previous.heroes)}
      ${list("추가 전법",access.skills,previous.skills)}
      ${list("잠긴 무장",previous.heroes,access.heroes)}
      ${list("잠긴 전법",previous.skills,access.skills)}</dl>` : ""}`;
}

function bindSeasonOverview() {
  const toggle=document.getElementById("seasonOverview");
  const panel=document.getElementById("seasonAccess");
  toggle.addEventListener("click",()=>{
    panel.hidden=!panel.hidden;
    toggle.setAttribute("aria-expanded", String(!panel.hidden));
  });
  panel.addEventListener("keydown", e=>{
    if (e.key==="Escape") {toggle.click(); toggle.focus();}
  });
  panel.addEventListener("click",e=>{
    const tab=e.target.closest("button[data-season]");
    if (!tab) return;
    const detail=document.getElementById(tab.getAttribute("aria-controls"));
    detail.hidden=!detail.hidden;
    tab.setAttribute("aria-expanded",String(!detail.hidden));
  });
}

function renderAccess() {
  const summary=document.getElementById("seasonCounts");
  if (!summary) return;
  const sides=["left","right"].filter(s=>STATE[s]?.시즌).map(s=>({
    side:s, key:STATE[s].시즌, title:s==="left"?"아군":"적군",
    group:document.getElementById(s+"-season").value,
    count:document.getElementById(s+"-preset").options.length,
  }));
  const real=document.getElementById("useRealGrade").checked;
  const signature=JSON.stringify([sides,real]);
  if (summary.dataset.selection===signature) return;
  summary.dataset.selection=signature;
  const keys=Object.keys(META.season_access).sort((a,b)=>a.localeCompare(b,"ko",{numeric:true}));
  const selected=[...new Set(sides.map(s=>s.key))];
  const badge = s=>`<span class="which-${s.side}">${s.title}</span>`;
  const counts=(v)=>`<span>무장 <b>${v.heroes.length}</b>명</span> <span>학습 전법 <b>${v.skills.length}</b>개</span>`;
  summary.innerHTML=selected.map(key=>{
    const teams=sides.filter(s=>s.key===key);
    const num=new Set(teams.map(s=>s.group)).size>1 ?
      teams.map(s=>`${badge(s)} <b>${s.count}</b>개`).join(" · ") : `<b>${teams[0].count}</b>개`;
    return `<span class="season-current"><strong>${selected.length>1 ? badge(teams[0])+" " : ""}${escapeHtml(key)}</strong>
      ${counts(META.season_access[key])} <span>프리셋 ${num}</span></span>`;
  }).join("");
  const notes=[], options=[];
  for (const [i,key] of keys.entries()) {
    const on=selected.includes(key);
    const teams=sides.filter(s=>s.key===key);
    const a=META.season_access[key];
    const sizes=META.seasons.filter(name=>name.split(" (")[0]===key).map(name=>{
      const checked=name.includes("검증");
      const sets=checked ? (real && Object.keys(META.real_grade_presets||{}).length ? META.real_grade_presets : META.presets)
        : META.season_presets[name];
      return (checked ? "검증 " : key==="시즌 4" ? "W2 " : "")+Object.keys(sets||{}).length+"개";
    });
    const id="season-note-"+i;
    const mark=teams.length===2?"양쪽":teams.map(badge).join(" ");
    options.push(`<button type="button" data-season="${escapeHtml(key)}" aria-expanded="${on}" aria-controls="${id}">
      <strong>${escapeHtml(key)}<small>${mark}</small></strong>
      <span class="season-totals">${counts(a)}</span>
      <span>프리셋 ${sizes.join(" · ")}</span>
    </button>`);
    notes.push(`<article id="${id}" ${on ? "" : "hidden"}>${seasonChanges(key,META.season_access[keys[i-1]])}</article>`);
  }
  document.getElementById("seasonChoices").innerHTML=options.join("");
  document.getElementById("seasonNotes").innerHTML=notes.join("");
}

function renderResults(data, sentPayload) {
  const sec = document.getElementById("resultsSection");
  sec.classList.remove("hidden");

  const s = data.summary;
  // 구버전 응답은 전부 무승부일 때 시트식 승률 50%를 반환했다.
  const allDraws = (s.draw === s.runs && s.runs > 0) || (s.left_win === 0 && s.right_win === 0);
  const sheetRate = allDraws || !Number.isFinite(s.sheet_left_rate)
    ? "집계 불가" : `${s.sheet_left_rate}%`;
  const warnings = Array.isArray(data.warnings)
    ? [...new Set(data.warnings.filter(text => typeof text === "string" && text.trim()))] : [];
  const countLabel = n => Number.isFinite(n) ? `${n.toLocaleString("ko-KR", { maximumFractionDigits: 2 })}회` : "—";
  document.getElementById("summaryBar").innerHTML = `
    <div class="win-numbers">
      <div class="win-left">아군 승률 ${s.left_win_rate}% <small style="font-size:12px;color:#94a3b8" title="승패가 결정된 전투만 집계합니다.">(무승부 제외 ${sheetRate})</small></div>
      <div class="win-center">
        <strong>${s.runs}회 시뮬레이션</strong> · 무승부 ${s.draw_rate}% · 평균 ${s.avg_turns}턴 · 시드 ${sentPayload.seed}<br/>
        ${escapeHtml(s.battle_label)} · 사망률은 전투 중 ${s.during_pct}%, 종료 후 부상병의 ${s.after_pct}%<br/>
        평균 병력 감소 · 아군 ${s.left_avg_loss.toLocaleString()} vs 적군 ${s.right_avg_loss.toLocaleString()}<br/>
        평균 병력 손실 · 아군 ${s.left_avg_dead.toLocaleString()} vs 적군 ${s.right_avg_dead.toLocaleString()} (최종 사망)
      </div>
      <div class="win-right">적군 승률 ${s.right_win_rate}%</div>
    </div>
    <div class="win-gauge">
      <div class="gauge-left" style="width:${s.left_win_rate}%"></div>
      <div class="gauge-draw" style="width:${s.draw_rate}%"></div>
      <div class="gauge-right" style="width:${s.right_win_rate}%"></div>
    </div>
    ${warnings.length ? `<div class="sim-warnings" role="status">
      <strong>결과 해석 시 주의</strong>
      <ul>${warnings.map(text => `<li>${escapeHtml(text)}</li>`).join("")}</ul>
    </div>` : ""}
    ${s.jao_model ? `<div class="res-legend">위연 · ${escapeHtml(s.jao_model)} · 직격과 출혈에 같은 병기 피해 공식을 적용했습니다.</div>` : ""}
    <div class="res-legend">전투 1회당 평균입니다. 발동 횟수와 타격 횟수는 다를 수 있으며, 집계하지 않은 항목은 —로 표시합니다.</div>
    <button type="button" id="toBattleReport" class="br-jump">상세 전보 보기 ↓</button>
    <button type="button" id="backToTeams" class="br-jump">편성으로 돌아가기 ↑</button>
  `;

  const renderSideCards = (elId, units) => {
    const maxDmg = Math.max(1, ...units.flatMap((u) => u.skills.map((k) => Math.max(k.damage, k.heal))));
    document.getElementById(elId).innerHTML = units
      .map((u) => {
        const rows = u.skills
          .map((sk) => {
            const pct = Math.min(100, Math.round((Math.max(sk.damage, sk.heal) / maxDmg) * 100));
            const healOnly = sk.damage === 0 && sk.heal > 0;
            const valParts = [];
            if (sk.damage > 0 || sk.heal === 0) valParts.push(`피해 ${sk.damage.toLocaleString()}`);
            if (sk.heal > 0) valParts.push(`<span style="color:#4ade80">회복 ${sk.heal.toLocaleString()}</span>`);
            return `
            <div class="skill-stat-row">
              <div class="skill-stat-top">
                <span class="skill-stat-name ${sk.is_unique ? "is-unique" : ""}">${escapeHtml(sk.name)}</span>
                <span>${valParts.join(" / ")}</span>
              </div>
              <div class="skill-counts">
                <span>${sk.name === "철옹성" ? "포진 발동" : "발동"} ${countLabel(sk.casts)}</span>
                <span>${sk.redirects == null ? "타격 " + countLabel(sk.hits) : "대리 피격 " + countLabel(sk.redirects)}</span>
              </div>
              ${sk.choseon ? `
                <div class="skill-counts" title="위 발동 횟수에 기본 초선차전과 피격 시 발동한 융중대를 모두 포함합니다.">
                  <span>기본 ${countLabel(sk.choseon["기본"])} · 피해 ${sk.choseon["기본 피해"].toLocaleString()}</span>
                  <span>융중대 ${countLabel(sk.choseon["융중대"])} · 피해 ${sk.choseon["융중대 피해"].toLocaleString()}</span>
                </div>` : ""}
              ${sk.defense ? `
                <div class="skill-counts" title="대상별 부여 성공에는 방어 2중첩 상한에서 성공한 횟수도 포함됩니다.">
                  <span>방어 부여 ${countLabel(sk.defense["부여"])}</span>
                  ${sk.defense["상한"] > 0 ? `<span>그중 상한 ${countLabel(sk.defense["상한"])}</span>` : ""}
                  ${sk.defense["소모 반응"] == null ? "" : `<span>소모 반응 ${countLabel(sk.defense["소모 반응"])}</span>`}
                  ${sk.defense["초과 공격"] == null ? "" : `<span>초과 공격 ${countLabel(sk.defense["초과 공격"])}</span>`}
                </div>` : ""}
              ${sk.bleed_damage == null ? "" : `<div class="skill-counts"><span>직격 ${sk.direct_damage.toLocaleString()}</span><span>출혈 ${sk.bleed_damage.toLocaleString()}</span></div>`}
              <div class="skill-bar-bg">
                <div class="skill-bar-fill ${healOnly ? "heal-only" : ""}" style="width:${pct}%"></div>
              </div>
            </div>`;
          })
          .join("");

        return `
        <div class="res-card">
          <div class="res-head">
            <span class="res-name"><span class="res-team">${elId==="left-results"?"아군":"적군"}</span>${escapeHtml(u.name)}</span>
            <span class="res-totals">
              <span class="res-dmg">총 피해 ${u.total_damage.toLocaleString()}</span>
              ${u.total_heal > 0 ? `<span class="res-heal">회복 ${u.total_heal.toLocaleString()}</span>` : ""}
            </span>
          </div>
          ${u.remaining_mean == null ? "" : `<div class="skill-counts"><span>평균 잔여 병력 ${u.remaining_mean.toLocaleString()}명</span><span>생존율 ${u.survival_pct}%</span></div>`}
          ${rows}
        </div>`;
      })
      .join("");
  };

  renderSideCards("left-results", data.left_units);
  renderSideCards("right-results", data.right_units);
  const panel = document.getElementById("battleReport");
  const host = document.getElementById("reportHost");
  const title = document.getElementById("reportTitle");
  document.getElementById("toBattleReport").onclick = () => {
    panel.open = true;
    panel.scrollIntoView({block: "start"});
    title.focus({preventScroll:true});
  };
  document.getElementById("backToTeams").onclick = () => {
    window.scrollTo(0,0);
    document.getElementById("swapBtn").focus({preventScroll:true});
  };
  const chooser = document.getElementById("reportChooser");
  chooser.hidden = true;
  chooser.replaceChildren();
  const rep = data.sample_report;
  panel.classList.toggle("is-detailed", !!rep);
  if (rep && typeof showBattleReport === "function") {
    const portraits = {};
    for (const [id, u] of Object.entries(rep.units)) {
      const img = META.generals[u.name]?.portrait;
      if (img) portraits[id] = "../assets/heroes/" + encodeURIComponent(img);
    }
    LAST_SAMPLE_TURNS = data.sample_turns || [];
    LAST_SAMPLE_LOG = data.sample_log || [];
    title.textContent = "전투 전보";
    mountBattleReports(chooser, host, data, portraits, sentPayload);
  } else {
    title.textContent = "첫 경기 전투 로그";
    host.replaceChildren(document.getElementById("legacyReport").content.cloneNode(true));
    renderSampleLog(data.sample_turns || [], data.sample_log || []);
  }
}

let LAST_SAMPLE_LOG = [];
let LAST_SAMPLE_TURNS = [];

// 이전 서버의 텍스트 로그도 상세 전보와 같은 병법 이름을 쓴다.
function legacyBookLine(line, rich=false) {
  const show = rich ? escapeHtml : text=>text;
  if (!line.includes("【병법】")) return show(line);
  const owner=line.match(/\[(?:아군|적군)·([^\]]+)\]/)?.[1];
  return line.split(/(<[^<>]+>(?:선본|null|상권|하권|수기|잔편|산편)?)/g).map((piece,i)=>{
    if (i%2===0) return show(piece);
    const label=show(bookLabel(piece));
    return rich && isHeroBook(owner,piece) ? `<b class="is-exclusive">${label}</b>` : label;
  }).join("");
}
function formatLogLineHtml(line) {
  let cls = "log-line";
  if (line.includes("════ 전투 종료")) cls += " log-end";
  else if (line.includes("════") || line.includes("━━━━") || line.startsWith("[제 ")) cls += " log-hdr";
  else if (line.startsWith("▶ ")) cls += " log-subhdr";
  else if (line.includes("── ") && line.includes("행동")) cls += " log-act";
  else if (line.includes("전투 불가")) cls += " log-ko";
  else if (line.includes("병력") && line.includes("손실")) cls += " log-dmg";
  else if (line.includes("병력") && line.includes("회복")) cls += " log-heal";
  else if (line.trim().startsWith("↳")) cls += " log-eff";

  let html = legacyBookLine(line,true);
  html = html.replace(/\[아군·([^\]]+)\]/g, '<span class="tag-ally">[아군·$1]</span>');
  html = html.replace(/\[적군·([^\]]+)\]/g, '<span class="tag-enemy">[적군·$1]</span>');
  return `<div class="${cls}">${html}</div>`;
}

function renderSampleLog(turns, fullLines) {
  LAST_SAMPLE_TURNS = turns;
  LAST_SAMPLE_LOG = fullLines;
  const tabsEl = document.getElementById("logTabs");
  const viewEl = document.getElementById("sampleLog");
  if (!tabsEl || !viewEl) return;

  // 방어 획득과 소모를 첫 경기에서 시간순으로 모은다. 전체 로그와 복사 원문은 유지한다.
  const defenseLines = fullLines.filter(l =>
    /금성의 철벽|연의·경무장|철옹성|\[방어\] 소모|\[병법-병령\]/.test(l));
  // 실제 발동만 모은다. 포진 효과와 피해 줄은 횟수에서 제외한다.
  const choseonLines = fullLines.filter(l => l.includes("[초선차전(예측)]"));
  const bonusCount = choseonLines.filter(l => l.includes("<융중대>-초선차전")).length;
  const drawFilter = (filterKey) => {
    tabsEl.querySelectorAll(".log-tab").forEach((b) => b.classList.toggle("active", b.dataset.turn === filterKey));
    let lines = [];
    if (filterKey === "choseon") {
      lines = choseonLines;
    } else if (filterKey === "defense") {
      lines = defenseLines;
    } else if (filterKey === "all") {
      for (const t of turns) {
        const prefix = t.turn === 0 ? "[포진]" : `[${t.turn}턴]`;
        for (const l of t.lines) lines.push(`${prefix} ${l}`);
      }
      if (!lines.length) lines = fullLines;
    } else {
      const target = turns.find((t) => String(t.turn) === filterKey);
      if (target) lines = target.lines;
    }
    viewEl.innerHTML = lines.map(formatLogLineHtml).join("");
    viewEl.scrollTop = 0;
  };

  const tabBtns = [`<button type="button" class="log-tab active" data-turn="all">전체 (${fullLines.length}줄)</button>`];
  for (const t of turns) {
    tabBtns.push(`<button type="button" class="log-tab" data-turn="${t.turn}">${escapeHtml(t.label)} (${t.lines.length})</button>`);
  }
  if (defenseLines.length) {
    tabBtns.push(`<button type="button" class="log-tab" data-turn="defense" title="포진부터 마지막 턴까지 금성의 철벽, 연의·경무장, 철옹성과 관련 방어 기록">방어 전법 (${defenseLines.length}줄)</button>`);
  }
  if (choseonLines.length) {
    const split = bonusCount ? ` · 융중대 ${bonusCount}회 포함` : "";
    tabBtns.push(`<button type="button" class="log-tab" data-turn="choseon" title="예시 전투 양측의 초선차전 발동 순서">초선차전 (${choseonLines.length}회${split})</button>`);
  }
  tabsEl.innerHTML = tabBtns.join("");
  tabsEl.querySelectorAll(".log-tab").forEach((b) => {
    b.addEventListener("click", () => drawFilter(b.dataset.turn));
  });

  const copyBtn = document.getElementById("copyLogBtn");
  if (copyBtn) {
    copyBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(LAST_SAMPLE_LOG.map(line=>legacyBookLine(line)).join("\n"));
        copyBtn.textContent = "복사 완료!";
        setTimeout(() => { copyBtn.textContent = "전체 로그 복사"; }, 1200);
      } catch (e) {
        copyBtn.textContent = "복사 실패";
      }
    };
  }

  drawFilter("all");
}

let editRevision = 0;
function clearBattle() {
  editRevision++;
  const status = document.getElementById("statusText");
  if (status?.dataset.staffIssue) {
    delete status.dataset.staffIssue;
    status.textContent = "편성 변경됨";
  }
  const results = document.getElementById("resultsSection");
  if (results && !results.classList.contains("hidden")) {
    results.classList.add("hidden");
    document.getElementById("statusText").textContent = "편성 변경됨";
  }
}

async function runBattle() {
  const btn = document.getElementById("battleBtn");
  const status = document.getElementById("statusText");
  const input = document.getElementById("runsInput");
  const runs = Math.max(1, Math.min(2000, Math.floor(Number(input.value) || 10)));
  input.value = runs;
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active",Number(c.dataset.runs)===runs));

  for (const side of ["left", "right"]) {
    const issue = staffIssue(STATE[side]);
    if (issue) {
      status.dataset.staffIssue = "1";
      status.textContent = (side === "left" ? "아군 " : "적군 ") + issue;
      document.getElementById(side + "-staff-name").focus();
      return;
    }
  }
  btn.disabled = true;
  document.getElementById("cancelBattle").hidden = false;
  const revision = editRevision;
  status.textContent = `${runs}회 시뮬레이션 계산 중...`;
  const t0 = performance.now();
  try {
    const sentPayload = {
      left: stateToApiDeck(STATE.left),
      right: stateToApiDeck(STATE.right),
      battle_mode: document.getElementById("battleMode").value,
      runs,
      // 실행마다 새 시드를 쓴다. 판별로 1씩 늘리므로 범위를 넓게 잡아 묶음이 겹치지 않게 한다.
      seed: 1 + Math.floor(Math.random() * 1e9),
    };
    const resp = await BattleEngine.request("/api/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sentPayload),
    });
    const data = await resp.json();
    if (revision !== editRevision) {
      status.textContent = "편성이 바뀌어 이전 결과를 표시하지 않았습니다.";
      return;
    }
    if (!resp.ok || data.error) {
      status.textContent = `오류: ${data.error || resp.status}`;
      return;
    }
    const sec = ((performance.now() - t0) / 1000).toFixed(2);
    status.textContent = `완료 (${sec}초)`;
    renderResults(data, sentPayload);
    document.getElementById("cancelBattle").hidden = true;
    document.getElementById("resultsSection").scrollIntoView({block:"start"});
  } catch (err) {
    status.textContent = err.name === "AbortError" ? "계산을 중지했습니다." : "계산 오류 · " + err.message;
  } finally {
    document.getElementById("cancelBattle").hidden = true;
    btn.disabled = !BattleEngine.ready;
  }
}

async function init() {
  bindStatGuide();
  const resp = await fetch("meta.json");
  META = await resp.json();
  bindSeasonOverview();

  StrategyBattle.mount();

  ["left", "right"].forEach((side) => {
    document.getElementById(`${side}-season`).addEventListener("change", () => {
      chooseDeck(side);
    });
    document.getElementById(`${side}-preset`).addEventListener("change", (e) => {
      chooseDeck(side, e.target.value);
    });
    bindStaff(side);
    document.getElementById(`${side}-tech-btn`).addEventListener("click", () => {
      const panel = document.getElementById(`${side}-tech-panel`);
      const btn = document.getElementById(`${side}-tech-btn`);
      const isHidden = panel.classList.toggle("hidden");
      btn.classList.toggle("open", !isHidden);
    });
    document.getElementById(`${side}-formation`).addEventListener("change", (e) => {
      STATE[side].진형 = e.target.value;
      renderSide(side);
    });
    document.getElementById(`${side}-spec`).addEventListener("change", (e) => {
      STATE[side].병종특화 = e.target.value;
      refreshPreview(side);
    });
  });

  document.addEventListener("change", (e) => {
    if (e.target.closest(".unit-card") || e.target.id.endsWith("-spec")) clearBattle();
  }, true);
  document.getElementById("useRealGrade").addEventListener("change", () => {
    ["left", "right"].forEach(side => {
      if (document.getElementById(`${side}-season`).value === META.seasons[0]) {
        chooseDeck(side, document.getElementById(`${side}-preset`).value);
      }
    });
  });

  document.getElementById("swapBtn").addEventListener("click", () => {
    [STATE.left, STATE.right] = [STATE.right, STATE.left];
    const lp = document.getElementById("left-preset").value;
    const rp = document.getElementById("right-preset").value;
    const ls = document.getElementById("left-season");
    const rs = document.getElementById("right-season");
    [ls.value, rs.value] = [rs.value, ls.value];
    availableDecks("left", rp);
    availableDecks("right", lp);
    for (const side of ["left", "right"]) {
      document.getElementById(`${side}-deck-message`).textContent = "";
      renderSide(side);
    }
  });

  document.querySelectorAll(".chip").forEach((c) => {
    c.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
      c.classList.add("active");
      document.getElementById("runsInput").value = c.dataset.runs;
    });
  });

  document.getElementById("battleMode").addEventListener("change", clearBattle);
  document.getElementById("battleBtn").addEventListener("click", runBattle);
}

StrategyBattle.connect(init);
