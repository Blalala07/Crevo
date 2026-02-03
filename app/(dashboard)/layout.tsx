import { Sidebar } from '@/components/dashboard/Sidebar'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans antialiased">
            <Sidebar />
            <main className="flex-1 overflow-y-auto bg-zinc-950 p-8">
                <div className="mx-auto max-w-7xl">
                    {children}
                </div>
            </main>
        </div>
    )
}
