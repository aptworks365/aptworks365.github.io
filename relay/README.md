# SMTP 중계 서버

Google Apps Script 는 SMTP 서버에 직접 연결하지 못하므로, 이 Cloudflare Worker 가 대신 연결합니다. SMTP로 보내지 않으면 필요 없습니다.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/aptworks365/aptworks365.github.io/tree/main/relay)

1. `apps-script/Code.gs` 의 `setup` 을 실행하면 내 드라이브에 `Apt Works 메일 설정` 시트가 생깁니다.
2. 위 버튼을 누르고, `RELAY_KEY` 칸에 시트의 **중계 비밀키**를 붙여 넣어 배포합니다.
3. 나온 주소(`https://aptworks-mail-relay.○○○.workers.dev`)를 시트의 **중계 서버 주소**에 적습니다.
4. 시트에 SMTP 아이디와 앱 비밀번호를 적고, Apps Script 편집기에서 `testSmtp` 를 실행합니다.

- 비밀키가 맞는 요청만 받고, 받는 사람은 한 번에 한 명이며, 포트는 465와 587만 씁니다.
- 메일 내용과 비밀번호를 저장하거나 기록하지 않습니다(`wrangler.jsonc` 의 `observability` 도 꺼 둡니다).
- 무료 요금제는 요청마다 CPU 10ms 제한이 있어, 메일을 만드는 일은 Apps Script 가 하고 여기서는 그대로 흘려보내기만 합니다.
- 중계 서버 배포는 이 폴더를 복사한 별도 저장소에서 이루어집니다. 여기를 고쳐도 이미 배포한 서버는 바뀌지 않습니다.
