# 2019학년도 2학기 컴퓨터구조 기출문제 · 모바일 상세 해설 개선

이 브랜치는 기존 My Study **컴퓨터구조 기출**의 1~9번 시범을 개선합니다.

## 주요 변경
- **원본 시험지 그림 그대로:** 설치 시 사용자에게 받은 PDF 1쪽에서 2번 명령어, 3~5번 공통 프로그램, 7~9번 공통 기억장치 그림을 PNG로 추출하여 `private/data/<과목ID>/question-bank.json`에 base64 임베딩합니다. 추출 그림은 공개 `assets/`가 아니라 암호화된 문제은행에 들어갑니다.
- **설명 구조를 문항별로 차별화:** 0~3주소 명령어의 정의·비교표, 명령어 추적, 주소지정방식 전 종류와 유효주소/실제 데이터 차이, 문제의 함정과 선택지별 분석.
- **색은 채점 결과에만:** '정답입니다/오답입니다'와 정오 선택지만 표시. 해설은 검은 텍스트.
- **모바일 공간 절약:** 선택지는 각 줄을 구분선으로 나누며 해설에는 카드 중첩을 쓰지 않습니다.

## 안전한 로컬 적용
`my-study` 최상위 폴더에서 실행합니다.

```bash
git fetch origin feat/computer-architecture-2019-exam-demo
mkdir -p .local-exam-backup
cp js/exam.js .local-exam-backup/exam.js
cp css/theory.css .local-exam-backup/theory.css
git show FETCH_HEAD:js/exam.js > js/exam.js
git show FETCH_HEAD:css/theory.css > css/theory.css
git show FETCH_HEAD:scripts/install-computer-architecture-2019-demo.mjs > scripts/install-computer-architecture-2019-demo.mjs
git show FETCH_HEAD:scripts/extract-exam-figure.swift > scripts/extract-exam-figure.swift
```

**PDF 경로는 반드시 원본 PDF 3쪽 파일로 설정해야 합니다.**

```bash
node scripts/install-computer-architecture-2019-demo.mjs "/절대/경로/248-컴퓨터구조-3학년-3교시.pdf"
npm run encrypt
npm run dev
```

Mac Terminal에서 경로를 적기 어렵다면 `node scripts/install-computer-architecture-2019-demo.mjs `까지 친 후, Finder에서 원본 PDF를 터미널로 드래그하여 경로를 붙여넣습니다. 실행에 Swift / PDFKit이 필요합니다(일반적인 Xcode 또는 Command Line Tools 환경).

## 데이터 보존
- 기존 문제은행에 새 9문항과 기출 세트만 추가/업데이트하며, 동일하지 않은 다른 문제는 유지.
- 기존 문제은행 사본을 `private/backups/computer-architecture-exam/`에 먼저 생성.
- 기존 `vault/`는 `npm run encrypt` 전까지 변경하지 않음.
- `--prune`, `--rotate` 금지.
- `private/`의 JSON/PDF 데이터는 원본 보관용이며 Git에 커밋하면 안 됨.

## 검수 사항
- 7번 직접·간접 EA: 500,818 (②)
- 8번 간접·상대 적재값: 456,700 (②)
- 9번 인덱스·레지스터 적재값: 458,400 (①)
- 추출 그림의 여백과 선명도는 설치한 Mac에서 2,3,7,8,9번을 열어 확인하세요. `extract-exam-figure.swift`는 원본 페이지에서 지정된 비율의 직사각형 이미지만 가져옵니다.

> 시범 범위는 1~9번입니다. 원본 35문항 전체 변환이나 실제 Mac 실행 테스트를 완료한 상태는 아닙니다.
