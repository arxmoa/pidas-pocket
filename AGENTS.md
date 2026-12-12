# AGENTS.md — pidas-pocket (Zero-Build Public Spoke)

이 저장소는 P-IDAS 생태계의 독립 Zero-Build 마이크로앱(`pidas-pocket`)이다. Public 저장소 + GitHub Pages로 배포되므로 코드·문서에 개인정보나 로컬 절대 경로를 절대 넣지 않으며, 모든 기록과 개인 설정은 기기 브라우저(`localStorage`)에만 보관한다.

## Non-Negotiable Rules

1. **Zero-Build & `file://` 즉시 실행**
   - 번들러, 프레임워크, 외부 CDN 없이 순수 `index.html`, `styles.css`, `app.js`로 유지한다.
   - `<script defer>`와 상대 경로(`./`)를 유지해 로컬 `file://` 및 GitHub Pages 하위 경로(`/pidas-pocket/`)에서 모두 동작하게 한다.
   - Service Worker는 `http(s)` 환경에서만 등록한다.

2. **Public 프라이버시 & 배포 위생**
   - `<meta name="robots" content="noindex, nofollow">`와 `robots.txt`를 유지한다.
   - 실명, 연락처, 금융 정보, 개인 볼트 절대 경로, 개인 위키링크를 코드나 문서에 하드코딩하지 않는다. 볼트·미러 경로 표기는 `<DataRoot>`, `<FilesRoot>`만 사용한다.

3. **스토리지 네임스페이스 격리**
   - 모든 앱 상태는 단일 키 `pidas_micro_pidas_pocket_v1` 아래에만 저장한다.
   - 초기화 시 `localStorage.clear()`를 절대 호출하지 않고 `APP_CONFIG.storageKey`만 제거한다.

4. **데일리 로그(`daily_log`) 스키마 계약**
   - 날짜 키(`YYYY-MM-DD`, KST) 기준으로 `sleep_hours`, `morning_energy`, `targets`(최대 3개), `done_count`, `output_rating`, `body_floor`, `top_leak`(6종 고정 enum), `leak_note`를 관리한다.
   - `top_leak` 6종(`none`, `sleep_debt`, `media_scroll`, `perfection_delay`, `unclear_goal`, `emotion_drain`)은 시계열 비교 일관성을 위해 임의로 변경하지 않는다.

5. **P-IDAS Inbox 환류 & JSON 백업 계약**
   - 내보내기 파일명은 `YYYY-MM-DD_pidas-pocket.md`이며, `<DataRoot>/Inbox/` 충돌(`DUPLICATE_ITEM_ID`) 방지를 위해 **YAML frontmatter(`---`) 없이 순수 마크다운 본문만 출력**한다.
   - JSON 백업은 `{ source: "pidas-pocket", schemaVersion: 2, exportedAt, settings, records: { daily_logs, dailyLogs, captures } }` 구조를 유지한다.
