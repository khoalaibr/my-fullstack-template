import { PropsWithChildren } from 'react'
export default function PageLayout({ children }: PropsWithChildren) {
    return (
        <div style={{ minHeight: '100dvh', background: '#f8fafc', color: '#0f172a' }}>
            <header style={{ height: 56, borderBottom: '1px solid #e2e8f0', background: '#fff', display: 'flex', alignItems: 'center', padding: '0 16px', position: 'sticky', top: 0 }}>
                <h1 style={{ fontSize: 18, fontWeight: 700 }}>CRM</h1>
            </header>
            <main style={{ maxWidth: 900, margin: '0 auto', padding: 16 }}>{children}</main>
        </div>
    )
}