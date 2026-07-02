'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useNotification } from '@/contexts/NotificationContext'
import styles from './AdminSidebar.module.css'

const sideMenus = [
  { label: '대시보드',     href: '/admin',               icon: '📊' },
  { label: 'AI 관제센터',  href: '/admin/monitor',        icon: '📡' },
  { label: 'CCTV 모니터링', href: '/admin/cctv',          icon: '📷' },
  { label: '알림이력',     href: '/admin/notifications',  icon: '🔔' },
  { label: '사용자관리',   href: '/admin/users',          icon: '👥' },
]

const boardMenus = [
  { label: '건의게시판', href: '/board/suggest', icon: '💬' },
  { label: '정보게시판', href: '/board/info',    icon: '📋' },
  { label: '버그게시판', href: '/board/bug',     icon: '🐛' },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const { unreadCount } = useNotification()
  const [boardOpen, setBoardOpen] = useState(pathname.startsWith('/board'))

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sideLogoWrap}>
        <Link href="/main" className={styles.logoLink}>
          <img src="/logo.png" alt="WeatherAI 로고" height={36} />
        </Link>
      </div>

      <nav className={styles.sideNav}>
        {sideMenus.map(m => (
          <Link
            key={m.href}
            href={m.href}
            className={`${styles.sideItem} ${pathname === m.href ? styles.sideActive : ''}`}
          >
            <span className={styles.sideIcon}>{m.icon}</span>
            {m.label}
            {m.href === '/admin/notifications' && unreadCount > 0 && (
              <span className={styles.notiBadge}>{unreadCount > 99 ? '99+' : unreadCount}</span>
            )}
          </Link>
        ))}

        <button
          className={`${styles.sideItem} ${styles.sideDropBtn}`}
          onClick={() => setBoardOpen(!boardOpen)}
        >
          <span className={styles.sideIcon}>📝</span>
          게시글 관리
          <span className={`${styles.arrow} ${boardOpen ? styles.arrowOpen : ''}`}>▾</span>
        </button>
        {boardOpen && (
          <div className={styles.subMenu}>
            {boardMenus.map(m => (
              <Link
                key={m.href}
                href={m.href}
                className={`${styles.subItem} ${pathname === m.href ? styles.subActive : ''}`}
              >
                {m.icon} {m.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </aside>
  )
}
