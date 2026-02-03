'use client'

import { useState } from 'react'
import { generateCarousel } from '@/app/actions/ai'
import { Loader2, Layers, Download, ChevronRight, ChevronLeft } from 'lucide-react'

type Slide = {
    title: string
    content: string
}

export default function CarouselPage() {
    const [topic, setTopic] = useState('')
    const [slides, setSlides] = useState<Slide[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [currentSlide, setCurrentSlide] = useState(0)

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setSlides([])
        try {
            const results = await generateCarousel(topic)
            if (results && results.length > 0) {
                setSlides(results)
                setCurrentSlide(0)
            } else {
                alert("No slides generated. Try again.")
            }
        } catch (error) {
            console.error(error)
            alert("Failed to generate carousel.")
        }
        setIsLoading(false)
    }

    const nextSlide = () => {
        if (currentSlide < slides.length - 1) setCurrentSlide(currentSlide + 1)
    }

    const prevSlide = () => {
        if (currentSlide > 0) setCurrentSlide(currentSlide - 1)
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Layers className="h-6 w-6 text-indigo-400" />
                    Carousel Studio
                </h1>
                <p className="text-zinc-400">Turn ideas into swipeable LinkedIn carousels.</p>
            </div>

            <div className="grid md:grid-cols-[350px_1fr] gap-8">
                {/* Controls */}
                <div className="space-y-6">
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                        <form onSubmit={handleGenerate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-zinc-400 mb-1">Carousel Topic</label>
                                <textarea
                                    required
                                    value={topic}
                                    onChange={e => setTopic(e.target.value)}
                                    rows={3}
                                    className="w-full rounded-md border-zinc-800 bg-zinc-950 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g. 5 Mistakes New Managers Make..."
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Layers className="h-4 w-4 mr-2" />}
                                Generate Carousel
                            </button>
                        </form>
                    </div>

                    {slides.length > 0 && (
                        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 max-h-[400px] overflow-y-auto">
                            <h3 className="text-xs font-semibold uppercase text-zinc-500 mb-3 tracking-wider">Overview</h3>
                            <div className="space-y-2">
                                {slides.map((slide, i) => (
                                    <div
                                        key={i}
                                        onClick={() => setCurrentSlide(i)}
                                        className={`p-3 rounded-lg text-sm cursor-pointer transition-colors ${currentSlide === i ? 'bg-indigo-900/40 text-indigo-200 border border-indigo-500/30' : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700'
                                            }`}
                                    >
                                        <div className="font-medium truncate">Slide {i + 1}: {slide.title}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Preview */}
                <div className="flex flex-col items-center">
                    {slides.length > 0 ? (
                        <div className="w-full max-w-lg">
                            {/* Slide UI */}
                            <div className="aspect-[4/5] bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 rounded-xl shadow-2xl flex flex-col relative overflow-hidden text-white">
                                {/* Brand Header */}
                                <div className="p-6 pb-0 flex items-center gap-2 opacity-50">
                                    <div className="h-6 w-6 rounded bg-indigo-500"></div>
                                    <span className="text-xs font-medium">@YourName</span>
                                </div>

                                {/* Content */}
                                <div className="flex-1 p-8 flex flex-col justify-center">
                                    <h2 className="text-3xl font-bold mb-6 leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">
                                        {slides[currentSlide].title}
                                    </h2>
                                    <p className="text-lg text-zinc-300 leading-relaxed whitespace-pre-wrap">
                                        {slides[currentSlide].content}
                                    </p>
                                </div>

                                {/* Footer */}
                                <div className="p-6 pt-0 flex justify-between items-center text-xs text-zinc-600 font-mono">
                                    <span>Crevo Generated</span>
                                    <span>{currentSlide + 1} / {slides.length}</span>
                                </div>

                                {/* Watermark / Decoration */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                            </div>

                            {/* Navigation */}
                            <div className="flex items-center justify-between mt-6">
                                <button
                                    onClick={prevSlide}
                                    disabled={currentSlide === 0}
                                    className="p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white disabled:opacity-30 border border-zinc-800 hover:bg-zinc-800 transition-all"
                                >
                                    <ChevronLeft className="h-6 w-6" />
                                </button>
                                <span className="text-sm font-medium text-zinc-500">
                                    Swipe Preview
                                </span>
                                <button
                                    onClick={nextSlide}
                                    disabled={currentSlide === slides.length - 1}
                                    className="p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white disabled:opacity-30 border border-zinc-800 hover:bg-zinc-800 transition-all"
                                >
                                    <ChevronRight className="h-6 w-6" />
                                </button>
                            </div>

                            <div className="mt-8 flex justify-center">
                                <button className="flex items-center rounded-md bg-zinc-100 px-6 py-3 text-sm font-bold text-zinc-900 hover:bg-white transition-colors">
                                    <Download className="mr-2 h-4 w-4" />
                                    Download PDF (Coming Soon)
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="w-full h-[600px] border border-dashed border-zinc-800 rounded-xl flex items-center justify-center text-zinc-600 bg-zinc-900/20">
                            <div className="text-center">
                                <Layers className="h-10 w-10 mx-auto mb-3 opacity-50" />
                                <p>Enter a topic to generate slides.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
