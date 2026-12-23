// ─────────────────────────────────────────────
//  여기만 고치면 이름 · 선물 · 축하 메시지 · 난이도가 바뀝니다
// ─────────────────────────────────────────────
export const CONFIG = {
  hero: '영우',
  sender: '친구',            // 엔딩 메신저에 뜨는 보낸 사람 이름

  // 엔딩에서 고를 수 있는 선물 3가지
  gifts: [
    { name: '선물 1', desc: '첫 번째 선물', color: '#e4573d' },
    { name: '선물 2', desc: '두 번째 선물', color: '#2f7fc1' },
    { name: '선물 3', desc: '세 번째 선물', color: '#2f9e6b' },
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
  walkCost: 0.06,            // 한 칸 걸을 때 줄어드는 체력
  venomAt: 90,               // 스트레스가 이 값을 넘으면 표독해짐

  jobs: {
    campus: { name: '교내 근로', pay: 90000, hp: 14, stress: 24 },
    reels: { name: '릴스 찍기', min: 30000, max: 400000, hp: 20, stress: 35 },
  },
  phone: { stress: 12, battery: 25 },

  shops: {
    cafeteria: {
      name: '학생복지관 학생식당',
      menu: [
        { icon: 'rice', name: '천원의 밥상', price: 1000, hp: 20, stress: 3, note: '돈이 모자라면 외상도 됨' },
        { icon: 'bowl', name: '제육덮밥', price: 5500, hp: 45, stress: 10, note: '실패가 없는 선택' },
        { icon: 'cutlet', name: '치즈돈까스', price: 6500, hp: 50, stress: 15, note: '치즈가 늘어남' },
      ],
    },
    foodcourt: {
      name: '창업보육센터 푸드코트',
      menu: [
        { icon: 'soup', name: '뜨끈한 국밥', price: 9000, hp: 75, stress: 12, note: '든든함 1등' },
        { icon: 'mala', name: '마라탕', price: 13000, hp: 60, stress: 30, note: '표독함이 땀으로 빠짐' },
        { icon: 'noodle', name: '크림파스타', price: 11000, hp: 50, stress: 22, note: '오늘은 생일이니까' },
      ],
    },
    shuttle: {
      name: '셔틀콕 간식 코너',
      menu: [
        { icon: 'kimbap', name: '삼각김밥 + 컵라면', price: 3500, hp: 30, stress: 6, note: '3분이면 완성' },
        { icon: 'coffee', name: '아이스 아메리카노', price: 2500, hp: 5, stress: 14, note: '얼어 죽어도 아이스' },
        { icon: 'cake', name: '생일 조각케이크', price: 6800, hp: 20, stress: 28, note: '초는 셀프' },
      ],
    },
  },
};
