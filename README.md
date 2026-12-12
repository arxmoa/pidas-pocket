# P-IDAS Pocket

스마트폰에서 하루 2~3분 안에 **빠른 캡처**와 **백지 `daily_log` 체크인(에너지·산출·누수)**을 기록하고, 순수 마크다운으로 데스크톱 P-IDAS `<DataRoot>\Inbox\`에 단방향 환류하는 **Zero-Build PWA Spoke**입니다.

## 주요 기능

1. **빠른 캡처 (`캡처` 탭):** 이동 중 떠오른 메모·할 일·아이디어를 3초 만에 로컬(`localStorage`)에 적재합니다. (`Ctrl+Enter` 저장)
2. **일일 체크인 (`일일 체크인` 탭 — 백지 `daily_log` 스키마):**
   - **에너지 바닥선:** `sleep_hours`(0.5h 단위), `morning_energy`(1~5), `body_floor`(신체 바닥선 O/X)
   - **산출 · 완료:** 하루 핵심 목표 `targets`(최대 3개) · 완료 체크(`done_count`) · `output_rating`(1~5)
   - **최대 누수:** 6종 고정 칩(`none`, `sleep_debt`, `media_scroll`, `perfection_delay`, `unclear_goal`, `emotion_drain`) + 1줄 메모(`leak_note`)
3. **순수 마크다운 Inbox 환류 (`Inbox 환류` 탭):**
   - `<DataRoot>\Inbox\` 충돌 방지를 위해 **YAML frontmatter 없이** `YYYY-MM-DD_pidas-pocket.md`를 생성합니다.
   - **`선택 날짜`** / **`미전송 전체`** 범위 전환과 **`전송 완료 표시`**로 중복 환류를 방지합니다.
4. **Spoke v1 JSON 백업 · 복원:**
   - `{ source: "pidas-pocket", schemaVersion: 1, exportedAt, settings, records: { captures, dailyLogs } }` 구조로 백업·복원하며, 날짜(`YYYY-MM-DD`) 기준으로 외부 분석(Python 등)에 바로 활용할 수 있습니다.
5. **오프라인 PWA:** 상단 **`설치`** / **`업데이트`** 버튼과 서비스 워커 캐시(`sw.js`)를 지원합니다.

## P-IDAS 환류 흐름 (`To-PIDAS` 경유)

1. **`Inbox 환류`** 탭에서 **`공유하기 (Share)`** → Google Drive **`To-PIDAS`** 폴더에 저장합니다.
2. 직후 **`전송 완료 표시`**를 누릅니다.
3. PC에서 `pc-ops`의 `scripts/ingest-mobile-inbox.ps1`(또는 수동 이동)이 `<FilesRoot>\To-PIDAS\`에서 `<DataRoot>\Inbox\`로 안전하게 이동합니다.
4. 데스크톱 P-IDAS **수집함(Inbox)**에서 정리합니다.

## GitHub Pages 활성화 (최초 1회)

1. 저장소 **Settings → Pages** → Source: `Deploy from a branch`, Branch: `main` / `/(root)` → **Save**.
2. 스마트폰 브라우저로 접속해 상단 **`설치`** 버튼으로 홈 화면에 추가합니다.
