'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Loader2, Copy, Check, MessageSquare, Link as LinkIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type Product = {
    id: string
    name: string
}

type Post = {
    id: string
    content: string | null
    platform: string
    product_id: string | null
    created_at: string
    status: string
    scheduled_for?: string | null
    // joined fields
    product?: { name: string }
}

export default function PostsPage() {
    const [posts, setPosts] = useState<Post[]>([])
    const [products, setProducts] = useState<Product[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const supabase = createClient()

    // Modal State
    const [showModal, setShowModal] = useState(false)
    const [content, setContent] = useState('')
    const [selectedProductId, setSelectedProductId] = useState('')
    const [scheduledFor, setScheduledFor] = useState('')
    const [isSaving, setIsSaving] = useState(false)

    // Copy State
    const [copiedId, setCopiedId] = useState<string | null>(null)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // Fetch Posts
        const { data: postsData } = await supabase
            .from('posts')
            .select('*, products(name)')
            .order('created_at', { ascending: false })

        // Fetch Products (for the dropdown)
        const { data: productsData } = await supabase
            .from('products')
            .select('id, name')

        if (postsData) {
            // Map the joined data correctly
            const formattedPosts = postsData.map((p: any) => ({
                ...p,
                product: p.products // Supabase returns the relational data in the property name of the table
            }))
            setPosts(formattedPosts)
        }
        if (productsData) setProducts(productsData)

        setIsLoading(false)
    }

    const handleCreatePost = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSaving(true)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data, error } = await supabase.from('posts').insert({
            user_id: user.id,
            content,
            product_id: selectedProductId,
            platform: 'linkedin',
            status: scheduledFor ? 'scheduled' : 'draft',
            scheduled_for: scheduledFor || null
        }).select().single()

        if (!error && data) {
            // Optimistic update
            const newPost = {
                ...data,
                product: products.find(p => p.id === selectedProductId)
            }
            setPosts([newPost, ...posts])
            setShowModal(false)
            setContent('')
            setScheduledFor('')
            setSelectedProductId('')
        }
        setIsSaving(false)
    }

    const generateMagicLink = (productId: string, postId: string) => {
        // In production, this would be a real domain.
        // Logic: Store URL / Product ID ? crevo_post_id = UUID
        // For MVP we assume the user put a URL in the product or we make up a checkout URL
        return `https://store.com/product/${productId}?crevo_post_id=${postId}`
    }

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text)
        setCopiedId(id)
        setTimeout(() => setCopiedId(null), 2000)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">Posts</h1>
                    <p className="text-zinc-400">Create content and track revenue.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Create Post
                </button>
            </div>

            {isLoading ? (
                <div className="flex w-full items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-zinc-600" />
                </div>
            ) : posts.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
                    <h3 className="mt-2 text-sm font-semibold text-white">No posts yet</h3>
                    <p className="mt-1 text-sm text-zinc-500">Draft your first post to generate a tracking link.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {posts.map((post) => {
                        const magicLink = post.product_id ? generateMagicLink(post.product_id, post.id) : null

                        return (
                            <div key={post.id} className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition-all hover:border-zinc-700">
                                <div className="flex flex-col md:flex-row gap-6">
                                    <div className="flex-1 space-y-4">
                                        <div className="flex items-center gap-2">
                                            <span className="inline-flex items-center rounded-full bg-blue-900/30 px-2.5 py-0.5 text-xs font-medium text-blue-400">
                                                LinkedIn
                                            </span>
                                            {post.product && (
                                                <span className="inline-flex items-center rounded-full bg-emerald-900/30 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                                                    Promoting: {post.product.name}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-zinc-300 text-sm whitespace-pre-wrap font-mono bg-zinc-950/50 p-3 rounded-md border border-zinc-800/50">
                                            {post.content || "(No content)"}
                                        </p>
                                        {post.status === 'scheduled' && post.scheduled_for && (
                                            <p className="text-xs text-indigo-400 font-medium flex items-center mt-2">
                                                Scheduled for: {new Date(post.scheduled_for).toLocaleString()}
                                            </p>
                                        )}
                                    </div>

                                    {/* Tracking Section */}
                                    <div className="w-full md:w-80 shrink-0 space-y-3">
                                        <div className="rounded-lg bg-indigo-950/20 border border-indigo-500/20 p-4">
                                            <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-2 flex items-center gap-2">
                                                <LinkIcon className="h-3 w-3" />
                                                Magic Tracking Link
                                            </h4>
                                            {magicLink ? (
                                                <div className="relative">
                                                    <div className="w-full rounded bg-zinc-950 border border-indigo-500/30 px-3 py-2 text-xs font-mono text-zinc-400 truncate pr-10">
                                                        {magicLink}
                                                    </div>
                                                    <button
                                                        onClick={() => copyToClipboard(magicLink, post.id)}
                                                        className="absolute right-1 top-1 p-1 hover:bg-zinc-800 rounded transition-colors"
                                                    >
                                                        {copiedId === post.id ? (
                                                            <Check className="h-4 w-4 text-emerald-500" />
                                                        ) : (
                                                            <Copy className="h-4 w-4 text-indigo-400" />
                                                        )}
                                                    </button>
                                                </div>
                                            ) : (
                                                <p className="text-xs text-zinc-500 italic">No product selected.</p>
                                            )}
                                            <p className="text-[10px] text-zinc-500 mt-2">
                                                Paste this link in your LinkedIn post/bio to track revenue.
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 text-center text-xs">
                                            <div className="bg-zinc-950/30 rounded p-2 border border-zinc-800">
                                                <span className="block text-zinc-500">Clicks</span>
                                                <span className="block font-bold text-white text-lg">0</span>
                                            </div>
                                            <div className="bg-zinc-950/30 rounded p-2 border border-zinc-800">
                                                <span className="block text-zinc-500">Revenue</span>
                                                <span className="block font-bold text-emerald-400 text-lg">$0</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* CREATE MODAL */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-2xl rounded-xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
                        <h2 className="text-lg font-bold text-white mb-4">Draft New Post</h2>
                        <form onSubmit={handleCreatePost} className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-zinc-400 mb-1">Product to Promote</label>
                                    <select
                                        required
                                        value={selectedProductId}
                                        onChange={e => setSelectedProductId(e.target.value)}
                                        className="w-full rounded-md border-zinc-800 bg-zinc-900 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="" disabled>Select a product...</option>
                                        {products.map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                    {products.length === 0 && (
                                        <p className="text-xs text-red-400 mt-1">You need to create a product first.</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-zinc-400 mb-1">Platform</label>
                                    <select
                                        disabled
                                        className="w-full rounded-md border-zinc-800 bg-zinc-900 px-3 py-2 text-zinc-500 cursor-not-allowed"
                                    >
                                        <option>LinkedIn</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-zinc-400 mb-1">Post Content</label>
                                <textarea
                                    required
                                    value={content}
                                    onChange={e => setContent(e.target.value)}
                                    rows={8}
                                    className="w-full rounded-md border-zinc-800 bg-zinc-900 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                                    placeholder="Write your LinkedIn post here..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-zinc-400 mb-1">Schedule (Optional)</label>
                                <input
                                    type="datetime-local"
                                    value={scheduledFor}
                                    onChange={e => setScheduledFor(e.target.value)}
                                    className="w-full rounded-md border-zinc-800 bg-zinc-900 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                                />
                                <p className="text-xs text-zinc-500 mt-1">Leave blank to save as Draft.</p>
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-md px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving || products.length === 0}
                                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors disabled:opacity-50"
                                >
                                    {isSaving ? 'Saving...' : (scheduledFor ? 'Schedule Post' : 'Save Draft')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
