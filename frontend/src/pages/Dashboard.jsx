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
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8e6df] px-6 py-5">
                        <div>
                            <p className="text-[10px] font-bold tracking-[2px] text-[#d96b3b]">STOCK CONTROL</p>
                            <h2 className="mt-1 text-xl font-semibold">Low stock items</h2>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-[#85877f]">
                            <span>
                                Default threshold: <strong className="text-[#242722]">{data.defaultLowStockThreshold}</strong>
                            </span>
                            <Link to="/settings" className="font-semibold text-[#d96b3b] hover:underline">
                                Edit
                            </Link>
                            <span>·</span>
                            <span className="text-sm">{data.lowStockCount} items</span>
                        </div>
                    </div>

                    {data.lowStockProducts?.length ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#f8f7f2] text-[10px] uppercase tracking-[1.3px] text-[#85877f]">
                                    <tr>
                                        <th className="px-6 py-3.5">Name</th>
                                        <th className="px-6 py-3.5">SKU</th>
                                        <th className="px-6 py-3.5">Quantity on Hand</th>
                                        <th className="px-6 py-3.5">Low Stock Threshold</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#eeece5]">
                                    {data.lowStockProducts.map(product => (
                                        <tr key={product.id} className="hover:bg-[#faf9f5]">
                                            <td className="px-6 py-4 font-medium text-[#292d27]">{product.name}</td>
                                            <td className="px-6 py-4 font-mono text-xs text-[#77796f]">{product.sku}</td>
                                            <td className="px-6 py-4">
                                                <span className="bg-[#f9e9df] px-2.5 py-1 text-xs font-semibold text-[#b9572e]">
                                                    {product.quantity}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-[#66685f]">
                                                {product.effectiveLowStockThreshold ?? data.defaultLowStockThreshold}
                                                {product.lowStockThreshold == null && (
                                                    <span className="ml-1.5 text-[#92938b]">(default)</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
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