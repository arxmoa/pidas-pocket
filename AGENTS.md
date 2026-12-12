# AGENTS.md — P-IDAS Pocket (Zero-Build Spoke)

이 저장소는 P-IDAS 생태계의 외부 모바일 수집 계층(**Zero-Build Spoke**)입니다. 코어 데스크톱 앱(`NEW_pidas`) 코드를 0줄도 수정하지 않고, 모바일·외부 환경에서 기록한 데이터를 순수 마크다운으로 `<DataRoot>/Inbox/`에 단방향 환류하는 역할을 합니다.

## 핵심 불변 규약

1. **Zero-Build & `file://` 즉시 실행**
   - 번들러(Vite/Webpack), 외부 프레임워크, CDN 스크립트를 도입하지 않습니다.
   - `index.html`, `styles.css`, `app.js`만으로 로컬 `file://` 및 정적 호스팅(Cloudflare Pages / GitHub Pages)에서 즉시 동작해야 합니다.

2. **프라이버시 & 경로 비식별**
   - 여권번호, 카드번호, 전화번호, 자택 주소 등 PII를 코드나 문서에 하드코딩하지 않습니다.
   - 개인 로컬 절대 경로를 커밋하지 않으며 `<DataRoot>`, `<AppRoot>`, `<VAULT_ROOT>` 플레이스홀더만 사용합니다.
   - `.gitignore`의 `**/raw/` 규칙과 `index.html`의 `<meta name="robots" content="noindex, nofollow">`를 항상 유지합니다.

3. **`localStorage` 네임스페이스 격리**
   - 저장소 키는 반드시 `pidas_micro_pidas_pocket_v1`만 사용합니다.
   - 데이터 초기화 시 `localStorage.clear()`를 절대 호출하지 않고 해당 네임스페이스 키만 제거합니다.

4. **P-IDAS Inbox 환류 계약 (`DUPLICATE_ITEM_ID` 방지)**
   - 환류 파일명 규칙: `YYYY-MM-DD_pidas-pocket.md`
   - `<DataRoot>/Inbox/` 색인 충돌을 막기 위해 환류 `.md` 파일에는 **YAML frontmatter(`---`)를 포함하지 않고 순수 마크다운만 출력**합니다.
   - `projectLink` 설정 시 본문 첫 줄에 위키링크(`[[...]]`)를 자동 삽입합니다.
   - 전달은 `navigator.share` 우선 + `.md` 다운로드 / 클립보드 복사 폴백을 제공합니다.

5. **JSON 백업 계약**
   - JSON 백업은 `{ source: "pidas-pocket", schemaVersion: 1, exportedAt, settings, records }` 봉투 구조를 유지해 환경설정과 순수 기록 데이터를 분리합니다.
