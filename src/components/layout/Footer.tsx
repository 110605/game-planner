import { Trophy } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-10 text-sm text-ink-faint sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2 text-ink-dim">
          <Trophy size={14} />
          <span>Game Planner</span>
        </div>
        <p>Plan. Play. Win. — no login required.</p>
      </div>
    </footer>
  )
}
