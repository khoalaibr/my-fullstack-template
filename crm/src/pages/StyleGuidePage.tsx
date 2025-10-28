// web/src/pages/StyleGuidePage.tsx
import Button from '@/components/ui/Button'
import PageLayout from '@/components/layout/PageLayout'

export default function StyleGuidePage() {
  return (
    <PageLayout>
      <h2 className="text-2xl font-bold mb-4">Style Guide</h2>

      <section className="space-y-2 mb-8">
        <h3 className="text-lg font-semibold">Typography</h3>
        <p className="text-sm text-slate-600">Small muted paragraph</p>
        <p>Default body text</p>
        <p className="text-xl font-semibold">Section title</p>
      </section>

      <section className="space-y-4 mb-8">
        <h3 className="text-lg font-semibold">Buttons</h3>
        <div className="flex gap-3 flex-wrap">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-lg font-semibold">Inputs</h3>
        <input
          className="px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Escribe algo…"
        />
      </section>
    </PageLayout>
  )
}
