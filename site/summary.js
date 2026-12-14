// Handwritten examples only. The chart geometry and every number are fictional.
const markets = [
  ["코스피", "2,783.42", "+1.24%", [8,12,11,18,17,14,16,13,23,18,19,25,22,24,29,26,30,26,32,30,36,33,37,39,37]],
  ["코스닥", "862.31", "+0.68%", [11,9,15,11,19,12,17,16,22,26,19,20,17,19,23,26,19,24,21,26,26,29,32,29,31]],
  ["나스닥", "18,424.26", "−0.43%", [33,30,36,31,33,19,21,19,28,20,24,19,12,16,11,18,19,15,19,14,9,10,15,14,11]],
  ["원·달러", "1,342.50", "−0.31%", [34,30,32,24,27,26,29,32,24,31,29,23,24,20,16,20,15,17,11,12,10,15,9,8,12]]
];
const notes = [
  {time:"14:30", author:"오후의 시황", title:"반도체와 로봇, 오후장 상승을 이끈 두 업종", tags:["반도체","로봇","수급"], stocks:[0,1],
    intro:"오전에는 반도체가, 오후에는 로봇이 시장을 이끌었습니다. 지수가 오른 가운데서도 매수세는 두 업종에 집중됐습니다.",
    points:[["반도체로 모인 자금","한결반도체의 거래량이 평소의 두 배를 넘었습니다. 오전에 고점을 높인 뒤에도 상승분을 대부분 지켰습니다."],
    ["로봇주로 이어진 관심","새봄로보틱스는 오후 들어 거래가 더 활발해졌습니다. 가상 시장에서 상승률은 8.24%로, 반도체보다 가격 변동이 컸습니다."],
    ["시장 전반의 온도 차","전력 업종은 같은 시간 약세였습니다. 지수의 상승 폭과 실제로 오른 종목 수를 함께 보면 자금이 어디에 몰렸는지 알 수 있습니다."]],
    original:["아침에는 시장이 한 방향으로 가는 것 같았지만 오후가 되니 분위기가 조금 달라졌습니다. 한결반도체는 장 초반 거래가 몰린 뒤에도 오전 고점 부근을 지키고 있습니다. 거래량은 평소의 두 배가 넘습니다.","점심 이후부터는 로봇 쪽으로 거래가 옮겨갔습니다. 새봄로보틱스는 8% 넘게 올랐고 장중 움직임도 커졌습니다. 반면 푸른전력은 약세를 이어가고 있습니다. 지수만 보면 놓치기 쉬운 업종별 차이입니다."]},
  {time:"11:20", author:"산업 노트", title:"설비 투자 소식에 갈린 전력과 반도체", tags:["전력","설비 투자"], stocks:[2,0],
    intro:"설비 투자에 관한 소식은 두 업종에 다르게 반영됐습니다. 전력은 비용 부담에, 반도체는 장비 수요에 관심이 쏠렸습니다.",
    points:[["엇갈린 장중 흐름","푸른전력은 1.54% 내렸고 한결반도체는 3.58% 올랐습니다."],["비용과 수요","전력 설비를 발주하는 기업의 비용은 장비를 공급하는 기업의 매출로 이어질 수 있습니다."],["확인할 자료","투자 계획과 실제 발주 금액의 차이를 확인하려면 분기별 공시와 수주 기록을 함께 봐야 합니다."]],
    original:["오늘 오전 시장에서는 설비 투자 이야기가 많이 나왔습니다. 투자 규모가 커지면 당장 자금이 필요한 곳과 주문을 받는 곳의 사정이 달라집니다.","푸른전력과 한결반도체의 주가가 서로 다른 방향으로 움직였습니다. 발표된 계획이 실제 발주로 얼마나 이어질지 다음 공시를 살펴볼 생각입니다."]},
  {time:"09:10", author:"아침 브리핑", title:"환율이 내린 아침, 수출주의 첫 움직임", tags:["환율","수출"], stocks:[1,2],
    intro:"원·달러 환율은 전일보다 0.31% 낮았습니다. 같은 환율 변화도 해외 매출과 부품 구매 비중에 따라 영향이 달라집니다.",
    points:[["달러 결제 비용","수입 부품을 많이 쓰는 기업은 원화로 환산한 구매 비용이 줄 수 있습니다."],["수출 대금의 환산","달러로 받은 매출을 원화로 바꿀 때는 같은 금액이라도 원화 매출이 줄 수 있습니다."],["장중 관찰","개장 직후 호가가 안정되는 과정과 업종별 거래대금이 어떻게 변하는지 비교했습니다."]],
    original:["아침 환율은 1,342.50원입니다. 수출 비중이 높다고 해서 모든 기업이 환율 변화에 같은 반응을 보이지는 않습니다.","새봄로보틱스의 수입 부품 비중과 푸른전력의 외화 지출을 따로 놓고 보면 어떤 비용이 달라지는지 이해하기 쉽습니다. 장중 거래대금도 함께 보겠습니다."]}
];
const stocks=[["한결반도체","72,400","+3.58%","반도체",0],["새봄로보틱스","38,100","+8.24%","로봇",1],["푸른전력","25,600","−1.54%","전력",2]];
const tone=s=>s[0]==="+"?"rise":"fall";
function spark(i) {
  const [, , change, values]=markets[i];
  const pts=values.map((v,k)=>[k*5,43-v]);
  const line="M"+pts.map(p=>p.join(" ")).join(" L");
  return `<svg class="spark ${tone(change)}" viewBox="0 0 120 44" aria-hidden="true">
  <defs><linearGradient x2="0" y2="1" id="curve${i}"><stop stop-color="currentColor" stop-opacity=".21"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
  <path d="${line} V44 H0Z" fill="url(#curve${i})"/><path d="${line}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
}

export function renderSummary(root, icon) {
  const tags = note=>note.tags.map(tag=>`<span class="topic">#${tag}</span>`).join("");
  root.innerHTML=`<div class="section-head"><div><h1>오늘의 시황</h1><p>2026년 11월 27일 금요일 · 14:30 기준</p></div><span class="pill">가상 데이터</span></div>
  <section class="markets" aria-label="시장지표">${markets.map(([name,value,pct],i)=>`
    <div class="card market"><div><p>${name}</p><strong>${value}</strong><b class="${tone(pct)}">${pct}</b></div>${spark(i)}</div>`).join("")}</section>
  <div class="summary-layout">
    <div class="card feed"><h2>${icon("book")}수집한 글 <small>${notes.length}</small></h2>
    <div class="note-list">${notes.map((n,i)=>`<button type="button" data-note="${i}" aria-pressed="false">
    <span class="byline"><span>${n.author}</span><time>${n.time}</time></span>
    <strong>${n.title}</strong><span class="topics">${tags(n)}</span></button>`).join("")}</div>
    <a href="/research" data-route class="feed-link">${icon("research")} 학습 진행 상황 보기 ${icon("chevron")}</a></div>
    <article class="card reader" aria-live="polite"></article>
  </div>`;
  const reader = root.querySelector(".reader");
  let current=0, view=0;
  function update() {
    const n=notes[current];
    for (const el of root.querySelectorAll("[data-note]")) el.setAttribute("aria-pressed", Number(el.dataset.note)===current);
    const tickers = n.stocks.map(idx=>{
      const [name,price,change,sector]=stocks[idx];
      return `<div class="ticker"><span><strong>${name}</strong><small>${sector}</small></span><span>${price}원</span><b class="${tone(change)}">${change}</b></div>`;
    }).join("");
    const body = [
      `<div class="digest"><strong>${icon("spark")} AI 한눈에 보기</strong><p>${n.intro}</p></div>
      <ol class="points">${n.points.map(([t,d],i)=>`<li><span>${i+1}</span><div><strong>${t}</strong><p>${d}</p></div></li>`).join("")}</ol>`,
      `<div class="copy"><span class="pill">예시 원문</span>${n.original.map(p=>`<p>${p}</p>`).join("")}</div>`,
      `<div class="linked"><h3>글에서 찾은 종목</h3><p>이 글과 관련된 가상 종목의 오후 2시 30분 기준 가격입니다.</p>${tickers}
       <a class="btn" data-route href="/trade">자동매매 화면에서 보기 ${icon("chevron")}</a></div>`
    ][view];
    reader.innerHTML=`<div class="byline"><span>${n.author} · 예시 글</span><time>${icon("clock")}${n.time}</time></div>
      <h2>${n.title}</h2><div class="reader-nav" role="group" aria-label="글 보기">${["요약","원문","관련 종목"].map((t,i)=>`<button type="button" data-view="${i}" aria-pressed="${i===view}">${t}</button>`).join("")}</div>${body}`;
  }
  root.addEventListener("click",event=>{
    const button=event.target.closest("button");
    if(!button) return;
    if(button.hasAttribute("data-note")) {current=Number(button.dataset.note); view=0; update();}
    if(button.hasAttribute("data-view")) {view=Number(button.dataset.view);update();reader.querySelector('[aria-pressed="true"]').focus({preventScroll:true});}
  });
  update();
}
