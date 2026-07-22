import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-white font-sans selection:bg-primary selection:text-primary-foreground relative overflow-hidden">
      {/* Background radial gradient overlay for a premium look */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(120,119,198,0.1),transparent_50%)] pointer-events-none" />

      {/* Floating subtle blurred accent circles */}
      <div className="absolute -top-40 -left-45 w-96 h-96 bg-primary/20 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-[128px] pointer-events-none" />

      <main className="relative z-10 flex flex-col items-center max-w-2xl px-6 text-center">
        {/* Sleek brand badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/50 backdrop-blur-md text-xs font-medium text-zinc-400 mb-8 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Scaffolding Ready
        </div>

        {/* Heading */}
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400 mb-6 drop-shadow-sm leading-none">
          RoomieFit
        </h1>

        {/* Tagline */}
        <p className="text-lg md:text-xl text-zinc-400 font-medium max-w-lg mb-10 leading-relaxed">
          Find roommates who actually match your lifestyle, sleep schedule, and habits.
        </p>

        {/* shadcn Buttons for verification */}
        <div className="flex flex-col sm:flex-row items-center gap-4 justify-center w-full">
          <Button size="lg" className="w-full sm:w-auto font-semibold px-8 py-6 rounded-xl shadow-lg hover:shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
            Get Started
          </Button>
          <Button size="lg" variant="outline" className="w-full sm:w-auto font-semibold px-8 py-6 rounded-xl border-zinc-800 hover:bg-zinc-900 hover:text-white transition-all">
            Learn More
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="absolute bottom-6 left-0 right-0 text-center text-xs text-zinc-600 pointer-events-none">
        RoomieFit &copy; {new Date().getFullYear()} — Built with Next.js, MongoDB & Better Auth
      </footer>
    </div>
  );
}
