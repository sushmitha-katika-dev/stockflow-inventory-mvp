
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowUpRight, Boxes } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            await login(email, password)
            navigate('/dashboard')
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to sign in. Check your details.')
        } finally {
            setLoading(false)
        }
    }

    const field =
        'w-full border-b border-[#dcd9cf] bg-transparent py-3 text-sm outline-none transition focus:border-[#d96b3b]'

    return (
        <main className="min-h-screen bg-[#f5f4ef] md:grid md:grid-cols-2">
            <section className="flex min-h-screen flex-col justify-between bg-[#252923] p-8 text-white md:p-12">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d96b3b] font-black">S.</div>
                    <span className="text-xl font-bold tracking-tight">stockflow</span>
                </div>

                <div className="my-16 max-w-lg">
                    <p className="mb-6 text-xs font-semibold uppercase tracking-[3px] text-[#e58a5c]">
                        INVENTORY, IN CONTROL
                    </p>
                    <h1 className="text-5xl font-semibold leading-[1.12] tracking-[-2px] md:text-6xl">
                        Know what you have.
                        <br />
                        <span className="font-normal text-[#a8ada1]">Plan what comes next.</span>
                    </h1>
                    <p className="mt-7 max-w-sm text-sm leading-7 text-[#b8bbb2]">
                        A clear view of your products, stock levels and inventory value.
                        Everything your business needs to stay organized.
                    </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/15 pt-5 text-xs text-[#92988d]">
                    <span>StockFlow Inventory</span>
                    <span>01 / WORKSPACE</span>
                </div>
            </section>

            <section className="flex min-h-screen items-center justify-center px-6 py-12 md:px-14">
                <div className="w-full max-w-md">
                    <div className="mb-10">
                        <div className="mb-7 flex h-12 w-12 items-center justify-center bg-[#f0dfd4] text-[#d96b3b]">
                            <Boxes size={23} />
                        </div>
                        <p className="mb-3 text-[10px] font-bold uppercase tracking-[2px] text-[#d96b3b]">
                            YOUR WORKSPACE AWAITS
                        </p>
                        <h2 className="text-3xl font-semibold tracking-tight">Welcome back.</h2>
                        <p className="mt-2 text-sm text-[#85877f]">Sign in to continue to your inventory.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {error && (
                            <p className="mb-5 border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
                        )}

                        <div className="mb-7">
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Email address</label>
                            <input
                                className={field}
                                type="email"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="you@example.com"
                            />
                        </div>

                        <div className="mb-9">
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Password</label>
                            <input
                                className={field}
                                type="password"
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="Enter your password"
                            />
                        </div>

                        <button
                            disabled={loading}
                            className="flex w-full items-center justify-between bg-[#d96b3b] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#bd572e] disabled:opacity-60"
                        >
                            {loading ? 'Signing in...' : 'Sign in to StockFlow'}
                            <ArrowUpRight size={18} />
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-[#85877f]">
                        New to StockFlow?{' '}
                        <Link to="/register" className="font-semibold text-[#d96b3b] hover:underline">
                            Create an account
                        </Link>
                    </p>
                </div>
            </section>
        </main>
    )
}
