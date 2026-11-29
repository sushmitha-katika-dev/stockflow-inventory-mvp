import { useEffect, useState } from 'react'
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react'
import api from '../services/api'

export default function Settings() {
    const [threshold, setThreshold] = useState('5')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')

    useEffect(() => {
        let active = true

        api.get('/settings')
            .then(response => {
                if (!active) return
                setThreshold(String(response.data.defaultLowStockThreshold ?? 5))
                setError('')
            })
            .catch(() => {
                if (!active) return
                setError('Unable to load settings. Please try again.')
            })
            .finally(() => {
                if (active) setLoading(false)
            })

        return () => {
            active = false
        }
    }, [])

    async function handleSubmit(event) {
        event.preventDefault()
        setSaving(true)
        setError('')
        setNotice('')

        try {
            const response = await api.put('/settings', {
                defaultLowStockThreshold: Number(threshold),
            })
            setThreshold(String(response.data.defaultLowStockThreshold))
            setNotice('Default low stock threshold updated.')
        } catch (err) {
            setError(err.response?.data?.message || 'Could not save settings.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div>
            <header className="mb-9 border-b border-[#e5e2d9] pb-7">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[2.5px] text-[#d96b3b]">
                    YOUR BUSINESS / SETTINGS
                </p>
                <h1 className="text-4xl font-semibold tracking-[-1.5px] text-[#242722] md:text-5xl">
                    Workspace settings<span className="text-[#d96b3b]">.</span>
                </h1>
                <p className="mt-2 text-sm text-[#85877f]">
                    Configure global inventory defaults for your organization.
                </p>
            </header>

            {loading ? (
                <p className="py-6 text-sm text-[#85877f]">Loading settings...</p>
            ) : (
                <section className="max-w-xl border border-[#e5e2d9] bg-[#fffefa] p-6 md:p-8">
                    <div className="mb-6 flex items-center gap-3 border-b border-[#e8e6df] pb-5">
                        <div className="flex h-10 w-10 items-center justify-center bg-[#f0dfd4] text-[#d96b3b]">
                            <SlidersHorizontal size={20} />
                        </div>
                        <div>
                            <h2 className="font-semibold text-[#242722]">Stock alert defaults</h2>
                            <p className="text-xs text-[#85877f]">
                                Applied whenever a product does not specify its own low stock threshold.
                            </p>
                        </div>
                    </div>

                    {notice && (
                        <div className="mb-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                            {notice}
                        </div>
                    )}

                    {error && (
                        <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                            Default Low Stock Threshold
                        </label>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            required
                            value={threshold}
                            onChange={e => setThreshold(e.target.value)}
                            className="w-full rounded-lg border border-[#deddd5] bg-[#fffefa] px-4 py-3 text-sm outline-none transition focus:border-[#d96b3b]"
                        />
                        <p className="mt-2 text-xs text-[#92938b]">
                            Products with quantity on hand less than or equal to this value appear under Low Stock.
                        </p>

                        <button
                            disabled={saving}
                            className="mt-6 flex items-center gap-2 bg-[#d96b3b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#bd572e] disabled:opacity-60"
                        >
                            {saving ? 'Saving...' : 'Save threshold'}
                            <ArrowUpRight size={16} />
                        </button>
                    </form>
                </section>
            )}
        </div>
    )
}
