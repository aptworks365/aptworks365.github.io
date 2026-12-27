// '관리소명' 입력에서 서식에 들어갈 아파트명을 얻는다. 예) '○○아파트 관리사무소' → '○○아파트'
export const toAptName = (s) => String(s || '').replace(/\s+/g, ' ').trim().replace(/\s*(관리사무소|관리사무실|관리소|관리실)$/, '').trim();
