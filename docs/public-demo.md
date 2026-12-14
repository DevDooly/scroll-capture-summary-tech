# 시황 요약기 공개 데모

[데모 열기](https://scroll-capture-summary-tech.devdooly.workers.dev/) · [기술 안내](https://scroll-capture-summary-tech.devdooly.workers.dev/tech) · [분산 학습](https://scroll-capture-summary-tech.devdooly.workers.dev/research)

## 이력서에 넣을 소개

**시황 요약기 · 분산 학습 및 운영 자동화**

긴 시황 글을 요약하고 관심 종목을 추적하는 협업 프로젝트입니다. FastAPI로 연구 요청을 접수하고 Temporal과 n8n으로 여러 PC에 작업을 배정했습니다. 가용 메모리를 기준으로 동시 실행을 제어하고, PostgreSQL에 평가 결과를 기록해 학습 화면에서 작업 이력과 검증 과정을 확인할 수 있도록 했습니다.

## 공개 범위

- `site/`에는 별도로 작성한 화면과 가상 자료만 둡니다. 글과 종목을 바꾸거나, 차트를 탐색하거나, 기술을 검색하는 것은 브라우저 안에서만 처리합니다.
- Cloudflare Worker는 다섯 페이지와 정해진 화면 파일을 GET 또는 HEAD로만 제공합니다. 그 외 경로는 404, 다른 메서드는 405를 반환합니다. 저장소·계좌·인증 서비스 바인딩과 운영 API가 없습니다.
- 기술 설명은 원래 시스템의 역할을 소개합니다. 방문자가 보는 숫자는 측정 실적이나 투자 성과가 아닙니다. 개발자의 담당 범위는 [기여도 표](../README.md)에 정리했습니다.

## 검증 및 실행

Node.js 22 이상에서 별도 프런트엔드 패키지 없이 실행할 수 있습니다.

```sh
npm test
npm run preview
```

브라우저 검사는 Python Playwright와 Chromium이 있는 환경에서 `python tests/browser.py`로 실행합니다. 브라우저의 외부 연결을 차단한 상태로 세 화면 너비에서 탐색, 검색, 가상 종목 전환, 접근성 및 입력 제한을 검사합니다.

## 기술 목록 갱신

`site/catalog.js`는 공개 가능한 명칭, 분류, 별도 작성한 설명과 데모·공개 문서 링크로 구성합니다. 설정 주소, 인증 정보, 원문 및 운영 안내는 포함하지 않습니다.

소스 저장소를 읽을 권한이 있는 환경에서 원격 추적 브랜치를 갱신한 뒤 다음과 같이 대조합니다. 이 명령은 원본 파일을 실행하거나 공개 저장소에 복사하지 않습니다.

```sh
node scripts/check-catalog.mjs <source-checkout>
```

종료 코드 0은 일치, 2는 명칭·분류 또는 항목 차이, 1은 읽기나 형식 오류입니다. 자동 점검은 소유자 환경에서 진행합니다. 차이가 있으면 공개 가능한 역할과 링크만 반영하고 테스트 후 개인 Cloudflare Worker를 갱신합니다. 공개 저장소에 비공개 원본의 접근 권한을 부여하지 않습니다.
