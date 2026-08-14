export default function DemoVideoPlaceholder({ name }: { name: string }) {
  return (
    <div style={{
      width: '100%', height: '100%', background: '#111', color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: 8, textAlign: 'center', padding: '16px',
    }}>
      <span style={{ fontSize: '2rem' }}>📷</span>
      <p style={{ margin: 0, fontSize: '13px', fontWeight: 600 }}>{name}</p>
      <p style={{ margin: 0, fontSize: '12px', opacity: 0.7 }}>데모 모드에서는 실시간 영상이 제공되지 않습니다</p>
    </div>
  )
}
