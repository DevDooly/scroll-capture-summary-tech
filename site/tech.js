import {catalog} from "./catalog.js";
const repo = "https://github.com/DevDooly/scroll-capture-summary-tech";
const docs = {
  doc1: "01-distributed-orchestration",
  doc2: "02-ml-llm-pipeline",
  doc3: "03-collaboration-relay",
  doc4: "04-edge-and-cicd-infra"
};
const views = {"/":"요약기 보기", "/trade":"자동매매 보기", "/scalp":"초단타 보기", "/research":"학습 화면 보기"};
const groups = [...new Set(catalog.map(t=>t.group))];
const esc = value=>value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function link(target) {
  if (Object.hasOwn(views,target)) return '<a data-route href="'+target+'">'+views[target]+' →</a>';
  if (Object.hasOwn(docs,target)) return '<a href="'+repo+'/blob/main/docs/'+docs[target]+'.md" target="_blank" rel="noopener noreferrer">설계 문서 ↗</a>';
  return "";
}
const focus = [
  ["분산 작업 제어","FastAPI · Temporal · n8n","요청을 먼저 접수한 뒤 작업을 배정합니다. 한 PC가 작업을 이어가기 어려우면 다른 PC에 넘깁니다.","doc1"],
  ["학습과 검증","Python · Ollama","메모리 여유를 확인한 뒤 학습을 시작합니다. 모델의 평가 기록과 진단을 함께 검토합니다.","doc2"],
  ["협업과 동기화","SQLite · Workers","여러 PC에서 동시에 수정해도 다른 사람의 기록을 덮어쓰지 않도록 버전을 대조합니다.","doc3"]
];
export function renderTech(root, icon) {
  root.innerHTML=`<div class="section-head"><div><h1>기술 안내</h1><p>기술별 역할과 연결된 데모 화면, 설계 문서를 살펴보세요.</p></div><span class="pill">공개 자료</span></div>
    <div class="tech-layout">
      <div>
        <label class="tech-search">${icon("search")}<input type="search" aria-label="기술 검색" placeholder="기술명이나 기능 검색" autocomplete="off"><span role="status"></span></label>
        <div class="filters" role="group" aria-label="기술 분류">${["전체",...groups].map((g,i)=>`<button type="button" data-group="${i}">${esc(g)}</button>`).join("")}</div>
        <div class="tech-list"></div>
      </div>
      <aside class="card contribution"><h2>DevDooly가 맡은 일</h2><p class="caption">협업 프로젝트에서 직접 설계하고 구현한 영역입니다.</p>
        ${focus.map(([title,stack,desc,doc])=>`<section><h3>${title}</h3><b>${stack}</b><p>${desc}</p>${link(doc)}</section>`).join("")}
        <a class="btn" target="_blank" rel="noopener noreferrer" href="${repo}">전체 아키텍처 보기 ↗</a>
      </aside>
    </div>`;
  const query=root.querySelector("input"), list=root.querySelector(".tech-list");
  let selected=0;
  function update() {
    const terms=query.value.toLowerCase().trim().split(/\s+/);
    const matches=catalog.filter(t=>(!selected||t.group===groups[selected-1])&&terms.every(s=>(t.group+" "+t.name+" "+t.role).toLowerCase().includes(s)));
    for (const el of root.querySelectorAll("[data-group]")) el.setAttribute("aria-pressed",Number(el.dataset.group)===selected);
    root.querySelector("[role=status]").textContent=matches.length+"개";
    list.innerHTML=groups.map((g,i)=>{
      const rows=matches.filter(t=>t.group===g);
      return rows.length ? `<section class="category"><h2>${icon(["tech","book","trade","research","summary"][i%5])}${esc(g)} <small>${rows.length}</small></h2>
        <div class="card tech-table">${rows.map(r=>`<article class="tech-line"><div><h3>${esc(r.name)}</h3><p>${esc(r.role)}</p></div>${link(r.target)}</article>`).join("")}</div></section>` : "";
    }).join("") || '<div class="card no-result">검색 결과가 없습니다. <button type="button">전체 보기</button></div>';
  }
  query.oninput=update;
  root.querySelector(".filters").onclick=e=>{
    const btn=e.target.closest("button");
    if(btn){selected=Number(btn.dataset.group);update();}
  };
  list.onclick=e=>{if(e.target.closest("button")){query.value="";selected=0;update();query.focus();}};
  update();
}
