'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function SyncFreeResult() {
  const supabase = useMemo(() => createClient(), [])
  const [synced, setSynced] = useState(false)

  useEffect(() => {
    const syncFreeResult = async () => {
      if (synced) return

      const freeResultStr = sessionStorage.getItem('free_ecm_result')
      if (!freeResultStr) return

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      let freeResult: any
      try {
        freeResult = JSON.parse(freeResultStr)
      } catch (error) {
        console.error('Failed to parse free result:', error)
        return
      }

      const birthData = freeResult.birthData || {}
      if (!birthData.date) return

      const { data: existingSubject } = await supabase
        .from('subjects')
        .select('id')
        .eq('owner_profile_id', user.id)
        .eq('birth_date', birthData.date)
        .maybeSingle()

      if (existingSubject?.id) {
        sessionStorage.removeItem('free_ecm_result')
        setSynced(true)
        return
      }

      const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'

      const { data: subject, error: subjectError } = await supabase
        .from('subjects')
        .insert({
          owner_profile_id: user.id,
          created_by: user.id,
          full_name: fullName,
          birth_date: birthData.date,
          birth_time: birthData.timeUnknown ? null : (birthData.time || null),
          birth_place: birthData.location || 'Unknown',
          is_active: true,
        })
        .select()
        .single()

      if (subjectError || !subject) {
        console.error('Failed to sync free subject:', subjectError)
        return
      }

      const { error: chartError } = await supabase
        .from('constitutional_charts')
        .insert({
          subject_id: subject.id,
          created_by: user.id,
          genotype_id: freeResult.ecmType || 'Unknown',
          chart_data: {
            ecm: {
              type: freeResult.ecmType || 'Unknown',
              dominantElement: freeResult.dominantElement || 'balanced',
            },
          },
          version: '1.0',
        })

      if (chartError) {
        console.error('Failed to sync free chart:', chartError)
        return
      }

      sessionStorage.removeItem('free_ecm_result')
      setSynced(true)
    }

    syncFreeResult()
  }, [supabase, synced])

  return null
}
