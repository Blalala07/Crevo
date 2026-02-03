'use client'

import { useState } from 'react'
import { generateHooks, generatePost } from '@/app/actions/ai'
import { Loader2, Sparkles, Copy, ArrowRight, PenTool } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function MagicHooksPage() {
    const [topic, setTopic] = useState('')
    const [hooks, setHooks] = useState<string[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [generatedPost, setGeneratedPost] = useState('')
    const [isGeneratingPost, setIsGeneratingPost] = useState(false)
    const router = useRouter()

    const handleGenerateHooks = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setGeneratedPost('') // reset
        try {
            const results = await generateHooks(topic)
            setHooks(results)
        } catch (error) {
            console.error(error)
            alert("Failed to generate hooks.")
        }
        setIsLoading(false)
    }

    const handleSelectHook = async (hook: string) => {
        setIsGeneratingPost(true)
        try {
            const post = await generatePost(topic, hook)
            setGeneratedPost(post)
        } catch (error) {
            console.error(error)
        }
        setIsGeneratingPost(false)
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        alert("Copied!")
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-indigo-400" />
                    Magic Hook Writer
                </h1>
                <p className="text-zinc-400">Generate viral hooks and turn them into full posts.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Input Section */}
                <div className="space-y-6">
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                        <form onSubmit={handleGenerateHooks} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-zinc-400 mb-1">What is your post about?</label>
                                <textarea
                                    required
                                    value={topic}
                                    onChange={e => setTopic(e.target.value)}
                                    rows={4}
                                    className="w-full rounded-md border-zinc-800 bg-zinc-950 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g. How to use Notion for project management..."
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <PenTool className="h-4 w-4 mr-2" />}
                                Generate Hooks
                            </button>
                        </form>
                    </div>

                    {hooks.length > 0 && (
                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-zinc-400">Select a Hook to Write Post</h3>
                            {hooks.map((hook, i) => (
                                <div
                                    key={i}
                                    onClick={() => handleSelectHook(hook)}
                                    className="group cursor-pointer rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 hover:border-indigo-500/50 hover:bg-zinc-900 transition-all"
                                >
                                    <div className="flex items-start justify-between">
                                        <p className="text-zinc-200 text-sm font-medium">{hook}</p>
                                        <ArrowRight className="h-4 w-4 text-zinc-600 group-hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Output Section */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 min-h-[500px] flex flex-col">
                    <h3 className="text-sm font-medium text-zinc-400 mb-4">Post Editor</h3>
                    {isGeneratingPost ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-zinc-500">
                            <Loader2 className="h-8 w-8 animate-spin mb-2" />
                            <p className="text-sm">Writing your post...</p>
                        </div>
                    ) : generatedPost ? (
                        <div className="flex-1 space-y-4">
                            <textarea
                                value={generatedPost}
                                onChange={e => setGeneratedPost(e.target.value)}
                                className="w-full h-[400px] rounded-md border-zinc-800 bg-zinc-950 px-4 py-3 text-zinc-300 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            />
                            <div className="flex gap-3">
                                <button
                                    onClick={() => copyToClipboard(generatedPost)}
                                    className="flex-1 flex items-center justify-center rounded-md border border-zinc-700 bg-transparent px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
                                >
                                    <Copy className="h-4 w-4 mr-2" />
                                    Copy Text
                                </button>
                                <button
                                    onClick={() => router.push('/dashboard/posts')}
                                    className="flex-1 flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
                                >
                                    Save as Draft
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-zinc-600 text-sm italic">
                            Generate hooks and select one to draft a post.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
