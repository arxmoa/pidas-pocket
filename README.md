# P-IDAS Pocket

이동 중 빠른 캡처와 하루 2분 **데일리 로그(`daily_log`)**를 기록하고, 순수 마크다운으로 `<FilesRoot>\To-PIDAS\` → `<DataRoot>\Inbox\`에 환류하는 **P-IDAS Zero-Build Spoke** PWA입니다.

## 주요 기능

- **캡처 (3초 적재):** 메모 · 할 일 · 아이디어 3종 + 태그로 즉시 저장 (감정·자기평가 보정은 `mood-log` 전담).
- **데일리 로그 (하루 2분 · 백지 3축 스키마):**
  - **에너지 기저:** `sleep_hours` (0.5h 단위 프리셋/스테퍼), `morning_energy` (1~5), `body_floor` (운동·외출 바닥선 O/X)
  - **산출·완료:** `targets` (하루 최대 3개, 0/1 완료 판정), `done_count`, `output_rating` (1~5)
  - **최대 누수:** `top_leak` 6종 고정 범주(`none`, `sleep_debt`, `media_scroll`, `perfection_delay`, `unclear_goal`, `emotion_drain`) + `leak_note` 1줄
- **순수 마크다운 Inbox 환류:** YAML frontmatter 없이 `YYYY-MM-DD_pidas-pocket.md`를 생성해 `공유(Share)` → Google Drive `To-PIDAS`로 전달하고 **`전송 완료 표시`**로 중복 환류를 방지합니다.
- **분석 친화 JSON 백업:** Spoke 공통 봉투(`source`, `schemaVersion`, `exportedAt`, `settings`, `records`) 안에 날짜별 정형 배열 `records.daily_logs`를 포함해 파이썬/판다스 교차 분석에 바로 활용할 수 있습니다.
- **Zero-Build 오프라인 PWA:** 상단 `설치` / `업데이트` 버튼과 `file://` 로컬 즉시 실행을 지원합니다.
