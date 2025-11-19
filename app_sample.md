import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sparkle, Rocket, SquaresFour, Calculator, ShoppingCart, User } from "@phosphor-icons/react"
import { StarField } from "@/components/StarField"

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0E1A] via-[#1E2133] to-[#0B0E1A] text-foreground overflow-hidden">
      <StarField />

      <nav className="relative z-20 container mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkle size={32} weight="fill" className="text-[#22d3ee]" />
          </div>

          <div className="flex items-center gap-8">
            <button className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
              Pricing
            </button>
            <button className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
              Marketplace
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 text-sm text-foreground/80 hover:text-foreground transition-colors">
              <SquaresFour size={20} />
              <span>Dashboard</span>
            </button>
            <button className="flex items-center gap-2 text-sm text-foreground/80 hover:text-foreground transition-colors">
              <Calculator size={20} />
              <span>Calculator</span>
            </button>
            <button className="relative text-foreground/80 hover:text-foreground transition-colors">
              <ShoppingCart size={22} />
              <span className="absolute -top-1 -right-1 bg-[#22d3ee] text-[#0B0E1A] text-xs w-4 h-4 rounded-full flex items-center justify-center font-medium">
                2
              </span>
            </button>
            <button className="flex items-center gap-2 text-sm">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <User size={18} weight="fill" className="text-foreground/60" />
              </div>
              <div className="text-left">
                <div className="text-xs font-medium">Cesar Alejandro Medina</div>
                <div className="text-xs text-muted-foreground">Free</div>
              </div>
            </button>
          </div>
        </div>
      </nav>

      <main className="relative z-10 container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <Badge 
            variant="outline" 
            className="px-4 py-2 text-sm border-[#22d3ee]/30 bg-[#22d3ee]/5 text-[#22d3ee] hover:bg-[#22d3ee]/10 transition-colors"
          >
            <Sparkle size={16} weight="fill" className="mr-2" />
            Discover Your Cosmic Blueprint
          </Badge>

          <h1 className="font-['Playfair_Display'] text-[clamp(3rem,10vw,7rem)] font-bold tracking-tight leading-none bg-gradient-to-r from-[#FCD34D] via-[#9F7AEA] to-[#22d3ee] bg-clip-text text-transparent">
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
            <Button 
              variant="ghost" 
              size="lg"
              className="border border-[#22d3ee]/30 hover:bg-[#22d3ee]/10 text-[#22d3ee]"
            >
              <Rocket size={20} className="mr-2" />
              Go to Calculator
            </Button>
            <Button 
              size="lg"
              className="bg-[#FCD34D] text-[#0B0E1A] hover:bg-[#FCD34D]/90"
            >
              Dashboard
            </Button>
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
      </main>
    </div>
  )
}

export default App