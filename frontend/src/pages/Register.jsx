
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Register() {
    const { register } = useAuth()
    const navigate = useNavigate()

    const [form, setForm] = useState({
        organizationName: '',
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
    })

    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')

        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        setLoading(true)

        try {
            await register({
                organizationName: form.organizationName,
                fullName: form.fullName,
                email: form.email,
                password: form.password,
            })
            navigate('/login')
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.')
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
                    <span className="text-xl font-bold">stockflow</span>
                </div>

                <div className="my-16 max-w-lg">
                    <p className="mb-6 text-xs font-semibold uppercase tracking-[3px] text-[#e58a5c]">
                        START WITH CLARITY
                    </p>
                    <h1 className="text-5xl font-semibold leading-[1.12] tracking-[-2px] md:text-6xl">
                        Your inventory.
                        <br />
                        <span className="font-normal text-[#a8ada1]">Your way of working.</span>
                    </h1>
                    <p className="mt-7 max-w-sm text-sm leading-7 text-[#b8bbb2]">
                        Set up your workspace and bring your product information
                        together in one place.
                    </p>
                </div>

                <p className="border-t border-white/15 pt-5 text-xs text-[#92988d]">
                    StockFlow Inventory · New workspace
                </p>
            </section>

            <section className="flex min-h-screen items-center justify-center px-6 py-12 md:px-14">
                <div className="w-full max-w-md">
                    <p className="mb-3 text-[10px] font-bold uppercase tracking-[2px] text-[#d96b3b]">
                        GET STARTED
                    </p>
                    <h2 className="text-3xl font-semibold tracking-tight">Create your workspace.</h2>
                    <p className="mb-9 mt-2 text-sm text-[#85877f]">
                        A few details to get your inventory started.
                    </p>

                    <form onSubmit={handleSubmit}>
                        {error && (
                            <p className="mb-5 border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
                        )}

                        {[
                            { name: 'organizationName', label: 'Business / Organization name', placeholder: 'Your business name' },
                            { name: 'fullName', label: 'Your full name', placeholder: 'Full name' },
                            { name: 'email', label: 'Email address', placeholder: 'you@example.com', type: 'email' },
                            { name: 'password', label: 'Create password', placeholder: 'Minimum 8 characters', type: 'password' },
                            { name: 'confirmPassword', label: 'Confirm password', placeholder: 'Re-enter your password', type: 'password' },
                        ].map(item => (
                            <div key={item.name} className="mb-6">
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">
                                    {item.label}
                                </label>
                                <input
                                    className={field}
                                    name={item.name}
                                    type={item.type || 'text'}
                                    required
                                    minLength={item.type === 'password' ? 8 : undefined}
                                    value={form[item.name]}
                                    onChange={handleChange}
                                    placeholder={item.placeholder}
                                />
                            </div>
                        ))}

                        <button
                            disabled={loading}
                            className="mt-3 flex w-full items-center justify-between bg-[#d96b3b] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#bd572e] disabled:opacity-60"
                        >
                            {loading ? 'Creating workspace...' : 'Create workspace'}
                            <ArrowUpRight size={18} />
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-[#85877f]">
                        Already registered?{' '}
                        <Link to="/login" className="font-semibold text-[#d96b3b] hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>
            </section>
        </main>
    )
}
