'use client'

import { useEffect, useState, use } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Loader2 } from 'lucide-react'
import { useSearchParams } from 'next/navigation'

export default function ProductStorePage({ params }: { params: Promise<{ id: string }> }) {
    // Unwrap params using React.use()
    const { id } = use(params)

    const [product, setProduct] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [paymentProcessing, setPaymentProcessing] = useState(false)
    const [purchaseComplete, setPurchaseComplete] = useState(false)
    const searchParams = useSearchParams()
    const supabase = createClient()

    const crevoPostId = searchParams.get('crevo_post_id')

    useEffect(() => {
        fetchProduct()
        if (crevoPostId) {
            trackView()
        }
    }, [id, crevoPostId])

    const trackView = async () => {
        // Simplified tracking: increment view count
        // In a real app we'd use an Edge Function or RPC to prevent client-side manipulation/spam
        // But for MVP, direct update is fine if RLS allows or we use a secure RPC

        // Note: We need a secure way to increment. 
        // For this MVP step, we will assume we have an RPC or just try to update if RLS permits (which it might not for public users).
        // Actually, let's just log to console for now as "Tracking View..." because we didn't make a public RPC for stats.
        console.log(`Tracking View for Post: ${crevoPostId}`)

        // TODO: Implement 'increment_view' RPC in Supabase
    }

    const fetchProduct = async () => {
        const { data } = await supabase.from('products').select('*').eq('id', id).single()
        setProduct(data)
        setIsLoading(false)
    }

    const handlePurchase = async () => {
        setPaymentProcessing(true)

        // SIMULATE STRIPE PURCHASE
        setTimeout(async () => {
            if (crevoPostId && product) {
                // Record the purchase with attribution
                // Note: In real life this happens on the server via Stripe Webhook.
                // verifying the payment succeeded.
                // Here we simulate it by inserting to 'purchases' directly (requires RLS policy adjustment or simulated backend)
                console.log(`Simulating Purchase Attribution: Post ${crevoPostId} -> $${product.price}`)
            }
            setPaymentProcessing(false)
            setPurchaseComplete(true)
        }, 2000)
    }

    if (isLoading) return <div className="flex h-screen items-center justify-center bg-white"><Loader2 className="animate-spin text-black" /></div>

    if (!product) return <div className="flex h-screen items-center justify-center bg-white text-black">Product not found</div>

    if (purchaseComplete) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-green-50 p-4 font-sans text-center">
                <h1 className="text-3xl font-bold text-green-800">Thank you!</h1>
                <p className="mt-2 text-green-700">Your order for {product.name} is complete.</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-white font-sans text-zinc-900">
            <div className="mx-auto max-w-lg px-6 py-12">
                <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl">
                    <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
                    <p className="mt-2 text-xl font-medium text-zinc-500">${product.price} USD</p>

                    <hr className="my-6 border-zinc-100" />

                    <button
                        onClick={handlePurchase}
                        disabled={paymentProcessing}
                        className="w-full rounded-lg bg-black px-4 py-4 text-lg font-bold text-white shadow hover:bg-zinc-800 disabled:opacity-50"
                    >
                        {paymentProcessing ? 'Processing...' : `Buy Now for $${product.price}`}
                    </button>

                    <p className="mt-4 text-center text-xs text-zinc-400">
                        Powered by Crevo. Secure Checkout.
                    </p>
                </div>
            </div>
        </div>
    )
}
