# Part 4. 엣지 웹 서비스, 실시간 워커 및 CI/CD 가드레일

- **중요도**: 4순위 (사용자 접점, 실시간 상태, 품질 검증 및 운영 자동화)
- **기여 구분**: `Role: Collaborative (Yong-SJ Primary Edge / DevDooly Research UI, Guardrails & Self-Hosted CI)`

![엣지 웹 서비스 및 CI/CD 가드레일](images/05-edge-and-cicd-infra.png)

## 이미지 해설

1. **데이터 흐름 요약**
   - **엣지 웹 계층 (`Yong-SJ` 주도 / `DevDooly` 연구 UI·인증 연계)**: 사용자와 브라우저 확장 프로그램은 Cloudflare Pages 정적 앱과 Pages Functions(`/api/*`, `_middleware.js`)를 통해 대시보드와 API를 이용합니다. 실시간 상태는 Workers + SQLite 기반 Durable Objects(`ScalpDO`)로 관리되며, Cron Worker와 Telegram 웹훅이 주기 작업과 알림을 연결합니다.
   - **로컬 가드레일 (`DevDooly` 구현)**: 커밋·푸시 전 Git Hooks(`pre-commit`, `pre-push`)와 Node.js 경계·계약 검증기가 모듈 경계 위반과 스키마 불일치를 사전 차단합니다.
   - **CI/CD 및 운영 감시 (`Collaborative`)**: GitHub Actions는 변경 경로에 따라 경량 검증(`ci-web`, `ci-engine` → `ubuntu-latest`)과 장시간 ML 테스트(`ci-learn` → 자체 호스팅 미니 PC 러너 오프로드)를 분리 실행합니다. 별도의 주기 워크플로우(`market`, `watch`)는 시장 데이터 갱신과 서비스 생존 감시(Watchdog)를 수행하며 이상 감지 시 GitHub Issue 및 Telegram 알림을 발송합니다.
2. **사용 기술 및 연결 프로토콜**
   - **Edge Runtime**: Cloudflare Pages, Pages Functions (`JavaScript / REST`), Cloudflare Workers + Durable Objects (`ScalpDO`, `Service Binding`), Cron Worker, Chrome Extension, Telegram Bot (`Webhook`)
   - **Quality Guardrails**: Git Hooks, Node.js 22 (`node --test`), Boundary & Contract Validators
   - **CI/CD & Ops**: GitHub Actions (`5 Workflows`, Path Filtering, Concurrency Control), Self-Hosted Runner (Docker), Python Watchdog (`HTTPS Healthcheck`, `GitHub Issues API`)
3. **설계 의도 (선택 이유)**
   - **경로 기반 CI 분리 및 러너 오프로드**: 웹·엔진 단위 테스트는 GitHub 호스팅 러너에서 빠르게 완료하고, 수십 분이 소요되는 ML 학습 테스트(`ci-learn`)와 장중 감시(`watch`)는 자체 호스팅 러너로 선택 전환할 수 있게 변수화해 무료 쿼터 소진과 PR 대기 시간을 동시에 줄였습니다.
   - **협업 경계 자동 검증**: 두 명 이상의 개발자와 다중 AI 에이전트가 같은 저장소에서 병렬 작업할 때 모듈 간 의도치 않은 결합을 막기 위해 계약 스키마와 경계 규칙을 CI 필수 관문으로 고정했습니다.

---

## 협업 분담 경계

| 영역 | 주요 담당 | 비고 |
| :--- | :--- | :--- |
| Cloudflare Pages 메인 웹, API(`/api/*`), `ScalpDO` 실시간 워커, Telegram 봇, 크롬 확장 | **Yong-SJ** | 서비스 핵심 엣지 프론트엔드·백엔드 |
| 연구 대시보드 UI(`public/jev-research`, `research.html`), 협업 릴레이 인증, 다중 에이전트 가드레일·Git Hooks, 자체 러너 연계 | **DevDooly** | 연구 결과 시각화 및 협업·품질 인프라 |

[← 이전: Part 3. 다중 장치 협업 원장 & 보안 릴레이](03-collaboration-relay.md) · [메인 허브로 돌아가기](../README.md)
