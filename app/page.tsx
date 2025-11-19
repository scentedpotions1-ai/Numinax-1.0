import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Rocket } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { StarField } from '@/components/StarField';

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="relative z-10 container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <Badge 
            variant="outline" 
            className="px-4 py-2 text-sm border-[#22d3ee]/30 bg-[#22d3ee]/5 text-[#22d3ee] hover:bg-[#22d3ee]/10 transition-colors"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Discover Your Cosmic Blueprint
          </Badge>

          <h1 className="font-['Playfair_Display'] text-[clamp(3rem,10vw,7rem)] font-bold tracking-tight leading-none bg-gradient-to-r from-[#FCD34D] to-[#D4AF37] bg-clip-text text-transparent">
            NUMINAX
          </h1>

          <p className="text-3xl md:text-4xl font-light text-foreground/90 tracking-wide">
            Unlocking the Mysteries of the Universe
          </p>

          <p className="text-lg text-foreground/70 max-w-2xl mx-auto leading-relaxed">
            Where Stars Become Biology. Transform your{" "}
            <span className="text-[#FCD34D] font-semibold">Eight Constitution Medicine</span>
            {" "}through precise{" "}
            <span className="text-[#9F7AEA] font-semibold">BaZi Four Pillars</span>
            {" "}analysis.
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
                  variant="ghost" 
                  size="lg"
                  className="border border-[#22d3ee]/30 hover:bg-[#22d3ee]/10 text-[#22d3ee]"
                  asChild
                >
                  <Link href="/signup">
                    <Rocket className="mr-2 h-5 w-5" />
                    Get Started
                  </Link>
                </Button>
                <Button 
                  size="lg"
                  className="bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90"
                  asChild
                >
                  <Link href="/pricing">View Pricing</Link>
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="max-w-3xl mx-auto mt-32 text-center">
          <p className="text-base text-foreground/70 leading-relaxed">
            Numinax is the parent intelligence platform that decodes your natal chart as a fixed constitutional genome, then deploys hyper-personalized epigenetic protocols across physical, mental, emotional, and spiritual health — for{" "}
            <span className="text-[#FCD34D] font-semibold">radical life extension</span>
            {" "}and{" "}
            <span className="text-[#9F7AEA] font-semibold">daily optimization</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
