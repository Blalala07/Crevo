import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
// Basic dashboard structure with raw Tailwind
import { DollarSign, BarChart3, MousePointerClick, Package } from 'lucide-react'

export default async function DashboardPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return redirect('/login')
    }

    // Fetch Analytics Data
    // 1. Total Revenue
    const { data: purchases } = await supabase
        .from('purchases')
        .select('amount')
        .eq('user_id', user.id)

    const totalRevenue = purchases?.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0) || 0

    // 2. Active Posts
    const { count: activePosts } = await supabase
        .from('posts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .neq('status', 'draft')

    // 3. Clicks & Views (Aggregated)
    const { data: analytics } = await supabase
        .from('post_analytics')
        .select('views, clicks')
    // We ideally filter by posts belonging to user, but RLS handles this if set up correctly.
    // However, post_analytics is keyed by post_id. We need to join manually or rely on RLS.
    // Our RLS: "Users can view own analytics" using exists clause. So simple select is safe.

    const totalViews = analytics?.reduce((acc, curr) => acc + (curr.views || 0), 0) || 0
    const totalClicks = analytics?.reduce((acc, curr) => acc + (curr.clicks || 0), 0) || 0

    // 4. RPM Calculation (Revenue per 1000 views)
    const rpm = totalViews > 0 ? (totalRevenue / totalViews) * 1000 : 0

    const stats = [
        {
            title: 'Total Revenue',
            value: `$${totalRevenue.toFixed(2)}`,
            icon: DollarSign,
            desc: 'Lifetime earnings'
        },
        {
            title: 'Active Posts',
            value: activePosts || 0,
            icon: Package,
            desc: 'Published content'
        },
        {
            title: 'Total Views',
            value: totalViews.toLocaleString(),
            icon: BarChart3,
            desc: 'Across all posts'
        },
        {
            title: 'Avg. RPM',
            value: `$${rpm.toFixed(2)}`,
            icon: MousePointerClick,
            desc: 'Revenue per 1k views'
        },
    ]

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">Overview</h1>
                    <p className="text-zinc-400 mt-1">Welcome back, creator.</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <div key={stat.title} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-sm transition-all hover:border-zinc-700 hover:bg-zinc-900">
                        <div className="flex items-center justify-between space-y-0 pb-2">
                            <h3 className="text-sm font-medium text-zinc-400">{stat.title}</h3>
                            <stat.icon className="h-4 w-4 text-zinc-500" />
                        </div>
                        <div className="mt-2">
                            <div className="text-2xl font-bold text-white">{stat.value}</div>
                            <p className="text-xs text-zinc-500 mt-1">{stat.desc}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="cursor-not-allowed opacity-75">
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-8 shadow-sm h-96 flex flex-col items-center justify-center text-zinc-500 dashed-border">
                    <BarChart3 className="h-10 w-10 mb-4 opacity-50" />
                    <p className="font-medium">Performance Chart</p>
                    <p className="text-xs mt-1">Collect more data to unlock visualization.</p>
                </div>
            </div>
        </div>
    )
}
