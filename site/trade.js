// Fictional prices and decision histories. No identifiers for real instruments.
const stocks = [
  {
    name: "한결반도체", sector: "반도체", price: 72400, move: 3.58, qty: 30, average: 69500,
    prices: [69900, 70500, 70300, 71400, 70900, 71300, 71700, 71600, 72000, 71800, 72700, 72400],
    week: [67900, 68300, 67700, 68600, 69100, 68800, 69500, 69900, 69897, 71100, 71700, 72400],
    state: "관찰 중", volume: "2.1배",
    flow: [
      ["09:15", "후보 발견", "반도체 업종의 거래가 활발해지면서 탐색 목록에 올랐어요."],
      ["11:45", "상승세 확인", "오전 고점 부근에서 가격이 여러 차례 오르내렸어요."],
      ["14:30", "관찰 유지", "거래량이 함께 늘어나는지 확인할 때까지 판단을 보류해요."],
    ],
    history: [
      ["09:00", "관심 종목 확인", "시황 글에서 추출한 반도체 관련 종목을 확인했어요."],
      ["10:20", "보유 수량 대조", "보유 기록과 가상 계좌의 수량이 일치해요."],
      ["14:30", "계속 보유", "평균 매입가보다 높은 수준에서 가격 흐름을 살펴보고 있어요."],
    ],
  },
  {
    name: "새봄로보틱스", sector: "산업용 로봇", price: 38100, move: 8.24, qty: 40, average: 35800,
    prices: [35200, 35400, 35200, 35400, 35900, 35800, 36000, 35900, 36400, 37200, 36900, 38100],
    week: [33900, 34100, 33800, 34400, 34200, 34800, 35500, 34900, 35200, 35600, 36500, 38100],
    state: "진입 후보", volume: "5.6배",
    flow: [
      ["13:00", "거래량 급증", "오전보다 거래가 빠르게 늘어 자동 탐색 목록에 올랐어요."],
      ["13:35", "Jev 판단", "고점을 돌파한 뒤에도 매수세가 이어져 상승 지속 신호로 분류했어요."],
      ["14:30", "진입 후보 분류", "시세 갱신과 호가 간격 조건을 충족했어요. 데모는 여기서 종료돼요."],
    ],
    history: [
      ["09:00", "전일 보유 확인", "가상 계좌에서 전날 보유하던 수량을 확인했어요."],
      ["13:05", "거래량 변화", "로봇 업종의 거래량이 늘면서 가격이 빠르게 올랐어요."],
      ["14:30", "중복 진입 방지", "이미 보유한 종목이라 추가 진입 대상에서 제외했어요."],
    ],
  },
  {
    name: "푸른전력", sector: "전력 설비", price: 25600, move: -1.54, qty: 60, average: 26100,
    prices: [26000, 26050, 25900, 25950, 25850, 25750, 25850, 25700, 25500, 25650, 25550, 25600],
    week: [26200, 26050, 26150, 25950, 26100, 25800, 26000, 26050, 26000, 25800, 25700, 25600],
    history: [
      ["09:00", "기준가 확인", "시황 글에 기록된 기준가와 오늘의 첫 가격을 대조했어요."],
      ["11:00", "하락 감지", "오전 하락으로 보유 종목에 평가 손실이 발생했어요."],
      ["14:30", "위험 점검", "현재 가상 손실을 계좌 전체의 손실 한도와 비교했어요."],
    ],
  },
  {
    name: "온빛소재", sector: "신소재", price: 18950, move: 6.10,
    prices: [17850, 18100, 18000, 17950, 18150, 18750, 18600, 18800, 18900, 18850, 19100, 18950],
    week: [17300, 17200, 17600, 17700, 17500, 17900, 17800, 18050, 17860, 18100, 18550, 18950],
    state: "진입 제외", volume: "3.7배",
    flow: [
      ["11:25", "거래량 급증", "가격과 거래량이 함께 상승해 탐색 목록에 올랐어요."],
      ["13:20", "Jev 판단", "가격은 올랐지만 매수세가 약해지는 신호가 나타났어요."],
      ["14:30", "진입 제외", "매수와 매도 호가 사이가 벌어져 체결 비용이 커질 수 있어요."],
    ],
  },
];

const money = n => n.toLocaleString("ko-KR");
const signed = n => (n > 0 ? "+" : "") + money(n);
const pct = n => (n > 0 ? "+" : "") + n.toFixed(2) + "%";
const tint = n => n >= 0 ? "tr-up" : "tr-down";
const change = (s, scan) => scan ? s.move : (s.price / s.average - 1) * 100;
const cash = 4768000;
const held = stocks.filter(s => s.qty);
const total = held.reduce((sum, s) => sum + s.price * s.qty, 0);
const basis = held.reduce((sum, s) => sum + s.average * s.qty, 0);

function overview(scan) {
  const stats = scan ? [
    ["탐색 범위", "1,248", "종목"], ["거래량 급증", "26", "종목"],
    ["집중 감시", "3", "종목"], ["진입 후보", "1", "종목", "tr-accent"],
  ] : [
    ["가상 계좌 자산", money(total + cash), "원"], ["보유 평가 손익", signed(total - basis), "원", tint(total - basis)],
    ["보유 수익률", pct((total / basis - 1) * 100), "", tint(total - basis)], ["예수금", money(cash), "원"],
  ];
  return `<dl class="card tr-stats">${stats.map(([label, value, unit, tone = ""]) =>
    `<div><dt>${label}</dt><dd class="${tone}">${value}<small>${unit}</small></dd></div>`
  ).join("")}</dl>`;
}

function trace(stock, scan) {
  return `<h2>${stock.name} <span>· ${scan ? "후보 판단 과정" : "관리 기록"}</span></h2>
    <ol class="tr-events">${(scan ? stock.flow : stock.history).map(([time,title,body]) =>
      `<li><time>${time}</time><strong>${title}</strong><p>${body}</p></li>`
    ).join("")}</ol>`;
}

// Interpolate the fixed price anchors into an illustrative intraday or five-day series.
function series(stock, weekly) {
  const a = weekly ? stock.week : stock.prices;
  return Array.from({length:67}, (_, i) => {
    const k = Math.floor(i / 6);
    const j = i % 6;
    if (!j) return a[k];
    const noise = Math.sin(i * 1.9 + k * 0.8) * stock.price * 0.00135;
    return Math.round((a[k] + (a[k + 1] - a[k]) * j / 6 + noise) / 10) * 10;
  });
}

function renderPlot(host, stock, weekly) {
  const prices = series(stock, weekly);
  const step = Math.ceil((Math.max(...prices) - Math.min(...prices)) / 300) * 100;
  const mid = Math.round((Math.max(...prices) + Math.min(...prices)) / 100) * 50;
  const points = prices.map((v, i) => [i * 10, 76 - (v - mid) * 68 / step]);
  const path = "M" + points.map(([x,y]) => x + "," + y.toFixed(2)).join(" L");
  const bars = prices.map((v, i) => {
    const h = Math.round(6 + (Math.cos(i * .73) + 1) * 4 + 15 * Math.abs(v - (prices[i-1] || v)) / step + i * i / 310);
    return `<rect class="${tint(v - (prices[i-1] || v))}" x="${i*10-3}" y="${202-h}" width="6" height="${h}"/>`;
  }).join("");
  const ticks = weekly ? ["11.23", "11.24", "11.25", "11.26", "11.27"] : ["09:00", "10:50", "12:40", "14:30"];
  host.innerHTML = `<div class="tr-plot ${tint(stock.move)}" role="slider" tabindex="0" aria-label="시점별 가격" aria-valuemin="0" aria-valuemax="66">
      <svg viewBox="0 0 660 206" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="tr-fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity=".015"/></linearGradient></defs>
        <path class="tr-lines" d="M0 8H660M0 76H660M0 144H660M0 203H660"/>
        <path d="${path} V151 H0 Z" fill="url(#tr-fill)"/>
        <path d="${path}" fill="none" stroke="currentColor" stroke-width="2.3" vector-effect="non-scaling-stroke"/>
        <g class="tr-bars">${bars}</g>
        <line class="tr-guide" y1="0" y2="203"/>
        <ellipse class="tr-point" rx="5" ry="5"/>
      </svg>
      <div class="tr-y"><span>${money(mid+step)}</span><span>${money(mid)}</span><span>${money(mid-step)}</span><span>거래량</span></div>
      <div class="tr-x">${ticks.map(t => `<span>${t}</span>`).join("")}</div>
    </div>`;
  const el = host.querySelector(".tr-plot");
  const dot = el.querySelector(".tr-point");
  const line = el.querySelector(".tr-guide");
  const output = host.closest(".tr-price").querySelector(".tr-readout");
  let index;
  function move(i) {
    index = Math.max(0, Math.min(66, i));
    const [x, y] = points[index];
    const minutes = 540 + index * 5;
    const stamp = weekly ? "11." + (23 + Math.round(index * 4 / 66)) :
      String(Math.floor(minutes/60)).padStart(2,"0") + ":" + String(minutes%60).padStart(2,"0");
    line.setAttribute("x1", x);
    line.setAttribute("x2", x);
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
    dot.setAttribute("rx", 3300 / Math.max(1, el.clientWidth));
    output.textContent = stamp + " · " + money(prices[index]) + "원";
    el.setAttribute("aria-valuenow", index);
    el.setAttribute("aria-valuetext", output.textContent);
  }
  const point = e => move(Math.round((e.clientX - el.getBoundingClientRect().left) * 66 / el.clientWidth));
  el.onpointermove = point;
  el.onpointerdown = point;
  el.onpointerleave = () => move(66);
  el.onblur = () => move(66);
  el.onkeydown = e => {
    const next = {ArrowRight:index+1, ArrowLeft:index-1, ArrowUp:index+1, ArrowDown:index-1, Home:0, End:66};
    if (Object.hasOwn(next, e.key)) { e.preventDefault(); move(next[e.key]); }
  };
  move(66);
}

export function renderTrading(root, mode) {
  const scan = mode === "scalp";
  const list = scan ? [stocks[1],stocks[3],stocks[0]] : held;
  let selected = 0, weekly = false;
  root.innerHTML = `<div class="section-head"><div><h1>${scan ? "급등주 초단타" : "자동매매"}</h1>
      <p>${scan ? "거래량 급증 종목을 찾고 Jev 판단과 호가 조건으로 후보를 좁히는 과정을 살펴보세요." :
        "시황에서 찾은 종목의 보유 현황과 손익, 위험 점검 기록을 한눈에 확인하세요."}</p></div><span class="pill">가상 데이터</span></div>
    <div class="tr-dashboard">
    ${overview(scan)}
    <div class="tr-grid">
      <section class="card tr-watch">
        <div class="tr-title"><h2>${scan ? "집중 감시" : "보유 종목"} <span>3</span></h2><time>11.27 · 14:30</time></div>
        <div class="tr-list" role="group" aria-label="종목 선택">${list.map((s,i) =>
          `<button type="button" class="tr-choice" data-index="${i}" aria-pressed="${i===0}">
            <span><b>${s.name}</b><small>${scan ? s.state : money(s.qty) + "주 · 평균 " + money(s.average) + "원"}</small></span>
            <span><b>${money(s.price)}원</b><small class="${tint(change(s,scan))}">${pct(change(s,scan))}</small></span>
          </button>`
        ).join("")}</div>
        <p class="tr-foot">${scan ? "등락률은 전일 종가 기준이에요." : "수익률은 평균 매입가 기준이에요."} 종목을 선택하면 차트와 기록이 바뀌어요.</p>
      </section>
      <section class="card tr-price">
        <div class="tr-title"><h2 class="tr-stock"></h2><div class="tr-period" role="group" aria-label="차트 기간">
          <button type="button" aria-pressed="true">오늘</button><button type="button" aria-pressed="false">5일</button></div></div>
        <div class="tr-quote"></div>
        <div class="tr-graph"></div>
      </section>
    </div>
    <section class="card tr-history" aria-live="polite"></section>
    </div>`;
  const find = selector => root.querySelector(selector);
  const draw = () => renderPlot(find(".tr-graph"),list[selected],weekly);
  const choices = root.querySelectorAll(".tr-choice");
  function select(i) {
    selected = i;
    const s = list[i];
    choices.forEach((b,j) => b.setAttribute("aria-pressed", i === j));
    find(".tr-stock").innerHTML = `${s.name} <span>${s.sector}</span>`;
    const stat = scan ? "평균 거래량 대비 " + s.volume : "평가 손익 " + signed((s.price - s.average) * s.qty) + "원";
    find(".tr-quote").innerHTML = `<div><strong>${money(s.price)}원</strong> <b class="${tint(s.move)}">전일 대비 ${pct(s.move)}</b></div>
      <div class="tr-meta"><span>${stat}</span><span class="tr-readout"></span></div>`;
    find(".tr-history").innerHTML = trace(s,scan);
    draw();
  }
  choices.forEach((b,i) => b.onclick = () => select(i));
  const periods = root.querySelectorAll(".tr-period button");
  periods.forEach((b,i) => b.onclick = () => {
    weekly = i === 1;
    periods.forEach((other,j) => other.setAttribute("aria-pressed",j === i));
    draw();
  });
  select(0);
}
