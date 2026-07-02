'use client'
import { useState, useEffect } from 'react'
import styles from './page.module.css'
import AdminSidebar from '@/components/layout/AdminSidebar'

const API = process.env.NEXT_PUBLIC_API_URL

type Post = {
  id: number
  author_nickname: string
  title: string
  content: string
  board_type: string
  view_count: number
  pinned: boolean
  active: boolean
  created_at: string
}

const previewContent = (content: string) => {
  if (content.includes('data:image') || content.includes('<img')) return '[이미지 첨부]'
  const text = content.replace(/<[^>]*>/g, '')
  return text.length > 50 ? text.slice(0, 50) + '...' : text
}

export default function SuggestBoardPage() {
  useEffect(() => { document.title = 'Weather AI - 건의게시판' }, [])
  const [posts, setPosts] = useState<Post[]>([])
  const [search, setSearch] = useState('')

  const fetchPosts = async () => {
    try {
      const res = await fetch(`${API}/api/board/admin/posts?board_type=FREE&per_page=200`, {
        credentials: 'include',
      })
      const data = await res.json()
      if (data.success) setPosts(data.posts)
    } catch {}
  }

  useEffect(() => { fetchPosts() }, [])

  const filtered = posts.filter(p =>
    p.title.includes(search) || p.author_nickname.includes(search) || p.content.includes(search)
  )

  const handleToggleActive = async (id: number) => {
    const res = await fetch(`${API}/api/board/admin/posts/${id}/toggle-active`, {
      method: 'PATCH',
      credentials: 'include',
    })
    const data = await res.json()
    if (data.success) {
      setPosts(prev => prev.map(p => p.id === id ? { ...p, active: data.active } : p))
    } else {
      alert(data.message ?? '오류가 발생했습니다.')
    }
  }

  const handleTogglePinned = async (id: number) => {
    const res = await fetch(`${API}/api/board/admin/posts/${id}/toggle-pinned`, {
      method: 'PATCH',
      credentials: 'include',
    })
    const data = await res.json()
    if (data.success) {
      setPosts(prev => prev.map(p => p.id === id ? { ...p, pinned: data.pinned } : p))
    } else {
      alert(data.message ?? '오류가 발생했습니다.')
    }
  }

  return (
    <div className={styles.layout}>
      <AdminSidebar />

      <main className={styles.main}>
        <div className={styles.topBar}>
          <h1 className={styles.pageTitle}>건의게시판</h1>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.statsRow}>
            {[
              { label: '전체 게시글', value: posts.length, color: '#07559d' },
              { label: '공지 게시글', value: posts.filter(p => p.pinned).length, color: '#1b9bd1' },
              { label: '활성 게시글', value: posts.filter(p => p.active).length, color: '#2b8a3e' },
              { label: '비활성 게시글', value: posts.filter(p => !p.active).length, color: '#e43b3b' },
            ].map(s => (
              <div key={s.label} className={styles.statCard}>
                <span className={styles.statValue} style={{ color: s.color }}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
            ))}
          </div>
          <input
            type="text"
            placeholder="제목, 작성자, 내용 검색..."
            className={styles.search}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {['ID', '작성자', '제목', '내용', '조회수', '공지여부', '활성여부', '작성일'].map(h => (
                  <th key={h} className={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? filtered.map(p => (
                <tr key={p.id} className={`${styles.tr} ${p.pinned ? styles.noticeRow : ''}`}>
                  <td className={styles.td}>{p.id}</td>
                  <td className={styles.td}>{p.author_nickname}</td>
                  <td className={styles.td}>
                    <span className={styles.title}>
                      {p.pinned && <span className={styles.noticeBadge}>공지</span>}
                      {p.title}
                    </span>
                  </td>
                  <td className={styles.td}>
                    <span className={styles.content}>{previewContent(p.content)}</span>
                  </td>
                  <td className={styles.td}>{p.view_count}</td>
                  <td className={styles.td}>
                    <button
                      className={`${styles.toggleBtn} ${p.pinned ? styles.toggleOn : styles.toggleOff}`}
                      onClick={() => handleTogglePinned(p.id)}
                    >
                      {p.pinned ? '공지' : '일반'}
                    </button>
                  </td>
                  <td className={styles.td}>
                    <button
                      className={`${styles.toggleBtn} ${p.active ? styles.activeOn : styles.activeOff}`}
                      onClick={() => handleToggleActive(p.id)}
                    >
                      {p.active ? '활성' : '비활성'}
                    </button>
                  </td>
                  <td className={styles.td}>{p.created_at}</td>
                </tr>
              )) : (
                <tr><td colSpan={8} className={styles.noData}>검색 결과가 없습니다</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}