"use client"

import { useSession } from "next-auth/react"
import { useState, useEffect, useRef } from "react"
import { Loader2, Video as VideoIcon, Download, AlertCircle, Sparkles, Clock, Coins, RefreshCw } from "lucide-react"
import Link from "next/link"

type JobStatus = "queued" | "running" | "succeeded" | "failed"

interface Job {
  id: string
  status: JobStatus
  videoUrl: string | null
  error: string | null
  prompt: string
  durationSeconds: number
}

const DURATION_OPTIONS = [
  { value: 4, label: "4s", fullLabel: "4 seconds", cost: 1 },
  { value: 10, label: "10s", fullLabel: "10 seconds", cost: 2 },
  { value: 30, label: "30s", fullLabel: "30 seconds", cost: 5 },
  { value: 60, label: "60s", fullLabel: "60 seconds", cost: 9 },
]

const EXAMPLE_PROMPTS = [
  "A cinematic drone shot flying over a misty mountain range at sunrise",
  "A neon-lit Tokyo street in the rain, people with umbrellas walking by",
  "A majestic lion walking through golden savanna grass in slow motion",
  "Abstract colorful fluid art, swirling patterns of blue and gold",
]

export default function GeneratorApp() {
  const { data: session, update: updateSession } = useSession()
  const [prompt, setPrompt] = useState("")
  const [duration, setDuration] = useState(4)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentJob, setCurrentJob] = useState<Job | null>(null)
  const [error, setError] = useState<string | null>(null)
  const pollCountRef = useRef(0)

  useEffect(() => {
    if (!currentJob || (currentJob.status !== "queued" && currentJob.status !== "running")) return

    let timeoutId: NodeJS.Timeout
    const MAX_POLLS = 60
    const BASE_INTERVAL_MS = 3000

    const poll = async () => {
      if (pollCountRef.current >= MAX_POLLS) return

      try {
        const res = await fetch(`/api/jobs/${currentJob.id}`)
        if (res.ok) {
          const data = await res.json()
          setCurrentJob(data)

          if (data.status === "succeeded" || data.status === "failed") {
            if (data.status === "failed") {
              setError(data.error || "Generation failed. Credits have been refunded.")
            }
            // Refresh session to show updated credit balance
            updateSession()
            return
          }
        }
      } catch (err) {
        console.error("Polling error:", err)
      }

      // Exponential backoff: 3s, 4.5s, 6.75s, ... capped at 15s
      pollCountRef.current++
      const delay = Math.min(BASE_INTERVAL_MS * Math.pow(1.5, pollCountRef.current - 1), 15000)
      timeoutId = setTimeout(poll, delay)
    }

    pollCountRef.current = 0
    timeoutId = setTimeout(poll, BASE_INTERVAL_MS)

    return () => clearTimeout(timeoutId)
  }, [currentJob?.id, currentJob?.status, updateSession])

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt")
      return
    }

    const selectedDuration = DURATION_OPTIONS.find(d => d.value === duration)
    if (!selectedDuration) return

    if (!session || session.user.credits < selectedDuration.cost) {
      setError(`Insufficient credits. You need ${selectedDuration.cost} credits for this duration.`)
      return
    }

    setIsSubmitting(true)
    setError(null)
    setCurrentJob(null)

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), durationSeconds: duration }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to start generation")
      }

      setCurrentJob({
        id: data.jobId,
        status: "queued",
        videoUrl: null,
        error: null,
        prompt: prompt.trim(),
        durationSeconds: duration,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsSubmitting(false)
    }
  }

  const isGenerating = currentJob !== null && (currentJob.status === "queued" || currentJob.status === "running")
  const selectedCost = DURATION_OPTIONS.find(d => d.value === duration)?.cost ?? 1
  const hasEnoughCredits = session ? session.user.credits >= selectedCost : false

  if (!session) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <VideoIcon className="h-8 w-8 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Sign in to Generate Videos</h1>
          <p className="text-gray-500 mb-8">Create an account to start generating AI-powered videos with Google Veo.</p>
          <Link
            href="/api/auth/signin"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
          >
            <Sparkles className="h-5 w-5" />
            Sign In to Get Started
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Video Generator</h1>
          <p className="text-gray-500 mt-1 text-sm">Describe your vision and Veo will bring it to life</p>
        </div>
        <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl px-4 py-2 text-sm font-medium">
          <Coins className="h-4 w-4" />
          <span>{session.user.credits} credits</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Controls Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what you want to see..."
              className="w-full h-36 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-sm transition-shadow"
              maxLength={800}
              disabled={isSubmitting || isGenerating}
            />
            <div className="flex justify-between items-center mt-1.5">
              <span className="text-xs text-gray-400">Be descriptive for best results</span>
              <span className={`text-xs font-mono ${prompt.length > 700 ? "text-orange-500" : "text-gray-400"}`}>
                {prompt.length}/800
              </span>
            </div>

            {/* Example prompts */}
            {!prompt && (
              <div className="mt-3">
                <p className="text-xs font-medium text-gray-400 mb-2">Try an example:</p>
                <div className="flex flex-wrap gap-1.5">
                  {EXAMPLE_PROMPTS.map((example, i) => (
                    <button
                      key={i}
                      onClick={() => setPrompt(example)}
                      className="text-xs bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 text-gray-600 border border-gray-200 hover:border-indigo-200 px-2.5 py-1 rounded-lg transition-colors truncate max-w-full"
                    >
                      {example.length > 40 ? example.slice(0, 40) + "…" : example}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Duration
            </label>
            <div className="grid grid-cols-4 gap-2">
              {DURATION_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setDuration(opt.value)}
                  disabled={isSubmitting || isGenerating}
                  className={`flex flex-col items-center py-3 px-2 rounded-xl border-2 transition-all text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed ${
                    duration === opt.value
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-gray-200 hover:border-gray-300 text-gray-600"
                  }`}
                >
                  <span className="text-base font-bold">{opt.label}</span>
                  <span className="mt-0.5 text-xs opacity-70">{opt.cost}cr</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-500 text-center">
              Cost: <span className="font-semibold text-gray-700">{selectedCost} {selectedCost === 1 ? "credit" : "credits"}</span>
              {!hasEnoughCredits && (
                <span className="text-red-500 ml-1">— insufficient balance</span>
              )}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 flex items-start gap-2.5 text-sm">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p>{error}</p>
                {!hasEnoughCredits && (
                  <Link href="/pricing" className="mt-1 inline-block font-medium underline hover:no-underline">
                    Buy more credits →
                  </Link>
                )}
              </div>
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={isSubmitting || !prompt.trim() || !hasEnoughCredits || isGenerating}
            className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Starting generation...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                Generate Video
              </>
            )}
          </button>
        </div>

        {/* Preview Area */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="bg-gray-950 rounded-2xl aspect-video w-full flex flex-col items-center justify-center overflow-hidden relative shadow-lg border border-gray-800">

            {!currentJob && (
              <div className="text-gray-600 flex flex-col items-center text-center px-6">
                <div className="w-20 h-20 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center mb-4">
                  <VideoIcon className="h-9 w-9 text-gray-700" />
                </div>
                <p className="text-gray-400 font-medium">Your video will appear here</p>
                <p className="text-gray-600 text-sm mt-1">Fill in the prompt and hit Generate</p>
              </div>
            )}

            {isGenerating && (
              <div className="text-white flex flex-col items-center text-center p-8">
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-full bg-indigo-900/50 border border-indigo-700 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">
                  {currentJob.status === "queued" ? "Queued for generation" : "Generating your video"}
                </h3>
                <p className="text-gray-400 text-sm max-w-xs">
                  {currentJob.status === "queued"
                    ? "Your job is in the queue, this will start shortly."
                    : `Generating a ${currentJob.durationSeconds}s video — this typically takes a few minutes.`}
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-gray-500">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Checking for updates automatically</span>
                </div>
              </div>
            )}

            {currentJob && currentJob.status === "failed" && (
              <div className="text-white flex flex-col items-center text-center p-8">
                <div className="w-16 h-16 rounded-full bg-red-900/30 border border-red-800/50 flex items-center justify-center mb-4">
                  <AlertCircle className="h-8 w-8 text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-red-300 mb-1">Generation Failed</h3>
                <p className="text-gray-400 text-sm max-w-xs">
                  {currentJob.error || "An unknown error occurred. Your credits have been refunded."}
                </p>
                <button
                  onClick={() => { setCurrentJob(null); setError(null) }}
                  className="mt-6 flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-sm font-medium transition-colors"
                >
                  <RefreshCw className="h-4 w-4" />
                  Try Again
                </button>
              </div>
            )}

            {currentJob && currentJob.status === "succeeded" && currentJob.videoUrl && (
              <div className="w-full h-full group relative">
                <video
                  src={currentJob.videoUrl}
                  controls
                  autoPlay
                  loop
                  className="w-full h-full object-contain bg-black"
                />
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a
                    href={currentJob.videoUrl}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 bg-black/70 hover:bg-black/90 backdrop-blur-sm text-white text-xs font-medium px-3 py-2 rounded-lg transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </a>
                </div>
              </div>
            )}
          </div>

          {currentJob && currentJob.status === "succeeded" && (
            <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-5 py-3 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="h-2.5 w-2.5 rounded-full bg-green-500 shadow-sm shadow-green-300" />
                <span className="text-sm font-semibold text-gray-800">Generation complete</span>
                <span className="text-xs text-gray-500">{currentJob.durationSeconds}s video</span>
              </div>
              <button
                onClick={() => { setCurrentJob(null); setPrompt(""); setError(null) }}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="h-4 w-4" />
                Create another
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
