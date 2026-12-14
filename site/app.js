import { renderSummary } from "./summary.js";
import { renderTrading } from "./trade.js";
import { renderStudy } from "./study.js";
import { renderTech } from "./tech.js";

const paths = {
  summary: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h5"/>',
  trade: '<path d="m3 17 6-7 4 4 8-9m-6 0h6v6M3 21h18"/>',
  scalp: '<path d="m14 2-11 12h8l-1 8 11-13h-8z"/>',
  research: '<path d="M2 12h5l3-9 5 18 3-9h4"/>',
  tech: '<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .7a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.55v-2.17c-3.18.69-3.85-1.35-3.85-1.35-.52-1.33-1.27-1.68-1.27-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.68 1.25 3.33.96.1-.74.4-1.25.73-1.54-2.54-.29-5.21-1.27-5.21-5.68 0-1.25.45-2.28 1.18-3.08-.12-.3-.51-1.47.11-3.05 0 0 .96-.31 3.16 1.18a11 11 0 0 1 5.75 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.05.74.8 1.18 1.83 1.18 3.08 0 4.42-2.68 5.39-5.23 5.67.41.35.78 1.05.78 2.13v3.17c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .7Z"/>',
  theme:'<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 1 0 18z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l3 2"/>',
  book:'<path d="M3 5c5-1 7 0 9 2 2-2 5-3 9-2v14c-5-1-7 0-9 2-2-2-5-3-9-2ZM12 7v14"/>',
  star:'<path d="m12 2 2.7 7 7.3 1-5.6 4.6 1.8 7.4-6.2-4.2L5.8 22l1.8-7.4L2 10l7.3-1Z"/>',
  spark:'<path d="M10 4Q10 13 2 13q8 0 8 9 0-9 9-9-9 0-9-9Zm9-3v6m-3-3h6"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
}
const pages = [
  ["/","시황 요약기","summary",renderSummary],
  ["/trade","자동매매","trade",el=>renderTrading(el,"trade")],
  ["/scalp","초단타","scalp",el=>renderTrading(el,"scalp")],
  ["/research","학습","research",renderStudy],
  ["/tech","기술 안내","tech",renderTech],
];
const $ = selector=>document.querySelector(selector);
const nav = $("#nav"), about = $("#about");
nav.innerHTML = pages.map(([href, title, key]) => '<a data-route href="'+href+'">'+icon(key)+title+'</a>').join("");
$("#theme").innerHTML=icon("theme");
$("#github").innerHTML=icon("github");
$("#intro").insertAdjacentHTML("afterbegin", icon("book"));
$("#theme").onclick=()=>{
  const html=document.documentElement;
  html.dataset.theme=getComputedStyle(html).colorScheme==="dark" ? "light" : "dark";
};
$("#intro").onclick=()=>about.showModal();
$("#close").onclick=()=>about.close();
about.onclick=e=>{if(e.target!==about) return; const r=about.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) about.close()};
function draw() {
  about.close();
  const path = location.pathname.replace(/\/$/, "") || "/";
  const page = pages.find(([p]) => p === path) || pages[0];
  document.title = page[1]+" · DevDooly 포트폴리오";
  for (const link of nav.children) {
    if (link.pathname===page[0]) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  }
  const root=document.createElement("div");
  $("#screen").replaceChildren(root);
  page[3](root, icon);
  window.scrollTo(0,0);
}
document.addEventListener("click",e=>{
  const link=e.target.closest("a[data-route]");
  if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  history.pushState(null,"",link.getAttribute("href"));
  draw();
  $("#content").focus({preventScroll:true});
});
window.addEventListener("popstate",draw);
draw();
