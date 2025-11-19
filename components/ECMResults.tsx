import { useState, useEffect } from 'react';
import { BaziResult } from '@/lib/core/bazi';
import { transformBaziToECM } from '@/lib/baziToEcm';
import { determineECMType, ECMTypeResult } from '@/lib/ecmType';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ECMResultsProps {
  baziResult: BaziResult;
}

export function ECMResults({ baziResult }: ECMResultsProps) {
  const [ecmResult, setEcmResult] = useState<ECMTypeResult | null>(null);

  useEffect(() => {
    // Step 1: Transform BaZi to ECM format
    const ecmChart = transformBaziToECM(baziResult);
    
    // Step 2: Calculate ECM type
    const result = determineECMType(ecmChart);
    
    // Step 3: Set result for display
    setEcmResult(result);
  }, [baziResult]);

  if (!ecmResult) {
    return (
      <div className="mt-8 text-center text-foreground/70">
        Loading ECM analysis...
      </div>
    );
  }

  if (ecmResult.error || !ecmResult.success) {
    return (
      <Card className="mt-8 border-red-500/30 bg-red-500/10">
        <CardHeader>
          <CardTitle className="text-red-400">ECM Analysis Error</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/80">{ecmResult.error || 'Analysis failed'}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-8 bg-card/40 backdrop-blur-md border-[#22d3ee]/30">
      <CardHeader>
        <CardTitle className="text-2xl text-foreground">
          Eight Constitution Medicine Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Constitution Type */}
        <Card className="bg-card/60 backdrop-blur-sm border-[#22d3ee]/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-foreground/80">
              Constitution Type
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-4xl font-bold text-[#22d3ee]">
              {ecmResult.type}
            </div>
            <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <span className="font-semibold text-foreground">Base Element:</span>
              <span className="text-foreground/80">{ecmResult.baseElement}</span>
              
              <span className="font-semibold text-foreground">Polarity:</span>
              <span className="text-foreground/80">{ecmResult.polarity}</span>
            </div>
          </CardContent>
        </Card>

        {/* Root Strength Analysis */}
        {ecmResult.analysis && (
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-foreground">
              Element Root Strength
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#1E2133] text-foreground">
                    <th className="p-2 text-left border border-[#22d3ee]/20">Element</th>
                    <th className="p-2 text-center border border-[#22d3ee]/20">Root Strength</th>
                    <th className="p-2 text-center border border-[#22d3ee]/20">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(ecmResult.analysis.roots)
                    .sort(([, a], [, b]) => (b as number) - (a as number))
                    .map(([element, strength], idx) => {
                      const isBase = element === ecmResult.baseElement;
                      return (
                        <tr key={element} className={isBase ? 'bg-[#22d3ee]/10 font-semibold' : idx % 2 === 0 ? 'bg-transparent' : 'bg-card/20'}>
                          <td className="p-2 border border-[#22d3ee]/10 text-foreground">
                            {element} {isBase && '⭐'}
                          </td>
                          <td className="p-2 text-center border border-[#22d3ee]/10 text-foreground/80">
                            {(strength as number).toFixed(1)}
                          </td>
                          <td className="p-2 text-center border border-[#22d3ee]/10 text-foreground/80">
                            {isBase ? 'Base Element' : ecmResult.analysis?.candidates.includes(element) ? 'Candidate' : 'Not Rooted'}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground">
              Root weights: Branch = 2.0, Visible Stem = 1.0
            </p>
          </div>
        )}

        {/* Generating Cycle Stability Analysis */}
        {ecmResult.analysis && (
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-foreground">
              Generating Cycle Stability Analysis
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#1E2133] text-foreground">
                    <th className="p-2 text-left border border-[#22d3ee]/20">Element</th>
                    <th className="p-2 text-center border border-[#22d3ee]/20">Self</th>
                    <th className="p-2 text-center border border-[#22d3ee]/20">Parent</th>
                    <th className="p-2 text-center border border-[#22d3ee]/20">Child</th>
                    <th className="p-2 text-center border border-[#22d3ee]/20">Bilateral?</th>
                    <th className="p-2 text-center border border-[#22d3ee]/20">Imbalance</th>
                    <th className="p-2 text-center border border-[#22d3ee]/20">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {ecmResult.analysis.candidates.map((element, idx) => {
                    const stability = ecmResult.analysis!.stabilityAnalysis[element];
                    const isSelected = element === ecmResult.baseElement;
                    return (
                      <tr key={element} className={isSelected ? 'bg-[#22d3ee]/10 font-semibold' : idx % 2 === 0 ? 'bg-transparent' : 'bg-card/20'}>
                        <td className="p-2 border border-[#22d3ee]/10 text-foreground">
                          {element} {isSelected && '⭐'}
                        </td>
                        <td className="p-2 text-center border border-[#22d3ee]/10 text-foreground/80">
                          {stability.selfStrength.toFixed(1)}
                        </td>
                        <td className="p-2 text-center border border-[#22d3ee]/10 text-foreground/80">
                          {stability.parentStrength.toFixed(1)}
                        </td>
                        <td className="p-2 text-center border border-[#22d3ee]/10 text-foreground/80">
                          {stability.childStrength.toFixed(1)}
                        </td>
                        <td className={`p-2 text-center border border-[#22d3ee]/10 ${stability.hasBilateralSupport ? 'text-green-400' : 'text-red-400'}`}>
                          {stability.hasBilateralSupport ? 'Yes ✓' : 'No ❌'}
                        </td>
                        <td className={`p-2 text-center border border-[#22d3ee]/10 font-bold ${stability.imbalance === 0 ? 'text-green-400' : stability.imbalance <= 2 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {stability.imbalance.toFixed(1)}
                        </td>
                        <td className={`p-2 text-center border border-[#22d3ee]/10 font-bold ${stability.isStable ? 'text-green-400' : 'text-muted-foreground'}`}>
                          {stability.isStable ? 'STABLE ✓' : 'Unstable'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground">
              <strong>Selection criteria:</strong> (1) Bilateral support (parent & child both exist), 
              (2) Lowest imbalance with child (closest to perfect balance). Imbalance = |self - child|
            </p>
          </div>
        )}

        {/* Chart Visualization */}
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-foreground">
            Four Pillars Chart
          </h3>
          <div className="grid grid-cols-4 gap-2 text-xs">
            {(['hour', 'day', 'month', 'year'] as const).map((pillarKey) => {
              const pillar = pillarKey.charAt(0).toUpperCase() + pillarKey.slice(1);
              const stemData = baziResult.chart[pillarKey].stem;
              const branchData = baziResult.chart[pillarKey].branch;
              
              return (
                <div key={pillar} className="border border-[#22d3ee]/20 rounded bg-card/30 backdrop-blur-sm p-2">
                  <div className="font-bold text-center mb-2 text-foreground">
                    {pillar}
                  </div>
                  <div className="text-center text-2xl mb-1 text-foreground">
                    {stemData.chinese}
                  </div>
                  <div className="text-center text-xs text-muted-foreground mb-2">
                    {stemData.element}
                  </div>
                  <div className="text-center text-2xl mb-1 text-foreground">
                    {branchData.chinese}
                  </div>
                  <div className="text-center text-xs text-muted-foreground">
                    {branchData.element}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Personal Info Summary */}
        <Card className="bg-card/30 backdrop-blur-sm border-[#9F7AEA]/20">
          <CardContent className="p-4 text-sm">
            <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
              <span className="font-semibold text-foreground">Name:</span>
              <span className="text-foreground/80">{baziResult.personalInfo.name}</span>
              
              <span className="font-semibold text-foreground">Birth Date:</span>
              <span className="text-foreground/80">{baziResult.personalInfo.dateOfBirth}</span>
              
              <span className="font-semibold text-foreground">Birth Time:</span>
              <span className="text-foreground/80">{baziResult.personalInfo.timeOfBirth} (Solar: {baziResult.personalInfo.solarTime})</span>
              
              <span className="font-semibold text-foreground">Location:</span>
              <span className="text-foreground/80">{baziResult.personalInfo.locationDisplayName}</span>
              
              <span className="font-semibold text-foreground">Timezone:</span>
              <span className="text-foreground/80">{baziResult.personalInfo.timezone} {baziResult.personalInfo.isDST ? '(DST)' : ''}</span>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
