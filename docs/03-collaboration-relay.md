# Part 3. 다중 장치 협업 원장 및 보안 릴레이

- **중요도**: 3순위 (다중 노드 상태 일관성 및 제로 트러스트 중계)
- **기여 구분**: `Role: Core Contributor (DevDooly)`

![다중 장치 협업 원장 및 보안 릴레이](images/04-collaboration-relay.png)

## 이미지 해설

1. **데이터 흐름 요약**
   - 여러 작업 장치(메인 PC, 보조 PC, 노트북)의 AI 에이전트와 운영자는 작업 시작 전 Cloudflare Worker 릴레이를 통해 최신 협업 계획과 현재 버전을 조회합니다.
   - Worker 릴레이는 Cloudflare Service Binding으로 호출 인증을 검증한 뒤, 아웃바운드 브리지 컨테이너를 통해 격리된 내부 네트워크로 요청을 전달합니다.
   - 협업 서버(Python)는 수정 요청에 포함된 직전 버전과 SQLite의 현재 버전을 대조합니다. 버전이 일치하면 현재 상태 갱신과 변경 이력 기록을 단일 트랜잭션으로 커밋하고, 다른 장치가 먼저 수정해 버전이 달라졌다면 충돌(`409`)을 반환합니다.
2. **사용 기술 및 연결 프로토콜**
   - **Relay & Auth**: Cloudflare Worker Relay (`HTTPS`, `Service Binding Auth`, `Origin Key`)
   - **Container Isolation**: Docker Compose (`database: internal: true`, `outbound` 네트워크 분리, `read_only: true`, `cap_drop: [ALL]`, `no-new-privileges: true`)
   - **State & Audit Ledger**: Python HTTP Server + SQLite (`Optimistic Concurrency Control`, `Single-Transaction Current + History`)
3. **설계 의도 (선택 이유)**
   - **조용한 덮어쓰기 방지**: 비동기적으로 여러 장치가 같은 작업 메모와 계획을 편집할 때 락을 장시간 점유하지 않으면서도 데이터 유실을 막기 위해 낙관적 동시성(버전 대조)과 원자적 이력 기록을 선택했습니다.
   - **네트워크·컨테이너 최소 권한**: DB 컨테이너는 외부 인터넷으로 나갈 수 없는 `internal: true` 네트워크에만 배치하고, 브리지 컨테이너만 양쪽 네트워크를 연결하도록 경계를 분리해 공격 표면을 최소화했습니다.
   - **Service Binding 인증**: 원본 시크릿을 클라이언트나 중간 경유지에 과도하게 노출하지 않고 Cloudflare 내부 바인딩을 통해 인증 경로를 단순화했습니다.

---

## 주요 설계 체크포인트 (DevDooly 구현)

- **원자적 이력 보장**: 현재 기록 갱신과 감사 이력 추가를 하나의 SQLite 트랜잭션에 묶어, 이력 쓰기 실패 시 현재 기록만 단독 반영되는 불일치를 차단했습니다.
- **자동화 테스트 범위**: 동시 생성 경합(1건만 성공), 구버전 수정 요청에 대한 충돌 응답, 이력 기록 실패 시 롤백, 컨테이너 재시작 후 영속 이력 조회를 테스트로 검증했습니다.

[← 이전: Part 2. AI/ML 파이프라인 & 메모리 가드](02-ml-llm-pipeline.md) · [메인 허브](../README.md) · [다음: Part 4. 엣지 웹 서비스 & CI/CD 가드레일 →](04-edge-and-cicd-infra.md)
