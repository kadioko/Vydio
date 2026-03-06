import Link from "next/link"
import { Video, Sparkles, Zap, Shield, ArrowRight, CheckCircle } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        {/* Background gradient orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-32 h-96 w-96 rounded-full bg-indigo-100 opacity-60 blur-3xl" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-purple-100 opacity-60 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-24 pb-28 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-100 px-4 py-1.5 text-sm font-medium text-indigo-700 mb-8">
            <Sparkles className="h-3.5 w-3.5" />
            Powered by Google Veo 2.0
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 tracking-tight mb-6 leading-tight">
            Turn words into{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500">
              cinematic videos
            </span>
          </h1>

          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Describe your vision and watch it come to life. Generate high-quality AI videos
            from 4 to 60 seconds — no subscription, no limits, just credits when you need them.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/app"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 transition-all"
            >
              Start Generating <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-base font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-200 hover:bg-gray-50 transition-colors"
            >
              See Pricing
            </Link>
          </div>

          {/* Trust strip */}
          <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-gray-400">
            {[
              "No monthly subscription",
              "Credits never expire",
              "Instant generation start",
              "Automatic credit refunds on failure",
            ].map((item) => (
              <div key={item} className="flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Video preview mockup */}
      <section className="bg-gray-950 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="rounded-2xl bg-gray-900 border border-gray-800 aspect-video flex items-center justify-center shadow-2xl">
            <div className="flex flex-col items-center gap-4 text-gray-600">
              <div className="w-16 h-16 rounded-2xl bg-gray-800 border border-gray-700 flex items-center justify-center">
                <Video className="h-8 w-8 text-gray-600" />
              </div>
              <p className="text-gray-500 text-sm">Your generated videos will look stunning here</p>
            </div>
          </div>
          <p className="mt-4 text-gray-500 text-sm">
            Example prompt:{" "}
            <span className="text-gray-400 italic">
              &quot;A cinematic drone shot of a misty mountain forest at sunrise&quot;
            </span>
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-base font-semibold text-indigo-600 mb-3">Why Vydio</h2>
            <p className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Everything you need to create
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: "State-of-the-art AI",
                description:
                  "Powered by Google's Veo 2.0 model, delivering unprecedented visual quality, physical accuracy, and precise prompt adherence.",
              },
              {
                icon: Zap,
                title: "Pay As You Go",
                description:
                  "No monthly commitments. Buy credits when you need them — they never expire. Generate videos from 4 to 60 seconds.",
              },
              {
                icon: Shield,
                title: "Secure & Private",
                description:
                  "Your generations are private to your account. We use secure Google authentication, robust payment processing, and automatic credit refunds on failure.",
              },
            ].map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex flex-col bg-gray-50 rounded-2xl p-8 border border-gray-100">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 leading-relaxed text-sm flex-grow">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-24 border-t border-gray-100">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-14">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { step: "1", title: "Sign in", desc: "Create a free account using your Google account in seconds." },
              { step: "2", title: "Buy credits", desc: "Choose a credit pack that suits your needs. Credits never expire." },
              { step: "3", title: "Generate", desc: "Write your prompt, choose duration, and let Veo do the rest." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xl font-bold mb-4 shadow-md shadow-indigo-200">
                  {step}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-8 py-4 text-base font-semibold text-white shadow-md hover:bg-indigo-700 transition-colors"
            >
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-gray-400 font-medium text-sm">
            <Video className="h-4 w-4" />
            <span>Vydio &copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-6 text-sm text-gray-400">
            <Link href="/terms" className="hover:text-gray-700 transition-colors">Terms</Link>
            <Link href="/privacy" className="hover:text-gray-700 transition-colors">Privacy</Link>
            <Link href="/pricing" className="hover:text-gray-700 transition-colors">Pricing</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
