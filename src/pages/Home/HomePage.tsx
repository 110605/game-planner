import { Navbar } from '../../components/layout/Navbar'
import { Footer } from '../../components/layout/Footer'
import { Hero } from '../../components/sections/Hero'
import { Features } from '../../components/sections/Features'
import { Sports } from '../../components/sections/Sports'
import { HowItWorks } from '../../components/sections/HowItWorks'

export function HomePage() {
  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Sports />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  )
}
