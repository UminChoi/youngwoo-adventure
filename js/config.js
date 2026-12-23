// ─────────────────────────────────────────────
//  여기만 고치면 이름 · 선물 · 축하 메시지 · 난이도가 바뀝니다
// ─────────────────────────────────────────────
export const CONFIG = {
  hero: '영우',
  sender: '친구',            // 엔딩 메신저에 뜨는 보낸 사람 이름

  // 엔딩에서 고를 수 있는 선물 3가지
  // choices: 고른 뒤 한 번 더 고르는 목록, input: 직접 입력
  gifts: [
    { icon: 'roll', name: '고디바 초코 롤케익', desc: '진한 초코가 돌돌' },
    { icon: 'cushion', name: '치이카와 쿠션', desc: '캐릭터를 고를 수 있어요', choices: ['치이카와', '하치와레', '우사기', '모몽가', '랏코', '쿠리만쥬', '시사'] },
    { icon: 'pencil', name: '위에 2개 다 너무 밤티;', desc: '원하는 걸 직접 적기', input: true },
  ],

  // 100만원을 모으면 순서대로 도착하는 메시지
  messages: [
    '김영우!!!!',
    '진짜 100만원을 모았네 ㅋㅋㅋㅋ',
    '생일 축하해 🎂',
    '고생했으니까 선물 줄게',
    '3개 준비했는데 하나만 골라봐',
  ],

  goal: 1000000,
  startMoney: 10000,
  startHp: 80,
  startStress: 15,
  walkCost: 0.1,            // 한 칸 걸을 때 줄어드는 체력
  venomAt: 90,               // 스트레스가 이 값을 넘으면 표독해짐

  jobs: {
    campus: { name: '교내 근로', pay: 80000, hp: 16, stress: 28 },
    reels: { name: '릴스 찍기', min: 30000, max: 300000, hp: 24, stress: 40 },
  },
  phone: { stress: 10, battery: 25 },

  mateStress: 10,            // 룸메이트의 빈 침대 (한 판에 한 번)

  // 식당가: 왼쪽부터 순서대로 놓임. tab: 돈이 모자라면 외상 가능
  foods: [
    { icon: 'soup', name: '찌개찌개', kind: '한식', price: 9000, hp: 75, stress: 12, note: '보글보글, 배 채우기는 여기가 1등' },
    { icon: 'bowl', name: 'The 빱집', kind: '덮밥', price: 7500, hp: 60, stress: 14, note: '한 그릇 싹싹 비우기' },
    { icon: 'burrito', name: '밀플랜비', kind: '부리또', price: 7000, hp: 45, stress: 20, note: '한 손에 들고 와앙' },
    { icon: 'cutlet', name: '백소정', kind: '돈까스', price: 11000, hp: 55, stress: 30, note: '바삭한 소리에 표독함이 녹는다' },
    { icon: 'kimbap', name: '삼각김밥', price: 1500, hp: 20, stress: 4, note: '돈이 모자라면 외상도 됨', tab: true },
  ],
};
