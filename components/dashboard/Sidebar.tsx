'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, PenSquare, ShoppingBag, BarChart3, Settings, LogOut, Package, Layers } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const sidebarItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Posts', href: '/dashboard/posts', icon: PenSquare },
    { name: 'Products', href: '/dashboard/products', icon: ShoppingBag },
    { name: 'Magic AI', href: '/dashboard/tools/hooks', icon: PenSquare }, // Changed Icon for distinction, reusing PenSquare or Sparkles if available
    { name: 'Carousel Content', href: '/dashboard/tools/carousel', icon: Layers }, // New
    { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function Sidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const supabase = createClient()

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.refresh()
        router.push('/login')
    }

    return (
        <div className="flex h-full w-64 flex-col border-r border-zinc-800 bg-zinc-950 text-zinc-100">
            <div className="flex h-16 items-center px-6">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-indigo-500 flex items-center justify-center">
                        <Package className="h-5 w-5 text-white" />
                    </div>
                    <span className="text-xl font-bold tracking-tight">Crevo</span>
                </div>
            </div>
            <nav className="flex-1 space-y-1 px-3 py-4">
                {sidebarItems.map((item) => {
                    const isActive = pathname === item.href
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                'group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-zinc-800 text-white'
                                    : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-white'
                            )}
                        >
                            <item.icon
                                className={cn(
                                    'mr-3 h-5 w-5 flex-shrink-0',
                                    isActive ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-300'
                                )}
                            />
                            {item.name}
                        </Link>
                    )
                })}
            </nav>
            <div className="border-t border-zinc-800 p-4">
                <button
                    onClick={handleSignOut}
                    className="flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-zinc-400 hover:bg-zinc-800/50 hover:text-white transition-colors"
                >
                    <LogOut className="mr-3 h-5 w-5 text-zinc-500 group-hover:text-zinc-300" />
                    Sign Out
                </button>
            </div>
        </div>
    )
}
