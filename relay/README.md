# SMTP 중계 서버

Google Apps Script 는 SMTP 서버에 직접 연결하지 못하므로, 이 Cloudflare Worker 가 대신 연결합니다. SMTP로 보내지 않으면 필요 없습니다.

`apps-script/Code.gs` 의 `setup` 을 먼저 실행해 내 드라이브에 `Apt Works 메일 설정` 시트를 만들어 둡니다.

## 붙여 넣어 만들기 (GitHub 연결 필요 없음)

1. [Cloudflare 대시보드](https://dash.cloudflare.com)의 **Workers & Pages** 에서 **Create application → Start with Hello World! → Get started** 를 누르고, 이름을 `aptworks-mail-relay` 로 적어 **Deploy** 합니다.
2. **Edit code** 를 누르고 내용을 모두 지운 뒤 [src/index.js](src/index.js) 를 붙여 넣고 **Deploy** 합니다. 외부 패키지가 없어 이 파일 하나면 됩니다.
3. **Settings → Variables and Secrets → Add** 에서 종류를 **Secret**, 이름을 `RELAY_KEY`, 값을 시트의 **중계 비밀키**로 넣고 **Deploy** 합니다.
4. Worker 주소(`https://aptworks-mail-relay.○○○.workers.dev`)를 시트의 **중계 서버 주소**에 적습니다.
5. 시트에 SMTP 아이디와 앱 비밀번호를 적고, Apps Script 편집기에서 `testSmtp` 를 실행합니다.

## 버튼으로 만들기 (GitHub 연결 필요)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/aptworks365/aptworks365.github.io/tree/main/relay)

`RELAY_KEY` 칸에 시트의 **중계 비밀키**를 붙여 넣습니다. 이 폴더를 복사한 별도 저장소가 생깁니다.

## 알아 둘 점

- 비밀키가 맞는 요청만 받고, 받는 사람은 한 번에 한 명이며, 포트는 465와 587만 씁니다.
- 메일 내용과 비밀번호를 저장하거나 기록하지 않습니다(`wrangler.jsonc` 의 `observability` 도 꺼 둡니다).
- 무료 요금제는 요청마다 CPU 10ms 제한이 있어, 메일을 만드는 일은 Apps Script 가 하고 여기서는 그대로 흘려보내기만 합니다.
- 여기를 고쳐도 이미 만든 중계 서버는 바뀌지 않습니다. 다시 붙여 넣고 배포해야 합니다.
