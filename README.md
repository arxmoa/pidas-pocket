# P-IDAS Pocket

**P-IDAS** 생태계에 최적화된 **Zero-Build 모바일 수집·루틴 Spoke 웹앱**입니다.  
데스크톱의 `<DataRoot>` 로컬 볼트나 SQLite DB에 직접 접근하지 않고, 이동 중이나 일상에서 기록한 메모, 할 일, 루틴·운동 로그를 **순수 마크다운(`YYYY-MM-DD_pidas-pocket.md`)**으로 정리해 `<DataRoot>/Inbox/`로 안전하게 단방향 환류합니다.

## P-IDAS Spoke 규약 준수 사항

- **Zero-Build & 오프라인 PWA:** 외부 라이브러리·빌드 도구 없이 `index.html`, `styles.css`, `app.js`로 구성되어 로컬 `file://` 열기와 GitHub Pages / Cloudflare Pages 등 정적 호스팅 모두 즉시 동작합니다.
- **프라이버시 가드:** `**/raw/` `.gitignore` 차단, `robots.txt`, `_headers`(`X-Robots-Tag: noindex, nofollow`), `<meta name="robots" content="noindex, nofollow">` 기본 적용. 코드에는 개인 데이터를 포함하지 않으며 모든 사용자 기록은 브라우저 로컬 저장소에만 보관됩니다.
- **네임스페이스 격리:** 도메인 공유 `localStorage` 충돌을 막기 위해 `pidas_micro_pidas_pocket_v1` 키만 사용하며, 초기화 시에도 해당 키만 삭제합니다.
- **Inbox 충돌 방지 (`DUPLICATE_ITEM_ID` 예방):** 환류 마크다운은 **YAML frontmatter 없이 순수 마크다운**으로 생성하며, 설정된 `projectLink`(위키링크)를 본문 첫 줄에 자동 삽입합니다.
- **전송 상태 추적 & 구조화 백업:** 전송 완료(`Synced`) 마킹으로 중복 환류를 줄이고, `source`·`schemaVersion`·`exportedAt` 봉투 아래 `settings`와 `records`를 분리한 JSON 백업/복원을 제공합니다.

## 주요 기능

1. **빠른 캡처 (`캡처` 탭):** 메모 / 할 일(`- [ ]`) / 아이디어 / 회고를 태그와 함께 3초 만에 로컬 적재.
2. **루틴 · 운동 (`루틴` 탭):** 날짜별 습관·루틴 원탭 체크(항목 커스텀 편집 가능) 및 운동 세션(종목, 시간, 강도, 메모) 기록.
3. **Inbox 환류 (`환류` 탭):** 선택한 날짜 또는 미전송 전체 기록의 순수 마크다운 실시간 미리보기, Web Share API 공유 / `.md` 파일 다운로드 / 클립보드 복사, 전송 완료 마킹, JSON 백업·복원.
4. **수명 관리 (`설정`):** `projectLink` 위키링크, `expiresAt` 만료 안내 배너, 테마 3종(`크림` / `다크` / `집중`) 지원.

## 환류 워크플로

1. 모바일에서 캡처 및 루틴 체크를 기록합니다.
2. **`환류`** 탭에서 생성된 `YYYY-MM-DD_pidas-pocket.md`를 공유(또는 다운로드)해 `<DataRoot>/Inbox/` 동기화 폴더에 드롭합니다.
3. **`전송 완료 표시`**를 눌러 현재까지 기록을 동기화 완료 상태로 표시합니다.
4. 데스크톱 P-IDAS에서 Inbox 에어락을 통해 볼트 노트로 정리합니다.
