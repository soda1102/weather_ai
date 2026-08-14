import { DEMO_MODE } from './demoMode'
import {
  DEMO_SUMMARY,
  DEMO_WEEKLY,
  DEMO_NOTIFICATIONS,
  DEMO_NOTIFICATION_DETAILS,
  DEMO_DETECTIONS,
  DEMO_CCTV,
  DEMO_MEMBERS,
  DEMO_BOARD_POSTS,
} from './demoData'

// 데모 모드에서 admin 페이지의 fetch(...) 호출을 대체한다.
// 실제 백엔드를 호출하지 않고 demoData.ts의 목업 데이터를 응답한다.
export function demoFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = input.toString()
  const apiIndex = url.indexOf('/api/')
  const pathAndQuery = apiIndex >= 0 ? url.slice(apiIndex) : url
  const [path, query = ''] = pathAndQuery.split('?')
  const params = new URLSearchParams(query)

  const ok = (data: unknown) =>
    Promise.resolve(
      new Response(JSON.stringify({ success: true, data }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

  // /api/board/* 응답은 {success, data:{...}} 대신 {success, ...} 평면 구조를 쓴다.
  const okFlat = (data: Record<string, unknown>) =>
    Promise.resolve(
      new Response(JSON.stringify({ success: true, ...data }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

  if (path === '/api/admin/dashboard/summary') return ok(DEMO_SUMMARY)
  if (path === '/api/admin/dashboard/weekly') return ok(DEMO_WEEKLY)

  if (/^\/api\/admin\/members\/\d+\/active$/.test(path)) return ok(null)
  if (path === '/api/admin/members') {
    return ok({ members: DEMO_MEMBERS, pagination: { total: DEMO_MEMBERS.length, page: 1, per_page: 100 } })
  }

  const notifActionMatch = path.match(/^\/api\/admin\/notifications\/(\d+)\/(unread|confirm|unconfirm|read)$/)
  if (notifActionMatch) return ok(null)

  const notifDetailMatch = path.match(/^\/api\/admin\/notifications\/(\d+)$/)
  if (notifDetailMatch) {
    const id = Number(notifDetailMatch[1])
    return ok(DEMO_NOTIFICATION_DETAILS.find(n => n.id === id) ?? DEMO_NOTIFICATION_DETAILS[0])
  }

  if (path === '/api/admin/notifications') {
    const status = params.get('status')
    const isConfirmed = params.get('is_confirmed')
    let items = DEMO_NOTIFICATIONS
    if (status) items = items.filter(n => n.status === status)
    if (isConfirmed) items = items.filter(n => String(n.is_confirmed) === isConfirmed)
    return ok({ items, total: items.length })
  }

  if (path === '/api/detections') return ok({ items: DEMO_DETECTIONS })

  if (path === '/api/cctv') {
    return Promise.resolve(
      new Response(JSON.stringify({ response: { data: DEMO_CCTV } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
  }

  const toggleActiveMatch = path.match(/^\/api\/board\/admin\/posts\/(\d+)\/toggle-active$/)
  if (toggleActiveMatch) {
    const post = DEMO_BOARD_POSTS.find(p => p.id === Number(toggleActiveMatch[1]))
    if (post) post.active = !post.active
    return okFlat({ active: post?.active ?? false })
  }

  const togglePinnedMatch = path.match(/^\/api\/board\/admin\/posts\/(\d+)\/toggle-pinned$/)
  if (togglePinnedMatch) {
    const post = DEMO_BOARD_POSTS.find(p => p.id === Number(togglePinnedMatch[1]))
    if (post) post.pinned = !post.pinned
    return okFlat({ pinned: post?.pinned ?? false })
  }

  const statusMatch = path.match(/^\/api\/board\/posts\/(\d+)\/status$/)
  if (statusMatch) {
    const post = DEMO_BOARD_POSTS.find(p => p.id === Number(statusMatch[1]))
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {}
    if (post) post.status = body.status
    return okFlat({ post: { status: post?.status ?? body.status } })
  }

  if (path === '/api/board/admin/posts') {
    const types = (params.get('board_type') ?? '').split(',').filter(Boolean)
    const posts = types.length ? DEMO_BOARD_POSTS.filter(p => types.includes(p.board_type)) : DEMO_BOARD_POSTS
    return okFlat({ posts })
  }

  return ok({})
}

// 데모 모드 여부에 따라 실제 fetch 또는 demoFetch를 선택한다.
// 관리자 페이지의 모든 API 호출은 이 함수를 통해서만 이뤄져야 한다.
export const apiFetch: typeof fetch = DEMO_MODE ? demoFetch : fetch
