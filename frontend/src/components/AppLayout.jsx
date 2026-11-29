import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard,
    Package,
    Settings,
    LogOut,
    ArrowUpRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AppLayout() {
    const { logout } = useAuth()
    const navigate = useNavigate()

    function handleLogout() {
        logout()
        navigate('/login')
    }

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 text-sm transition-all ${isActive
            ? 'bg-[#3b4038] text-white border-l-[3px] border-[#e58a5c]'
            : 'text-[#b8bbb2] hover:bg-[#333830] hover:text-white'
        }`

    return (
        <div className="min-h-screen bg-[#f5f4ef] md:flex">

            <aside className="flex w-full flex-col bg-[#252923] text-white md:fixed md:inset-y-0 md:w-[245px]">

                <div className="border-b border-white/10 px-7 py-7">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d96b3b] text-lg font-black">
                            S.
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight">stockflow</h1>
                            <p className="mt-0.5 text-[10px] uppercase tracking-[2px] text-[#999e92]">
                                Inventory workspace
                            </p>
                        </div>
                    </div>
                </div>

                <div className="px-5 pt-8">
                    <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[2px] text-[#858b7e]">
                        Workspace
                    </p>

                    <nav className="flex gap-1 md:flex-col">
                        <NavLink to="/dashboard" className={linkClass}>
                            <LayoutDashboard size={18} />
                            Overview
                        </NavLink>

                        <NavLink to="/products" className={linkClass}>
                            <Package size={18} />
                            Inventory
                        </NavLink>

                        <NavLink to="/settings" className={linkClass}>
                            <Settings size={18} />
                            Settings
                        </NavLink>
                    </nav>
                </div>

                <div className="mt-7 border-t border-white/10 px-5 pt-5 md:mt-auto md:mb-5">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm text-[#b8bbb2] hover:bg-[#333830] hover:text-white"
                    >
                        <span className="flex items-center gap-3">
                            <LogOut size={17} />
                            Sign out
                        </span>
                        <ArrowUpRight size={15} />
                    </button>
                </div>
            </aside>

            <main className="min-w-0 flex-1 px-5 py-7 md:ml-[245px] md:px-10 md:py-9 xl:px-14">
                <div className="mx-auto max-w-[1400px]">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}