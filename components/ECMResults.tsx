import { useState, useEffect } from 'react';
import { BaziResult } from '../lib/core/bazi';
import { transformBaziToECM } from '../lib/baziToEcm';
import { determineECMType, ECMTypeResult } from '../lib/ecmType';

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
    return <div style={{ marginTop: '2rem' }}>Loading ECM analysis...</div>;
  }

  if (ecmResult.error || !ecmResult.success) {
    return (
      <div style={{ marginTop: '2rem', padding: '1rem', background: '#fee', border: '1px solid #c33', borderRadius: '4px' }}>
        <h3 style={{ marginTop: 0, color: '#c33' }}>ECM Analysis Error</h3>
        <p>{ecmResult.error || 'Analysis failed'}</p>
      </div>
    );
  }

  const ELEMENT_ORDER = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

  return (
    <div className='mt-8 p-6 bg-card/40 backdrop-blur-md border-2 border-[#22d3ee]/30 rounded-xl'>
      <h2 className='text-3xl font-bold text-center mb-8 bg-gradient-to-r from-[#22d3ee] to-[#9F7AEA] bg-clip-text text-transparent'>
        Eight Constitution Medicine Analysis
      </h2>
      
      {/* Constitution Type */}
      <div className='mb-6 p-6 bg-gradient-to-br from-[#22d3ee]/10 to-[#9F7AEA]/10 backdrop-blur-sm rounded-xl border-2 border-[#22d3ee]/50'>
        <h3 className='text-sm uppercase tracking-wide text-[#22d3ee] mb-3 font-semibold'>
          Constitution Type
        </h3>
        <div className='text-4xl font-bold text-[#FCD34D] mb-4'>
          {ecmResult.type}
        </div>
        <div className='grid grid-cols-2 gap-4 text-sm'>
          <div>
            <span className='text-muted-foreground'>Base Element:</span>
            <span className='ml-2 font-semibold text-foreground'>{ecmResult.baseElement}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Polarity:</span>
            <span className='ml-2 font-semibold text-foreground'>{ecmResult.polarity}</span>
          </div>
        </div>
      </div>

      {/* Root Strength Analysis */}
      {ecmResult.analysis && (
        <div className='mb-6'>
          <h3 className='text-lg font-semibold text-[#22d3ee] mb-4'>
            Element Root Strength
          </h3>
          <div className='overflow-x-auto rounded-lg border border-[#22d3ee]/30'>
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gradient-to-r from-[#22d3ee]/20 to-[#9F7AEA]/20 border-b border-[#22d3ee]/30'>
                  <th className='px-4 py-3 text-left font-semibold text-[#22d3ee]'>Element</th>
                  <th className='px-4 py-3 text-center font-semibold text-[#22d3ee]'>Root Strength</th>
                  <th className='px-4 py-3 text-center font-semibold text-[#22d3ee]'>Status</th>
                </tr>
              </thead>
              <tbody>
                {ELEMENT_ORDER.map((element, idx) => {
                  const strength = ecmResult.analysis!.roots[element] || 0;
                  const isBase = element === ecmResult.baseElement;
                  return (
                    <tr key={element} className={`border-b border-[#22d3ee]/10 ${
                      isBase ? 'bg-[#22d3ee]/20 font-bold' : idx % 2 === 0 ? 'bg-card/20' : 'bg-card/40'
                    }`}>
                      <td className='px-4 py-3'>
                        {element} {isBase && '⭐'}
                      </td>
                      <td className='px-4 py-3 text-center font-mono'>
                        {strength.toFixed(1)}
                      </td>
                      <td className='px-4 py-3 text-center'>
                        <span className={isBase ? 'text-[#FCD34D]' : ecmResult.analysis?.candidates.includes(element) ? 'text-[#22d3ee]' : 'text-muted-foreground'}>
                          {isBase ? 'Base Element' : ecmResult.analysis?.candidates.includes(element) ? 'Candidate' : 'Not Rooted'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className='text-xs text-muted-foreground mt-2'>
            Root weights: Branch = 2.0, Visible Stem = 1.0
          </p>
        </div>
      )}

      {/* Generating Cycle Stability Analysis */}
      {ecmResult.analysis && (
        <div className='mb-6'>
          <h3 className='text-lg font-semibold text-[#22d3ee] mb-4'>
            Generating Cycle Stability Analysis
          </h3>
          <div className='overflow-x-auto rounded-lg border border-[#22d3ee]/30'>
            <table className='w-full text-xs'>
              <thead>
                <tr className='bg-gradient-to-r from-[#22d3ee]/20 to-[#9F7AEA]/20 border-b border-[#22d3ee]/30'>
                  <th className='px-3 py-3 text-left font-semibold text-[#22d3ee]'>Element</th>
                  <th className='px-3 py-3 text-center font-semibold text-[#22d3ee]'>Self</th>
                  <th className='px-3 py-3 text-center font-semibold text-[#22d3ee]'>Receives</th>
                  <th className='px-3 py-3 text-center font-semibold text-[#22d3ee]'>Provides</th>
                  <th className='px-3 py-3 text-center font-semibold text-[#22d3ee]'>Child</th>
                  <th className='px-3 py-3 text-center font-semibold text-[#22d3ee]'>Bilateral?</th>
                  <th className='px-3 py-3 text-center font-semibold text-[#22d3ee]'>Imbalance</th>
                  <th className='px-3 py-3 text-center font-semibold text-[#22d3ee]'>Status</th>
                </tr>
              </thead>
              <tbody>
                {ELEMENT_ORDER.filter(e => ecmResult.analysis?.stabilityAnalysis[e]).map((element, idx) => {
                  const stability = ecmResult.analysis!.stabilityAnalysis[element];
                  const isSelected = element === ecmResult.baseElement;
                  return (
                    <tr key={element} className={`border-b border-[#22d3ee]/10 ${
                      isSelected ? 'bg-[#22d3ee]/20 font-bold' : idx % 2 === 0 ? 'bg-card/20' : 'bg-card/40'
                    }`}>
                      <td className='px-3 py-3'>
                        {element} {isSelected && '⭐'}
                      </td>
                      <td className='px-3 py-3 text-center font-mono'>
                        {stability.selfStrength.toFixed(1)}
                      </td>
                      <td className='px-3 py-3 text-center font-mono text-[#9F7AEA]'>
                        {stability.receivesFromParent.toFixed(1)}
                      </td>
                      <td className='px-3 py-3 text-center font-mono font-semibold text-[#22d3ee]'>
                        {stability.providesToChild.toFixed(1)}
                      </td>
                      <td className='px-3 py-3 text-center font-mono'>
                        {stability.childStrength.toFixed(1)}
                      </td>
                      <td className={`px-3 py-3 text-center ${
                        stability.hasBilateralSupport ? 'text-[#22d3ee]' : 'text-red-400'
                      }`}>
                        {stability.hasBilateralSupport ? 'Yes ✓' : 'No ❌'}
                      </td>
                      <td className={`px-3 py-3 text-center font-mono font-semibold ${
                        stability.imbalance === 0 ? 'text-[#22d3ee]' : 
                        stability.imbalance <= 2 ? 'text-[#FCD34D]' : 'text-red-400'
                      }`}>
                        {stability.imbalance.toFixed(1)}
                      </td>
                      <td className={`px-3 py-3 text-center font-semibold ${
                        stability.isStable ? 'text-[#22d3ee]' : 'text-muted-foreground'
                      }`}>
                        {stability.isStable ? 'STABLE ✓' : 'Unstable'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className='text-xs text-muted-foreground mt-2 space-y-1'>
            <p><strong className='text-foreground'>Flow Analysis:</strong> Receives = what element gets from parent (limited by grandparent). Provides = what element can give to child.</p>
            <p><strong className='text-foreground'>Selection:</strong> (1) Bilateral support, (2) Child NOT over-demanding, (3) Lowest imbalance = most stable</p>
          </div>
        </div>
      )}

      {/* Chart Visualization */}
      <div className='mb-6'>
        <h3 className='text-lg font-semibold text-[#22d3ee] mb-4'>
          Four Pillars Chart
        </h3>
        <div className='grid grid-cols-4 gap-3'>
          {(['hour', 'day', 'month', 'year'] as const).map((pillarKey) => {
            const pillar = pillarKey.charAt(0).toUpperCase() + pillarKey.slice(1);
            const stemData = baziResult.chart[pillarKey].stem;
            const branchData = baziResult.chart[pillarKey].branch;
            
            return (
              <div key={pillar} className='border border-[#22d3ee]/30 rounded-lg p-4 bg-card/30 backdrop-blur-sm'>
                <div className='font-bold text-center mb-3 text-[#22d3ee] text-sm'>
                  {pillar}
                </div>
                <div className='text-center text-3xl mb-1'>
                  {stemData.chinese}
                </div>
                <div className='text-center text-xs text-muted-foreground mb-3'>
                  {stemData.element}
                </div>
                <div className='text-center text-3xl mb-1'>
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
      <div className='p-6 bg-gradient-to-br from-[#9F7AEA]/10 to-[#22d3ee]/10 backdrop-blur-sm rounded-lg border border-[#9F7AEA]/30'>
        <div className='grid grid-cols-2 gap-4 text-sm'>
          <div>
            <span className='text-muted-foreground'>Name:</span>
            <span className='ml-2 font-semibold text-foreground'>{baziResult.personalInfo.name}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Birth Date:</span>
            <span className='ml-2 font-semibold text-foreground'>{baziResult.personalInfo.dateOfBirth}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Birth Time:</span>
            <span className='ml-2 font-semibold text-foreground'>{baziResult.personalInfo.timeOfBirth} (Solar: {baziResult.personalInfo.solarTime})</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Location:</span>
            <span className='ml-2 font-semibold text-foreground'>{baziResult.personalInfo.locationDisplayName}</span>
          </div>
          <div className='col-span-2'>
            <span className='text-muted-foreground'>Timezone:</span>
            <span className='ml-2 font-semibold text-foreground'>{baziResult.personalInfo.timezone} {baziResult.personalInfo.isDST ? '(DST)' : ''}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
