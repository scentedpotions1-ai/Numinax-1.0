'use client'

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Heart, Activity, Apple, Wind } from 'lucide-react';
import { useTheme } from '@/providers/ThemeProvider';
import { cn } from '@/lib/utils';

export default function AboutPage() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className="min-h-screen bg-[var(--dashboard-bg)]">
      <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        {/* Header */}
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20 space-y-6">
            <Badge 
              variant="outline" 
              className={cn(
                "px-4 py-2 text-sm border transition-colors",
                isDark ? "border-[var(--dashboard-accent)]/30 bg-[var(--dashboard-accent)]/5 text-[var(--dashboard-accent)]" : "border-[var(--dashboard-accent)]/40 bg-[var(--dashboard-accent)]/10 text-[var(--dashboard-accent)]"
              )}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              About Numinax
            </Badge>
            <h1 className="font-['Playfair_Display'] text-4xl md:text-6xl font-bold text-[var(--dashboard-text-primary)] leading-tight">
              Your natal chart is your true genome
            </h1>
            <p className="text-xl md:text-2xl text-[var(--dashboard-text-secondary)] leading-relaxed max-w-4xl mx-auto">
              Numinax is the world's first platform that translates the exact positions of the planets at your birth into a fixed constitutional genotype — revealing precisely what nourishes or depletes your body, mind, emotions, and spirit.
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto space-y-24">
          {/* Section 1: The Hidden Cause of Modern Suffering */}
          <section>
            <div className="bg-[var(--dashboard-card)] border border-[var(--dashboard-card-border)] rounded-xl p-8 md:p-12">
              <h2 className="text-3xl md:text-4xl font-['Playfair_Display'] font-bold mb-10 text-[var(--dashboard-text-primary)] text-center">
                The Hidden Cause of Modern Suffering
              </h2>
              <div className="max-w-4xl mx-auto space-y-6 text-lg text-[var(--dashboard-text-secondary)] leading-relaxed">
                <p className="text-2xl text-center text-[var(--dashboard-text-primary)] font-light">You already know the feeling.</p>
                <div className="grid md:grid-cols-3 gap-6 my-10">
                  <Card className={cn("border", isDark ? "bg-red-500/10 border-red-500/30" : "bg-red-50 border-red-200")}>
                    <CardContent className="p-6 text-center">
                      <p className="text-[var(--dashboard-text-secondary)]">You eat "clean," train "hard," meditate daily —</p>
                      <p className="text-[var(--dashboard-text-primary)] font-semibold mt-2">yet something is still off.</p>
                    </CardContent>
                  </Card>
                  <Card className={cn("border", isDark ? "bg-orange-500/10 border-orange-500/30" : "bg-orange-50 border-orange-200")}>
                    <CardContent className="p-6 text-center">
                      <p className="text-[var(--dashboard-text-secondary)]">Chronic inflammation that won't resolve.</p>
                      <p className="text-[var(--dashboard-text-secondary)] mt-2">Energy crashes no amount of sleep fixes.</p>
                    </CardContent>
                  </Card>
                  <Card className={cn("border", isDark ? "bg-amber-500/10 border-amber-500/30" : "bg-amber-50 border-amber-200")}>
                    <CardContent className="p-6 text-center">
                      <p className="text-[var(--dashboard-text-secondary)]">Emotions that swing without reason.</p>
                      <p className="text-[var(--dashboard-text-secondary)] mt-2">Nothing makes sense anymore.</p>
                    </CardContent>
                  </Card>
                </div>
                <p className="text-[var(--dashboard-text-primary)] font-semibold text-2xl text-center py-6">
                  The advice is never wrong… it's just wrong for your constitution.
                </p>
                <p className="text-[var(--dashboard-text-muted)] italic text-center text-lg border-l-4 border-[var(--dashboard-accent)]/30 pl-6 py-4">
                  For millennia, master physicians in Tibet, India, and the Islamic-Greco tradition could feel these differences in the pulse — but that art is almost lost today.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: The Discovery */}
          <section>
            <div className="relative overflow-hidden rounded-3xl border border-[#FCD34D]/20 bg-gradient-to-br from-[#FCD34D]/5 via-[#9F7AEA]/5 to-[#22d3ee]/5 backdrop-blur-xl p-12 md:p-16">
              {/* Decorative gradient orbs */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FCD34D]/5 rounded-full blur-3xl"></div>
              
              <div className="relative z-10 max-w-5xl mx-auto space-y-8">
                <h2 className="text-4xl md:text-5xl font-['Playfair_Display'] font-bold text-foreground text-center mb-12">
                  A New Map of the Human Constitution
                </h2>
                <div className="space-y-6 text-lg md:text-xl text-foreground/80 leading-relaxed">
                  <p className="text-center text-xl">I spent years studying two of the most sophisticated constitutional systems on earth:</p>
                  
                  <div className="grid md:grid-cols-2 gap-8 my-10">
                    <Card className="bg-[#9F7AEA]/10 border-[#9F7AEA]/30 backdrop-blur-sm">
                      <CardContent className="p-8 text-center space-y-2">
                        <div className="text-4xl mb-4">🌟</div>
                        <p className="text-foreground font-semibold text-lg">The Ancient Systems</p>
                        <p className="text-foreground/70">Tibetan-Indian Five Elements + BaZi, Sasang</p>
                        <p className="text-[#9F7AEA] font-semibold mt-4">Looks at the heavens</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-[#22d3ee]/10 border-[#22d3ee]/30 backdrop-blur-sm">
                      <CardContent className="p-8 text-center space-y-2">
                        <div className="text-4xl mb-4">💫</div>
                        <p className="text-foreground font-semibold text-lg">The Modern Science</p>
                        <p className="text-foreground/70">Dr. Dowon Kuon's Eight Constitutions</p>
                        <p className="text-[#22d3ee] font-semibold mt-4">Reads the pulse</p>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="text-center space-y-6 py-8">
                    <p className="text-2xl text-foreground/90">
                      Both are extraordinarily accurate — yet no one had ever shown they describe the exact same reality from two different angles.
                    </p>
                    <div className="inline-block bg-[#FCD34D]/20 border-2 border-[#FCD34D]/40 rounded-2xl px-8 py-6">
                      <p className="text-[#FCD34D] font-bold text-3xl">
                        They always matched. Perfectly.
                      </p>
                    </div>
                  </div>

                  <p className="text-center text-xl pt-8">
                    After a decade of cross-mapping thousands of charts and pulses, the insight became undeniable:
                  </p>
                  
                  <div className="bg-gradient-to-r from-[#9F7AEA]/20 to-[#22d3ee]/20 border-l-4 border-[#FCD34D] rounded-lg p-8 my-8">
                    <p className="text-foreground font-bold text-2xl md:text-3xl text-center">
                      Your natal chart is the original blueprint of your constitutional genome.
                    </p>
                  </div>

                  <p className="text-center text-lg text-foreground/70">
                    Everything else — personality, emotional patterns, food tolerances, exercise response, even longevity potential — is downstream of that single stellar imprint.
                  </p>

                  <div className="bg-[#22d3ee]/10 border border-[#22d3ee]/30 rounded-2xl p-8 mt-10">
                    <p className="text-[#22d3ee] text-xl text-center mb-4">
                      Numinax is the first system in history that lets you bypass the 20-year apprenticeship of a master pulse reader.
                    </p>
                    <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-lg font-semibold">
                      <span className="text-foreground">Give us your birth data.</span>
                      <span className="text-[#FCD34D] text-2xl">→</span>
                      <span className="text-foreground">We give you the same insights — instantly, precisely, and for life.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Real Lives */}
          <section className="mb-20">
            <h2 className="text-3xl font-['Playfair_Display'] font-bold mb-8 text-center text-foreground">
              From Quiet Suffering to Daily Thriving
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  quote: "Switched from keto (which everyone swore was perfect) to a warm, spiced, moderate-carb protocol. Inflammation gone in 3 weeks. I cried.",
                  author: "M., 41",
                  icon: Apple,
                  color: "from-green-500/20 to-emerald-500/20"
                },
                {
                  quote: "I was doing intense morning HIIT thinking I was 'building resilience.' My constitution needed slow, heat-building movement. Fatigue lifted like a fog.",
                  author: "A., 35",
                  icon: Activity,
                  color: "from-orange-500/20 to-amber-500/20"
                },
                {
                  quote: "Finally understood why mindfulness meditation made me anxious — my system needed devotional, heart-centered practice instead. First peace I've felt in years.",
                  author: "L., 38",
                  icon: Heart,
                  color: "from-purple-500/20 to-pink-500/20"
                }
              ].map((testimonial, idx) => (
                <Card key={idx} className={`bg-gradient-to-br ${testimonial.color} backdrop-blur-md border-[#22d3ee]/20 hover:scale-105 transition-transform duration-300`}>
                  <CardContent className="p-6 space-y-4">
                    <testimonial.icon className="h-8 w-8 text-[#FCD34D]" />
                    <p className="text-foreground/90 italic leading-relaxed">
                      "{testimonial.quote}"
                    </p>
                    <p className="text-sm text-foreground/60 font-semibold">
                      — {testimonial.author}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <p className="text-center text-lg text-foreground/80 mt-8 italic">
              Thousands of private case notes showed the same pattern: when people align with their true constitution, the body stops fighting itself.
            </p>
          </section>

          {/* Section 4: The Platform */}
          <section className="mb-20">
            <h2 className="text-3xl font-['Playfair_Display'] font-bold mb-6 text-foreground">
              The Platform
            </h2>
            <p className="text-xl text-foreground/80 mb-8">
              Numinax is the umbrella. Everything lives here:
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  title: 'Core',
                  description: 'Your lifelong constitutional genome report + daily insights feed',
                  icon: Sparkles
                },
                {
                  title: 'Elements',
                  description: 'Food, herbs, supplements that activate your specific genes',
                  icon: Apple
                },
                {
                  title: 'Movement',
                  description: 'The exact training style that builds your longevity',
                  icon: Activity
                },
                {
                  title: 'Mind',
                  description: 'Meditations, breathwork, emotional protocols that actually work for you',
                  icon: Wind
                },
              ].map((module, idx) => (
                <Card key={idx} className="bg-card/40 backdrop-blur-md border-[#22d3ee]/20 hover:border-[#22d3ee]/50 transition-all">
                  <CardContent className="p-6 space-y-2">
                    <div className="flex items-center gap-3">
                      <module.icon className="h-6 w-6 text-[#9F7AEA]" />
                      <h3 className="text-lg font-bold text-foreground">{module.title}</h3>
                    </div>
                    <p className="text-foreground/70">{module.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <Card className="mt-6 bg-gradient-to-r from-[#FCD34D]/10 to-[#9F7AEA]/10 border-[#FCD34D]/30">
              <CardContent className="p-6">
                <p className="text-foreground/80">
                  <span className="font-bold text-[#FCD34D]">Praxis</span> — Coming 2026 — Practitioner dashboard for clinics and healers
                </p>
              </CardContent>
            </Card>
            <p className="text-center text-lg text-foreground/80 mt-6 font-semibold">
              All under one subscription. Updates forever.
            </p>
          </section>

          {/* Section 5: About the Science */}
          <section className="mb-20">
            <div className="bg-card/40 backdrop-blur-md border border-[#22d3ee]/30 rounded-2xl p-8 md:p-12">
              <h2 className="text-2xl font-['Playfair_Display'] font-bold mb-6 text-center text-foreground">
                The Science
              </h2>
              <p className="text-lg text-foreground/80 leading-relaxed">
                For over two thousand years, the world's most sophisticated medical systems have recognised that human beings are born with fixed constitutional types that determine therapeutic response. Tibetan and Ayurvedic physicians spend decades learning to feel these patterns in the pulse; Dr. Dowon Kuon's Eight-Constitution Medicine mapped them to autonomic nervous system dominance. Every system arrived at the same elemental and humoral ratios — ratios that correlate precisely with the planetary positions at the moment of birth. Numinax simply computes what master clinicians once diagnosed by touch, delivering the same insights in seconds instead of decades.
              </p>
            </div>
          </section>

          {/* Final CTA */}
          <section className="text-center space-y-8">
            <h2 className="text-3xl md:text-4xl font-['Playfair_Display'] font-bold text-foreground">
              This is not another wellness app.
            </h2>
            <p className="text-xl text-foreground/80 leading-relaxed">
              This is the operating system for the human being you were born to become.
            </p>
            <p className="text-lg text-foreground/70 italic">
              The stars wrote your code at the moment of your first breath.<br />
              Numinax finally lets you read it.
            </p>
            <Button 
              size="lg"
              className="bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90 h-14 px-8 text-lg mt-6"
              asChild
            >
              <Link href="/pricing">
                Secure your founder spot →
              </Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
