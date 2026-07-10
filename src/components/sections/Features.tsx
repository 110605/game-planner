import { motion } from 'framer-motion'
import { CalendarClock, ListChecks, Trophy, Users } from 'lucide-react'
import { Card } from '../ui/Card'

const FEATURES = [
  {
    icon: Users,
    title: 'Add teams in seconds',
    desc: 'Type in names, hit generate. No spreadsheets, no group chat chaos.',
  },
  {
    icon: CalendarClock,
    title: 'Auto-generated schedule',
    desc: 'Round robin, knockout, or league — the matchups build themselves.',
  },
  {
    icon: ListChecks,
    title: 'Always know what\u2019s next',
    desc: 'Tap in a winner, the next match appears. Nobody stands around confused.',
  },
  {
    icon: Trophy,
    title: 'Standings to champion',
    desc: 'Live standings calculate automatically, right through to the final.',
  },
]

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-6 py-20">
      <div className="mx-auto mb-14 max-w-xl text-center">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Built for the moment everyone asks "wait, who's up?"
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: i * 0.06 }}
          >
            <Card hover className="h-full">
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <f.icon size={18} strokeWidth={2} />
              </span>
              <h3 className="mb-1.5 font-medium text-ink">{f.title}</h3>
              <p className="text-sm leading-relaxed text-ink-dim">{f.desc}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
