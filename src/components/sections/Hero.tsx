import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../ui/Button'

export function Hero() {
  const navigate = useNavigate()

  return (
    <section className="relative overflow-hidden px-6 pt-24 pb-20 sm:pt-32 sm:pb-28">
      {/* soft ambient glow, kept subtle per the "minimal/premium" brief */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-accent/20 blur-[120px]"
      />

      <div className="relative mx-auto max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs text-ink-dim"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          No login. No setup. Just play.
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-6xl"
        >
          Organize sports.
          <br />
          Not confusion.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="mx-auto mt-5 max-w-xl text-balance text-lg text-ink-dim"
        >
          Create tournaments in seconds and never ask "who's playing next?" again.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.18 }}
          className="mt-9 flex items-center justify-center gap-3"
        >
          <Button size="lg" icon={<ArrowRight size={18} />} onClick={() => navigate('/create-tournament')}>
            Create Tournament
          </Button>
          <Button size="lg" variant="secondary">
            See how it works
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.28 }}
          className="mt-14 flex items-center justify-center gap-6 text-sm text-ink-faint"
        >
          <span>🏓 Pickleball</span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span>🏏 Cricket</span>
        </motion.div>
      </div>
    </section>
  )
}
