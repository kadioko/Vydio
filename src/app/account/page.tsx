import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Coins, Video, Clock, CheckCircle, XCircle, Loader, Download, ArrowRight } from "lucide-react"
import { CREDIT_COSTS, DurationOption } from "@/lib/config/pricing"

export default async function AccountPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect("/api/auth/signin?callbackUrl=/account")
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { credits: true, email: true, name: true, image: true }
  })

  const recentJobs = await prisma.videoJob.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20
  })

  const totalJobs = await prisma.videoJob.count({ where: { userId: session.user.id } })
  const succeededJobs = await prisma.videoJob.count({ where: { userId: session.user.id, status: "succeeded" } })

  function StatusBadge({ status }: { status: string }) {
    switch (status) {
      case "succeeded":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
            <CheckCircle className="h-3 w-3" />
            Complete
          </span>
        )
      case "failed":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
            <XCircle className="h-3 w-3" />
            Failed
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
            <Loader className="h-3 w-3 animate-spin" />
            {status === "queued" ? "Queued" : "Generating"}
          </span>
        )
    }
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Account</h1>
        <p className="text-gray-500 mt-1 text-sm">Manage your credits and view your generation history.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <Coins className="h-5 w-5 text-indigo-500" />
            <span className="text-sm font-semibold text-gray-500">Credit Balance</span>
          </div>
          <div className="text-4xl font-bold text-gray-900">{user?.credits ?? 0}</div>
          <Link
            href="/pricing"
            className="mt-3 inline-flex items-center gap-1 text-sm text-indigo-600 font-medium hover:text-indigo-800 transition-colors"
          >
            Buy more <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <Video className="h-5 w-5 text-gray-400" />
            <span className="text-sm font-semibold text-gray-500">Total Videos</span>
          </div>
          <div className="text-4xl font-bold text-gray-900">{totalJobs}</div>
          <p className="mt-3 text-sm text-gray-400">{succeededJobs} completed</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-5 w-5 text-gray-400" />
            <span className="text-sm font-semibold text-gray-500">Success Rate</span>
          </div>
          <div className="text-4xl font-bold text-gray-900">
            {totalJobs > 0 ? Math.round((succeededJobs / totalJobs) * 100) : 0}%
          </div>
          <p className="mt-3 text-sm text-gray-400">across all generations</p>
        </div>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Profile</h2>
        <div className="flex items-center gap-4">
          {user?.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="Profile" className="w-12 h-12 rounded-full border border-gray-200" />
          )}
          <div>
            <p className="font-semibold text-gray-900">{user?.name || "Not set"}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Job History */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Generation History</h2>
          {totalJobs > 20 && (
            <span className="text-xs text-gray-400">Showing last 20 of {totalJobs}</span>
          )}
        </div>

        {recentJobs.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <Video className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium text-gray-500">No videos yet</p>
            <p className="text-sm mt-1">Head to the generator to create your first video.</p>
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              Go to Generator <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {recentJobs.map((job) => {
              const creditCost = CREDIT_COSTS[job.durationSeconds as DurationOption] ?? "?"
              return (
                <li key={job.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate mb-1.5" title={job.prompt}>
                        {job.prompt}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(job.createdAt).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                        <span>{job.durationSeconds}s video</span>
                        <span>{creditCost} {creditCost === 1 ? "credit" : "credits"}</span>
                        <StatusBadge status={job.status} />
                      </div>
                      {job.status === "failed" && job.error && (
                        <p className="mt-1.5 text-xs text-red-500 truncate">{job.error}</p>
                      )}
                    </div>

                    {job.status === "succeeded" && job.videoUrl && (
                      <a
                        href={job.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" />
                        View
                      </a>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
