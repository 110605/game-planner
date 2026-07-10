import { Trophy } from 'lucide-react'
import { Button } from '../ui/Button'

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-bg/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-ink">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Trophy size={16} strokeWidth={2.5} />
          </span>
          Game Planner
        </a>

        <div className="hidden items-center gap-8 text-sm text-ink-dim md:flex">
          <a href="#features" className="transition-colors hover:text-ink">Features</a>
          <a href="#sports" className="transition-colors hover:text-ink">Sports</a>
          <a href="#how-it-works" className="transition-colors hover:text-ink">How it works</a>
        </div>

        <Button size="md">Create Tournament</Button>
      </nav>
    </header>
  )
}
