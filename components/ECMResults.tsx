import { useState, useEffect } from 'react';
import { BaziResult } from '../lib/core/bazi';
import { analyzeWithECMLookup, ECMAnalysisResult } from '../lib/ecmLookupAdapter';

interface ECMResultsProps {
  baziResult: BaziResult;
}

export function ECMResults({ baziResult }: Readonly<ECMResultsProps>) {
  const [ecmResult, setEcmResult] = useState<ECMAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      // Pure Lookup Table Analysis - NO calculations
      const result = analyzeWithECMLookup(baziResult);
      setEcmResult(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
      setEcmResult(null);
    }
  }, [baziResult]);

  if (!ecmResult) {
    if (error) {
      return (
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#fee', border: '1px solid #c33', borderRadius: '4px' }}>
          <h3 style={{ marginTop: 0, color: '#c33' }}>ECM Lookup Analysis Error</h3>
          <p>{error}</p>
        </div>
      );
    }
    return <div style={{ marginTop: '2rem' }}>Loading ECM analysis...</div>;
  }

  return (
    <div className='mt-8 p-6 bg-card/40 backdrop-blur-md border-2 border-[#22d3ee]/30 rounded-xl'>
      {/* DEBUG PANEL */}
      <div className='mb-6 p-4 bg-yellow-900/20 border-2 border-yellow-500/50 rounded-lg'>
        <h3 className='text-sm font-bold text-yellow-400 mb-2'>🔬 DEBUG INFO</h3>
        <div className='text-xs text-yellow-200 space-y-1 font-mono'>
          <div>Day Pillar: {ecmResult.dayStemChar}{ecmResult.dayBranchChar} ({ecmResult.dayStemChar.codePointAt(0)}, {ecmResult.dayBranchChar.codePointAt(0)})</div>
          <div>Stem Element: {ecmResult.dayStemElement}</div>
          <div>Branch Element: {ecmResult.dayBranchElement}</div>
          <div>ECM Type Result: <span className='text-yellow-400 font-bold'>{ecmResult.ecmType}</span></div>
          <div>Expected mapping: Check if this Day Pillar → ECM Type is correct in CSV</div>
        </div>
      </div>
      
      <h2 className='text-3xl font-bold text-center mb-8 bg-gradient-to-r from-[#22d3ee] to-[#9F7AEA] bg-clip-text text-transparent'>
        Eight Constitution Medicine — Pure Lookup Table
      </h2>
      
      {/* Constitution Type */}
      <div className='mb-6 p-6 bg-gradient-to-br from-[#22d3ee]/10 to-[#9F7AEA]/10 backdrop-blur-sm rounded-xl border-2 border-[#22d3ee]/50'>
        <h3 className='text-sm uppercase tracking-wide text-[#22d3ee] mb-3 font-semibold'>
          Constitution Type
        </h3>
        <div className='text-4xl font-bold text-[#FCD34D] mb-4'>
          {ecmResult.ecmType}
        </div>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm'>
          <div>
            <div className='text-muted-foreground mb-1'>Dominant Element:</div>
            <div className='font-semibold text-foreground capitalize'>{ecmResult.dominantElement}</div>
          </div>
          <div>
            <div className='text-muted-foreground mb-1'>Dominance Mode:</div>
            <div className='font-semibold text-foreground break-words'>{ecmResult.dominanceMode}</div>
          </div>
          <div>
            <div className='text-muted-foreground mb-1'>Base Polarity:</div>
            <div className='font-semibold text-foreground break-words'>{ecmResult.basePolarity}</div>
          </div>
          <div>
            <div className='text-muted-foreground mb-1'>Final Polarity:</div>
            <div className='font-semibold text-foreground break-words'>{ecmResult.finalPolarity}</div>
          </div>
        </div>
      </div>

      {/* Day Pillar Analysis */}
      <div className='mb-6 p-6 bg-gradient-to-br from-[#22d3ee]/10 to-[#9F7AEA]/10 backdrop-blur-sm rounded-xl border-2 border-[#22d3ee]/50'>
        <h3 className='text-lg font-semibold text-[#22d3ee] mb-4'>
          Day Pillar Constitutional Pattern
        </h3>
        
        {/* Day Pillar Info */}
        <div className='grid grid-cols-2 gap-4 mb-4'>
          <div className='p-4 bg-card/30 rounded-lg border border-[#22d3ee]/30'>
            <div className='text-xs text-muted-foreground mb-2'>Day Stem</div>
            <div className='text-4xl font-bold text-center mb-2'>{ecmResult.dayStemChar}</div>
            <div className='text-sm text-center text-foreground'>{ecmResult.dayStemElement}</div>
          </div>
          <div className='p-4 bg-card/30 rounded-lg border border-[#22d3ee]/30'>
            <div className='text-xs text-muted-foreground mb-2'>Day Branch</div>
            <div className='text-4xl font-bold text-center mb-2'>{ecmResult.dayBranchChar}</div>
            <div className='text-sm text-center text-foreground'>{ecmResult.dayBranchElement}</div>
          </div>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm'>
          <div>
            <div className='text-muted-foreground mb-1'>Main Hidden Stem:</div>
            <div className='font-semibold text-foreground'>{ecmResult.mainHiddenStem}</div>
          </div>
          <div>
            <div className='text-muted-foreground mb-1'>Hidden Element:</div>
            <div className='font-semibold text-foreground capitalize'>{ecmResult.mainHiddenElement}</div>
          </div>
        </div>
        
        <div className='text-xs text-muted-foreground mt-4 space-y-1 p-4 bg-card/20 rounded-lg'>
          <p><strong className='text-foreground'>⭐ Pure Lookup Table — NO Calculations</strong></p>
          <p>• Day Pillar (Day Stem + Day Branch) uniquely determines ECM Type</p>
          <p>• All classical logic pre-baked: Dominant element, Mother-rooting, Fire splitting, Polarity from hidden Qi</p>
          <p>• Hidden-stem aware, Polarity-correct, Fire-correct, Dominant-element correct</p>
          <p>• Covers all 120 possible Day Pillar combinations (10 stems × 12 branches)</p>
          <p>• Zero computation required — instant, deterministic, reproducible</p>
        </div>
      </div>



      {/* Chart Visualization */}
      <div className='mb-6'>
        <h3 className='text-lg font-semibold text-[#22d3ee] mb-4'>
          Four Pillars Chart
        </h3>
        <div className='grid grid-cols-2 sm:grid-cols-4 gap-3'>
          {(['hour', 'day', 'month', 'year'] as const).map((pillarKey) => {
            const pillar = pillarKey.charAt(0).toUpperCase() + pillarKey.slice(1);
            const stemData = baziResult.chart[pillarKey].stem;
            const branchData = baziResult.chart[pillarKey].branch;
            
            return (
              <div key={pillar} className='border border-[#22d3ee]/30 rounded-lg p-3 sm:p-4 bg-card/30 backdrop-blur-sm'>
                <div className='font-bold text-center mb-2 sm:mb-3 text-[#22d3ee] text-xs sm:text-sm'>
                  {pillar}
                </div>
                <div className='text-center text-2xl sm:text-3xl mb-1'>
                  {stemData.chinese}
                </div>
                <div className='text-center text-xs text-muted-foreground mb-2 sm:mb-3'>
                  {stemData.element}
                </div>
                <div className='text-center text-2xl sm:text-3xl mb-1'>
                  {branchData.chinese}
                </div>
                <div className='text-center text-xs text-muted-foreground'>
                  {branchData.element}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Personal Info Summary */}
      <div className='p-4 sm:p-6 bg-gradient-to-br from-[#9F7AEA]/10 to-[#22d3ee]/10 backdrop-blur-sm rounded-lg border border-[#9F7AEA]/30'>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm'>
          <div>
            <div className='text-muted-foreground mb-1'>Name:</div>
            <div className='font-semibold text-foreground'>{baziResult.personalInfo.name}</div>
          </div>
          <div>
            <div className='text-muted-foreground mb-1'>Birth Date:</div>
            <div className='font-semibold text-foreground'>{baziResult.personalInfo.dateOfBirth}</div>
          </div>
          <div>
            <div className='text-muted-foreground mb-1'>Birth Time:</div>
            <div className='font-semibold text-foreground break-words'>{baziResult.personalInfo.timeOfBirth} (Solar: {baziResult.personalInfo.solarTime})</div>
          </div>
          <div>
            <div className='text-muted-foreground mb-1'>Location:</div>
            <div className='font-semibold text-foreground break-words'>{baziResult.personalInfo.locationDisplayName}</div>
          </div>
          <div className='sm:col-span-2'>
            <div className='text-muted-foreground mb-1'>Timezone:</div>
            <div className='font-semibold text-foreground'>{baziResult.personalInfo.timezone} {baziResult.personalInfo.isDST ? '(DST)' : ''}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
