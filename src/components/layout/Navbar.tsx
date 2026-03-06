import Link from "next/link"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { Video, Coins, LogOut, Sparkles, User, CreditCard } from "lucide-react"

export default async function Navbar() {
  const session = await getServerSession(authOptions)

  return (
    <nav className="border-b border-gray-200 bg-white/90 backdrop-blur-sm sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-gray-900 hover:text-indigo-600 transition-colors">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm">
              <Video className="h-4 w-4 text-white" />
            </div>
            <span>Vydio</span>
          </Link>

          {/* Nav links */}
          <div className="flex items-center gap-1">
            {session ? (
              <>
                {/* Credit badge */}
                <Link
                  href="/pricing"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-full text-sm font-semibold transition-colors mr-2"
                >
                  <Coins className="h-3.5 w-3.5" />
                  <span>{session.user.credits}</span>
                </Link>

                <Link
                  href="/app"
                  className="flex items-center gap-1.5 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors"
                >
                  <Sparkles className="h-4 w-4" />
                  <span className="hidden sm:inline">Generate</span>
                </Link>

                <Link
                  href="/pricing"
                  className="flex items-center gap-1.5 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors"
                >
                  <CreditCard className="h-4 w-4" />
                  <span className="hidden sm:inline">Buy Credits</span>
                </Link>

                <Link
                  href="/account"
                  className="flex items-center gap-1.5 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">Account</span>
                </Link>

                <Link
                  href="/api/auth/signout"
                  className="flex items-center gap-1.5 px-3 py-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors ml-1"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/pricing"
                  className="px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg text-sm font-medium transition-colors"
                >
                  Pricing
                </Link>
                <Link
                  href="/api/auth/signin"
                  className="ml-2 flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
