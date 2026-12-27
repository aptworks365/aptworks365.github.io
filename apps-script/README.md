# 서버 설정 방법

간략 주소를 저장하고 입주자명부 PDF를 관리소 이메일로 보내는 Google Apps Script 웹 앱입니다.
**메일을 보낼 Google 계정**으로 한 번만 설정하면 됩니다. 별도 API 키나 결제는 필요 없습니다.

## 1. 웹 앱 만들기

1. https://script.google.com 에 로그인해 **새 프로젝트**를 만들고 이름을 `Apt Works` 로 바꿉니다.
2. `Code.gs` 내용을 모두 지우고 이 폴더의 `Code.gs` 를 붙여 넣은 뒤 저장합니다.
3. 사이트 주소가 다르면 맨 위 `SITE_URL` 을 고칩니다.

## 2. 배포하기

1. **배포 → 새 배포 → 웹 앱**을 고릅니다.
2. 실행 계정은 **나**, 액세스 권한은 **모든 사용자**로 둡니다.
3. **배포**를 누르고 메일 발송 권한을 허용합니다.
4. 나온 **웹 앱 URL**(`https://script.google.com/macros/s/…/exec`)을 `js/config.js` 에 넣습니다.

```js
export const API_URL = 'https://script.google.com/macros/s/…/exec';
```

`Code.gs` 를 고친 뒤에는 **배포 → 배포 관리 → 수정 → 버전: 새 버전 → 배포**를 해야 반영됩니다. URL은 그대로입니다.
**새 배포**를 누르면 URL이 하나 더 생기고 원래 URL은 옛 코드로 남으니 주의합니다.

반영됐는지는 웹 앱 URL을 브라우저로 열어 확인합니다. `"version"` 값이 `Code.gs` 의 `VERSION` 과 같으면 됩니다.

## 알아 둘 점

- 하루에 보낼 수 있는 메일 수가 Google 계정 종류에 따라 정해져 있습니다([할당량](https://developers.google.com/apps-script/guides/services/quotas)). 한도를 넘으면 입주민에게 내일 다시 제출하라는 안내가 나옵니다.
- 작성 페이지는 하루 500개까지 만들 수 있습니다(`MAX_CREATE_PER_DAY`).
- 발급한 주소를 없애려면 **프로젝트 설정 → 스크립트 속성**에서 `page:코드` 를 지웁니다.
- 보낸 메일은 이 계정의 보낸편지함에도 남을 수 있습니다. 입주자명부가 들어 있으니 계정 접근을 관리하고, 오래된 메일은 지우세요.
