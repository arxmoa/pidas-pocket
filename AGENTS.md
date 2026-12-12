# AGENTS.md — pidas-pocket (Zero-Build Public Spoke)

이 저장소는 P-IDAS 생태계의 독립 Zero-Build 모바일 Spoke(`pidas-pocket`)이다. Public 저장소 + GitHub Pages로 배포되므로 코드·문서에 개인정보나 개인 볼트 절대 경로를 절대 넣지 않으며, 모든 기록과 개인 설정은 기기 브라우저(`localStorage`)에만 보관한다.

## Non-Negotiable Rules

1. **Zero-Build & `file://` 즉시 실행**
   - 번들러, 프레임워크, 외부 CDN 스크립트 없이 순수 `index.html`, `styles.css`, `app.js`로 유지한다.
   - `<script type="module">` 대신 일반 `<script defer>`를 사용해 로컬 `file://`에서도 CORS 오류 없이 실행되도록 한다.
   - Service Worker는 `http(s)` 환경에서만 등록하며, 모든 에셋 경로는 상대 경로(`./`)를 사용한다.

2. **Public 저장소 프라이버시 & 배포 위생**
   - `<meta name="robots" content="noindex, nofollow">`, `robots.txt`, `_headers`를 유지한다.
   - 실명, 연락처, 주소, 금융 정보, 개인 볼트 절대 경로, 개인 위키링크를 코드나 문서에 하드코딩하지 않는다. 경로 표기는 `<DataRoot>`, `<FilesRoot>`만 사용한다.
   - `.gitignore`의 `**/raw/` 규칙을 유지한다.

3. **스토리지 네임스페이스 격리**
   - 모든 상태는 단일 키 `pidas_micro_pidas_pocket_v1` 아래에만 저장한다.
   - 초기화 시 `localStorage.clear()`를 절대 호출하지 않고 `APP_CONFIG.storageKey`만 제거한다.

4. **백지 `daily_log` 스키마 (4주 동결 기준)**
   - 날짜 키(`YYYY-MM-DD`, KST) 아래 `sleep_hours`, `morning_energy`(1..5), `body_floor`(bool), `targets`(최대 3개), `done_count`, `output_rating`(1..5), `top_leak`(고정 6종), `leak_note`, `syncedAt`을 유지한다.
   - `top_leak` 고정 6종: `none`, `sleep_debt`, `media_scroll`, `perfection_delay`, `unclear_goal`, `emotion_drain`.

5. **P-IDAS Inbox 환류 & Spoke v1 JSON 계약**
   - 환류 파일명은 `YYYY-MM-DD_pidas-pocket.md`이며, `DUPLICATE_ITEM_ID` 충돌 방지를 위해 **YAML frontmatter(`---`)를 절대 출력하지 않는다**.
   - JSON 백업은 `{ source: "pidas-pocket", schemaVersion: 1, exportedAt, settings, records: { captures, dailyLogs } }` 구조를 유지한다.
