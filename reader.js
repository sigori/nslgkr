'use strict';
// Edition names are shown separately from stable sheet keys and season numbers.
const seasonEdition=(()=>{
  const {listing,refs}=window.SAMGUK.editions;
  const edition=(sid)=>listing[sid-1];
  const alias=(sid,t)=>[edition(sid)[0],edition(sid)[1],edition(sid)[2],edition(sid)[4],'시즌 '+sid].some(s=>raw(s).includes(t));
  function tag(sid,isTW){
    return sid>=6||isTW?`<span class="ed-badge">대만판 ${h(edition(sid)[0])}${sid>=6?' · 참고':''}</span>`:'';
  }
  function line(sid){
    const [code,,name]=edition(sid);
    return `${worldBook.entry(sid,true)}<nav class="ed-short" aria-label="같은 시즌의 대만 자료">
      <span><span class="ed-label">대만판</span> <strong lang="zh-Hant">${h(code)} · ${h(name)}</strong></span>
      <button data-sid="${sid}" data-route="season/taiwan">${sid>=6?'시즌 비교':'한국판과 비교'} ${ic('right',15)}</button></nav>`;
  }
  function matrix(sid){
    const row=([code,kr,tw,tip],i)=>`<button type="button" data-sid="${i+1}" data-route="season/taiwan">
      <span class="ed-id">${h(code)}</span><span><b>${h(kr)} <small lang="zh-Hant">${h(tw)}</small></b><span>${h(tip)}</span></span>${ic('right',16)}</button>`;
    return `<nav class="ed-list" aria-label="시즌별 한국판과 대만판 비교">
      <h2>다른 시즌 비교</h2><p>현재 대만 공략소의 분류입니다. 진창지위와 적벽경도는 대만판 기준으로 정리했습니다.</p>
      <div>${listing.map((r,i)=>i+1===sid?'':row(r,i)).join('')}</div></nav>`;
  }
  function footer(sid,page){
    const ids=page.refs||[];
    const entry=key=>{
      const [from,title,url]=refs[key];
      if(!url.startsWith('https://'))return '';
      return `<a href="${h(url)}" target="_blank" rel="noopener noreferrer"><span>${h(from)}</span>${h(title)} ${ic('link',13)}</a>`;
    };
    const desc=page.edition==='tw'||sid>=6?'대만판 참고 자료':ids.length?'참고 자료':'한국판 게임 내 안내';
    return `<footer class="ed-sources"><div class="fg-source">${ic('book',16)} ${desc} · 2026년 12월 기준</div>
      ${ids.length?`<div class="ed-links">${ids.map(entry).join('')}</div>`:''}</footer>`;
  }
  return {alias,tag,line,matrix,footer};
})();

// Season 5. The three independent schematic views use their own 0–1000 display grids.
// The guide owns the Korean region pairings, gate schedules and reference links.
const hanMap=(()=>{
  const guide=id=>window.SEASON_GUIDE.find(c=>c.id===id);
  const pairing=guide('overview').blocks.find(b=>b.type==='table'&&b.labels.includes('시작 지역')).rows;
  const openings=guide('palace').blocks.find(b=>b.type==='table').rows;
  const north='#15695f',south='#ac492d',gold='#88601b',ink='#263e38';
  const paths=[
    // id, start, 13, pass, 18, direction of support, displayed points on field and perimeter, distances in tiles
    ['sangdang','상당','온현','맹진관','평현','평음',
      [[425,135],[414,355],[455,400],[470,428]],[[392,171],[433,248],[310,330]],
      [['맹진관','평현',56],['맹진관','평음',203],['광양문','직리북 궐문',67]]],
    ['wigun','위군','무덕','오사진','공현','',
      [[617,209],[647,383],[604,390],[585,407]],[[803,238],[742,266],[566,216]],
      [['오사진','공현',49],['하문','천연지 궐문',94],['천연지 궐문','집금오 궐문',115],['천연지 궐문','적천 궐문',114]]],
    ['jinryu','진류','호정','호뢰관','성고','연수성',
      [[844,441],[658,551],[632,531],[606,525]],[[855,597],[782,565],[682,690]],
      [['호뢰관','성고',51],['호뢰관','연수성',209],['중동문','관서 궐문',68]]],
    ['pyeongji','평지','동원','소평진','하음','평음',
      [[152,436],[306,484],[350,466],[379,478]],[[146,391],[223,435],[310,330]],
      [['소평진','하음 성터',54],['소평진','평음',217],['광양문','호분위 궐문',68]]],
    ['namyang','남양','신안','함곡관','하남','',
      [[500,866],[313,617],[354,620],[377,596]],[[205,780],[262,740],[437,780]],
      [['함곡관','하남',51],['평성문','소원북 궐문',83],['소원북 궐문','직리동 궐문',110],['소원북 궐문','조회전 궐문',110]]],
    ['yeongcheon','영천','양성','환원관','구씨','연수성',
      [[771,645],[519,665],[521,637],[511,610]],[[605,850],[570,776],[682,690]],
      [['환원관','구씨',60],['환원관','연수성',219],['중동문','고묘 궐문',67]]]
  ].map(([id,name,town,gate,city,flank,field,rim,walk],i)=>{
    const [side,,area]=pairing.find(row=>row[1]===name);
    return {id,name,side,area,town,gate,city,flank,field,rim,walk,color:i<3?north:south};
  });
  // Each start has two border passes. The paired symbols are decree-linked strongholds.
  const passes=[
    [['형성',318,251,344,415],['맹문애',435,251,451,324]],
    [['남구',488,215,614,366],['업성',695,315,649,355]],
    [['산조',713,344,683,522],['개봉',818,493,685,584]],
    [['경향',114,538,283,569],['익성',244,453,251,524]],
    [['석현',342,768,211,642],['노양',406,766,373,679]],
    [['장사',690,608,584,653],['곤양',652,719,473,717]]
  ];
  const districts=[
    // Start region and resource region share a hue. Edges serve as schematic boundaries.
    ['M500 15 574 89 497 203 438 268 293 265 257 258Z','M257 258 293 265 438 268 469 365 365 486 257 454Z'],
    ['M574 89 788 303 700 341 625 300 512 267 476 231 497 203Z','M438 268 476 231 512 267 625 300 700 341 672 432 636 468 469 365Z'],
    ['M788 303 985 500 919 566 824 536 757 462 700 341Z','M700 341 757 462 824 536 723 579 660 636 587 612 636 468 672 432Z'],
    ['M257 258 257 454 172 528 80 565 15 500Z','M80 565 172 528 257 454 365 486 310 623 172 657Z'],
    ['M318 803 395 780 460 800 630 815 594 891 500 985Z','M172 657 310 623 440 721 395 780 318 803Z'],
    ['M824 536 919 566 594 891 630 815 642 741 671 699 660 636 723 579Z','M440 721 587 612 660 636 671 699 642 741 630 815 460 800 395 780Z']
  ];
  const gates=[
    ['상서문',569,42],['하문',859,129],['곡문',949,417],['상동문',813,601],
    ['중동문',755,752],['선평문',615,803],['개양문',430,939],['평성문',147,847],
    ['진문',52,568],['서양문',184,383],['광양문',236,231],['옹문',390,176]
  ].map(([name,x,y])=>[name,x,y,openings.find(([time,list])=>list.split(' · ').includes(name))[0].split('일')[0]]);
  const halls=[['덕양전',652,340],['사직',500,493],['운대전',345,650]];
  const palaces=[['탁룡원',622,110],['보광리',808,183],['위위부',442,233],['금시',286,283],['태창',881,373],['직리',239,436],['영안궁',759,551],['직리원',122,615],['영화리',710,706],['사공부',560,755],['소원',198,798],['태위부',382,871]];
  const inside=[['광풍원',752,131],['우림위',493,179],['방림원',859,238],['호분위',390,282],['직리북',289,384],['직리남',187,487],['무고',813,501],['고묘',710,602],['소원서',143,750],['소원동',251,852],['관서',609,703],['사도부',508,805]];
  const strongholds=[['천연지',755,236],['집금오',495,285],['적천',706,496],['직리동',292,491],['소원북',249,750],['조회전',505,702]];
  // Positions of facility symbols measured on the corresponding W10 battlefield.
  const towers=[[312,305],[153,616],[169,644],[194,670],[214,634],[238,612],[221,592],[244,568],[259,658],[308,582],[380,500],[369,442],[395,430],[391,456],[436,387],[448,360],[463,383],[507,372],[589,300],[574,234],[599,209],[619,225],[642,202],[625,140],[652,157],[677,182],[665,247],[371,588],[408,627],[466,492],[504,529],[498,454],[537,496],[595,363],[632,400],[340,738],[416,688],[329,803],[355,830],[384,834],[362,783],[387,760],[407,777],[430,753],[497,616],[540,603],[555,626],[567,600],[608,557],[612,532],[633,548],[622,489],[695,406],[747,329],[768,374],[791,352],[761,420],[785,396],[811,318],[837,342],[853,370],[679,688]];
  const bridges=[[519,209],[525,271],[419,310],[472,314],[731,159],[717,217],[782,266],[839,268],[314,416],[322,476],[216,516],[269,519],[740,483],[776,479],[686,527],[674,580],[179,731],[212,729],[277,777],[285,838],[538,688],[572,685],[483,731],[471,787]];
  const towns=[["포자",197,333,8],["양릉",222,404,8],["북굴",109,423,8],["평양",168,424,10],["동원",304,480,13],["임분",151,499,8],["문희",201,529,13],["안읍",233,583,15],["대양",181,609,13],["신안",312,619,13],["홍농",295,657,15],["호현",224,679,13],["의양",359,717,13],["박망",538,814,8],["관군",429,836,8],["평씨",618,846,8],["완현",514,889,10],["신야",499,952,8],["열현",500,31,8],["둔류",425,98,8],["호관",451,127,10],["노현",474,157,8],["고도",380,220,8],["한단",602,125,8],["위현",675,197,8],["업현",614,203,10],["무안",563,210,8],["탕음",630,262,8],["파현",356,275,13],["야왕",375,340,15],["온현",414,355,13],["지현",305,400,13],["공현",591,283,13],["수무",529,307,13],["급현",580,325,15],["무덕",654,403,13],["복양",827,343,8],["봉구",773,395,8],["진류",841,408,10],["권현",689,438,13],["옹구",832,464,8],["고성",924,464,8],["신정",764,512,13],["형양",722,518,15],["호정",648,559,13],["장평",874,591,8],["영음",766,592,8],["허창",794,625,10],["경현",638,661,13],["양성",519,665,13],["서화",800,671,8],["영양",702,679,8],["양적",562,687,15],["겹현",525,734,13]];
  const modes=[['field','전장 전도'],['outer','경기 외곽'],['palace','낙양 황성']];
  const terms=['지도','진군로','전장','공성 순서','비각','도개교','궐문','경기 관문','열쇠 성','거리','길 개척',
    '격문',...passes.flat().map(p=>p[0]),...paths.flatMap(r=>[r.name,r.area,r.gate,r.city,r.town,r.flank,...r.walk.map(w=>w[1])]),
    ...[...gates,...halls,...palaces,...inside,...strongholds,...towns].map(p=>p[0])].filter(Boolean);
  const chapter={id:'map',title:'시즌 지도',headline:'한실의 융성 지도',lead:'시작 지역을 고르면 진군로와 공성 순서가 함께 표시됩니다.',aliases:terms,refs:[16,13,6,7],blocks:[]};
  const icon='<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>';
  const defs=`<defs>
    <pattern id="hm-grid" width="50" height="50" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 50V0H50" fill="none" stroke="#604a24" stroke-opacity=".11" stroke-width="1.6"/></pattern>
    <pattern id="hm-hatch" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0V13" stroke="#8a5b1e" stroke-opacity=".09" stroke-width="4"/></pattern>
    <path id="hm-fort" fill="currentColor" stroke="#fffaf0" stroke-width="2.5" stroke-linejoin="round" d="M-22-12q12-1 22-11 10 10 22 11l-5 5h-34zM-16-5h32v11h7v14H5v-8a5 5 0 0 0-10 0v8h-18V6h7z"/>
    <g id="hm-royal" stroke-linejoin="round"><path fill="currentColor" stroke="#fffbed" stroke-width="3" d="M0-31 31 0 0 31-31 0Z"/><path fill="#ffecab" d="M0-20 5-6 19-6 8 3 12 17 0 8-12 17-8 3-19-6-5-6Z"/></g>
    <g id="hm-pass"><path d="M-20 16v-21h40v21h-13v-9a7 7 0 0 0-14 0v9zM-22-8v-9h8v4h10v-4h8v4h10v-4h8v9z" fill="currentColor" stroke="#fffbed" stroke-linejoin="round" stroke-width="2"/></g>
    <g id="hm-tower"><circle r="13" fill="#056e63" stroke="#fff" stroke-width="3"/><path d="M-7 2 0-6 7 2M-4 5h8" stroke="#fff" fill="none" stroke-width="2.6"/></g>
    <g id="hm-bridge" fill="#fff5ce" stroke="#1e5c9b" stroke-width="3"><path d="M-10-13h20v26h-20z"/><path d="M-10-5h20M-10 5h20"/></g>
    <g id="hm-hills" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="3" opacity=".19">
      <path d="M-47 12-21-13-10-2 5-25 33 9M-29 10-9-3M-19 11 6-23 3-7 17 9M13 4 31-10 50 10M-50 17h86"/>
    </g>
  </defs>`;
  const at=(name,x,y,c=ink,k=1)=>`<use href="#hm-${name}" transform="translate(${x} ${y}) scale(${k})" color="${c}"/>`;
  function label(text,x,y,c=ink,size=33,cls=''){
    return `<text x="${x}" y="${y}" class="hm-label ${cls}" fill="${c}" font-size="${size}" stroke-width="${size*.24}">${text}</text>`;
  }
  const polygon='M500 15 985 500 500 985 15 500Z';
  function land(shape){
    return `<path d="${shape}" fill="#f4e7c8" stroke="#ae915b" stroke-width="5"/><path d="${shape}" fill="url(#hm-grid)"/>`;
  }
  function line(pts,color,w=7,dash=''){
    return `<polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  function route(pts,c){
    const [tail,end]=pts;
    const arrow=[(tail[0]+end[0])/2,(tail[1]+end[1])/2];
    const angle=Math.atan2(end[1]-tail[1],end[0]-tail[0])*180/Math.PI;
    const tip=`<path d="M14 0 -10-14 -10 14Z" transform="translate(${arrow}) rotate(${angle})" fill="${c}"/>`;
    return `<g class="hm-line">${line(pts,'#fff9e8',13)}${line(pts,c,7)}${tip}</g>`;
  }
  const pathGroup=(r,pick,svg)=>`<g data-hm-path="${r.id}" class="hm-lane${pick&&r!==pick?' hm-dim':''}">${svg}</g>`;
  const dot=(x,y,c=ink,r=9)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff9e8" stroke-width="3"/>`;
  const titlePoint=(s,x,y,c,kind,dy=41,z=32)=>at(kind,x,y,c)+label(s,x,y+dy,c,z);
  function field(pick){
    const fills=[['#a3d1bd','#d0e4cc'],['#b7d9c7','#e0ebd9'],['#9fcfc3','#c9e3d6'],['#efb699','#f5d7b8'],['#ecb085','#f9d89f'],['#efb797','#f8ddba']];
    const landColor=districts.map((d,i)=>d.map((shape,k)=>`<path d="${shape}" stroke="#fff9ec" stroke-width="4" fill="${fills[i][k]}" opacity="${pick&&paths[i]!==pick?.48:1}"/>`).join('')).join('');
    const geography=land(polygon)+landColor+`<path d="${polygon}" fill="url(#hm-grid)" stroke="#8f8b70" stroke-width="3"/>`+
      [[325,238],[521,115],[678,305],[811,394],[80,498],[276,356],[175,621],[571,824],[705,573],[450,760]].map(([x,y])=>at('hills',x,y)).join('');
    const regionNames=[[378,295],[590,281],[712,473],[225,539],[327,671],[556,688]];
    const gateNames=[[474,375],[557,343],[623,488],[318,432],[407,625],[562,618]];
    const marks=paths.map((r,i)=>{
      const [[x,y],,[u,v],[a,b]]=r.field;
      const bend=[[419,247],[643,311],[787,478],[214,505],[345,754],[661,680]][i];
      const [lx,ly]=regionNames[i],co=r.color;
      return pathGroup(r,pick,route([[x,y],bend,r.field[1],[u,v],[a,b]],co)+dot(u,v,co,10)+at('fort',a,b,gold,.74)+
        `<g class="hm-wide">`+at('fort',x,y,co,1.28)+label(r.name,x,y+(i>=4?52:-56),co,43,'hm-region')+
        label(r.area,lx,ly,co,33)+'</g>'+
        `<g class="hm-fine">${label(r.gate,...gateNames[i],co,18)}</g>`);
    }).join('');
    const badgeOffsets={'형성':[34,-15],'맹문애':[0,17],'남구':[-29,13],'업성':[26,-12],'산조':[7,-36],'개봉':[-39,-7],'경향':[0,17],'익성':[0,17],'석현':[-39,-7],'노양':[25,-21],'장사':[42,29],'곤양':[0,17]};
    const border=passes.map((pair,i)=>pathGroup(paths[i],pick,pair.map(([name,u,v,x,y])=>
      at('pass',u,v,paths[i].color,.46)+label(name,u,v+(name==='맹문애'||name==='산조'?18:-17),paths[i].color,16)+
      `<path d="M${x} ${y-9}l9 9-9 9-9-9Z" fill="#394c8d" stroke="#fff" stroke-width="2"/>`+
      (pick===paths[i]?label(name+' 격문',x+badgeOffsets[name][0],y+badgeOffsets[name][1],'#354180',15):'')).join(''))).join('');
    const extra=towns.map(([s,x,y,lv])=>dot(x,y,lv===10?ink:'#745d3f',4.6)+label(lv+' '+s,x,y+(s==='형양'||s==='온현'?15:-14),ink,16)).join('');
    return geography+marks+`<g class="hm-fine">${extra}${border}</g>
      <g data-hm-go="outer"><path d="M500 420 569 500 500 580 431 500Z" fill="url(#hm-hatch)" stroke="#a4884e" stroke-width="3"/>
      ${at('royal',500,474,gold,1.17)}${label('낙양',500,532,'#654719',41,'hm-region')}</g>`;
  }
  function perimeter(pick){
    const rimShape='M124 334 Q155 195 374 165 L508 74 Q569 9 694 110 L908 319 Q992 388 900 523 L789 692 694 813 554 871 Q442 985 336 902 L125 721 Q12 616 77 475Z';
    const ring='M231 555 541 240 746 447 439 762Z';
    const gateLabels=[[371,123],[823,188],[862,645],[141,343],[199,830],[635,901]];
    const cityLabels=[[431,298],[738,316],[816,520],[198,484],[290,694],[538,728]];
    const approach=paths.map((r,i)=>{
      const [gate,city,goal]=r.rim,c=r.color;
      const lines=route([gate,city],c)+`<g class="hm-line">${line([city,goal],c,5,r.flank?'10 12':'6 12')}</g>`;
      return pathGroup(r,pick,lines+at('pass',...gate,c,1.14)+label(r.gate,...gateLabels[i],c,34)+
        at('fort',...city,c,1.25)+label(r.city,...cityLabels[i],c,38,'hm-region'));
    }).join('');
    const link=[[[742,266],[667,117]],[[742,266],[895,485]],[[262,740],[349,867]],[[262,740],[80,509]]].map((p,i)=>line(p,i<2?north:south,4,'5 12')).join('');
    const sub=[[667,117],[895,485],[349,867],[80,509]].map(([x,y],i)=>dot(x,y,i<2?north:south,10)+label('14',x,y-31,i<2?north:south,26)).join('');
    const shared=[[310,330,'평음',-43],[682,690,'연수성',50],[566,216,'',-44],[437,780,'',49]];
    const sharedMarks=shared.map(([x,y,t,dy],i)=>i<2?titlePoint(t,x,y,'#885328','royal',dy,34):dot(x,y,gold,9)+label('16',x,y+dy,gold,26)).join('');
    const palace=`<g data-hm-go="palace"><path d="${ring}" fill="#fff7e1" stroke="#9e7737" stroke-width="11" stroke-dasharray="24 5"/><path d="${ring}" fill="url(#hm-hatch)"/>
      ${at('royal',494,453,gold,1.5)}${label('낙양',494,526,'#694412',48,'hm-region')}${label('황성 보기',494,582,gold,25)}</g>`;
    return land(rimShape)+`<path d="M146 391 Q155 195 374 165 L508 74 Q569 9 694 110 L908 319 817 485 699 313 603 242 441 293 259 341Z" fill="#15695f" opacity=".08"/>
      <path d="M108 594 223 494 322 620 624 808 554 871 Q442 985 336 902 L125 721Z" fill="#ae562d" opacity=".07"/>`+
      `<g class="hm-line">${link}</g>`+sub+approach+sharedMarks+palace;
  }
  function palace(layer){
    const city='M111 341 220 234 303 260 471 94 512 136 605 45 663 86 779 45 943 216 906 246 967 310 909 371 968 423 907 479 943 524 811 657 792 642 727 789 683 748 587 887 537 839 438 950 378 895 321 936 60 675 112 627 49 567 106 512 79 463 147 394Z';
    const footprint='M122 462 546 37 860 111 953 427 432 951 140 856 39 569Z';
    const borders=`<path d="${footprint}" fill="#f4ead0" stroke="#b0925b" stroke-width="5" stroke-dasharray="17 6"/>
      <path d="${city}" fill="url(#hm-grid)" stroke="#b79d6b" stroke-width="2" opacity=".65"/>
      <path d="M128 620 617 131 865 379 376 868Z" fill="#b38131" fill-opacity=".06" stroke="#b79d6b" stroke-width="3"/>
      <path d="M278 588 588 278 718 408 408 718Z" fill="url(#hm-hatch)" stroke="#ad7e2c" stroke-width="4"/>`;
    const gateOffsets=[[0,46],[31,-43],[-12,-50],[70,34],[36,51],[28,53],[82,8],[-12,55],[16,-45],[-85,-24],[-19,-45],[-29,-44]];
    const gatesUI=gates.map(([title,x,y,day],i)=>{
      const [dx,dy]=gateOffsets[i],co=day==='10'?south:north;
      return `<g class="${layer==='all'||layer===day?'':'hm-dim'}" data-hm-site="${title}">
        ${at('pass',x,y,co,1.3)}${label(title,x+dx,y+dy,co,33)}</g>`;
    }).join('');
    const cores=halls.map(([s,x,y],i)=>`<g data-hm-site="${s}">${at('royal',x,y,'#965811',.77)}${label(s,x+[13,0,0][i],y+[-45,76,48][i],'#84480c',33)}</g>`).join('');
    const points=palaces.map(([s,x,y])=>`<g data-hm-site="${s}">${at('fort',x,y,ink,.74)}${label(s,x+(s==='탁룡원'?60:0),y+(s==='탁룡원'?1:['위위부','보광리','영안궁','사공부','직리'].includes(s)?-31:32),ink,21,'hm-medium')}</g>`).join('');
    const wards=[...inside,...strongholds].map(([s,x,y],i)=>dot(x,y,ink,6)+label((i<inside.length?'14 ':'16 ')+s,x-(['소원서','집금오','직리동','조회전'].includes(s)?27:0),y+(s==='소원동'?18:-15),ink,16)).join('');
    const facilities=(places,key)=>places.map(([x,y])=>at(key,x,y,ink,layer===key?1.21:.73)).join('');
    return borders+`<g class="hm-fine">${wards}</g>${points}
      <g class="${layer==='tower'||layer==='bridge'?'hm-selected':'hm-equipment'}">
      ${layer==='bridge'?'':facilities(towers,'tower')}${layer==='tower'?'':facilities(bridges,'bridge')}</g>${gatesUI}${cores}`;
  }
  const jump=(id,t)=>`<button type="button" data-guide="${id}">${t}${ic('right',14)}</button>`;
  const detail=(title,body)=>`<details class="hm-more"><summary>${title}${ic('down',16)}</summary>${body}</details>`;
  function legends(view){
    const symbol=(name,co,caption)=>`<span><svg aria-hidden="true" viewBox="-32 -32 64 64">${at(name,0,0,co,name==='bridge'||name==='tower'?2:1.2)}</svg>${caption}</span>`;
    if(view==='palace')return symbol('pass',north,'8일 차')+symbol('pass',south,'10일 차')+symbol('royal',gold,'20레벨')+symbol('fort',ink,'18레벨')+symbol('tower',north,'비각')+symbol('bridge',ink,'도개교');
    if(view==='outer')return symbol('pass',ink,'진입 관문')+symbol('fort',ink,'18레벨 성')+symbol('royal',gold,'16레벨 교전지')+'<span>⋯ 지원 방향</span>';
    return `<span><i></i>북방 제후</span><span><i></i>서남 제후</span>${symbol('fort',gold,'경기 외곽')}<span>→ 진군 방향</span><span class="hm-key-detail">◆ 격문</span>`;
  }
  function itinerary(r){
    return [r.name,r.area,r.town+'(13)',r.gate,r.city+'(18)'];
  }
  function describe(view,selected,layer){
    const active=selected?[selected]:paths;
    const shortcuts=links=>`<nav class="rg-links" aria-label="관련 시즌 가이드">${links.map(a=>jump(...a)).join('')}</nav>`;
    if(view==='palace'){
      const info={
        all:['낙양의 열두 성문','대만판은 8일 차 정오에 성문 10곳, 10일 차 정오에 광양문과 중동문을 엽니다. 한국판 개방 시각은 게임에서 확인하세요.'],
        8:['8일 차 정오 · 대만 현지 시각',openings[0][1]],
        10:['10일 차 정오 · 대만 현지 시각','광양문은 평음, 중동문은 연수성 쪽에서 접근합니다. 이 두 성문은 16레벨 교전지와 이어집니다.'],
        tower:['비각과 복도','동맹이 점령한 비각에서 복도로 올라갑니다. 봉인된 비각에서는 드나들 수 없으니 진입 전 출구도 확인하세요.'],
        bridge:['도개교와 수로','해당 군부를 점령한 뒤 길을 연결해 도개교를 건설합니다. 완공된 다리는 우호 동맹도 사용할 수 있습니다.']
      }[layer];
      return `<div class="hm-note"><strong>${info[0]}</strong><p>${info[1]}</p></div>
        <p>덕양전·사직·운대전은 20레벨 핵심 거점입니다. 이주와 보급이 가능한 주변 궁전을 먼저 확보하세요.</p>
        ${shortcuts([['palace','성문과 증원 경로'],['fire','궁전 연소 저지'],['plans','경기 구역 계책']])}
        ${detail('성문별 개방 일자와 궁전 목록',`<dl>${openings.map(([d,list])=>`<dt>${d} · 대만</dt><dd>${list}</dd>`).join('')}<dt>18레벨 궁전</dt><dd>${palaces.map(p=>p[0]).join(' · ')}</dd></dl>`)}`;
    }
    const focus=selected?(selected.flank?`측면 · ${selected.flank} 방면`:'중앙 · 양쪽 측면 지원'):'';
    const tip=selected?(selected.flank?`${selected.city}에서 아군 쪽 내성 관문을 먼저 확보하세요. ${selected.flank} 쪽 교전지는 중앙 부대와 함께 공략합니다.`:
      `열쇠 성인 ${selected.city}을 점령한 뒤 양쪽 14레벨 부속성이 편입됐는지 확인하고, 두 측면으로 증원을 보냅니다.`):'';
    const rows=active.map(r=>`<button type="button" data-hm-pick="${r.id}" style="--lane:${r.color}" aria-pressed="${r===selected}"><b>${r.name}</b><span>${itinerary(r).slice(1).join(' → ')}</span>${ic('right',16)}</button>`).join('');
    const first=active.map(r=>`<dt>${r.name} · ${r.area}</dt><dd>${passes[paths.indexOf(r)].map(([name])=>name).join(' · ')}</dd>`).join('');
    const stroll=active.map(r=>`<div class="hm-walk"><h3>${r.name} 방면</h3>${r.walk.map(([a,b,n])=>{
      const m=Math.round(n*3.1);
      return `<div><span>${a} → ${b}</span><b>${n}칸</b><span>${Math.floor(m/60)}시간 ${m%60}분</span></div>`;
    }).join('')}</div>`).join('');
    return `<div class="hm-note"><strong>${selected?selected.side+' · '+focus:view==='field'?'여섯 지역에서 경기로':'경기 관문 6곳 · 한국판 6일 차 13시'}</strong>
      <p>${selected?tip:view==='field'?'위군과 남양은 중앙에서 양쪽 전선을 지원합니다. 상당과 평지는 평음에서, 진류와 영천은 연수성에서 맞섭니다.':'경기 진입 험로에 선전포고하면 성지와 궁전의 연소가 시작됩니다. 먼저 동맹별 점령 목표와 보급선을 정하세요.'}</p></div>
      ${shortcuts(view==='field'?[['siege','초반 공성 순서'],['timeline/day-6','6일 차 일정'],['outer','경기 외곽 공략']]:[['outer','중앙과 측면 공략'],['fire','연소 저지'],['palace','내성 공략']])}
      <h2>${selected?selected.name+' 진군 순서':'시작 지역별 진군 순서'}</h2>
      <p class="hm-sub">자원 지역에서 13레벨 성을 확보하고, 경기 관문을 거쳐 18레벨 성으로 진입합니다.</p>
      <div class="hm-itineraries">${rows}</div>
      <p class="hm-sub">하내 동쪽의 13레벨 공현과 경기의 18레벨 공현은 서로 다른 성입니다. 중국판 지도에 적힌 평양은 한국판 시작 지역인 평지로 표시했습니다.</p>
      ${view==='field'?detail('시작 지역 관문과 격문 거점',`<p>시작 지역마다 관문이 두 곳씩 있습니다. 전도를 235% 이상 확대하면 시작 관문과 짝을 이루는 격문 거점(◆)이 보입니다. 시작 지역을 선택하면 해당 격문 이름이 표시됩니다.</p><dl>${first}</dl>`):''}
      ${detail('길 개척 거리와 예상 시간',`<p>중국판 공략의 구간별 거리에 한 칸당 3.1분을 곱해 분 단위로 반올림했습니다. 실제 소요 시간은 개척 인원과 교전에 따라 달라집니다.</p>${stroll}`)}`;
  }
  const btn=(cmd,caption,content)=>`<button type="button" data-hm-cmd="${cmd}" aria-label="${caption}" title="${caption}">${content}</button>`;
  const switcher=(attr,id,title)=>`<button type="button" data-hm-${attr}="${id}" aria-pressed="false">${title}</button>`;
  const expand='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>';
  function body(){
    return `<section class="hm-host" aria-label="한실의 융성 전장 안내도">
      <div class="hm-device">
        <nav class="hm-modes" aria-label="지도 종류">${modes.map(([id,t])=>switcher('view',id,t)).join('')}</nav>
        <div class="hm-picks" role="group" aria-label="시작 지역"></div>
        <div class="hm-screen">
          <svg class="hm-map" viewBox="0 0 1000 1000" tabindex="0" role="img" aria-describedby="hm-instructions"></svg>
        </div>
        <div class="hm-controls">
          <label>${ic('search',17)}<select aria-label="지도에서 지명 찾기"></select>${ic('down',15)}</label>
          <div class="hm-zoom">${btn('out','지도 축소','−')}${btn('reset','처음 크기로 돌아가기','100%')}${btn('in','지도 확대','＋')}</div>
          <div class="hm-toolbar">${btn('expand','지도 크게 보기',expand+'<span>크게 보기</span>')}</div>
        </div>
        <div class="hm-tools"><div class="hm-legend"></div><label class="hm-lines"><input type="checkbox" checked>진군로 표시</label><span class="hm-status" aria-live="polite"></span></div>
      </div>
      <dialog class="hm-dialog" aria-label="한실의 융성 지도 크게 보기"></dialog>
      <p id="hm-instructions" class="hm-sub">두 손가락이나 ＋로 확대하고 드래그해 이동하세요. 키보드로는 ＋, −, 방향키와 0을 사용하세요.</p>
      <div class="hm-info"></div>
      <div class="hm-credit"><strong>지도 자료와 표기 기준</strong>
      <p>한국판 프리뷰의 지역명과 중국판 W10의 거점 위치를 바탕으로 천하결전 전략실에서 그린 약도입니다. 선은 진군 방향을 나타냅니다. 실제 길과 시설 위치는 게임에서 확인하세요.</p>
      <p>중국판 지도 제작 <span lang="zh-Hans">爱玩游戏的唔兮</span> · 경로 해설 <span lang="zh-Hans">上官梦</span> · 공성 도표 <span lang="zh-Hans">三谋慎阳</span></p>
      <div class="rg-links">
      <a href="https://www.bilibili.com/opus/1169539592118861825" target="_blank" rel="noopener noreferrer">전장 전도 원문${ic('link',14)}</a>
      <a href="https://www.bilibili.com/opus/1176671956530888743" target="_blank" rel="noopener noreferrer">황성·공성 자료 원문${ic('link',14)}</a></div></div>
    </section>`;
  }
  const layers=[['all','전체'],['8','8일 차'],['10','10일 차'],['tower','비각'],['bridge','도개교']];
  function mount(){
    const root=document.querySelector('.hm-host');
    if(!root||root.dataset.ready)return;
    root.dataset.ready='1';
    const get=q=>root.querySelector(q);
    const device=get('.hm-device'),dialog=get('dialog'),svg=get('.hm-map'),select=get('select'),picks=get('.hm-picks');
    const cmd=k=>get(`[data-hm-cmd="${k}"]`);
    const [,,,mode,choice]=location.hash.split('/');
    const lines=get('.hm-lines input');
    lines.addEventListener('change',()=>svg.classList.toggle('hm-quiet',!lines.checked));
    let view=modes.some(([v])=>v===mode)?mode:'field';
    let pick=view==='palace'?null:paths.find(p=>p.id===choice)||null;
    let layer=view==='palace'&&layers.some(([k])=>k===choice)?choice:'all';
    let x=500,y=500,zoom=1,sites=[],focus=null;
    const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
    function frame(){
      const size=1000/zoom,edge=size/2;
      x=clamp(x,edge,1000-edge);y=clamp(y,edge,1000-edge);
      svg.setAttribute('viewBox',[x-edge,y-edge,size,size].join(' '));
      svg.classList.toggle('hm-near',zoom>=1.48);
      svg.classList.toggle('hm-detail',zoom>=2.35);
      svg.classList.toggle('hm-drag',zoom>1);
      cmd('reset').textContent=Math.round(zoom*100)+'%';
      cmd('in').disabled=zoom>=6;cmd('out').disabled=zoom<=1;
    }
    function goTo(x0=500,y0=500,z=1){
      x=x0;y=y0;zoom=z;frame();
    }
    function setStatus(){
      const message=focus?focus[0]:(view==='palace'?(layer==='tower'?'비각 기호 '+towers.length+'곳':layer==='bridge'?'도개교 기호 '+bridges.length+'곳':'대만판 개방 일정'):
        pick?pick.name+' → '+pick.gate+' → '+pick.city:view==='field'?'시작 지역 6곳':'한국판 6일 차 13시 개방');
      get('.hm-status').textContent=message;
    }
    function locate(site){
      focus=site||null;
      const pin=get('.hm-pin');
      if(site){
        const [,a,b]=site;
        pin.innerHTML=`<circle cx="${a}" cy="${b}" r="25" fill="none" stroke="#fffdf8" stroke-width="8"/><circle cx="${a}" cy="${b}" r="25" fill="none" stroke="#bc4820" stroke-width="4"/>`;
        goTo(a,b,view==='field'&&paths.some(p=>p.name===site[0])?1.85:3);
      }else{pin.innerHTML='';goTo();}
      select.value=site?String(sites.indexOf(site)):'';
      setStatus();
    }
    function points(){
      if(view==='field')return [...paths.flatMap(r=>[[r.name,...r.field[0]],[r.gate,...r.field[2]]]),['낙양',500,500],...passes.flat().flatMap(([s,u,v,a,b])=>[[s+' · 시작 관문',u,v],[s+' · 격문',a,b]]),...towns.map(([s,a,b,n])=>[s+' · '+n+'레벨',a,b])];
      if(view==='outer')return [...paths.flatMap(r=>[[r.gate,...r.rim[0]],[r.city+' · 18레벨',...r.rim[1]]]),['평음 · 16레벨',310,330],['연수성 · 16레벨',682,690],['낙양',494,455]];
      return [...gates,...halls,...palaces,...inside,...strongholds];
    }
    function render(change=false){
      focus=null;
      const isCity=view==='palace';
      const active=isCity?layer:pick?.id||'all';
      root.dataset.view=view;
      svg.classList.toggle('hm-quiet',!lines.checked);
      if(change){
        const url='#5/season/map/'+view+(active==='all'?'':'/'+active);
        if(location.hash!==url)history.replaceState(history.state,'',url);
      }
      if(picks.dataset.kind!==(isCity?'palace':'route')){
        picks.dataset.kind=isCity?'palace':'route';
        picks.setAttribute('aria-label',isCity?'황성 시설과 성문 개방 일차':'시작 지역');
        picks.innerHTML=isCity?layers.map(([id,t])=>switcher('pick',id,t)).join(''):
          switcher('pick','all','전체')+paths.map(r=>switcher('pick',r.id,`<i style="--lane:${r.color}"></i>${r.name}`)).join('');
      }
      for(const b of root.querySelectorAll('.hm-modes button'))b.setAttribute('aria-pressed',b.dataset.hmView===view);
      for(const b of picks.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.hmPick===active);
      const current=modes.find(([k])=>k===view)[1];
      svg.setAttribute('aria-label',current+' · '+(isCity?layers.find(([id])=>id===layer)[1]:pick?.name||'모든 진군로'));
      svg.innerHTML=defs+(isCity?palace(layer):view==='outer'?perimeter(pick):field(pick))+'<g class="hm-pin" pointer-events="none"></g>';
      sites=points().sort((a,b)=>a[0].localeCompare(b[0],'ko'));
      select.innerHTML='<option value="">지명 찾기</option>'+sites.map(([s],i)=>`<option value="${i}">${s}</option>`).join('');
      get('.hm-legend').innerHTML=legends(view);
      get('.hm-info').innerHTML=describe(view,pick,layer);
      setStatus();
      goTo();
    }
    function choose(key){
      if(view==='palace')layer=key;
      else {pick=paths.find(p=>p.id===key)||null;lines.checked=true;}
      render(true);
    }
    function switchTo(key){
      view=key;
      render(true);
    }
    function scale(factor,dx=0,dy=0){
      const next=clamp(zoom*factor,1,6),diff=1000/zoom-1000/next;
      x+=dx*diff;y+=dy*diff;zoom=next;frame();
    }
    function toggle(){
      if(dialog.open){dialog.close();return;}
      const btn=cmd('expand');
      dialog.append(device);
      btn.setAttribute('aria-label','지도 닫기');btn.title='지도 닫기';btn.innerHTML='✕ <span>닫기</span>';
      dialog.showModal();btn.focus({preventScroll:true});
    }
    dialog.addEventListener('close',()=>{
      root.prepend(device);
      const btn=cmd('expand');
      btn.setAttribute('aria-label','지도 크게 보기');btn.title='지도 크게 보기';btn.innerHTML=expand+'<span>크게 보기</span>';
      btn.focus({preventScroll:true});
    });
    select.addEventListener('change',()=>locate(sites[select.value]));
    root.addEventListener('click',e=>{
      const button=e.target.closest('button');
      if(!button)return;
      const {hmView,hmPick,hmCmd}=button.dataset;
      if(hmView)switchTo(hmView);
      if(hmPick){
        const row=button.closest('.hm-itineraries');
        choose(row&&button.getAttribute('aria-pressed')==='true'?'all':hmPick);
        if(row){device.scrollIntoView({block:'center'});svg.focus({preventScroll:true});}
      }
      if(hmCmd==='expand')toggle();
      if(hmCmd==='reset')locate();
      if(hmCmd==='in'||hmCmd==='out')scale(hmCmd==='in'?1.55:1/1.55);
    });
    svg.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      const move=110/zoom;
      switch(e.key){
        case '+':case '=':scale(1.55);break;
        case '-':scale(1/1.55);break;
        case '0':locate();break;
        case 'ArrowLeft':x-=move;break;
        case 'ArrowRight':x+=move;break;
        case 'ArrowUp':y-=move;break;
        case 'ArrowDown':y+=move;break;
        default:return;
      }
      e.preventDefault();frame();
    });
    const position=e=>{
      const box=svg.getBoundingClientRect(),side=Math.min(box.width,box.height);
      return [(e.clientX-box.left-box.width/2)/side,(e.clientY-box.top-box.height/2)/side];
    };
    svg.addEventListener('wheel',e=>{
      if(!dialog.open&&!e.ctrlKey)return;
      e.preventDefault();
      scale(Math.exp(-clamp(e.deltaY,-180,180)*.003),...position(e));
    },{passive:false});
    const pointers=new Map();
    let moved=false,pressed=null;
    function gesture(){
      const [a,b]=pointers.values();
      return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:[...a,0];
    }
    svg.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      if(!pointers.size){
        moved=false;
        pressed={from:position(e),node:e.target.closest('[data-hm-path],[data-hm-go],[data-hm-site]')};
      }else moved=true;
      svg.setPointerCapture(e.pointerId);pointers.set(e.pointerId,position(e));
    });
    svg.addEventListener('pointermove',e=>{
      if(!pointers.has(e.pointerId))return;
      const [px,py,len]=gesture();
      pointers.set(e.pointerId,position(e));
      const [nx,ny,span]=gesture();
      if(!moved&&Math.hypot(nx-pressed.from[0],ny-pressed.from[1])<.014)return;
      moved=true;
      x-=(nx-px)*1000/zoom;y-=(ny-py)*1000/zoom;
      if(span&&len)scale(span/len,nx,ny);else frame();
    });
    const cancel=e=>{pointers.delete(e.pointerId);moved=true;};
    svg.addEventListener('pointercancel',cancel);
    svg.addEventListener('lostpointercapture',cancel);
    svg.addEventListener('pointerup',e=>{
      if(!pointers.delete(e.pointerId)||pointers.size||moved||!pressed?.node)return;
      const {hmPath,hmGo,hmSite}=pressed.node.dataset;
      if(hmPath)choose(hmPath);
      if(hmGo)switchTo(hmGo);
      if(hmSite)locate(sites.find(s=>s[0]===hmSite));
    });
    render();
  }
  return {chapter,body,mount,icon};
})();

const seasonReader=(()=>{
  const chapters=[...window.SEASON_GUIDE];
  chapters.splice(chapters.findIndex(c=>c.id==='siege'),0,hanMap.chapter);
  const seasonName=window.SAMGUK.seasons.find(s=>s.id===5).name;
  const index=new Map(chapters.map(c=>[c.id,c]));
  const groups=[
    ['시즌 안내','flag',['overview','timeline','map']],
    ['동맹과 황성','shield',['siege','outer','palace','fire','plans']],
    ['성장과 보상','scroll',['growth','rewards','generals','skills']],
    ['부대 편성','swords',['matchups','teams','coexist']],
    ['참고 자료','book',['taiwan','sources']]
  ];
  const key=()=>location.hash.split('/')[2];
  const current=()=>index.get(key())||chapters[0];
  const num=n=>String(n).padStart(2,'0');
  const chapterNo=id=>num(chapters.indexOf(index.get(id))+1);
  const deckOf=id=>allDecks.find(d=>d.id===id);
  const go=(c,cls='',text='')=>`<button type="button" class="${cls}" data-guide="${c.id}">${h(text||c.title)}${ic('right',16)}</button>`;
  const shortcuts=(items)=>`<div class="rg-links">${items.map(i=>go(index.get(i))).join('')}</div>`;
  const entries=()=>groups.map(([name,icon,keys])=>`<section class="rg-group"><h3>${ic(icon,16)}${name}</h3>${keys.map(id=>`<button data-guide="${id}" ${current().id===id?'aria-current="page"':''}><span>${chapterNo(id)}</span>${h(index.get(id).title)}${ic('right',14)}</button>`).join('')}</section>`).join('');
  function menu(){
    modal('가이드 목차',`<nav class="rg-menu" aria-label="${h(seasonName)} 주제 선택">${entries()}</nav>`,'rg-menu-pop','시즌 5 · '+seasonName)
    const active=box.querySelector('[aria-current]');
    if(active)box.scrollTop=Math.max(0,active.offsetTop-box.clientHeight*0.6);
  }
  function table(b){
    return `<table class="rg-table cols-${b.labels.length}"><thead><tr>${b.labels.map(l=>`<th scope="col">${h(l)}</th>`).join('')}</tr></thead>
      <tbody>${b.rows.map(row=>`<tr><th scope="row">${b.labels[0]==='전법'?atlas.linked(row[0],5):h(row[0])}</th>${row.slice(1).map((v,i)=>`<td data-label="${h(b.labels[i+1])}">${b.labels[i+1]==='전법 후보'?v.split(' · ').map(t=>Object.hasOwn(window.ATLAS.skills,'연의·'+t)?atlas.link('연의·'+t,t,5):h(t)).join(' · '):h(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function days(b){
    return `<section class="rg-days"><h2>${h(b.title)}</h2>${b.rows.map(([d,time,source,title,desc])=>`<article class="rg-day" tabindex="-1" id="day-${d}">
      <div><strong>${d}일 차</strong><span>${h(time)}</span></div><div><span class="rg-tag ${source==='유저 예상'?'uncertain':source==='대만 공략소'?'tw':source==='한국판 프리뷰'?'kr':''}">${h(source)}</span>
      <h3>${h(title.replace(/ +\/ +/,' · '))}</h3><p>${h(desc)}</p></div></article>`).join('')}</section>`;
  }
  function deck(b){
    const d=deckOf(b.id);
    if(!d)return `<p class="ss-hint">${h(b.title)} · 현재 시트에 없는 편성입니다.</p>`;
    return `<button class="rg-deck" data-deck="${d.id}" aria-label="${h(b.title)} 편성 상세">
      <span class="rg-row"><span class="little">${d.heroes.map(m=>pic(m.name)).join('')}</span>${tierMark(d.tier)}<strong>${h(b.title)}</strong>${ic('right',18)}</span>
      <span class="rg-desc">${h(b.text)}</span></button>`;
  }
  const references=items=>items.map(({title,text,links},i)=>`<section class="rg-source" id="ref-${i+1}" tabindex="-1"><span>${num(i+1)}</span><div><h3>${h(title)}</h3><p>${h(text)}</p><div class="rg-links">${links.map(([t,url])=>`<a target="_blank" rel="noopener noreferrer" href="${h(url)}">${h(t)}${ic('link',14)}</a>`).join('')}</div></div></section>`).join('');
  function block(b){
    switch(b.type){
      case 'heading':return `<h2>${h(b.text)}</h2>`;
      case 'text':return `<p>${h(b.text)}</p>`;
      case 'note':return `<aside class="rg-note"><h3>${h(b.title)}</h3><p>${h(b.text)}</p></aside>`;
      case 'table':return table(b);
      case 'factions':return `<div class="rg-factions">${b.sides.map(([name,zones])=>`<div>${ic('flag',18)}<b>${h(name)}</b><span>${h(zones)}</span></div>`).join('')}</div>`;
      case 'route':return `<ol class="rg-route ${b.steps.length>3?'long':''}">${b.steps.map(([a,t])=>`<li><b>${h(a)}</b><span>${h(t)}</span></li>`).join('')}</ol>`;
      case 'figure':return `<figure class="rg-figure"><button type="button" aria-label="${h(b.title)} 이미지 확대" data-read-image="${b.n}"><img src="./assets/${b.src}" alt="${h(b.title)}" loading="lazy">${ic('search',17)}</button><figcaption><h3>${h(b.title)}</h3><p>${h(b.text)}</p></figcaption></figure>`;
      case 'days':return days(b);
      case 'hero':return `<div class="rg-person"><button data-hero="${h(b.name)}" aria-label="${h(b.name)} 무장 도감">${pic(b.name)}</button><div><button data-hero="${h(b.name)}">${h(b.name)}${ic('right',16)}</button><b>${atlas.linked(b.title,5)}</b><p>${h(b.text)}</p></div></div>`;
      case 'deck':return deck(b);
      case 'choice':return `<section class="rg-choice"><h3>${h(b.title)}</h3><p>${h(b.text)}</p><div class="rg-links">${b.decks.filter(deckOf).map(id=>`<button data-deck="${id}">${h(deckOf(id).name)}${ic('right',14)}</button>`).join('')}</div></section>`;
      case 'sources':return references(b.items);
      default:throw Error('Unknown guide content: '+b.type);
    }
  }
  function image(n){
    const b=current().blocks.find(item=>item.type==='figure'&&String(item.n)===n);
    if(b)modal(h(b.title),`<img class="picture" src="./assets/${b.src}" alt="${h(b.title)}"><p>${h(b.text)}</p>`,'rg-zoom',seasonName+' · '+current().title)
  }
  const mapLink=(view,title,extra)=>`<button class="hm-entry-link" data-guide="map/${view}">${ic('map',20)}${title}<small>${extra}</small>${ic('right',17)}</button>`;
  const before={
    map:hanMap.body,
    siege:()=>mapLink('field','시작 지역별 진군로','13레벨 성과 경기 관문 찾기'),
    outer:()=>mapLink('outer','경기 외곽 지도','열쇠 성과 측면 교전지'),
    taiwan:()=>shortcuts(['timeline','fire','skills','rewards']),
    overview:()=>`${seasonEdition.line(5)}<div class="rg-start hm-entry">${[['timeline','calendar','진행 일정'],['map','map','시즌 지도'],['palace','shield','황성 공략'],['teams','swords','주요 덱 평가']].map(([id,icon,title])=>`<button data-guide="${id}">${ic(icon,21)}${title}${ic('right',15)}</button>`).join('')}</div>${window.SheetGuide.links(5)}<h2>두 진영의 진군 경로</h2>`,
    timeline:()=>mapLink('outer','경기 관문과 진입 위치','한국판 6일 차 13시')+`<nav class="rg-calendar" aria-label="일차 바로가기">${Array.from({length:16},(_,i)=>`<button data-guide="timeline/day-${i+1}" aria-label="${i+1}일 차로 이동" class="${[6,8,10].includes(i+1)?'gate':''}">${i+1}</button>`).join('')}</nav><div class="rg-caption"><strong>한국판 · 6일 차 13시</strong> 경기 관문 개방 <small>8·10일 차 내성 관문은 대만 현지 시각</small></div>`,
    palace:()=>mapLink('palace','낙양 황성 지도','성문과 비각·도개교 위치')+shortcuts(['fire','outer','plans']),
    growth:()=>shortcuts(['skills','plans','timeline']),
    plans:()=>shortcuts(['growth','fire','rewards']),
    fire:()=>mapLink('palace','낙양 궁전 위치','덕양전·사직·운대전')+shortcuts(['plans','rewards','outer']),
    generals:()=>shortcuts(['skills','teams'])+'<h2>신규 무장 6명</h2>',
    skills:()=>shortcuts(['generals','growth','coexist']),
    coexist:()=>`<div class="rg-links"><button data-page="decks/daily">일차별 공존덱 ${sheets.value('daily').decks.length}개 보기${ic('right',16)}</button></div>`,
    teams:()=>`<div class="rg-links"><button data-page="decks">티어덱 전체 보기${ic('right',16)}</button>${go(index.get('coexist'))}</div>`,
    matchups:()=>shortcuts(['teams','coexist'])
  };
  const after={
    taiwan:()=>seasonEdition.matrix(5),
    overview:()=>`<h2>신규 무장과 전법</h2>${gridHeroes(base(sel(),'heroes'))}${shortcuts(['generals','skills'])}`,
    generals:()=>`<h2>시즌 한정 무장</h2>${gridHeroes(sel().exclusiveHeroes)}<h2>신규 학습 전법</h2>${listSkills(base(sel(),'skills'))}<p class="hint">연의 전법 이름은 한국판 프리뷰를 따릅니다. 신규 학습 전법 7종은 대만판 명칭을 한자음으로 옮겼습니다.</p>${shortcuts(['skills'])}`,
    skills:()=>`<h2>시즌 한정 전법</h2>${listSkills(sel().exclusiveSkills)}<div class="rg-links"><button data-page="packs">패업 카드팩 보기${ic('right',16)}</button></div>`,
    timeline:()=>shortcuts(['growth','coexist']),
    palace:()=>shortcuts(['fire']),
    coexist:()=>`<button class="primary full" data-page="decks">티어덱에서 ${sel().decks.length}개 편성 비교${ic('go',17)}</button>`
  };
  function page(){
    const c=current(),i=chapters.indexOf(c);
    const prev=chapters[i-1], next=chapters[i+1];
    return `<div class="wrap rg-guide">
      <aside class="rg-rail"><div class="rg-rail-title">${ic('book',21)}${h(seasonName)} 가이드</div><nav aria-label="시즌 가이드 목차">${entries()}</nav></aside>
      <div class="rg-phone"><button data-info="toc">${ic('book',18)}목차${ic('down',16)}</button><span>${chapterNo(c.id)} &nbsp; ${h(c.title)}</span><button data-guide="overview" aria-label="시즌 개요로 이동">${ic('flag',18)}</button></div>
      <article class="rg-paper rg-${c.id}" aria-labelledby="rg-title">
        <header class="rg-head"><div>시즌 5 <i></i> ${h(seasonName)} <span>/</span> ${chapterNo(c.id)} &nbsp;${h(c.title)}</div>
          <h1 id="rg-title" tabindex="-1">${h(c.headline)}</h1><p>${h(c.lead)}</p></header>
        <div class="rg-content">
          ${before[c.id]?.()||''}${c.blocks.map(block).join('')}${after[c.id]?.()||''}
          ${c.refs.length?`<div class="rg-cite"><span>참고 자료</span>${c.refs.map(r=>`<button data-guide="sources/ref-${r}" title="${h(index.get('sources').blocks[1].items[r-1].title)}">${r===16?'한국판 프리뷰':r===17?'공식 카페':num(r)}</button>`).join('')}${go(index.get('sources'),'','출처 보기')}</div>`:''}
        </div>
        <nav class="rg-turn" aria-label="가이드 이동">${prev?`<button data-guide="${prev.id}">${ic('back',17)}<span><small>이전</small>${h(prev.title)}</span></button>`:'<button data-page="home">'+ic('back',17)+'홈으로</button>'}
        <button data-info="toc" aria-label="전체 목차">${ic('book',19)}</button>
        ${next?`<button data-guide="${next.id}"><span><small>다음</small>${h(next.title)}</span>${ic('go',17)}</button>`:`<button data-guide="overview">가이드 처음으로 ${ic('go',17)}</button>`}</nav>
      </article></div>`;
  }
  function sync(){
    document.title=current().title+' · '+seasonName+' | 천하결전 전략실';
    const target=location.hash.split('/')[3],item=target&&document.getElementById(target);
    const nav=$('.rg-rail nav'),active=nav.querySelector('[aria-current]');
    if(active)nav.scrollTop=Math.max(0,active.offsetTop-nav.clientHeight*.6);
    if(item&&item.matches('.rg-day,.rg-source')){
      item.classList.add('rg-hit');
      item.focus({preventScroll:true});
      const toolbar=$('.mast').offsetHeight+$('.rg-phone').offsetHeight;
      window.scrollTo(0,item.getBoundingClientRect().top+window.scrollY-toolbar-18);
    }else $('#rg-title').focus({preventScroll:true});
  }
  function search(t){
    const flatten=value=>Array.isArray(value)?value.map(flatten).join('|'):value&&typeof value==='object'?flatten(Object.values(value)):String(value);
    const hits=chapters.filter(c=>(c.id==='taiwan' && seasonEdition.alias(5,t))||raw([...(c.aliases||[]),c.title,c.headline,c.lead,...c.blocks.map(b=>b.type==='days'?b.rows.map(([n,...fields])=>[n+'일 차',...fields].join('|')).join('|'):[b.text,b.title,b.name,flatten(b.labels||[]),flatten(b.steps||b.rows||b.sides||[])].join('|'))].join('|')).includes(t));
    return hits.length?`<h3>${h(seasonName)} 가이드</h3><div class="rg-links">${hits.map(c=>go(c)).join('')}</div>`:'';
  }
  return {page,menu,sync,image,search,table};
})();


// The Korean field guides use the same hash router, sheet links, and atlas as the main reader.
// Taiwan W5 uses the site's seventh season number. It has guide and atlas data only.
const redCliffs=(()=>{
  const guide=window.SAMGUK.fieldGuides[7];
  const unit=n=>window.ATLAS.heroes[n], ability=n=>window.ATLAS.skills[n];
  const info=key=>guide.pages[key];
  const to=(key)=>`data-sid="7" data-route="season/${key}"`;
  const action=(key,text)=>`<button type="button" ${to(key)} class="cb7-action">${h(text)} ${ic('right',15)}</button>`;
  const tag=(tw)=>`<span class="cb7-han" lang="zh-Hant">${h(tw)}</span>`;
  function seal(n){
    const letter=n==='미부인'?'미':'선';
    return `<i class="cb7-seal" data-cb-name="${h(n)}" aria-hidden="true"><em>${letter}</em></i>`;
  }
  function introduction(n){
    const v=unit(n);
    return `<button class="cb7-portrait" data-hero="${h(n)}" data-sid="7">
      <span class="cb7-portrait-ink">${seal(n)}</span>
      <span><small>${h(v.faction)} · ${h(v.troop)} · ${h(v.focus)} 추천</small>
      <strong>${h(n)} ${tag(v.tw)}</strong><span>${h(v.role)}</span>
      <b>${h(v.skill)} · ${h(ability(v.skill).rate)} ${ic('right',14)}</b></span></button>`;
  }
  function milestones(){
    const days=info('timeline').blocks[0].items;
    return `<nav class="cb7-miles" aria-label="주요 개방일">
     ${[[4,'자원 관문'],[6,'중앙 진입'],[8,'거점 개방'],[9,'1차 정산'],[10,'2차 전장']].map(([d,label])=>
       `<button type="button" ${to('timeline/day'+d)}><span><b>${d}</b>일 차</span><strong>${label}</strong><small>${digits(days[d-1][1])}:00</small></button>`).join('')}
     <span>대만 현지 시각 · 일차를 선택하면 세부 일정이 열립니다.</span></nav>`;
  }
  function home(s){
    return `<div class="hero cb7-hero">${river()}<div class="wrap banner">
      <div class="lead"><button class="eyebrow" data-info="switch"><span></span>시즌 7 · 대만판 W5<i></i></button>
        <h1>${dynasty(s)}</h1>
        <div class="lead-nums"><span>신규 무장 <b>2</b>명</span><i></i><span>전법 <b>7</b>종</span><i></i><span>시즌 인연 <b>3</b>종</span></div>
        <div class="lead-btns"><button class="primary" ${to('overview')}>시즌 가이드 ${ic('go',18)}</button>
          <button class="secondary" ${to('timeline')}>${ic('calendar',18)}일차별 일정</button></div>
      </div></div></div>
      ${worldBook.entry(s.id)}
      <div class="wrap main-home cb7-start">
      <div><section>${title('신규 무장','users','전용 병법과 인연',to('roster'))}
      <div class="cb7-preview">${s.heroes.map(introduction).join('')}</div></section>
      <section>${title('주요 일정','calendar','전체 일정',to('timeline'))}${milestones()}</section>
      <section>${title('신규 전법','scroll','효과 보기',to('tactics'))}
        <div class="cb7-list">${[...s.heroes.map(n=>unit(n).skill),...s.skills].map(n=>{
          const v=ability(n);
          return `<button data-ability="${h(n)}" data-sid="7"><span>${h(v.owners[0]||v.bond||'학습')}</span>
           <b>${h(n)}</b><small>${h(v.type)} · ${h(v.rate)}</small>${ic('right',15)}</button>`;
        }).join('')}</div>
      </section></div>
      <aside><section>${title('시즌 정보','book','목차 보기',to('overview'))}${guides(s)}</section>
      <section>${title('동맹 준비','flag')}<div class="cb7-more">
        ${[['bonds','인연 무장 수에 따른 효과'],['ships','전선과 부품 비교'],['naval','동맹 수전 기술과 전직'],['rewards','패업·등극 정원 계산'],['taiwan','대만판 출처와 시즌 비교']].map(p=>action(...p)).join('')}
        </div><p class="cb7-source">대만 공략소의 W5 자료입니다. 한글 명칭은 가칭이며 한국 서버의 일정은 미정입니다.</p></section></aside>
      </div>`;
  }
  function generalCards(items){
    return items.map(n=>{
      const v=unit(n);
      return `<div class="cb7-general">
        <div class="cb7-ghead">${introduction(n)}<div><h3>${atlas.link(v.skill,v.skill,7)} ${tag(ability(v.skill).tw)}</h3>
         <p>${h(n==='미부인'?'무력 1위의 연타를 돕습니다. 추격 피해, 회유, 추격 전법 발동률은 각각 따로 판정해 중첩합니다.':'방권을 받은 무장은 병력을 넘겨받고 유선의 피해를 대신 부담할 수 있습니다. 턴 종료 시 남은 지의만큼 적을 공격합니다.')}</p></div></div>
        <p class="cb7-nudge">${h(v.tip)}</p>
        <h3>전용 병법</h3><dl class="cb7-terms">${v.books.map(b=>`<div><dt>${h(b.name)}</dt><dd>${h(b.effect)}</dd></div>`).join('')}</dl>
        <h3>무장 인연</h3><dl class="cb7-terms">${v.bonds.map(b=>`<div><dt>${h(b.name)}</dt><dd><b>${h(b.heroes.join(' · '))}</b><br>${h(b.effect)}</dd></div>`).join('')}</dl>
      </div>`;
    }).join('');
  }
  function techniques({items,title}){
    return `<h2>${h(title)}</h2><div class="cb7-effects">${items.map(n=>{
      const v=ability(n);
      return `<article class="cb7-skill">
        <div class="cb7-bar"><h3>${atlas.link(n,n,7)} ${tag(v.tw)}</h3><strong>${h(v.type)} · ${h(v.rate)}</strong></div>
        <div class="cb7-meta">${h(v.owners[0]?v.owners[0]+' 고유':v.bond?v.bond+' 인연':'학습 전법')}<i></i>${h(v.level)}</div>
        <p>${h(v.effect)}</p>${v.detail?`<p>${h(v.detail)}</p>`:''}
        ${v.bond?action('bonds',v.bond+' 인연 무장 보기'):''}</article>`;
    }).join('')}</div>`;
  }
  function teamList(items){
    return `<div class="cb7-teams">${items.map(t=>`<article><span>${h(t.key)}</span><h2>${h(t.title)}</h2>
      <div class="heroes-grid">${t.units.map(n=>pcard(n,7)).join('')}</div>
      <p>${h(t.plan)}</p><p class="cb7-nudge">${h(t.check)}</p></article>`).join('')}</div>`;
  }
  function decks(){
    const c=info('teams');
    return `<div class="wrap inner-page cb7-decks">${subtitle('대만판 편성 예시',c.lead)}
      ${teamList(c.blocks[0].items)}<div class="cb7-endlinks">${action('teams','상대별 운용과 출처') }${action('tactics','신규 전법 7종') }</div>
      ${seasonEdition.footer(7,c)}</div>`;
  }
  function simulatorGuide(){
    return `<div class="wrap inner-page cb7-sim">${subtitle('시즌 7 모의전 준비 중','현재 모의전은 시즌 1~6을 지원합니다. 미부인·유선과 수전 부품은 대만판 가이드에서 확인할 수 있습니다.')}
      <div class="cb7-endlinks"><button class="primary" ${to('roster')}>신규 무장 보기 ${ic('go',17)}</button>
       <button class="outline" data-route="simulator" data-sid="6">시즌 6 모의전으로 이동</button></div></div>`;
  }
  // The illustration is decorative, not a map of pass locations.
  function river(){
    const junk=(x,y,k,fill)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="${fill}" stroke="${fill}" stroke-linejoin="round">
      <path d="M-132 -23 Q-25 -5 108 -25 L86 -5 -78 -1 -112 -8Z"/>
      <path d="M-116 -18 Q-63 -2 102 -21" stroke="#ead6ac" fill="none" stroke-width="2"/>
      <path d="M-86 -17V-36h36v18m-42 -17q23 -1 23 -10 4 7 26 8l-8 5h-35zm26 -8v-5m-13 13h5v5h-5zm14 0h6v5h-6z" fill-rule="evenodd"/>
      <path d="M-32 -15V-192M58 -20V-145M-87 -19v-83M-119 -20l87 -160 131 156M-88 -93l83 73 64 -116 44 115M-65 -17l33 -150 58 150" stroke-width="1.4" fill="none"/>
      <path d="M-35 -12v-186h4v184m88 0v-136h3v133m-148 -77h2v69h-2Z"/>
      <g fill="#a9452d" stroke="none">
        <path d="M-31 -199q17 -6 34 0t37 -7q-9 16 -31 14l14 5q-10 2 -23 -1t-31 4Z"/>
        <path d="M59 -148q20 -4 27 0t21 -1q-19 12 -48 9Zm-146 46q10 -4 16 0t17 -1q-4 6 -33 7Z"/>
      </g>
      <g fill="url(#rcCanvas)" stroke-width="1.8">
        <path d="M-43 -170 Q-112 -90 -78 -43 L13 -32 Q-5 -89 4 -156Z"/>
        <path d="M54 -129 Q9 -77 26 -41L96 -35Q83 -83 88 -119Z"/>
      </g>
      <g fill="none" stroke-width="1.5">
        <path d="M-55 -154L2 -143M-65 -138L1 -127M-76 -121L0 -111M-85 -103L0 -95M-89 -85L3 -78M-89 -68L6 -60M-84 -53L11 -43M-42 -169L-59 -40M-19 -164L-23 -38M-32 -167L-32 -36"/>
        <path d="M46 -117L88 -106M37 -105L87 -94M30 -93L87 -82M24 -80L88 -70M22 -67L90 -58M22 -54L94 -45M54 -128L45 -40M72 -124L72 -37"/>
      </g>
      <path d="M-80 -21L-85 -8 -30 -10 -26 -20H78L74 -7H-51" stroke-width="2"/>
      <path d="M-45 -21h120M-42 -25H76M-39 -27v11m13 -11v11m13 -11v11m13 -11v11m13 -11v11m13 -11v11m13 -11v11m13 -11v11m13 -11v11" stroke-width="1.8" fill="none"/>
      <path d="M-133 2q48 -3 244 -3m-168 8h183M-135 12h110M5 13h34" stroke-width="2" fill="none" opacity=".6"/>
    </g>`;
    return `<svg class="cb7-river" aria-hidden="true" viewBox="0 0 1020 400" preserveAspectRatio="xMaxYMid slice">
      <defs>
        <linearGradient id="rcSky" x2="0" y2="1"><stop stop-color="#efe7d6"/><stop offset=".53" stop-color="#f6ebd5"/><stop offset="1" stop-color="#91b0a4"/></linearGradient>
        <linearGradient id="rcWater" x2="0" y2="1"><stop stop-color="#dddecb"/><stop offset="1" stop-color="#669994"/></linearGradient>
        <linearGradient id="rcCanvas" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#eadab1"/><stop offset=".6" stop-color="#bda77d"/><stop offset="1" stop-color="#8b7354"/></linearGradient>
        <linearGradient id="rcMist"><stop stop-color="#faf4e8"/><stop offset=".52" stop-color="#faf4e8" stop-opacity="0"/></linearGradient>
        <linearGradient id="rcRed" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#cf5c39"/><stop offset="1" stop-color="#de7446" stop-opacity=".5"/></linearGradient>
      </defs>
      <path fill="url(#rcSky)" d="M0 0H1020V400H0Z"/>
      <circle fill="url(#rcRed)" cx="732" cy="125" r="85"/>
      <g fill="#fffae8" opacity=".68"><path d="M487 73h205l-65 4h-96zm137 20h107l-90 3H470zm97 28h172l-162 4zm-23 19h134l-44 3-139 1z"/></g>
      <path fill="#c6cdbb" d="M0 103l92 -17 36 -28 78 30 13 -3 67 33 56 -17 30 8 40 -12 22 9 78 7 36 21 82 6 50 30 52 -8 49 -13 42 -26 34 -4 36 -26 17 -3 80 -47 40 8v232H0Z"/>
      <path fill="#9cb5a9" d="M0 137l141 -28 118 52 62 -9 39 9 39 -16 33 7 14 9 44 4 36 17 84 2 70 27 72 -19 39 -26 49 -9 16 -24 31 -12 52 -32 30 -27 51 -6v204H0Z"/>
      <path fill="#688e83" d="M0 148l102 9 34 35 30 -9 53 -24 44 26 33 1 84 24 89 -16 20 7 50 2 62 23 75 4 66 -10 69 -35 27 -13 35 -8 16 -34 27 -13 42 -5 32 -36 30 6v184H0Z"/>
      <path fill="#315f58" d="M1020 88l-23 8-38 53-17 1-6 32-24 4-28 19-27 4-63 32 226 1Z"/>
      <path fill="url(#rcWater)" d="M0 238H1020V400H0Z"/>
      <g fill="none" stroke="#f7efd9" stroke-linecap="round" opacity=".65">
        ${Array.from({length:55},(_,i)=>`<path stroke-width="${1+i%3*.7}" d="M${186+(i*137%824)} ${241+((i*53)%155)}h${12+(i*17)%121}"/>`).join('')}
      </g>
      <g fill="none" stroke="#3f645b" stroke-width="2.2" stroke-linecap="round">
        <path d="M485 94q8 -1 14 6 8 -9 15 -10m6 -11q5 -2 9 3 4 -6 12 -6m10 -20q4 -1 8 3 6 -5 10 -4m-125 55q5 -1 9 4 5 -6 10 -6"/>
      </g>
      ${junk(396,246,.2,'#72948a') }
      ${junk(838,252,.3,'#507970')}
      ${junk(470,274,.44,'#426861')}
      ${junk(575,258,.24,'#699188')}
      ${junk(911,302,.56,'#345952')}
      ${junk(681,346,1.26,'#183c3a')}
      <g fill="#203f37"><path d="M883 400l35 -24 28 -3 15 -18 24 -3 23 -25 12 11v62Z"/></g>
      <path fill="url(#rcMist)" d="M0 0H1020V400H0Z"/>
    </svg>`;
  }

  // Clock values are Taiwan wall time. A conversion is not a forecast for the KR realm.
  let korea=false, openingDay='', memberCount=2;
  const digits=t=>String(t).padStart(2,'0');
  const wall=t=>digits((t+Number(korea))%24)+':00';
  const clock=t=>`<time data-cb-hour="${t}">${wall(t)}</time>`;
  const zoneLabel=()=>korea?'한국 환산 시각':'대만 현지 시각';
  const zone=()=>`<div class="cb7-zone">
     <div role="group" aria-label="시간대 선택"><button data-cb-zone="tw" aria-pressed="${!korea}">대만 시각</button>
     <button data-cb-zone="kr" aria-pressed="${korea}">한국 환산</button></div>
     <span role="status"><b data-cb-display>${zoneLabel()}</b> · 한국이 1시간 빠릅니다.</span></div>
     <p class="cb7-help">같은 시각을 두 시간대로 표시합니다. 한국 서버 일정은 아직 미정입니다.</p>`;
  function when(d){
    if(!d||!openingDay)return '';
    const day=Date.parse(openingDay+'T00:00:00Z');
    if(!Number.isFinite(day))return '';
    const instant=new Date(day+(d-1)*86400000);
    return (instant.getUTCMonth()+1)+'월 '+instant.getUTCDate()+'일 ('+'일월화수목금토'[instant.getUTCDay()]+')';
  }
  function calendar(items){
    const points=items.map(([d,t,kind,name,text,key])=>{
      const v=t===null?'':kind==='계산값'?'derived':kind==='정산'?'score':'open';
      return `<li class="cb7-step" id="fg-day${d||'end'}" tabindex="-1">
        <div class="cb7-day"><b>${d?d+'일 차':'최종'}</b><span data-cb-date="${d}">${when(d)}</span>${t===null?'':clock(t)}</div>
        <div class="cb7-body"><small data-kind="${v}">${h(kind)}</small><h3>${h(name)}</h3>
        <p>${h(text)}</p>${key?action(key,info(key).title):''}</div></li>`;
    }).join('');
    return `${zone()}<div class="ws-dates"><button type="button" data-cb-official>${ic('calendar',16)}대만 1월 9일 예정일 적용</button>
       <a href="#7/season/servers/7">합류 대상 서버 확인 ${ic('right',14)}</a></div><div class="cb7-add"><label>서버 개방일 <input id="cb7-open" type="date" min="2000-01-01" max="2099-12-31" value="${h(openingDay)}"></label>
       <button type="button" data-cb-reset>날짜 지우기</button>
       <small id="cb7-date-note" role="status">${openNote()}</small></div>
       <ol class="cb7-days">${points}</ol>${tides()}`;
  }
  function openNote(){
    return openingDay?'1차 정산은 '+when(9)+', 2차 전장 개방은 '+when(10)+'입니다.':'개방일을 입력하면 일차 옆에 날짜가 표시됩니다.';
  }
  function tides(){
    return `<section class="cb7-water"><h3>조석 변화와 야간 제한</h3><div class="cb7-tides">
      <div><b>첫 밀물 주기</b><strong>11일 차 ${clock(12)}부터</strong><span>10일 차 예고에서 24시간 뒤로 계산</span></div>
      <div><b>매일 밀물</b><strong>${clock(11)}~${clock(15)}<br>${clock(18)}~${clock(22)}</strong><span>첫날은 예고 종료 후부터 적용</span></div>
      <div><b>수채·항구 공격 불가</b><strong>${clock(0)}~${clock(9)}</strong><span>야간 공격 제한은 조석 주기와 별개</span></div>
    </div><p>밀물 이외의 시간에는 썰물이 됩니다. 예고가 끝나는 날의 첫 밀물은 ${clock(12)}~${clock(15)}입니다.</p></section>`;
  }
  function synergy(i,n){
    const vals=[
      ['아군 피신', '+'+n*3+'%p','피신 후 위협',15+20*n+'%'],
      ['이상 상태 적에게 주는 피해','+'+3*n+'%','지력·통솔 / 중첩','각 +'+(2+2*n)],
      ['일반 공격 피해','+'+10*n+'%','턴 종료 시 공격 교환',10+15*n+'%']
    ][i];
    return `<span>${vals[0]} <b>${vals[1]}</b></span><span>${vals[2]} <b>${vals[3]}</b></span>`;
  }
  function bonds(items){
    return `<div class="cb7-zone"><div role="group" aria-label="부대 내 인연 무장 수">
      ${[1,2,3].map(n=>`<button data-cb-count="${n}" aria-pressed="${memberCount===n}">${n}명</button>`).join('')}</div>
      <span>부대 내 인연 무장 수</span></div>
      <p class="cb7-help">인연이 활성화됐다고 가정한 계산입니다. 피신 후 위협과 턴 종료 시 공격 교환은 각각 조건을 충족했을 때의 확률입니다.</p>
      ${items.map((t,i)=>`<article class="cb7-bond">
        <div class="cb7-bar"><h3><b data-kingdom="${t.faction}">${t.faction}</b>${h(t.name)} ${tag(t.tw)}</h3>
        ${atlas.link(t.tactic,t.tactic,7)}</div>
        <div role="status" class="cb7-math" data-cb-result="${i}">${synergy(i,memberCount)}</div>
        <p>${h(t.effect)}</p>
        <div class="cb7-members">${t.units.map(n=>`<button type="button" data-hero="${h(n)}" data-sid="7">${h(n)}</button>`).join('')}</div>
        <small>${h(t.tip)}</small></article>`).join('')}`;
  }
  const fields=[
    ['요충지',3,20], ['1차 수채',6,5], ['기타 성지',18,10],
    ['20레벨 주부',2,30], ['18레벨 군부',4,25], ['승리 진영',1,100]
  ];
  const captured=fields.map(()=>0);
  function total(){
    const [a,b,c,d,e,v]=fields.map((f,i)=>f[2]*captured[i]);
    return [['1차 패업',a+b],['최종 추가 패업',c],['패업 합계',a+b+c],['등극',d+e+v]].map(([type,value])=>
      `<span>${type}<b>${value}명</b></span>`).join('');
  }
  function seats(){
    return `<div class="cb7-seats"><h2>우리 진영의 예상 정원</h2><p>앞의 두 칸은 9일 차 정산 시점, 나머지는 시즌 종료 시점의 보유 수를 선택하세요.</p>
      <div class="cb7-pick">${fields.map(([label,limit,count],i)=>`<label>${label}<select data-cb-held="${i}">${Array.from({length:limit+1},(_,n)=>
         `<option value="${n}" ${captured[i]===n?'selected':''}>${i===5?(n?'승리':'미포함'):n+'곳'}</option>`).join('')}</select></label>`).join('')}</div>
      <div class="cb7-totals" role="status" id="cb7-totals">${total()}</div>
      <small>첫 점령 보너스·관원을 제외한 정원입니다. 개인 보상 자격은 진영 내 순위에 따라 달라집니다.</small></div>`;
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    if(btn.hasAttribute('data-cb-zone')){
      korea=btn.dataset.cbZone==='kr';
      document.querySelectorAll('[data-cb-zone]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      document.querySelectorAll('[data-cb-hour]').forEach(b=>b.textContent=wall(Number(b.dataset.cbHour)));
      document.querySelectorAll('[data-cb-display]').forEach(b=>b.textContent=zoneLabel());
    }else if(btn.hasAttribute('data-cb-official')){
      const field=$('#cb7-open');
      const cfg=window.SAMGUK.world;
      field.value=cfg.cycles[cfg.rows.find(row=>row.to===7).cycle].open;
      showDate(field);
    }else if(btn.hasAttribute('data-cb-reset')){
      const field=$('#cb7-open');
      field.value='';
      showDate(field);
      field.focus();
    }else if(btn.hasAttribute('data-cb-count')){
      memberCount=Number(btn.dataset.cbCount);
      document.querySelectorAll('[data-cb-count]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      document.querySelectorAll('[data-cb-result]').forEach(b=>b.innerHTML=synergy(Number(b.dataset.cbResult),memberCount));
    }
  });
  function showDate(el){
    openingDay=el.validity.valid?el.value:'';
    document.querySelectorAll('[data-cb-date]').forEach(b=>b.textContent=when(Number(b.dataset.cbDate)));
    $('#cb7-date-note').textContent=el.validity.valid?openNote():'개방일을 확인해 주세요.';
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='cb7-open')showDate(e.target);
  });
  document.addEventListener('change',e=>{
    const k=e.target.dataset.cbHeld;
    if(k===undefined)return;
    captured[Number(k)]=Number(e.target.value);
    $('#cb7-totals').innerHTML=total();
  });
  function block(b){
    switch(b.type){
      case 'cbMilestones':return milestones();
      case 'cbCalendar':return calendar(b.items);
      case 'cbTide':return zone()+tides();
      case 'cbGenerals':return generalCards(b.items);
      case 'cbTactics':return techniques(b);
      case 'cbBonds':return bonds(b.items);
      case 'cbTeams':return teamList(b.items);
      case 'cbSeats':return seats();
      default:return '';
    }
  }
  return {home,decks,simulatorGuide,seal,block};
})();

const fieldGuide=(()=>{
  const index=window.SAMGUK.fieldGuides;
  const has=sid=>Object.hasOwn(index,sid);
  const guide=()=>index[curr];
  const keys=g=>g.themes.flatMap(([, ,ids])=>ids);
  const key=()=>Object.hasOwn(guide().pages,part())?part():'overview';
  const current=()=>guide().pages[key()];
  const sub=()=>location.hash.split('/')[3]||'';
  const num=n=>String(n).padStart(2,'0');
  const route=(id,sid=curr)=>`data-route="season/${h(id)}" data-sid="${sid}"`;
  const navItem=(id,text,desc)=>`<button ${id==='packs'?'data-page="packs"':route(id)}><span><strong>${h(text)}</strong><small>${h(desc)}</small></span>${ic('right',17)}</button>`;
  const links=items=>`<div class="fg-links">${items.map(a=>navItem(...a)).join('')}</div>`;
  function entries(){
    let order=0;
    return guide().themes.map(([name,icon,ids])=>`<section class="rg-group"><h3>${ic(icon,16)}${h(name)}</h3>${ids.map(id=>`<button ${route(id)} ${id===key()?'aria-current="page"':''}><span>${num(++order)}</span>${h(guide().pages[id].title)}${ic('right',14)}</button>`).join('')}</section>`).join('');
  }
  function menu(){
    modal('가이드 목차',`<nav class="rg-menu" aria-label="${h(guide().name)} 주제 선택">${entries()}</nav>`,'rg-menu-pop',label(sel()));
    const active=box.querySelector('[aria-current]');
    if(active)box.scrollTop=Math.max(0,active.offsetTop-box.clientHeight*.6);
  }
  function page(){
    const id=key(), c=current(), ids=keys(guide()), i=ids.indexOf(id);
    const prev=ids[i-1],next=ids[i+1],pageName=k=>h(guide().pages[k].title);
    return `<div class="wrap rg-guide fg-guide">
      <aside class="rg-rail"><div class="rg-rail-title">${ic('book',21)}${h(guide().name)} 가이드</div><nav aria-label="시즌 가이드 목차">${entries()}</nav></aside>
      <div class="rg-phone"><button data-info="toc">${ic('book',18)}목차${ic('down',16)}</button><span>${num(i+1)} &nbsp; ${pageName(id)}</span><button ${route('overview')} aria-label="시즌 개요로 이동">${ic('flag',18)}</button></div>
      <article class="rg-paper fg-${id}" aria-labelledby="rg-title">
        <header class="rg-head"><div>${h(label(sel()))}<span>/</span>${num(i+1)} &nbsp;${pageName(id)}</div>
        ${seasonEdition.tag(curr,c.edition==='tw')}<h1 id="rg-title" tabindex="-1">${h(c.headline)}</h1><p>${h(c.lead)}</p></header>
        <div class="rg-content">
          ${id==='overview'?seasonEdition.line(curr)+window.SheetGuide.links(curr):''}
          ${c.filter?filterBar(c):''}
          ${c.blocks.map((b,i)=>`<section class="fg-block" id="fg-b${i}" tabindex="-1">${block(b)}</section>`).join('')}
          ${id==='taiwan'?seasonEdition.matrix(curr):''}
          ${seasonEdition.footer(curr,c)}
        </div>
        <nav class="rg-turn" aria-label="가이드 이동">
          ${prev?`<button ${route(prev)}>${ic('back',17)}<span><small>이전</small>${pageName(prev)}</span></button>`:`<button data-page="home">${ic('back',17)}홈으로</button>`}
          <button data-info="toc" aria-label="전체 목차">${ic('book',19)}</button>
          ${next?`<button ${route(next)}><span><small>다음</small>${pageName(next)}</span>${ic('go',17)}</button>`:`<button ${route('overview')}>가이드 처음으로 ${ic('go',17)}</button>`}
        </nav>
      </article></div>`;
  }
  function sync(retain){
    document.title=current().title+' · '+label(sel())+' | 천하결전 전략실';
    updateQuota();
    current().blocks.forEach((b,i)=>{
      const section=$('#fg-b'+i);
      if(!section)return;
      if(curr===2&&key()==='debate'&&i===0)section.dataset.fixed='yes';
      if(b.target==='command'){
        section.querySelectorAll('tbody th').forEach((th,j)=>{
          th.innerHTML=`<button class="fg-stage-link" ${route('command/c'+(j+1))}>${h(th.textContent)} ${ic('right',15)}</button>`;
        });
      }
    });
    applyFilter();
    if(retain)return;
    const nav=$('.rg-rail nav'), active=nav?.querySelector('[aria-current]');
    if(active)nav.scrollTop=Math.max(0,active.offsetTop-nav.clientHeight*.6);
    const [anchor,row]=sub().split('-r');
    let item=document.getElementById('fg-'+anchor);
    if(item?.classList.contains('fg-block')&&/^\d+$/.test(row)){
      const target=item.querySelectorAll('.rg-table tbody tr,.fg-band:not([aria-hidden])')[Number(row)];
      if(target){item=target;item.tabIndex=-1;item.classList.add('fg-hit')}
    }
    if(item?.closest('.fg-guide')){
      item.focus({preventScroll:true});
      const gap=$('.mast').offsetHeight+$('.rg-phone').offsetHeight+14;
      window.scrollTo(0,item.getBoundingClientRect().top+window.scrollY-gap);
    }else $('#rg-title')?.focus({preventScroll:true});
  }
  const quota={rank:120,capital:0,start:0,resource:0};
  const limits={rank:[120,80,40,0],capital:[0,1],start:[0,1,2,3,4,5,6],resource:[0,1,2,3,4,5,6]};
  function updateQuota(){
    const out=$('#fg-total');if(!out)return;
    const {rank,capital,start,resource}=quota;
    const counts=[rank,capital*30,start*10,resource*10];
    out.innerHTML=`<span>추가 패업 정원<small>${counts.join(' + ')}명</small></span><strong>${counts.reduce((a,b)=>a+b,0)}명</strong>`;
  }
  // Count only additional W4 places, outside the existing S1 ranking calculator.
  const gains=[['1레벨 자원 지역 주부',10],['중심 지역 18레벨 성지',20],['중심 지역 16레벨 성지',5]];
  const held=[0,0,0];
  const sumHeld=()=>held.reduce((sum,value,i)=>sum+value*gains[i][1],0);
  function holdings(title){
    return `<h2>${h(title)}</h2><div class="fg-quota ed-count">
      ${gains.map(([name,n],i)=>`<label><span>${h(name)} <small>한 곳당 ${n}명</small></span>
        <input type="number" aria-label="${h(name)} 보유 수" data-held="${i}" min="0" step="1" inputmode="numeric" value="${held[i]}"></label>`).join('')}
      <output aria-live="polite" id="ed-gain"><span>추가 패업 정원<small>대만 W4 · 성지 보너스만 합산</small></span><strong>${sumHeld()}명</strong></output>
    </div>`;
  }
  document.addEventListener('input',e=>{
    if(!e.target.matches('.ed-count [data-held]'))return;
    const inputs=[...document.querySelectorAll('.ed-count [data-held]')];
    let valid=true;
    inputs.forEach((input,i)=>{
      const n=Number(input.value);
      const ok=input.validity.valid && Number.isSafeInteger(n*100) && Number.isInteger(n) && n>=0;
      input.setAttribute('aria-invalid',String(!ok));
      if(ok)held[i]=n;else valid=false;
    });
    $('#ed-gain strong').textContent=valid?sumHeld()+'명':'0 이상 정수 입력';
  });
  function calculator(){
    const choose=(id,title,choices)=>`<label>${title}<select data-fg-quota="${id}">${limits[id].map((val,i)=>`<option value="${val}" ${quota[id]===val?'selected':''}>${choices?choices[i]:val+'곳'}</option>`).join('')}</select></label>`;
    return `<div class="fg-quota">${choose('rank','패업 점수 순위',['1위 · 등극','2위 · 격돌','3위 · 격돌','순위 가산 없음'])}${choose('capital','사직 점령',['미점령','점령'])}
      ${choose('start','시작 지역 주부')}${choose('resource','자원 지역 주부')}<output id="fg-total" aria-live="polite"></output></div>`;
  }
  document.addEventListener('change',e=>{
    const k=e.target.dataset?.fgQuota;
    if(k&&Object.hasOwn(limits,k)&&limits[k].includes(Number(e.target.value))){
      quota[k]=Number(e.target.value);updateQuota();
    }
  });
  function stageList(items){
    return `<ol class="fg-stages">${items.map(([title,cond,desc,pack,time,story],i)=>{
      const packId=pack?cardPacks.find(curr,pack):-1;
      return `<li id="fg-stage${i+1}" tabindex="-1"><span class="fg-no">${num(i+1)}</span><div><h3>${h(title)}${time?`<small>${h(time)}</small>`:''}</h3>
        <b>${h(cond)}</b><p>${h(desc)}</p>${packId>=0?`<button data-pack="${packId}">${ic('cards',17)}${h(pack)} 카드팩 ${ic('right',14)}</button>`:''}
        ${story?`<details><summary>난세의 봉화 · 사건 보상</summary><p>${h(story[0])}</p><strong>${h(story[1])}</strong></details>`:''}</div></li>`;
    }).join('')}</ol>`;
  }
  function jobs(){
    const rows=guide().themes.flatMap(([, ,ids])=>ids).map(id=>{
      const c=guide().pages[id],skills=c.blocks.find(b=>b.type==='skills')?.items;
      return skills?navItem(id,c.title,skills.map(r=>r.name).join(' · ')):'';
    });
    return `<div class="fg-links">${rows.join('')}</div>`;
  }
  function skills(items){
    return items.map((s,i)=>`<section class="fg-ability" id="fg-skill${i+1}" tabindex="-1">
      <h2><small>${num(i+1)}</small>${h(s.name)}</h2><div class="fg-cost"><b>${h(s.cost.includes('책서')||!/\d/.test(s.cost)?s.cost:'책서 · '+s.cost)}</b><span>${h(s.period)}</span></div>
      <p>${h(s.text)}</p>${seasonReader.table({labels:['세부 특성','적용 효과'],rows:s.perks})}
      ${s.more?`<p class="fg-foot">${h(s.more)}</p>`:''}</section>`).join('');
  }
  function series({title,rows,labels=['초급','중급','고급']}){
    return `<h2>${h(title)}</h2><div class="fg-series" style="--fg-cols:${labels.length}">
      <div class="fg-band" aria-hidden="true"><b>이름과 적용 조건</b>${labels.map(v=>`<b>${h(v)}</b>`).join('')}</div>
      ${rows.map(([name,rule,...values])=>`<div class="fg-band"><div><b>${h(name)}</b><p>${h(rule)}</p></div>
        ${values.map((v,i)=>`<div class="fg-cell${v?'':' fg-blank'}"><small>${h(labels[i])}</small>${h(v||'—')}</div>`).join('')}</div>`).join('')}</div>`;
  }

  function company({formation,slots,units,roles},i){
    const positions=['위 왼쪽','위 가운데','위 오른쪽','아래 왼쪽','아래 가운데','아래 오른쪽'];
    const places=Array.from({length:6},(_,k)=>{
      const j=slots.indexOf(String(k+1)),name=units[j]?.[0];
      return name?`<button data-hero="${h(name)}" data-sid="4" aria-label="${positions[k]} · ${h(name)} 도감">${pic(name)}<b>${h(name)}</b></button>`:'<span aria-hidden="true"></span>';
    });
    return `<section class="fg-army">
      <h3>수비군 ${i+1} <span>${h(formation)}</span></h3>
      <div><div class="fg-map" role="group" aria-label="${h(formation)} 배치">${places.join('')}</div>
      <div class="fg-rows">${units.map(([name,own,a,b],j)=>`<div class="fg-unit">
        <button data-hero="${h(name)}" data-sid="4"><b>${h(name)}</b><small>${roles[j].map(h).join(' · ')}</small></button>
        <div><span>고유</span>${atlas.link(own,own,4)}<br><span>전법</span>${atlas.link(a,a,4)}<i>·</i>${atlas.link(b,b,4)}</div>
      </div>`).join('')}</div></div></section>`;
  }
  function battles(items){
    const stage=items.find(x=>'c'+x.chapter===sub())||items[0];
    const {chapter,rule,reward,teams,level,total}=stage;
    return `<section id="fg-c${chapter}" tabindex="-1" class="fg-battle">
      <nav aria-label="병력 지휘 장 선택" class="fg-chapters">${items.map(({chapter:n})=>`<button ${route('command/c'+n)} ${chapter===n?'aria-current="step"':''}>${n}장</button>`).join('')}</nav>
      <div class="fg-objective">
        <h2><small>제${chapter}장</small>${h(rule)}</h2>
        <dl><dt>수비군</dt><dd>${level}레벨 · 부대당 ${total.toLocaleString('ko-KR')}명 (무장당 ${(total/3).toLocaleString('ko-KR')}명)</dd>
        <dt>통과 보상</dt><dd>${h(reward)}</dd></dl>
      </div>
      ${teams.map(company).join('')}</section>`;
  }
  // Text remains searchable. The diagram conveys relative positions only.
  function regions(b){
    const xy=[[[281,118],[413,129],[577,301],[513,412],[338,536],[112,293]],
              [[391,205],[476,332],[375,444],[256,427],[194,341],[255,218]],[[337,328]]];
    const text=b.rows.map(([category,names],j)=>`<g class="fg-zone-${j}">${names.split(' · ').map((name,i)=>{
      const [x,y]=xy[j][i];
      return `<text x="${x}" y="${y}">${h(name)}</text>`;
    }).join('')}</g>`).join('');
    return `<h2>${h(b.title)}</h2><div class="fg-region">
      <svg viewBox="0 0 680 625" role="img" aria-label="시즌 1 지역 배치도. 가운데 경기를 여섯 자원 지역과 여섯 시작 지역이 둘러쌉니다." xmlns="http://www.w3.org/2000/svg">
      <path d="M340 7L665 310 340 618 15 310Z" fill="#e0efe9" stroke="#9dbdab" stroke-width="2"/>
      <path d="M353 19L326 160M462 186L525 179M534 341L606 366M427 475L470 495M186 399L147 435M190 177L168 167" fill="none" stroke="#aac6b7" stroke-width="2.2"/>
      <path d="M190 177L326 160 450 170 540 289 531 350 422 482 275 489 131 366 188 288Z" fill="#f6e7c5" stroke="#d0b783" stroke-width="2"/>
      <path d="M326 160L336 241M462 186L394 279M466 429L399 383M306 488L316 409M188 288L255 301M176 405L249 365" fill="none" stroke="#d3bf94" stroke-width="2"/>
      <path d="M255 301L336 241 423 298 399 383 316 409 249 365Z" fill="#16584b"/>
      ${text}</svg>
      <div>${b.rows.map(([cat,names],i)=>`<div><strong><i></i>${h(cat)}</strong><p>${h(names)}</p></div>`).join('')}
      <small>게임 내 천하지도에서 지역의 상대 위치를 옮겼습니다. 실제 경계와 행군 경로는 게임에서 확인하세요.</small></div></div>`;
  }
  function filterBar(c){
    return `<div class="fg-filter">${field('fg-find',c.filter+' 검색')}<output aria-live="polite" id="fg-count"></output></div>`;
  }
  function applyFilter(){
    const input=$('#fg-find');if(!input)return;
    const term=raw(input.value);
    let total=0,shown=0;
    for(const s of document.querySelectorAll('.fg-block')){
      const rows=s.querySelectorAll('.rg-table tbody tr,.fg-band:not([aria-hidden])');
      if(!rows.length||s.dataset.fixed==='yes'){s.hidden=!!term;continue}
      const includeAll=raw(s.querySelector('h2')?.textContent||'').includes(term);
      let count=0;
      for(const row of rows){
        const ok=includeAll||raw(row.textContent).includes(term);
        row.hidden=!ok;
        if(ok)count++;
      }
      total+=rows.length;shown+=count;s.hidden=!count;
    }
    $('#fg-count').textContent=term?(shown?shown+' / '+total+'개':'검색 결과 없음'):'전체 '+total+'개';
  }
  document.addEventListener('input',e=>{if(e.target.id==='fg-find')applyFilter()});
  function block(b){
    switch(b.type){
      case 'cbNext':return `<div class="fg-links"><button data-sid="7" data-route="season/overview"><span><strong>${h(b.title)}</strong><small>${h(b.text)}</small></span>${ic('right',17)}</button></div>`;
      case 'regions':return regions(b);
      case 'table':return `<h2>${h(b.title)}</h2>${seasonReader.table(b)}`;
      case 'note':return `<aside class="rg-note"><h3>${h(b.title)}</h3><p>${h(b.text)}</p></aside>`;
      case 'roster':return intro(sel())+`<button data-page="decks" class="primary full">시즌 ${curr} 티어덱 보기 ${ic('go',18)}</button>`;
      case 'quota':return calculator();
      case 'holdings':return holdings(b.title);
      case 'jobs':return jobs();
      case 'series':return series(b.items);
      case 'links':return links(b.items);
      case 'stages':return stageList(b.items);
      case 'skills':return skills(b.items);
      case 'battles':return battles(b.items);
      default:return redCliffs.block(b);
    }
  }
  function search(t){
    const includes=value=>typeof value==='string'?raw(value).includes(t):value&&typeof value==='object'&&Object.values(value).some(includes);
    const results=[];
    for(const sid of Object.keys(index).map(Number).sort((a,b)=>Number(b===curr)-Number(a===curr))){
      const g=index[sid],hits=[];
      const add=(id,name)=>hits.push(`<button ${route(id,sid)}>${h(name)}${ic('right',14)}</button>`);
      for(const id of keys(g)){
        const c=g.pages[id];
        if(sid===7&&id==='timeline'&&/^\d{1,2}일(차)?$/.test(t)&&Number.parseInt(t,10)>=1&&Number.parseInt(t,10)<=11){
          const day=Number.parseInt(t,10);
          add('timeline/day'+day,day+'일 차 · '+c.blocks[0].items[day-1][3]);continue;
        }
        if((id==='taiwan'&&seasonEdition.alias(sid,t))||includes([c.title,c.headline,c.lead,c.aliases])){add(id,c.title);continue}
        c.blocks.forEach(({type,title,text,items,rows},i)=>{
          if(type==='cbCalendar'){
            for(const [day,,kind,name,description] of items)
              if(includes([kind,name,description,(day||'최종')+'일 차']))add(id+'/day'+(day||'end'),(day?day+'일 차 · ':'')+name);
          }
          else if(type==='battles')items.forEach(x=>{
            if(includes([x.chapter+'장',x.rule,x.reward,x.teams]))add(id+'/c'+x.chapter,c.title+' '+x.chapter+'장');
          });
          else if(type==='skills'||type==='stages')items.forEach((x,j)=>{
            if(includes(x))add(id+'/'+(type==='skills'?'skill':'stage')+(j+1),c.title+' · '+(x.name||x[0]));
          });
          else if(type!=='links'&&includes([title,text,items,rows])){
            const cells=rows||items?.rows||[];
            const match=cells.findIndex(includes);
            const row=match>=0&&type!=='regions'?'-r'+match:'';
            add(id+'/b'+i+row,c.title+' · '+(title||items?.title||'')+(row?' · '+cells[match][0]:''));
          }
        });
      }
      if(hits.length)results.push(`<h3>${h(label(get(sid)))} 가이드</h3><div class="rg-links fg-search">${hits.join('')}</div>`);
    }
    return results.join('');
  }
  return {has,page,menu,sync,search};
})();
