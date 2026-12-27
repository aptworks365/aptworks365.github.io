# Apt Works

공동주택 관리 업무 도구. 빌드 과정이 없는 정적 사이트(GitHub Pages)와 Google Apps Script 서버로 이루어져 있습니다.

| 주소 | 화면 |
|---|---|
| `/` | 첫 화면 |
| `/create.html` | 관리소용: 관리소명, 준칙 지역·연도, 받을 이메일을 입력하고 미리보기를 확인한 뒤 간략 주소를 발급. QR 코드가 든 입주민 안내문(A4 한 장 PDF)도 내려받음 |
| `/r/?코드` | 입주민용: 입주자명부 작성. 작성한 PDF가 관리소 이메일로 발송됨 |

## 처음 설정

1. `apps-script/README.md` 대로 웹 앱을 배포하고, 받은 주소를 `js/config.js` 의 `API_URL` 에 넣습니다.
2. GitHub 저장소 **Settings → Pages** 에서 Source 를 **Deploy from a branch**, 브랜치를 **main**, 폴더를 **/ (root)** 로 둡니다. 이후 `main` 에 push 하면 사이트에 반영됩니다.
3. 사이트 주소가 `https://aptworks365.github.io/` 와 다르면 `apps-script/Code.gs` 의 `SITE_URL` 을 고칩니다.

`API_URL` 이 비어 있으면 미리보기까지만 동작하고 주소 발급과 제출은 되지 않습니다.

## 개인정보

- PDF는 입주민의 브라우저 안에서 만들어집니다. 서버는 메일로 전달만 하고 저장하지 않습니다. SMTP로 보낼 때 거치는 중계 서버(`relay/`)도 저장하거나 기록하지 않습니다.
- 간략 주소에는 임의의 코드만 들어갑니다. 받을 이메일은 메일을 보내는 계정의 비공개 Google 시트에만 있고 화면이나 응답에 나오지 않습니다.
- PDF 열기 비밀번호는 PDF를 만드는 입주민 브라우저에 전달되므로, 작성 페이지 주소를 아는 사람이 알아낼 수 있습니다. 메일이 잘못 전달되었을 때를 위한 보조 수단입니다.

## 개발

```sh
npm start   # http://localhost:8080
npm test    # 서식과 서버 코드 검사 (설치할 패키지 없음, Node 22 이상)
```

지역·연도 추가 방법과 서식 출처는 [docs/FORMATS.md](docs/FORMATS.md)에 있습니다.
글꼴 Pretendard(SIL OFL 1.1), html2canvas(MIT), jsPDF(MIT), qrcode-generator(MIT)를 포함하고 있습니다.
