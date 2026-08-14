// 데모 모드(NEXT_PUBLIC_DEMO_MODE=true)에서 관리자 페이지에 채워 넣는 목업 데이터.
// 실제 백엔드 대신 이 파일의 값을 반환한다 (src/lib/demoFetch.ts 참고).

type Story = {
  id: number
  location: string
  lat: number
  lng: number
  weather: 'clear' | 'fog' | 'heavy_rain' | 'heavy_snow'
  vehicle: 'rmc' | 'gas_truck' | 'cargo_truck'
  risk: 'DANGER' | 'HIGH' | 'MEDIUM' | 'LOW'
  score: number
  title: string
  summary: string
  reason: string
  decision: 'approved' | 'rejected' | 'uncertain'
  total: number
  riskCnt: number
  minutesAgo: number
}

const STORIES: Story[] = [
  {
    id: 1, location: '서울 강변북로 인근', lat: 37.55, lng: 127.00,
    weather: 'heavy_rain', vehicle: 'gas_truck', risk: 'DANGER', score: 92,
    title: '폭우 속 탱크로리 급제동 감지',
    summary: '강변북로 구간에서 폭우로 인해 탱크로리 차량이 급제동하는 상황이 감지되었습니다. 노면 미끄러짐으로 인한 2차 사고 위험이 높습니다.',
    reason: '노면 마찰력 저하 및 차량 속도 급감 패턴이 위험 기준을 초과했습니다.',
    decision: 'approved', total: 8, riskCnt: 2, minutesAgo: 12,
  },
  {
    id: 2, location: '부산 광안대교 진입로', lat: 35.18, lng: 129.08,
    weather: 'heavy_snow', vehicle: 'rmc', risk: 'HIGH', score: 81,
    title: '폭설 구간 레미콘 차량 서행 감지',
    summary: '광안대교 진입로에서 폭설로 인해 레미콘 차량이 서행 중이며 인근 차량과의 간격이 좁아지고 있습니다.',
    reason: '적설로 인한 시야 확보 저하와 차간 거리 미달이 확인되었습니다.',
    decision: 'approved', total: 5, riskCnt: 1, minutesAgo: 45,
  },
  {
    id: 3, location: '대구 신천대로', lat: 35.87, lng: 128.60,
    weather: 'fog', vehicle: 'cargo_truck', risk: 'MEDIUM', score: 58,
    title: '짙은 안개 구간 카고트럭 서행',
    summary: '신천대로 일대에 짙은 안개가 형성되어 카고트럭 차량의 서행이 감지되었습니다.',
    reason: '가시거리 저하로 인한 속도 감소이나 즉각적 위험 신호는 낮습니다.',
    decision: 'uncertain', total: 4, riskCnt: 0, minutesAgo: 130,
  },
  {
    id: 4, location: '광주 제2순환로', lat: 35.16, lng: 126.85,
    weather: 'clear', vehicle: 'rmc', risk: 'LOW', score: 21,
    title: '제2순환로 레미콘 정상 주행',
    summary: '날씨는 맑으나 정기 모니터링 중 레미콘 차량 1대가 탐지되었습니다.',
    reason: '특이 위험 요인이 발견되지 않았습니다.',
    decision: 'rejected', total: 3, riskCnt: 0, minutesAgo: 300,
  },
  {
    id: 5, location: '대전IC 인근', lat: 36.35, lng: 127.40,
    weather: 'heavy_rain', vehicle: 'gas_truck', risk: 'HIGH', score: 77,
    title: '대전IC 인근 탱크로리 우천 서행',
    summary: '대전IC 진입 구간에서 폭우로 인해 탱크로리 차량이 서행하며 뒤따르는 차량과의 간격이 줄어들고 있습니다.',
    reason: '우천 노면 상태와 차간 거리 감소가 동시에 감지되었습니다.',
    decision: 'approved', total: 7, riskCnt: 1, minutesAgo: 20,
  },
  {
    id: 6, location: '경기 영동고속도로 수원 구간', lat: 37.28, lng: 127.02,
    weather: 'heavy_snow', vehicle: 'cargo_truck', risk: 'DANGER', score: 95,
    title: '영동고속도로 폭설 구간 카고트럭 미끄러짐',
    summary: '영동고속도로 수원 구간에서 폭설로 인해 카고트럭 차량의 미끄러짐 징후가 감지되었습니다. 인근 차량 정체가 우려됩니다.',
    reason: '적설량 증가와 차량 궤적 이탈 패턴이 동시에 확인되었습니다.',
    decision: 'approved', total: 9, riskCnt: 3, minutesAgo: 5,
  },
]

const ALERT_LEVELS = ['HIGH', 'DANGER']
const isoAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
const hhmm = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })

// ── /api/admin/dashboard/summary ────────────────────────────────────────────
const toSummaryEvent = (s: Story) => ({
  id: s.id,
  event_title: s.title,
  llm_title: s.title,
  location_name: s.location,
  weather_type: s.weather,
  main_vehicle_type: s.vehicle,
  risk_score: s.score,
  risk_level: s.risk,
  event_status: ALERT_LEVELS.includes(s.risk) ? 'DETECTED' : 'REVIEWED',
  alert_required: ALERT_LEVELS.includes(s.risk),
  detected_at: isoAgo(s.minutesAgo),
  display_time: hhmm(s.minutesAgo),
})

export const DEMO_SUMMARY = {
  total_event_count: 214,
  alert_required_count: 38,
  high_risk_count: 21,
  false_positive_count: 46,
  risk_level_counts: { DANGER: 12, HIGH: 26, MEDIUM: 83, LOW: 93 },
  weather_type_counts: { clear: 70, fog: 34, heavy_rain: 61, heavy_snow: 49 },
  vehicle_type_counts: { rmc: 76, gas_truck: 58, cargo_truck: 80 },
  recent_events: STORIES.map(toSummaryEvent),
  recent_alert_events: STORIES.filter(s => ALERT_LEVELS.includes(s.risk)).map(toSummaryEvent),
}

// ── /api/admin/dashboard/weekly ─────────────────────────────────────────────
export const DEMO_WEEKLY = [
  { day: '월', count: 14 }, { day: '화', count: 9 }, { day: '수', count: 18 },
  { day: '목', count: 11 }, { day: '금', count: 22 }, { day: '토', count: 7 }, { day: '일', count: 5 },
]

// ── /api/admin/notifications, /api/admin/notifications/:id ─────────────────
const toNotification = (s: Story) => ({
  id: s.id,
  target_type: 'EVENT',
  member_id: null,
  event_id: s.id,
  title: s.title,
  content: s.summary,
  risk_level: s.risk,
  status: s.minutesAgo > 120 ? 'READ' : 'SENT',
  is_confirmed: s.minutesAgo > 60,
  sent_at: isoAgo(s.minutesAgo),
  read_at: s.minutesAgo > 120 ? isoAgo(s.minutesAgo - 30) : null,
  created_at: isoAgo(s.minutesAgo),
  location_name: s.location,
  weather_type: s.weather,
})

export const DEMO_NOTIFICATIONS = STORIES.map(toNotification)

export const DEMO_NOTIFICATION_DETAILS = STORIES.map(s => ({
  ...toNotification(s),
  latitude: s.lat,
  longitude: s.lng,
  main_vehicle_type: s.vehicle,
  risk_score: s.score,
  total_vehicle_count: s.total,
  risk_vehicle_count: s.riskCnt,
  normal_vehicle_count: s.total - s.riskCnt,
  event_status: ALERT_LEVELS.includes(s.risk) ? 'DETECTED' : 'REVIEWED',
  llm_title: s.title,
  llm_summary: s.summary,
  llm_decision: s.decision,
  llm_reason: s.reason,
  detected_at: isoAgo(s.minutesAgo),
  clip_url: null,
}))

// ── /api/detections ──────────────────────────────────────────────────────
export const DEMO_DETECTIONS = STORIES.map(s => ({
  id: s.id,
  location_name: s.location,
  latitude: s.lat,
  longitude: s.lng,
  weather_type: s.weather,
  main_vehicle_type: s.vehicle,
  risk_level: ALERT_LEVELS.includes(s.risk) ? 'high' : 'medium',
  risk_vehicle_count: s.riskCnt,
  total_vehicle_count: s.total,
  event_status: 'DETECTED',
  llm_title: s.title,
  llm_summary: s.summary,
  detected_at: isoAgo(s.minutesAgo),
}))

// ── /api/cctv ────────────────────────────────────────────────────────────
export const DEMO_CCTV = STORIES.map(s => ({
  cctvname: `${s.location} CCTV`,
  cctvurl: 'https://demo.local/stream/placeholder.m3u8',
  cctvformat: 'HLS',
  coordx: s.lng,
  coordy: s.lat,
}))

// ── /api/board/admin/posts, /api/board/posts/:id/status ────────────────────
type BoardPost = {
  id: number
  author_nickname: string
  title: string
  content: string
  board_type: string
  view_count: number
  pinned: boolean
  active: boolean
  status?: string
  created_at: string
}

export const DEMO_BOARD_POSTS: BoardPost[] = [
  { id: 101, author_nickname: '박영수', title: 'CCTV 화면이 가끔 끊깁니다', content: 'CCTV 모니터링 페이지에서 특정 지역 화면이 자주 끊기는 현상이 있어요. 확인 부탁드립니다.', board_type: 'FREE', view_count: 34, pinned: false, active: true, created_at: '2026-08-10' },
  { id: 102, author_nickname: '이민지', title: '알림 이력 필터 기능 건의', content: '알림 이력에서 날짜 범위로도 필터링할 수 있으면 좋겠습니다.', board_type: 'FREE', view_count: 21, pinned: false, active: true, created_at: '2026-08-08' },
  { id: 103, author_nickname: '정하은', title: '모바일에서 대시보드가 깨져 보여요', content: '모바일 브라우저에서 대시보드 레이아웃이 깨져 보입니다.', board_type: 'FREE', view_count: 15, pinned: false, active: false, created_at: '2026-08-05' },
  { id: 201, author_nickname: '관리자김', title: '[공지] 8월 정기 점검 안내', content: '8월 20일 새벽 2시~4시 서버 점검이 예정되어 있습니다.', board_type: 'NOTICE', view_count: 120, pinned: true, active: true, created_at: '2026-08-01' },
  { id: 202, author_nickname: '관리자김', title: 'AI 탐지 모델 v2.1 업데이트 안내', content: '폭설 구간 탐지 정확도가 개선된 v2.1 모델이 적용되었습니다.', board_type: 'INFO', view_count: 88, pinned: false, active: true, created_at: '2026-07-28' },
  { id: 203, author_nickname: '매니저김', title: 'CCTV 연동 지역 추가 안내', content: '전라남도 지역 CCTV 12개소가 신규 연동되었습니다.', board_type: 'INFO', view_count: 47, pinned: false, active: true, created_at: '2026-07-20' },
  { id: 301, author_nickname: '최동우', title: '사용자 관리 페이지 검색 시 오류', content: '특수문자를 포함해 검색하면 화면이 하얗게 나옵니다.', board_type: 'BUG', view_count: 19, pinned: false, active: true, status: 'in_progress', created_at: '2026-08-12' },
  { id: 302, author_nickname: '박영수', title: '알림 팝업이 안 사라짐', content: '긴급 알림 팝업이 5초 후에도 계속 남아있습니다.', board_type: 'BUG', view_count: 12, pinned: false, active: true, status: 'pending', created_at: '2026-08-11' },
  { id: 303, author_nickname: '이민지', title: '대시보드 주간 차트 표시 오류', content: '주간 탐지 현황 막대 그래프가 요일 순서와 맞지 않게 나옵니다.', board_type: 'BUG', view_count: 9, pinned: false, active: true, status: 'done', created_at: '2026-08-02' },
]

// ── /api/admin/members ──────────────────────────────────────────────────
export const DEMO_MEMBERS = [
  { id: 1, login_id: 'admin01', real_name: '김관리', nickname: '관리자김', email: 'admin01@weatherai.demo', role: 'admin', active: true, provider: null, created_at: '2025-01-10T09:00:00Z', profile_img_url: null },
  { id: 2, login_id: 'park_ys', real_name: '박영수', nickname: '영수', email: 'park.ys@example.com', role: 'user', active: true, provider: 'kakao', created_at: '2025-03-22T09:00:00Z', profile_img_url: null },
  { id: 3, login_id: 'lee_mj', real_name: '이민지', nickname: '민지', email: 'lee.mj@example.com', role: 'user', active: true, provider: 'google', created_at: '2025-04-02T09:00:00Z', profile_img_url: null },
  { id: 4, login_id: 'choi_dw', real_name: '최동우', nickname: '동우', email: 'choi.dw@example.com', role: 'user', active: false, provider: 'naver', created_at: '2025-05-14T09:00:00Z', profile_img_url: null },
  { id: 5, login_id: 'manager_kim', real_name: '김매니저', nickname: '매니저김', email: 'manager@weatherai.demo', role: 'manager', active: true, provider: null, created_at: '2025-02-01T09:00:00Z', profile_img_url: null },
  { id: 6, login_id: 'jung_ha', real_name: '정하은', nickname: '하은', email: 'jung.ha@example.com', role: 'user', active: true, provider: 'google', created_at: '2025-06-30T09:00:00Z', profile_img_url: null },
]
