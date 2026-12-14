// A self-contained demonstration. Every number, timestamp and event is fictional.
const tabs = ['진행', '데이터 수집', '학습', '백테스트', 'Jev 연동'];
const symbols = [
  '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',
  '<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z"/>',
  '<path d="M3 4v16h18M7 15l4-5 4 2 6-8"/>',
  '<path d="M9 3v5m6-5v5M6 8h12v5a6 6 0 0 1-12 0zM12 19v3"/>',
];
const icon = i => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">${symbols[i]}</svg>`;
const head = (title, tag) => `<div class="st-title"><h2>${title}</h2><small>${tag}</small></div>`;
const pairs = rows => `<dl class="st-pairs">${rows.map(([term, value]) =>
  `<div><dt>${term}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
const timeline = (title, tag, rows) => `<section class="card st-events">
  ${head(title, tag)}
  <ol>${rows.map(([label, event, detail]) =>
    `<li><span>${label}</span><strong>${event}</strong><p>${detail}</p></li>`).join('')}</ol>
</section>`;

function summary() {
  const nodes = [
    ['작업 배정', 'Temporal · n8n', '4건 대기', 26],
    ['학습 워커 A', 'Python · XGBoost', '2건 실행', 68],
    ['검증 워커 B', 'Backtrader', '1건 실행', 48],
  ];
  return `<section class="card">
    ${head('연구 대기열', '오늘 배정한 작업')}
    <div class="st-progress">
      <div class="st-ring" aria-label="완료율 86퍼센트">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="51" pathLength="50"/>
          <circle cx="60" cy="60" r="51" pathLength="50" stroke-dasharray="42.8 7.2"/>
          <circle cx="60" cy="60" r="51" pathLength="50" stroke-dasharray="2.8 47.2" stroke-dashoffset="-43"/>
        </svg>
        <div><strong>86<small>%</small></strong><span>완료율</span></div>
      </div>
      <dl class="st-counts">${[['완료',43],['실행 중',3],['대기',4]].map(([label, n]) =>
        `<div><dt>${label}</dt><dd>${n} <small>건</small></dd></div>`).join('')}
      </dl>
    </div>
    <p class="st-note">전체 50건 중 43건의 결과를 PostgreSQL 평가 원장에 기록했어요.</p>
  </section>
  <section class="card">
    ${head('노드별 작업 현황', '메모리 사용률')}
    <ul class="st-nodes">${nodes.map(([title, tech, state, percent]) =>
      `<li><div><strong>${title}</strong><span>${state}</span></div><div>
        <small>${tech}</small><progress aria-label="${title} 메모리 사용률" value="${percent}" max="100"></progress>
        <b>${percent}%</b></div></li>`).join('')}</ul>
    <p class="st-note">Windows 메모리 가드가 여유 용량과 측정 시각을 확인한 뒤 병렬 작업 수를 정해요.</p>
  </section>
  ${timeline('최근 작업 기록', '2026.11.27 · 한국 시간', [
    ['14:30', '평가 결과 저장', '검증 워커 B가 완료한 결과를 같은 작업 번호에 한 번만 기록했어요.'],
    ['14:24', '학습 재개', '여유 메모리가 확보돼 워커 A가 다음 학습 묶음을 시작했어요.'],
    ['14:18', '추가 실행 보류', '메모리 사용량이 늘어나 진행 중인 작업을 유지하고 신규 배정을 잠시 멈췄어요.'],
    ['14:12', '연구 요청 접수', 'FastAPI가 실행 번호를 반환하고 Temporal이 작업을 대기열에 넣었어요.'],
  ])}`;
}

function data() {
  const volumes = [82, 78, 92, 100, 85, 72, 91, 80, 87, 94];
  return `<section class="card">
    ${head('거래일별 분봉 수집량', '단위 · 천 행')}
    <div class="st-bars">${volumes.map((v,i) => `
      <div><b>${v}</b><svg viewBox="0 0 16 105" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="${105-v}" width="16" height="${v}" rx="2"/></svg>
      <small>${[13,16,17,18,19,20,23,24,25,26][i]}일</small></div>`).join('')}
    </div>
    <p class="st-note">11월 최근 10거래일 동안 분봉 861,000행을 수집했어요. 장이 끝나지 않은 당일 자료는 제외했어요.</p>
  </section>
  <section class="card">${head('입력 데이터 점검', '수집 예시')}
    ${pairs([['대상 종목', '가상 종목 240개'], ['수집 범위','11.13 ~ 11.26'], ['중복된 행', '132행 제외'], ['검사 후 보관','860,868행']])}
    <p class="st-note">시점별 종목 목록과 가격 자료를 함께 고정해 같은 입력으로 결과를 비교할 수 있어요.</p>
  </section>
  ${timeline('시세를 학습 자료로 만드는 과정', 'n8n · pandas', [
    ['01','일정 확인', 'n8n이 수집 일정을 확인하고 실행할 수 있는 워커를 찾아요.'],
    ['02','형식 검사', 'pandas로 누락된 시각과 중복 행을 확인하고 종목별로 정렬해요.'],
    ['03','자료 고정', '날짜별 데이터의 해시를 기록하고 읽기 전용으로 학습 워커에 전달해요.'],
  ])}`;
}

function training() {
  return `<section class="card">
    ${head('시계열 학습', 'Python · XGBoost')}
    <div class="st-strip" aria-hidden="true"><span>학습</span><span>보정</span><span>평가</span></div>
    ${pairs([['학습 구간', '11.13 ~ 11.20'], ['기준 보정', '11.23 ~ 11.24'], ['결과 평가', '11.25 ~ 11.26']])}
    <p class="st-note">평가할 날보다 앞선 자료로 학습하고, 보정이 끝난 모델로 다음 구간을 확인해요.</p>
  </section>
  <section class="card">${head('실행 전 메모리 검사', 'Windows · PowerShell')}
    ${pairs([['마지막 측정', '14:29:52'], ['샘플 경과 시간', '8초'], ['여유 메모리', '10.2 GB'], ['작업 상태','2건 실행 중']])}
    <p class="st-note">무거운 학습 모듈을 불러오기 전에 측정값을 확인해요. 기록이 오래됐거나 용량이 부족하면 시작을 미뤄요.</p>
  </section>
  ${timeline('작업 인계와 복구', 'Temporal · PostgreSQL', [
    ['01','상태 기록', '요청을 비동기로 접수하고 실행 단계를 보관해요.'],
    ['02','보조 워커로 인계', '기본 워커가 제시간에 응답하지 않으면 보조 워커에 작업을 배정해요.'],
    ['03','중복 저장 방지', '같은 자료로 재시도해도 처음 확정한 평가 결과가 유지돼요.'],
  ])}`;
}

function testRuns() {
  return `<section class="card">${head('신호 재생 결과', 'Backtrader')}
    ${pairs([['판단 후보', '360건'], ['자료 불충분', '18건'], ['위험 조건 미충족', '276건'], ['가상 체결', '66건']])}
    <p class="st-note">샘플 분봉을 시간순으로 재생한 예시예요. 실제 주문은 발생하지 않아요.</p>
  </section>
  <section class="card">${head('비교 조건', '검증 항목')}
    ${pairs([['시세 자료', '동일 구간 사용'], ['거래 비용', '수수료·세금 반영'], ['가격 차이', '슬리피지 반영'], ['결과 저장', '평가 원장']])}
    <p class="st-note">후보 모델과 기존 모델을 같은 조건으로 비교해요. 평가 기록만으로 운영 모델이 교체되지는 않아요.</p>
  </section>
  ${timeline('검증 기록 읽기', '거래 사례 한 건', [
    ['10:05', '신호 생성', '완료된 분봉에서 가상 종목 한결반도체의 후보 신호를 확인했어요.'],
    ['10:06', '가상 체결', '신호를 낸 시점 이후에 관측한 시세로 가상 매수 가격을 계산했어요.'],
    ['10:28', '결과 집계', '가상 청산 가격에 비용을 반영하고 회차별 결과에 포함했어요.'],
  ])}`;
}

function diagnosis() {
  return `<section class="card">${head('Jev 판단 기록', '가상 후보 3건')}
    ${pairs([['한결반도체', '관찰 유지'], ['새봄로보틱스', '후보 선정'], ['푸른전력', '판단 보류']])}
    <p class="st-note">Jev는 시세를 바탕으로 후보별 판단을 남겨요. 실제 주문 여부와 수량은 별도 실행부가 관리해요.</p>
  </section>
  <section class="card">${head('로컬 모델 진단', 'Ollama')}
    ${pairs([['진단 대상', '추가 학습 보류'], ['관측된 원인', '여유 메모리 부족'], ['응답 검사', '허용 목록 일치']])}
    <p class="st-note">실행 기록에서 확인한 원인만 모델이 선택할 수 있게 해요. 확인되지 않은 진단은 화면에 게시하지 않아요.</p>
  </section>
  ${timeline('진단 결과를 확인하는 과정', 'JSON Schema', [
    ['01','원인 후보 수집', '워커가 기록한 오류와 경고를 분류해요.'],
    ['02','구조화된 응답', '관측된 원인 목록을 바탕으로 Ollama의 응답 형식을 제한해요.'],
    ['03','게시 전 검사', '응답을 다시 대조해 허용된 진단만 읽기 전용 대시보드에 표시해요.'],
  ])}`;
}

export function renderStudy(root) {
  root.innerHTML = `
    <div class="section-head"><div><h1>급등주 연구 운영 현황</h1><p>여러 PC가 시세를 수집하고 모델을 학습·검증하는 과정을 살펴보세요.</p></div><span class="pill">가상 데이터</span></div>
    <div class="st-tabs" role="tablist" aria-label="연구 단계">${tabs.map((tab,i) =>
      `<button type="button" role="tab" id="st-tab-${i}" aria-controls="st-content">${icon(i)}${tab}</button>`).join('')}</div>
    <div class="st-grid" id="st-content" role="tabpanel" tabindex="0"></div>`;
  const content = root.querySelector('#st-content');
  const buttons = [...root.querySelectorAll('.st-tabs button')];
  function select(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', i === index);
      button.tabIndex = i === index ? 0 : -1;
    });
    content.setAttribute('aria-labelledby', buttons[index].id);
    content.innerHTML = [summary, data, training, testRuns, diagnosis][index]();
  }
  buttons.forEach((button, i) => {
    button.onclick = () => select(i);
    button.onkeydown = event => {
      const next = {ArrowLeft: (i+4)%5, ArrowRight: (i+1)%5, Home:0, End:4}[event.key];
      if (!Number.isInteger(next)) return;
      event.preventDefault();
      select(next);
      buttons[next].focus();
    };
  });
  select(0);
}
