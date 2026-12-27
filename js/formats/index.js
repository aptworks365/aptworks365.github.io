// 지역·연도별 서식 목록. 지역을 추가하려면 서식 파일을 만들어 import 하고 REGIONS 에 넣는다.
// 별지 서식 원문을 확인하지 못한 지역은 versions 를 비워 둔다(생성 페이지에 '준비 중'으로 나온다).
import gyeonggi from './gyeonggi.js';
import seoul from './seoul.js';

const pendingRegions = [
  '부산광역시', '대구광역시', '인천광역시', '광주광역시', '대전광역시', '울산광역시', '세종특별자치시',
  '강원특별자치도', '충청북도', '충청남도', '전북특별자치도', '전라남도', '경상북도', '경상남도', '제주특별자치도',
].map((region) => ({ region, versions: [] }));

export const REGIONS = [gyeonggi, seoul, ...pendingRegions];

export function findFormat(id) {
  for (const { region, versions } of REGIONS) {
    const v = versions.find((x) => x.id === id && !x.pending);
    if (v) return { region, ...v };
  }
  return null;
}
