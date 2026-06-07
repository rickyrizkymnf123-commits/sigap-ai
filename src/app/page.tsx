import React from "react"
import Navbar from "@/components/layout/Navbar"
import Hero from "@/components/landing/Hero"
import SocialProof from "@/components/landing/SocialProof"
import DemoVideo from "@/components/landing/DemoVideo"
import ProblemAware from "@/components/landing/ProblemAware"
import ProblemAgitate from "@/components/landing/ProblemAgitate"
import Solution from "@/components/landing/Solution"
import Features from "@/components/landing/Features"
import HowItWorks from "@/components/landing/HowItWorks"
import DemoDashboard from "@/components/landing/DemoDashboard"
import Testimonials from "@/components/landing/Testimonials"
import Pricing from "@/components/landing/Pricing"
import FAQ from "@/components/landing/FAQ"
import CTAFinal from "@/components/landing/CTAFinal"
import Footer from "@/components/landing/Footer"

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <SocialProof />
        <DemoVideo />
        <ProblemAware />
        <ProblemAgitate />
        <Solution />
        <Features />
        <HowItWorks />
        <DemoDashboard />
        <Testimonials />
        <Pricing />
        <FAQ />
        <CTAFinal />
      </main>
      <Footer />
    </div>
  )
}
