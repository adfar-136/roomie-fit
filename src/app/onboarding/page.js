import { getServerSession } from "@/lib/get-session";
import { redirect } from "next/navigation";

export default async function OnboardingPage() {
  const session = await getServerSession();

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-white min-h-[calc(100vh-4rem)] relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(120,119,198,0.05),transparent_50%)] pointer-events-none" />

      <div className="relative z-10 max-w-md w-full text-center space-y-6">
        <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">
          Onboarding
        </h1>
        <p className="text-zinc-400 text-lg">
          Welcome! Complete your profile to find roommates. (This onboarding wizard will be built in the next phase!)
        </p>

        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium">
          Logged in as {session.user.email}
        </div>
      </div>
    </div>
  );
}
