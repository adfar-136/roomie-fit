import { getServerSession } from "@/lib/get-session";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getServerSession();

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-white min-h-[calc(100vh-4rem)] relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(120,119,198,0.05),transparent_50%)] pointer-events-none" />

      <div className="relative z-10 max-w-2xl w-full text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">
          Dashboard
        </h1>
        <p className="text-zinc-400 text-lg">
          Welcome back, <span className="font-semibold text-emerald-400">{session.user.name}</span>!
        </p>
        
        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-left text-sm font-mono overflow-auto max-h-[400px]">
          <h2 className="text-zinc-500 font-bold mb-2 uppercase tracking-wider text-xs">Session Details</h2>
          <pre className="text-zinc-350">{JSON.stringify(session, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}
