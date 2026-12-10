# Part 2. AI / ML 파이프라인, 메모리 가드 및 로컬 LLM 검증

- **중요도**: 2순위 (핵심 연산 런타임 및 안정성 제어)
- **기여 구분**: `Role: Core Contributor (DevDooly)`

![AI / ML 파이프라인 및 메모리 가드](images/03-ml-llm-pipeline.png)

## 이미지 해설

1. **데이터 흐름 요약**
   - Windows 호스트 메모리 프로브가 주기적으로 가용 메모리와 관측 시각을 기록합니다.
   - ML 실행기가 무거운 학습 의존성을 로드하기 전, Admission Gate가 측정값의 신선도(만료 여부)와 여유 용량을 확인해 실행 허용 여부와 병렬 작업 수 상한을 결정합니다.
   - 허용된 작업은 읽기 전용(Read-Only)으로 마운트된 과거 시점 스냅샷 볼륨에서 시계열 인과성을 지키는 분할로 Python ML 엔진(`XGBoost`, `Pandas`, `Backtrader`)을 실행하고, 섀도우 리플레이(Shadow Replay)로 후보 모델을 검증합니다.
   - 실패·경고 분석이 필요한 경우, 실행 중 실제로 관측된 원인 후보 목록을 동적 JSON 스키마로 구성해 로컬 Ollama LLM에 전달하고, 수신 직후 허용 목록 대조 검증을 통과한 진단만 읽기 전용 대시보드에 게시합니다.
   - 검증을 통과한 후보 모델은 무중단 핫스왑(Zero-Downtime Hot-Swap) 경로를 통해 원자적으로 교체됩니다.
2. **사용 기술 및 연결 프로토콜**
   - **Admission Control**: Windows Host Memory Probe + PowerShell / Python Guard (`Local State File`, `Freshness Timestamp`)
   - **ML Engine**: Python 3.12 (`XGBoost`, `NumPy`, `Pandas`, `Backtrader`), Read-Only Docker Volumes (`Bind Mount :ro`)
   - **Local LLM**: Ollama Local Runtime (`HTTP REST`, `Structured Output JSON Schema`, `Post-Response Allowlist`)
   - **Evaluation & Swap**: Node.js Shadow Replay & Paper Adapter (`Local Bridge`, `Atomic Model Swap`), Cloudflare Pages Dashboard (`Read-Only JSON`)
3. **설계 의도 (선택 이유)**
   - **사전 차단(Fail-Safe Admission)**: ML 라이브러리를 메모리에 올린 뒤 OOM으로 종료되는 대신, 프로세스 기동 최전단에서 호스트 메모리 압박을 검사해 보류함으로써 다중 작업 환경의 시스템 정지를 예방했습니다.
   - **시계열 누수 방지(Causal Isolation)**: 학습·검증 스냅샷을 읽기 전용 볼륨으로 고정하고 시점 순서대로 재생하는 구조를 강제해 미래 정보 유입(Look-ahead Bias)을 구조적으로 차단했습니다.
   - **근거 기반 LLM 진단(Grounded Output)**: 생성 단계(동적 스키마 제약)와 수신 단계(허용 목록 2차 검증)의 이중 방어를 적용해 로컬 경량 모델이 관측되지 않은 원인을 지어내는 환각 현상을 차단했습니다.

---

## 주요 설계 체크포인트 (DevDooly 구현)

- **Windows 무음 배치 실행**: 백그라운드 주기 작업 실행 시 콘솔 창 팝업이 사용자 작업을 방해하지 않도록 무음 래퍼(`wscript`)로 통합했습니다.
- **관측 원인 격리 테스트**: 실행별로 서로 다른 원인 후보가 전달되는 시나리오와 모델이 스키마를 어기고 목록 밖 원인을 반환할 때 채택을 거부하는 시나리오를 테스트 코드로 검증했습니다.
- **무중단 모델 교체**: 섀도우 검증 디렉터리와 운영 후보 포인터를 분리해 주기적 자동 승격 시 서비스 중단 없이 모델을 전환하도록 구성했습니다.

[← 이전: Part 1. 분산 워크플로우 오케스트레이션](01-distributed-orchestration.md) · [메인 허브](../README.md) · [다음: Part 3. 다중 장치 협업 원장 & 보안 릴레이 →](03-collaboration-relay.md)
