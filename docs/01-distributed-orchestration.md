# Part 1. 분산 워크플로우 오케스트레이션 (Temporal + n8n)

- **중요도**: 1순위 (핵심 제어 평면 및 작업 스케줄링)
- **기여 구분**: `Role: Core Contributor (DevDooly)`

![분산 워크플로우 오케스트레이션](images/02-distributed-orchestration.png)

## 이미지 해설

1. **데이터 흐름 요약**
   - 외부(Cloudflare Pages 등)의 인증된 연구 요청은 Traefik 리버스 프록시의 `/webhook/*` 경로로 진입합니다. Traefik은 관리자 UI(`/`) 경로를 사설 오버레이 네트워크 및 내부 LAN 허용 목록으로 엄격히 격리합니다.
   - **Temporal 제어부**: FastAPI 게이트웨이가 `POST /webhook/research` 요청을 검증해 `ResearchWorkflow`를 시작하고 즉시 `HTTP 202`와 실행 식별자를 반환합니다. Temporal Server는 실행 이력을 PostgreSQL에 영속화하며, 메인 PC 워커가 제한 시간 내 응답하지 않으면 서브 워커로 1회 폴백 배정합니다.
   - **개발 재학습 & 평가 원장**: 패널 해시 기반 재학습 요청은 고정된 스냅샷을 사용하는 전용 ML 워커에서 실행되며, `record_result` 옵션을 통해 별도 PostgreSQL 원장에 평가 결과·처리 노드·최초 확정 시각을 멱등하게 보존합니다.
   - **n8n 자동화 제어**: n8n 마스터 노드는 사설 오버레이 네트워크를 통해 각 작업 노드의 헬스체크와 주기적 연구·재학습·롤백 복구 워크플로우를 디스패치합니다.
2. **사용 기술 및 연결 프로토콜**
   - **Ingress**: Traefik Reverse Proxy (`HTTPS/TLS`, `Let's Encrypt`, `PathPrefix` 분리, `IPAllowList` 미들웨어)
   - **Control Plane**: FastAPI + Uvicorn (`REST / JSON`, `HTTP 202 Accepted`), Temporal Server + `temporalio` Python SDK (`gRPC`, `Task Queue`, `30m Schedule`), PostgreSQL 16 (`SQL`)
   - **Workflow Automation**: n8n Master / Worker (`Webhook`, `Healthcheck HTTP`, `Private Overlay Network`)
   - **Packaging**: Docker Compose (`master/docker-compose.yml`, `research/compose.yml`, `infra/master-node/docker-compose.yml`)
3. **설계 의도 (선택 이유)**
   - **비동기 수락과 상태 영속성**: 연구·학습 작업은 수 분에서 수십 분이 소요되므로, 게이트웨이에서 동기 대기하지 않고 `HTTP 202`로 즉시 응답한 뒤 Temporal이 상태 전이·재시도·타임아웃을 보장하도록 분리했습니다.
   - **평가 결과와 승격 권한의 분리**: 개발 재학습 평가 원장은 동일 패널 해시에 대한 중복 실행을 방지하고 재현성을 기록하지만, 모델 운영 승격 권한과는 분리해 의도치 않은 자동 배포를 방지했습니다.
   - **최소 노출 원칙**: 외부 인터넷에는 오직 인증된 `/webhook/*` 엔드포인트만 노출하고, 워크플로우 편집기와 운영 UI는 사설 네트워크 내부에서만 접근할 수 있게 구성했습니다.

---

## 주요 설계 체크포인트 (DevDooly 구현)

- **Main → Sub 워커 자동 폴백**: 메인 PC가 부하 또는 절전 상태일 때 지정된 수신 타임아웃을 초과하면 서브 워커 큐로 1회 폴백하고, 결과 메타데이터에 요청 ID·처리 큐·워커 ID를 함께 기록합니다.
- **멱등 평가 원장**: 30분 주기 Temporal Schedule이 최신 패널을 점검할 때 동일 연구 버전으로 이미 기록된 패널이면 재연산 없이 기존 영수증을 반환합니다.
- **격리 통합 테스트**: 별도 Docker 네트워크와 임시 Temporal 네임스페이스에서 게이트웨이·워커·원장 흐름을 검증하는 Compose 테스트 스위트를 구성했습니다.

[← 메인 허브로 돌아가기](../README.md) · [다음: Part 2. AI/ML 파이프라인 & 메모리 가드 →](02-ml-llm-pipeline.md)
