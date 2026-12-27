// 지역·연도별 서식 목록. 지역을 추가하려면 서식 파일을 만들어 import 하고 REGIONS 에 넣는다.
// 별지 서식 원문을 확인하지 못한 지역은 versions 를 비워 둔다(생성 페이지에 '준비 중'으로 나온다).
import gyeonggi from './gyeonggi.js';
import seoul from './seoul.js';
import busan from './busan.js';
import daegu from './daegu.js';
import incheon from './incheon.js';
import gwangju from './gwangju.js';
import daejeon from './daejeon.js';
import ulsan from './ulsan.js';
import sejong from './sejong.js';
import gangwon from './gangwon.js';
import chungbuk from './chungbuk.js';
import chungnam from './chungnam.js';
import jeonbuk from './jeonbuk.js';
import jeonnam from './jeonnam.js';
import gyeongbuk from './gyeongbuk.js';
import gyeongnam from './gyeongnam.js';
import jeju from './jeju.js';

export const REGIONS = [
  gyeonggi, seoul, busan, daegu, incheon, gwangju, jeonnam, daejeon, ulsan, sejong,
  gangwon, chungbuk, chungnam, jeonbuk, gyeongbuk, gyeongnam, jeju,
];

// 생성 페이지의 지역 메뉴에 보일 지역. 다시 켜려면 위의 이름(예: busan)을 여기에 더한다.
// 메뉴에서 뺀 지역도 findFormat 으로는 찾으므로, 이미 발급된 주소는 그대로 열린다.
export const MENU_REGIONS = [gyeonggi, seoul];

export function findFormat(id) {
  for (const { region, versions } of REGIONS) {
    const v = versions.find((x) => x.id === id && !x.pending);
    if (v) return { region, ...v };
  }
  return null;
}
