'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Loader2, Link as LinkIcon, MoreVertical, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

type Product = {
    id: string
    name: string
    price: number
    url: string | null
}

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isCreating, setIsCreating] = useState(false)
    const supabase = createClient()
    const router = useRouter()

    // Modal state
    const [showModal, setShowModal] = useState(false)
    const [newName, setNewName] = useState('')
    const [newPrice, setNewPrice] = useState('19.99')
    const [newUrl, setNewUrl] = useState('')

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false })

        if (data) setProducts(data)
        setIsLoading(false)
    }

    const handleCreateProduct = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsCreating(true)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { error } = await supabase.from('products').insert({
            user_id: user.id,
            name: newName,
            price: parseFloat(newPrice),
            url: newUrl || null,
            currency: 'usd'
        })

        if (!error) {
            setShowModal(false)
            setNewName('')
            setNewPrice('19.99')
            setNewUrl('')
            fetchProducts()
        }
        setIsCreating(false)
    }

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure? This will break any posts linking to this product.")) return;

        await supabase.from('products').delete().eq('id', id)
        setProducts(products.filter(p => p.id !== id))
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">Products</h1>
                    <p className="text-zinc-400">Manage what you sell.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Product
                </button>
            </div>

            {isLoading ? (
                <div className="flex w-full items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-zinc-600" />
                </div>
            ) : products.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
                    <h3 className="mt-2 text-sm font-semibold text-white">No products yet</h3>
                    <p className="mt-1 text-sm text-zinc-500">Create your first product to start selling.</p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {products.map((product) => (
                        <div key={product.id} className="group relative rounded-xl border border-zinc-800 bg-zinc-900 p-6 transition-all hover:border-zinc-700">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-semibold text-white">{product.name}</h3>
                                    <p className="text-indigo-400 text-sm font-medium mt-1">${product.price}</p>
                                </div>
                                <button
                                    onClick={() => handleDelete(product.id)}
                                    className="text-zinc-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                            {product.url && (
                                <div className="mt-4 flex items-center text-xs text-zinc-500 truncate">
                                    <LinkIcon className="mr-1.5 h-3 w-3" />
                                    <span className="truncate">{product.url}</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* CREATE MODAL */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
                        <h2 className="text-lg font-bold text-white mb-4">Create New Product</h2>
                        <form onSubmit={handleCreateProduct} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-zinc-400 mb-1">Product Name</label>
                                <input
                                    type="text"
                                    required
                                    value={newName}
                                    onChange={e => setNewName(e.target.value)}
                                    className="w-full rounded-md border-zinc-800 bg-zinc-900 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g. Workflow Template"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-zinc-400 mb-1">Price ($)</label>
                                <input
                                    type="number"
                                    required
                                    step="0.01"
                                    value={newPrice}
                                    onChange={e => setNewPrice(e.target.value)}
                                    className="w-full rounded-md border-zinc-800 bg-zinc-900 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-zinc-400 mb-1">External URL (Optional)</label>
                                <input
                                    type="url"
                                    value={newUrl}
                                    onChange={e => setNewUrl(e.target.value)}
                                    className="w-full rounded-md border-zinc-800 bg-zinc-900 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="https://gumroad.com/..."
                                />
                                <p className="text-xs text-zinc-500 mt-1">If blank, we'll generate a checkout page later.</p>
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
                                    disabled={isCreating}
                                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors disabled:opacity-50"
                                >
                                    {isCreating ? 'Creating...' : 'Create Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
