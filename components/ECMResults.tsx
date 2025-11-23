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

      {/* Canon 8.2 Analysis */}
      {ecmResult.analysis && (
        <div className='mb-6 p-6 bg-gradient-to-br from-[#22d3ee]/10 to-[#9F7AEA]/10 backdrop-blur-sm rounded-xl border-2 border-[#22d3ee]/50'>
          <h3 className='text-lg font-semibold text-[#22d3ee] mb-4'>
            Canon 8.2 Analysis — {ecmResult.analysis.calculationCase === 'A' ? 'Case A: Overfeeding Parent' : ecmResult.analysis.calculationCase === 'B' ? 'Case B: Excess-Flow' : 'Case C: All Elements Equal'}
          </h3>
          
          {/* Calculation Details */}
          <div className='grid grid-cols-2 gap-4 mb-4 text-sm'>
            <div>
              <span className='text-muted-foreground'>Calculation Case:</span>
              <span className='ml-2 font-semibold text-[#FCD34D]'>{ecmResult.analysis.calculationCase}</span>
            </div>
            <div>
              <span className='text-muted-foreground'>Day Master:</span>
              <span className='ml-2 font-semibold text-foreground'>{ecmResult.analysis.dayMaster}</span>
            </div>
            {ecmResult.analysis.startChild && (
              <>
                <div>
                  <span className='text-muted-foreground'>Start Child:</span>
                  <span className='ml-2 font-semibold text-[#22d3ee]'>{ecmResult.analysis.startChild}</span>
                </div>
                <div>
                  <span className='text-muted-foreground'>Excess:</span>
                  <span className='ml-2 font-semibold text-[#FCD34D]'>{ecmResult.analysis.excess}</span>
                </div>
              </>
            )}
          </div>

          {/* Visible Counts & Boosted Counts */}
          <div className='overflow-x-auto rounded-lg border border-[#22d3ee]/30'>
            <table className='w-full text-sm'>
              <thead>
                <tr className='bg-gradient-to-r from-[#22d3ee]/20 to-[#9F7AEA]/20 border-b border-[#22d3ee]/30'>
                  <th className='px-4 py-3 text-left font-semibold text-[#22d3ee]'>Element</th>
                  <th className='px-4 py-3 text-center font-semibold text-[#22d3ee]'>Visible Count</th>
                  {ecmResult.analysis.calculationCase === 'B' && (
                    <th className='px-4 py-3 text-center font-semibold text-[#FCD34D]'>Boosted Count</th>
                  )}
                  <th className='px-4 py-3 text-center font-semibold text-[#22d3ee]'>Status</th>
                </tr>
              </thead>
              <tbody>
                {ELEMENT_ORDER.map((element, idx) => {
                  const count = ecmResult.analysis!.visibleCounts[element] || 0;
                  const boosted = ecmResult.analysis!.boosted[element] || 0;
                  const isDominant = element === ecmResult.analysis!.dominantElement;
                  return (
                    <tr key={element} className={`border-b border-[#22d3ee]/10 ${
                      isDominant ? 'bg-[#22d3ee]/20 font-bold' : idx % 2 === 0 ? 'bg-card/20' : 'bg-card/40'
                    }`}>
                      <td className='px-4 py-3'>
                        {element} {isDominant && '⭐'}
                      </td>
                      <td className='px-4 py-3 text-center font-mono text-lg'>
                        {count}
                      </td>
                      {ecmResult.analysis!.calculationCase === 'B' && (
                        <td className='px-4 py-3 text-center font-mono text-lg text-[#FCD34D]'>
                          {boosted} {boosted !== count && `(+${boosted - count})`}
                        </td>
                      )}
                      <td className='px-4 py-3 text-center'>
                        <span className={isDominant ? 'text-[#FCD34D]' : 'text-muted-foreground'}>
                          {isDominant ? 'Dominant Element' : count === 0 ? 'Zero' : 'Non-dominant'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          <div className='text-xs text-muted-foreground mt-4 space-y-1'>
            <p><strong className='text-foreground'>Canon 8.2 Algorithm:</strong></p>
            <p>• <strong>Case C:</strong> All elements equal → Day Master becomes dominant</p>
            <p>• <strong>Case B:</strong> Overdemanding child exists → Excess flows forward through generating cycle (Wood→Fire→Earth→Metal→Water)</p>
            <p>• <strong>Case A:</strong> No overdemanding child → Overfeeding parent with highest count wins</p>
            <p>• <strong>Fire Exclusion:</strong> Applied ONLY in Case B ties</p>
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
