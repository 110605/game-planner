import { motion } from 'framer-motion'

const STEPS = [
  { n: '01', title: 'Create Tournament', desc: 'Pick a sport, no account needed.' },
  { n: '02', title: 'Add Teams', desc: 'Type in names — as few or as many as you need.' },
  { n: '03', title: 'Play Matches', desc: 'Tap in winners, the next matchup builds itself.' },
  { n: '04', title: 'Champion', desc: 'Standings and finals resolve automatically.' },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20">
      <div className="mx-auto mb-14 max-w-xl text-center">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          How it works
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <motion.div
            key={step.n}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="relative"
          >
            <span className="font-display text-sm font-semibold text-accent">{step.n}</span>
            <h3 className="mt-3 mb-1.5 font-medium text-ink">{step.title}</h3>
            <p className="text-sm leading-relaxed text-ink-dim">{step.desc}</p>
            {i < STEPS.length - 1 && (
              <span className="absolute right-[-16px] top-2 hidden h-px w-6 bg-border lg:block" />
            )}
          </motion.div>
        ))}
      </div>
    </section>
  )
}
