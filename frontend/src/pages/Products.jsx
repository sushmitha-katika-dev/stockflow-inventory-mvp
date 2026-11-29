
import { useEffect, useMemo, useState } from 'react'
import {
    Plus, Search, Pencil, Trash2, X,
    Package, ArrowUpRight
} from 'lucide-react'
import api from '../services/api'

const emptyForm = {
    name: '',
    sku: '',
    description: '',
    quantity: 0,
    unitPrice: 0,
}

const currency = value =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(value || 0)

function stockStatus(quantity) {
    if (quantity === 0) return { label: 'Out of stock', style: 'bg-red-100 text-red-700' }
    if (quantity <= 5) return { label: 'Low stock', style: 'bg-orange-100 text-orange-700' }
    return { label: 'In stock', style: 'bg-green-100 text-green-700' }
}

export default function Products() {
    const [products, setProducts] = useState([])
    const [form, setForm] = useState(emptyForm)
    const [editingId, setEditingId] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')

    async function loadProducts() {
        try {
            const response = await api.get('/products')
            setProducts(response.data)
            setError('')
        } catch {
            setError('Unable to load products. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        let active = true

        api.get('/products')
            .then(response => {
                if (!active) return
                setProducts(response.data)
                setError('')
            })
            .catch(() => {
                if (!active) return
                setError('Unable to load products. Please try again.')
            })
            .finally(() => {
                if (active) setLoading(false)
            })

        return () => {
            active = false
        }
    }, [])

    const filteredProducts = useMemo(() => {
        const term = search.trim().toLowerCase()
        if (!term) return products

        return products.filter(product =>
            product.name.toLowerCase().includes(term) ||
            product.sku.toLowerCase().includes(term)
        )
    }, [products, search])

    function openAdd() {
        setForm(emptyForm)
        setEditingId(null)
        setError('')
        setNotice('')
        setShowForm(true)
    }

    function openEdit(product) {
        setForm({
            name: product.name,
            sku: product.sku,
            description: product.description || '',
            quantity: product.quantity,
            unitPrice: product.unitPrice,
        })
        setEditingId(product.id)
        setError('')
        setNotice('')
        setShowForm(true)
    }

    function closeForm() {
        setShowForm(false)
        setEditingId(null)
        setForm(emptyForm)
    }

    function handleChange(event) {
        const { name, value } = event.target
        setForm(previous => ({ ...previous, [name]: value }))
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setSaving(true)
        setError('')
        setNotice('')

        const payload = {
            ...form,
            quantity: Number(form.quantity),
            unitPrice: Number(form.unitPrice),
        }

        try {
            if (editingId) {
                await api.put(`/products/${editingId}`, payload)
                setNotice('Product updated successfully.')
            } else {
                await api.post('/products', payload)
                setNotice('Product added successfully.')
            }

            closeForm()
            await loadProducts()
        } catch (err) {
            setError(err.response?.data?.message || 'Could not save product.')
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(product) {
        if (!window.confirm(`Delete "${product.name}"? This action cannot be undone.`)) return

        setError('')
        setNotice('')

        try {
            await api.delete(`/products/${product.id}`)
            setNotice(`${product.name} was deleted.`)
            await loadProducts()
        } catch (err) {
            setError(err.response?.data?.message || 'Could not delete product.')
        }
    }

    const inputClass =
        'w-full rounded-lg border border-[#deddd5] bg-[#fffefa] px-4 py-3 text-sm outline-none transition focus:border-[#d96b3b]'

    return (
        <div>
            <header className="mb-9 flex flex-wrap items-end justify-between gap-5 border-b border-[#e5e2d9] pb-7">
                <div>
                    <p className="mb-3 text-[11px] font-bold uppercase tracking-[2.5px] text-[#d96b3b]">
                        YOUR BUSINESS / INVENTORY
                    </p>
                    <h1 className="text-4xl font-semibold tracking-[-1.5px] text-[#242722] md:text-5xl">
                        Your products<span className="text-[#d96b3b]">.</span>
                    </h1>
                    <p className="mt-2 text-sm text-[#85877f]">
                        Everything you stock, in one place.
                    </p>
                </div>

                <button
                    onClick={openAdd}
                    className="flex items-center gap-2 bg-[#d96b3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#bd572e]"
                >
                    <Plus size={18} /> Add product
                </button>
            </header>

            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                <div className="border border-[#e5e2d9] bg-[#fffefa] p-5">
                    <p className="text-[10px] font-bold tracking-[1.5px] text-[#85877f]">TOTAL PRODUCTS</p>
                    <p className="mt-3 text-3xl font-semibold">{products.length}</p>
                </div>
                <div className="border border-[#e5e2d9] bg-[#fffefa] p-5">
                    <p className="text-[10px] font-bold tracking-[1.5px] text-[#85877f]">LOW STOCK</p>
                    <p className="mt-3 text-3xl font-semibold text-[#d96b3b]">
                        {products.filter(p => p.quantity > 0 && p.quantity <= 5).length}
                    </p>
                </div>
                <div className="border border-[#e5e2d9] bg-[#fffefa] p-5">
                    <p className="text-[10px] font-bold tracking-[1.5px] text-[#85877f]">OUT OF STOCK</p>
                    <p className="mt-3 text-3xl font-semibold text-red-600">
                        {products.filter(p => p.quantity === 0).length}
                    </p>
                </div>
            </div>

            {notice && (
                <div className="mb-4 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                    {notice}
                </div>
            )}

            {error && (
                <div className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <section className="border border-[#e5e2d9] bg-[#fffefa]">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e8e6df] p-5">
                    <div>
                        <h2 className="font-semibold">Inventory register</h2>
                        <p className="mt-1 text-xs text-[#92938b]">
                            {filteredProducts.length} products shown
                        </p>
                    </div>

                    <div className="flex w-full items-center gap-2 border border-[#e5e2d9] px-3 py-2.5 sm:w-72">
                        <Search size={17} className="text-[#92938b]" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search name or SKU..."
                            className="w-full bg-transparent text-sm outline-none"
                        />
                    </div>
                </div>

                {loading ? (
                    <p className="p-8 text-sm text-[#85877f]">Loading inventory...</p>
                ) : filteredProducts.length === 0 ? (
                    <div className="px-6 py-16 text-center">
                        <Package size={30} className="mx-auto text-[#92938b]" />
                        <p className="mt-4 font-semibold">
                            {search ? 'No matching products' : 'Your inventory is empty'}
                        </p>
                        <p className="mt-2 text-sm text-[#92938b]">
                            {search ? 'Try another product name or SKU.' : 'Add your first product to get started.'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px] text-left text-sm">
                            <thead className="bg-[#f8f7f2] text-[10px] uppercase tracking-[1.3px] text-[#85877f]">
                                <tr>
                                    <th className="px-5 py-4">Product</th>
                                    <th className="px-5 py-4">SKU</th>
                                    <th className="px-5 py-4">Quantity</th>
                                    <th className="px-5 py-4">Unit price</th>
                                    <th className="px-5 py-4">Stock value</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eeece5]">
                                {filteredProducts.map(product => {
                                    const status = stockStatus(product.quantity)

                                    return (
                                        <tr key={product.id} className="transition hover:bg-[#faf9f5]">
                                            <td className="px-5 py-5">
                                                <p className="font-semibold text-[#292d27]">{product.name}</p>
                                                <p className="mt-1 max-w-[180px] truncate text-xs text-[#92938b]">
                                                    {product.description || 'No description'}
                                                </p>
                                            </td>
                                            <td className="px-5 py-5 font-mono text-xs text-[#77796f]">{product.sku}</td>
                                            <td className="px-5 py-5 font-semibold">{product.quantity}</td>
                                            <td className="px-5 py-5">{currency(product.unitPrice)}</td>
                                            <td className="px-5 py-5 font-medium">
                                                {currency(product.quantity * product.unitPrice)}
                                            </td>
                                            <td className="px-5 py-5">
                                                <span className={`whitespace-nowrap px-2.5 py-1.5 text-xs font-medium ${status.style}`}>
                                                    {status.label}
                                                </span>
                                            </td>
                                            <td className="px-5 py-5">
                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() => openEdit(product)}
                                                        title="Edit product"
                                                        className="text-[#77796f] hover:text-[#d96b3b]"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(product)}
                                                        title="Delete product"
                                                        className="text-[#77796f] hover:text-red-600"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#252923]/60 p-4">
                    <form
                        onSubmit={handleSubmit}
                        className="max-h-[90vh] w-full max-w-xl overflow-y-auto bg-[#f5f4ef] p-6 shadow-2xl md:p-8"
                    >
                        <div className="mb-7 flex items-start justify-between border-b border-[#e5e2d9] pb-5">
                            <div>
                                <p className="text-[10px] font-bold tracking-[2px] text-[#d96b3b]">
                                    INVENTORY / PRODUCT DETAILS
                                </p>
                                <h2 className="mt-2 text-2xl font-semibold">
                                    {editingId ? 'Update product' : 'Add a product'}
                                </h2>
                            </div>
                            <button type="button" onClick={closeForm} className="p-2 text-[#77796f] hover:text-[#d96b3b]">
                                <X size={21} />
                            </button>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Product name</label>
                                <input className={inputClass} name="name" required value={form.name} onChange={handleChange} placeholder="e.g. Wireless Keyboard" />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">SKU</label>
                                <input className={inputClass} name="sku" required value={form.sku} onChange={handleChange} placeholder="e.g. KB-001" />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Quantity</label>
                                <input className={inputClass} name="quantity" type="number" min="0" step="1" required value={form.quantity} onChange={handleChange} />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Unit price (₹)</label>
                                <input className={inputClass} name="unitPrice" type="number" min="0" step="0.01" required value={form.unitPrice} onChange={handleChange} />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Description (optional)</label>
                                <textarea
                                    className={`${inputClass} min-h-24 resize-y`}
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="A short description of the product..."
                                />
                            </div>
                        </div>

                        <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-[#e5e2d9] pt-5">
                            <button type="button" onClick={closeForm} className="border border-[#deddd5] px-5 py-3 text-sm font-medium hover:bg-white">
                                Cancel
                            </button>
                            <button disabled={saving} className="flex items-center gap-2 bg-[#d96b3b] px-6 py-3 text-sm font-semibold text-white hover:bg-[#bd572e] disabled:opacity-60">
                                {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create product'}
                                <ArrowUpRight size={16} />
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    )
}
