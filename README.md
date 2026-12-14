# scroll-capture-summary — 기술 아키텍처 및 기여 아카이브

[**로그인 없이 데모 열기 ↗**](https://scroll-capture-summary-tech.devdooly.workers.dev/) · [학습 운영 화면](https://scroll-capture-summary-tech.devdooly.workers.dev/research) · [기술 안내와 담당 영역](https://scroll-capture-summary-tech.devdooly.workers.dev/tech)

긴 시황 글을 요약하고 관심 종목의 움직임을 추적하는 협업 프로젝트입니다. **DevDooly**는 FastAPI와 Temporal로 연구 작업을 여러 PC에 배정하고, 가용 메모리에 따라 학습을 제어하며, 결과를 PostgreSQL에 기록하는 흐름을 구현했습니다. 웹 화면에서는 그 과정을 노드별로 확인할 수 있습니다.

| 둘러볼 화면 | 확인할 수 있는 기능 |
| --- | --- |
| [시황 요약기](https://scroll-capture-summary-tech.devdooly.workers.dev/) | 예시 글 선택, 원문과 요약 비교, 관련 종목 확인 |
| [자동매매](https://scroll-capture-summary-tech.devdooly.workers.dev/trade) | 가상 계좌의 보유 종목, 손익과 판단 이력 비교 |
| [초단타](https://scroll-capture-summary-tech.devdooly.workers.dev/scalp) | 후보 탐색과 제외 사유, 시간대별 가격·거래량 확인 |
| [학습](https://scroll-capture-summary-tech.devdooly.workers.dev/research) | 작업 대기열, 노드 자원, 시계열 검증, 로컬 모델 진단 |
| [기술 안내](https://scroll-capture-summary-tech.devdooly.workers.dev/tech) | 기술명·역할 검색, 구현 영역별 설계 문서 연결 |

공개 데모의 글, 글쓴이, 종목, 가격, 손익과 작업 기록은 모두 가상입니다. 방문자는 화면을 둘러볼 수 있으며 데이터 수집, 계좌 연결, 주문 및 모델 실행 기능은 제공하지 않습니다. [공개 데모 구성과 검증 방법](docs/public-demo.md)을 참고하세요.

비공개 협업 프로젝트(`scroll-capture-summary`)에 사용된 **전체 기술 스택과 시스템 간 연결 구조**를 중요도 순으로 정리하고, 백엔드·자동화·분산 런타임 관점에서 **DevDooly가 직접 설계·구현한 영역**과 **협업자(`Yong-SJ`) 영역**의 경계를 명확히 기록한 기술 포트폴리오입니다.

> **공개 범위 원칙**: 비공개 원본 소스코드, 인증 정보, 사내·로컬 네트워크 주소, 비공개 서비스 주소, 비공개 도메인 세부 파라미터와 수치는 포함하지 않으며, 검증된 아키텍처 구조·통신 프로토콜·장애 대응 설계 중심으로 정리했습니다.

---

## 1. 전체 시스템 아키텍처

![전체 시스템 아키텍처](docs/images/01-overall-architecture.png)

### 이미지 해설
1. **데이터 흐름 요약**
   - 사용자와 브라우저 확장 프로그램의 요청은 Cloudflare Pages·Functions와 Durable Objects(`ScalpDO`)로 구성된 엣지 계층에서 처리되며, 주요 이벤트는 Telegram 봇으로 알림이 전달됩니다.
   - 연구·재학습 요청은 Traefik 리버스 프록시의 인증된 `/webhook/*` 경로를 거쳐 FastAPI 게이트웨이(Temporal 제어부) 또는 n8n 마스터 노드로 전달됩니다.
   - 분산 워커 노드는 Windows 호스트 메모리 가드의 실행 허가를 통과한 뒤 Python ML 엔진과 로컬 Ollama LLM 진단을 실행하고, 결과를 PostgreSQL 평가 원장 및 읽기 전용 대시보드로 반영합니다.
   - 여러 작업 장치 간 계획·인계 상태는 Cloudflare Worker 릴레이와 격리된 내부 네트워크의 SQLite 협업 원장을 통해 낙관적 동시성 제어로 동기화됩니다.
2. **사용 기술 및 연결 프로토콜**
   - **Edge**: Cloudflare Pages / Functions (`HTTPS`, `REST/JSON`), Cloudflare Workers + Durable Objects (`Service Binding`), Telegram Bot (`Webhook`)
   - **Orchestration**: Traefik (`TLS`, `Path Split`, `IP Allowlist`), FastAPI (`REST`, `HTTP 202`), Temporal Server + PostgreSQL (`gRPC`, `Task Queue`, `Schedule`), n8n (`Webhook`, `Private Overlay Network`)
   - **AI / ML**: Python (`XGBoost`, `Pandas`, `Backtrader`), Windows Memory Probe (`Admission Gate`), Local Ollama LLM (`Dynamic JSON Schema`)
   - **Collaboration & CI/CD**: Python + SQLite (`Atomic TX`, `409 Conflict`), Docker Compose (`internal: true`), GitHub Actions (`5 Workflows`, `Self-Hosted Runner`)
3. **설계 의도 (선택 이유)**
   - **엣지와 연산의 분리**: 상시 응답이 필요한 웹·알림·경량 상태는 서버리스 엣지(Cloudflare)에 두고, 장시간 연산·메모리 집약적 ML 학습과 로컬 LLM 추론은 분산 워커 노드로 분리해 비용과 안정성을 동시에 확보했습니다.
   - **제어 평면의 이중화 및 점진적 고도화**: 기존 n8n 기반 자동화 루프 위에 상태 영속성·재시도·타임아웃 폴백이 강한 Temporal + PostgreSQL 제어부를 설계해 장기 실행 워크플로우의 추적성과 멱등성을 높였습니다.

---

## 2. 전체 기술 스택 및 기여도 요약 (중요도 순)

| 중요도 | 카테고리 | 기술명 | 역할 | 연동 대상 | 기여 구분 |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | **분산 오케스트레이션** | Temporal Server · `temporalio` · PostgreSQL | 장기 실행 연구 워크플로우 관리, Main/Sub 워커 폴백, 30분 주기 스케줄, 평가 원장 보존 | FastAPI 게이트웨이, ML 워커, PostgreSQL | `Core Contributor (DevDooly)` |
| 2 | **게이트웨이·리버스 프록시** | FastAPI · Uvicorn · Traefik | 인증 웹훅 접수(`HTTP 202`), `/webhook/*` 외부 공개와 `/` 관리자 경로의 사설망 분리 | Cloudflare Pages, Temporal, n8n Master | `Core Contributor (DevDooly)` |
| 3 | **워크플로우 자동화** | n8n (Master / Worker Nodes) | 노드 헬스체크 디스패치, 주기적 연구·재학습 루프, 운영 알림 및 롤백 복구 | Traefik, 사설 오버레이 네트워크, ML 런타임 | `Core Contributor (DevDooly)` |
| 4 | **ML·로컬 LLM 파이프라인** | Python (`XGBoost`, `Pandas`, `Backtrader`) · Ollama | 시계열 인과성 기반 학습·리플레이, 관측 원인 기반 구조화 진단(스키마 + 후검증), 무중단 모델 핫스왑 | Windows 메모리 가드, 읽기 전용 스냅샷 볼륨, 대시보드 | `Core Contributor (DevDooly)` |
| 5 | **리소스 보호·실행 제어** | Windows Host Memory Guard · PowerShell | 호스트 가용 메모리·관측 시각 검사, 무거운 의존성 로드 전 실행 보류 및 병렬 수 상한 제한 | Python ML 워커, n8n 런타임 | `Core Contributor (DevDooly)` |
| 6 | **협업 상태·보안 릴레이** | Python + SQLite · Docker Internal Network · Cloudflare Worker Relay | 다중 장치 인계 기록 낙관적 동시성(버전 대조 + 단일 트랜잭션 이력), Service Binding 인증 중계 | 작업 PC/노트북 노드, Outbound Bridge 컨테이너 | `Core Contributor (DevDooly)` |
| 7 | **엣지 웹·실시간 상태** | Cloudflare Pages · Functions · Workers · Durable Objects (`ScalpDO`) · Chrome Extension | 웹 UI, REST API(`/api/*`), SQLite 기반 Durable Objects 상태, 크론 워커, Telegram 알림 | 브라우저, Telegram Bot, 마스터 웹훅 | `Collaborative (Yong-SJ Primary / DevDooly Research UI & Auth)` |
| 8 | **CI/CD·가드레일·운영** | GitHub Actions (`5 Workflows`) · Self-Hosted Runner · Node.js Validators · Git Hooks | 경로 기반 CI 분리(`ci-web`/`ci-engine`/`ci-learn`), 장시간 학습 테스트 자체 러너 오프로드, 경계·계약 검증, Watchdog 감시 | GitHub, Docker 컨테이너, Telegram 알림 | `Collaborative (DevDooly Guardrails & Runner / Yong-SJ Edge CI)` |

---

## 3. 파트별 상세 기술 문서

중요도 순서대로 각 영역의 아키텍처 다이어그램, 통신 프로토콜, 설계 의도 및 기여 경계를 정리했습니다.

1. **[Part 1. 분산 워크플로우 오케스트레이션 (Temporal + n8n)](docs/01-distributed-orchestration.md)** — `Core Contributor (DevDooly)`
2. **[Part 2. AI/ML 파이프라인, 메모리 가드 및 로컬 LLM 검증](docs/02-ml-llm-pipeline.md)** — `Core Contributor (DevDooly)`
3. **[Part 3. 다중 장치 협업 원장 및 보안 릴레이](docs/03-collaboration-relay.md)** — `Core Contributor (DevDooly)`
4. **[Part 4. 엣지 웹 서비스, 실시간 워커 및 CI/CD 가드레일](docs/04-edge-and-cicd-infra.md)** — `Collaborative`
5. **[부록. 핵심 동작 시퀀스 및 Mermaid 흐름도](architecture.md)** — 메모리 관측, 낙관적 동시성 충돌, LLM 응답 검증 흐름

---

## 4. 핵심 트러블슈팅 및 개선 사례 (PAR / DevDooly 기여)

### 사례 1. Windows 다중 워커 실행 시 메모리 경합 방지 (Admission Control)
- **Problem**: Windows 호스트에서 여러 학습·리플레이 작업이 동시에 기동될 때, 각 실행기가 타 프로세스의 메모리 점유를 알지 못해 무거운 ML 의존성을 로드하는 시점에 메모리 부족이 발생할 수 있었습니다.
- **Action**: 호스트 가용 메모리와 관측 시각을 주기적으로 기록하는 프로브를 분리하고, 실행기가 의존성을 불러오기 전에 측정값의 신선도(만료 여부)와 여유 용량을 검증하는 Admission Gate를 구현했습니다. 가용 범위 내에서만 병렬 작업 수 상한을 허용하고, 측정값이 누락되거나 만료되면 즉시 보류하도록 설계했습니다.
- **Result**: 측정 누락·만료·가용량 변화·동시 시작 요청 시나리오를 단위 테스트로 분리 검증해, 메모리 압박 상황에서 비정상 기동을 사전 차단하는 동작을 보장했습니다.

### 사례 2. 다중 장치 인계 기록의 동시 수정 덮어쓰기 방지 (Optimistic Concurrency & Atomic Audit)
- **Problem**: 여러 장치(메인 PC, 보조 PC, 노트북)가 동일한 작업 계획을 병렬로 읽고 수정할 때, 늦게 도착한 요청이 먼저 반영된 변경을 조용히 덮어쓰거나 현재 상태와 변경 이력이 불일치할 수 있었습니다.
- **Action**: Python + SQLite 기반 협업 원장에 버전 필드를 도입해 모든 수정 요청이 직전 조회 버전을 함께 전달하도록 했습니다. 서버는 버전을 대조한 뒤 현재 기록 갱신과 변경 이력 추가를 단일 SQLite 트랜잭션으로 묶어 처리하고, 버전 불일치 시 호출자에게 충돌(`409`)을 반환하도록 구현했습니다. 또한 DB 컨테이너를 `internal: true` 격리 네트워크·읽기 전용 루트 파일시스템(`cap_drop: ALL`)으로 제한하고 Cloudflare Worker Service Binding 릴레이를 통해 인증했습니다.
- **Result**: 동시 생성 경합, 구버전 갱신 충돌 반환, 이력 쓰기 실패 시 전체 롤백, 서비스 재시작 후 이력 복원 시나리오를 자동화 테스트로 검증했습니다.

### 사례 3. 로컬 LLM 자동 진단의 환각 원인 차단 (Schema + Post-Response Allowlist)
- **Problem**: 로컬 Ollama 모델에 실패 진단을 맡길 때, 이번 실행 기록에서 실제로 관측되지 않은 일반적 원인을 그럴듯하게 생성할 위험이 있었습니다.
- **Action**: 실행마다 수집된 실제 관측 원인 목록으로 동적 JSON 응답 스키마를 구성해 생성 단계의 선택지를 제한하고, 응답 수신 직후에도 반환된 모든 원인이 관측 후보 집합에 포함되는지 2차 검증하는 파이프라인을 구축했습니다.
- **Result**: 실행별로 상이한 후보 집합이 격리 전달되는 경우와 모델이 스키마를 위반해 목록 밖 원인을 반환하는 경우를 테스트로 검증했으며, 목록 밖 원인은 최종 진단 결과에서 자동 배제되도록 보장했습니다.

### 사례 4. 분산 워크플로우 폴백 및 멱등성 보장 (Temporal + Evaluation Ledger)
- **Problem**: 메인 작업 PC가 유휴 전환이나 부하로 응답하지 않을 때 연구 작업이 유실되거나, 동일 데이터 패널에 대한 재학습이 중복 기록될 수 있었습니다.
- **Action**: FastAPI 게이트웨이 뒤편에 Temporal 제어부와 PostgreSQL 평가 원장을 구성해, 메인 큐가 지정 시간 내 수신하지 못하면 서브 워커로 자동 폴백하고, 패널 해시 기준으로 이미 확정된 결과는 기존 영수증을 반환하는 멱등 구조를 구현했습니다.
- **Result**: 별도 Docker 네트워크의 임시 네임스페이스 통합 테스트 환경에서 워크플로우 수락(`HTTP 202`), 폴백 배정, 멱등 영수증 반환 동작을 검증했습니다.

---

## 5. 아키텍처 다이어그램 재생성 방법

모든 아키텍처 이미지는 `scripts/diagrams/`의 Python `diagrams` 스크립트로 관리되며, Graphviz(`dot`)가 설치된 환경에서 아래 명령으로 전체 재생성할 수 있습니다.

```powershell
python -m venv .venv
.\.venv\Scripts\pip install -r scripts/diagrams/requirements.txt
.\.venv\Scripts\python scripts/diagrams/render_all.py
```
