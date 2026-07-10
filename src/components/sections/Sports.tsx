import { motion } from 'framer-motion'
import { Card } from '../ui/Card'
import { SPORTS } from '../../shared/types'

const UPCOMING = ['Badminton', 'Football', 'Volleyball', 'Basketball']

export function Sports() {
  return (
    <section id="sports" className="mx-auto max-w-6xl px-6 py-20">
      <div className="mx-auto mb-14 max-w-xl text-center">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Two sports today. More on the way.
        </h2>
        <p className="mt-3 text-ink-dim">Every sport gets its own scheduling logic, built for how it's actually played.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SPORTS.map((sport, i) => (
          <motion.div
            key={sport.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
          >
            <Card hover className="flex items-center justify-between">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: `var(${sport.accentVar})` }}
                  />
                  <h3 className="font-display text-lg font-medium text-ink">{sport.label}</h3>
                </div>
                <p className="text-sm text-ink-dim">{sport.tagline}</p>
              </div>
              <span className="rounded-full border border-border px-3 py-1 text-xs text-ink-dim">
                Available
              </span>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {UPCOMING.map((sport) => (
          <span
            key={sport}
            className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs text-ink-faint"
          >
            {sport} — soon
          </span>
        ))}
      </div>
    </section>
  )
}
