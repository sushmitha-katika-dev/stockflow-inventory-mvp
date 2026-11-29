import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Package, Boxes, Wallet, AlertTriangle } from 'lucide-react'
import api from '../services/api'

const money = value =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(value || 0)

export default function Dashboard() {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        api.get('/dashboard')
            .then(res => setData(res.data))
            .catch(() => setError('Could not load inventory information.'))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <p className="py-10 text-sm text-[#85877f]">Preparing your workspace...</p>
    if (error) return <p className="py-10 text-sm text-red-600">{error}</p>

    const metrics = [
        { label: 'PRODUCTS CATALOGUED', value: data.totalProducts, icon: Package },
        { label: 'UNITS IN STOCK', value: data.totalUnits, icon: Boxes },
        { label: 'TOTAL STOCK VALUE', value: money(data.totalInventoryValue), icon: Wallet },
    ]

    return (
        <div>
            <header className="mb-10 flex flex-wrap items-end justify-between gap-5 border-b border-[#e5e2d9] pb-7">
                <div>
                    <p className="mb-3 text-[11px] font-bold uppercase tracking-[2.5px] text-[#d96b3b]">
                        YOUR BUSINESS / OVERVIEW
                    </p>
                    <h1 className="text-4xl font-semibold tracking-[-1.8px] text-[#242722] md:text-5xl">
                        Good inventory.
                        <br />
                        <span className="font-normal text-[#92938b]">Better decisions.</span>
                    </h1>
                </div>

                <Link
                    to="/products"
                    className="flex items-center gap-3 bg-[#252923] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#d96b3b]"
                >
                    Manage inventory <ArrowUpRight size={17} />
                </Link>
            </header>

            <section className="mb-10 grid gap-px overflow-hidden border border-[#e5e2d9] bg-[#e5e2d9] md:grid-cols-3">
                {metrics.map((metric, index) => {
                    const Icon = metric.icon

                    return (
                        <div key={metric.label} className="bg-[#fffefa] p-6 md:p-8">
                            <div className="mb-10 flex items-center justify-between">
                                <p className="text-[10px] font-bold tracking-[1.6px] text-[#85877f]">
                                    {metric.label}
                                </p>
                                <Icon size={19} className="text-[#d96b3b]" />
                            </div>

                            <p className="text-3xl font-semibold tracking-tight text-[#252923] md:text-4xl">
                                {metric.value}
                            </p>
                            <p className="mt-2 text-xs text-[#92938b]">
                                {index === 0 ? 'Registered products' :
                                    index === 1 ? 'Available quantity' : 'Current inventory valuation'}
                            </p>
                        </div>
                    )
                })}
            </section>

            <section className="grid gap-6 lg:grid-cols-[1fr_300px]">
                <div className="border border-[#e5e2d9] bg-[#fffefa]">
                    <div className="flex items-center justify-between border-b border-[#e8e6df] px-6 py-5">
                        <div>
                            <p className="text-[10px] font-bold tracking-[2px] text-[#d96b3b]">STOCK CONTROL</p>
                            <h2 className="mt-1 text-xl font-semibold">Needs attention</h2>
                        </div>
                        <span className="text-sm text-[#85877f]">
                            {data.lowStockCount} items
                        </span>
                    </div>

                    {data.lowStockProducts?.length ? (
                        <div className="divide-y divide-[#eeece5]">
                            {data.lowStockProducts.map(product => (
                                <div key={product.id} className="flex items-center justify-between gap-4 px-6 py-5">
                                    <div>
                                        <p className="font-medium text-[#292d27]">{product.name}</p>
                                        <p className="mt-1 text-xs text-[#92938b]">SKU: {product.sku}</p>
                                    </div>
                                    <span className="bg-[#f9e9df] px-3 py-2 text-sm font-semibold text-[#b9572e]">
                                        {product.quantity} left
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="px-6 py-12 text-center">
                            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#e9efe4]">
                                <Package size={20} className="text-[#54734c]" />
                            </div>
                            <p className="font-medium">All clear for now</p>
                            <p className="mt-1 text-sm text-[#92938b]">
                                No products are below the stock threshold.
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex flex-col justify-between bg-[#d96b3b] p-7 text-white">
                    <div>
                        <AlertTriangle size={24} />
                        <p className="mt-8 text-[10px] font-bold tracking-[2px] text-white/70">
                            INVENTORY HEALTH
                        </p>
                        <h2 className="mt-3 text-3xl font-semibold leading-tight">
                            Keep your stock moving.
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-white/80">
                            Monitor quantities and update product records as your business changes.
                        </p>
                    </div>

                    <Link to="/products" className="mt-8 flex items-center justify-between border-t border-white/30 pt-5 text-sm font-semibold">
                        Open inventory <ArrowUpRight size={18} />
                    </Link>
                </div>
            </section>
        </div>
    )
}