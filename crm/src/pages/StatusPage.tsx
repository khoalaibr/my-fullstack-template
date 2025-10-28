import { useEffect } from 'react'
import Button from '../components/ui/Button'
import PageLayout from '../components/layout/PageLayout'
import { useAppDispatch, useAppSelector } from '../hooks/useTypedSelector'  
import { checkStatus } from '../features/status/statusSlice'


export default function StatusPage() {
    const dispatch = useAppDispatch()
    const { api, db, cache, loading, error } = useAppSelector((s) => s.status)


    useEffect(() => { dispatch(checkStatus()) }, [dispatch])


    const Item = ({ label, ok }: { label: string; ok?: boolean }) => (
        <div style={{ padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', background: ok ? '#ecfdf5' : '#fef2f2' }}>
            <span style={{ fontWeight: 600 }}>{label}: </span>
            <span>{ok ? 'OK' : 'ERROR'}</span>
        </div>
    )


    return (
        <PageLayout>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Estado del backend</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Button onClick={() => dispatch(checkStatus())} disabled={loading}>Reintentar</Button>
                {loading && <span>Chequeando…</span>}
                {error && <span style={{ color: '#dc2626' }}>{error}</span>}
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
                <Item label="API" ok={api} />
                <Item label="DB" ok={db} />
                <Item label="Redis" ok={cache} />
            </div>
        </PageLayout>
    )
}