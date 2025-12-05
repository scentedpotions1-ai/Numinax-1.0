import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Rocket, Apple, Dumbbell, Pill, Wind, TrendingUp, Zap } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { StarField } from '@/components/StarField';

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="relative z-10 container mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <Badge 
            variant="outline" 
            className="px-4 py-2 text-sm border-[#22d3ee]/30 bg-[#22d3ee]/5 text-[#22d3ee] hover:bg-[#22d3ee]/10 transition-colors"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Constitutional Medicine, Reimagined
          </Badge>

          <h1 className="font-['Playfair_Display'] text-[clamp(3rem,10vw,7rem)] font-bold tracking-tight leading-none bg-gradient-to-r from-[#FCD34D] to-[#D4AF37] bg-clip-text text-transparent">
            NUMINAX
          </h1>

          <p className="text-3xl md:text-4xl font-light text-foreground/90 tracking-wide mt-6">
            Your natal chart is your true genome
          </p>

          <p className="text-lg md:text-xl text-foreground/70 max-w-3xl mx-auto leading-relaxed mt-4">
            Numinax decodes the fixed elemental blueprint you were born with — then delivers the exact foods, movement, supplements, meditations, and daily rituals that amplify your vitality and extend your healthy lifespan.
          </p>

          <div className="flex items-center justify-center gap-4 pt-4">
            {user ? (
              <>
                <Button 
                  variant="ghost" 
                  size="lg"
                  className="border border-[#22d3ee]/30 hover:bg-[#22d3ee]/10 text-[#22d3ee]"
                  asChild
                >
                  <Link href="/calculator">
                    <Rocket className="mr-2 h-5 w-5" />
                    Go to Calculator
                  </Link>
                </Button>
                <Button 
                  size="lg"
                  className="bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90"
                  asChild
                >
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
              </>
            ) : (
              <>
                <Button 
                  size="lg"
                  className="bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90"
                  asChild
                >
                  <Link href="/signup">
                    <Rocket className="mr-2 h-5 w-5" />
                    Discover My Constitution
                  </Link>
                </Button>
                <Button 
                  variant="ghost" 
                  size="lg"
                  className="border border-[#22d3ee]/30 hover:bg-[#22d3ee]/10 text-[#22d3ee]"
                  asChild
                >
                  <Link href="/pricing">View Pricing</Link>
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Pain → Promise Section */}
        <div className="max-w-5xl mx-auto mt-32 space-y-12">
          <div className="text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-['Playfair_Display'] font-bold text-foreground">
              Most people are following "universal" health advice that is quietly destroying them.
            </h2>
            <div className="max-w-3xl mx-auto space-y-4 text-lg text-foreground/70">
              <p>Kale smoothies that inflame one constitution.</p>
              <p>HIIT workouts that exhaust another.</p>
              <p>Meditations that agitate instead of calm.</p>
            </div>
            <p className="text-xl text-foreground/80 max-w-3xl mx-auto leading-relaxed pt-4">
              One-size-fits-all science is leaving millions in chronic pain, fatigue, and early disease — not because the advice is wrong, but because it's wrong for <span className="text-[#FCD34D] font-semibold">them</span>.
            </p>
          </div>

          <div className="bg-card/40 backdrop-blur-md border border-[#22d3ee]/20 rounded-2xl p-8 md:p-12">
            <h3 className="text-2xl md:text-3xl font-bold text-center mb-6 bg-gradient-to-r from-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent">
              Numinax ends the guesswork.
            </h3>
            <p className="text-lg text-foreground/80 text-center max-w-3xl mx-auto leading-relaxed">
              We translate your exact birth moment into a precise constitutional genotype — fire-dominant, water-heavy, air-deficient, earth-excess — and show you, with clinical clarity, what truly nourishes or harms <span className="text-[#FCD34D] font-semibold">your</span> body, mind, and emotions.
            </p>
          </div>
        </div>

        {/* Key Gains Section */}
        <div className="max-w-6xl mx-auto mt-32">
          <h2 className="text-3xl md:text-4xl font-['Playfair_Display'] font-bold text-center mb-12 text-foreground">
            Your Constitution. Your Protocol.
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Apple,
                title: 'Eat foods that feel like rocket fuel',
                description: 'Not someone else\'s "superfood" that poisons your system',
                color: 'text-green-400'
              },
              {
                icon: Dumbbell,
                title: 'Train for resilient longevity',
                description: 'Not burnout from exercises wrong for your constitution',
                color: 'text-orange-400'
              },
              {
                icon: Pill,
                title: 'Choose supplements that work for you',
                description: 'Switch genes on (or off) based on your genotype',
                color: 'text-purple-400'
              },
              {
                icon: Wind,
                title: 'Practice breathwork that calms',
                description: 'Dissolve your specific emotional patterns naturally',
                color: 'text-cyan-400'
              },
              {
                icon: TrendingUp,
                title: 'Make decisions from self-knowledge',
                description: 'Not from trends that ignore your biology',
                color: 'text-yellow-400'
              },
              {
                icon: Zap,
                title: 'Live your longest, most vibrant life',
                description: 'Aligned with the constitution you were born with',
                color: 'text-pink-400'
              }
            ].map((benefit, idx) => (
              <Card key={idx} className="bg-card/40 backdrop-blur-md border-[#22d3ee]/20 hover:border-[#22d3ee]/50 transition-all duration-300 hover:scale-105">
                <CardContent className="p-6 space-y-3">
                  <benefit.icon className={`h-10 w-10 ${benefit.color}`} />
                  <h3 className="text-lg font-semibold text-foreground">{benefit.title}</h3>
                  <p className="text-sm text-foreground/70">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Closing Promise Section */}
        <div className="max-w-4xl mx-auto mt-32 text-center space-y-8 pb-16">
          <h2 className="text-3xl md:text-4xl font-['Playfair_Display'] font-bold text-foreground">
            No more suffering in silence from "healthy" choices that were never meant for you.
          </h2>
          <p className="text-xl text-foreground/80 leading-relaxed">
            Numinax is the operating system for the longest, most vibrant life your stars wrote into your biology.
          </p>
          <div className="bg-gradient-to-r from-[#FCD34D]/10 via-[#9F7AEA]/10 to-[#22d3ee]/10 border border-[#FCD34D]/30 rounded-2xl p-8 space-y-6">
            <p className="text-lg font-semibold text-[#FCD34D]">
              Join the founders' list — the first 500 constitutions will be mapped free.
            </p>
            <Button 
              size="lg"
              className="bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90 h-14 px-8 text-lg"
              asChild
            >
              <Link href="/pricing">
                Secure Your Founder Spot →
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
