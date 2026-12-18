import { useRpc, useTranslation } from '@getpaseo/plugin/client'
import { useToast } from '@getpaseo/plugin/client/ui'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { introRpc } from '../shared/rpc'
import { messages } from './messages'

// How long the one-time introduction stays: long enough to read two sentences.
const INTRO_MS = 12_000
// Every workspace row asks through one shared query; this keeps a second copy of the answer silent.
let introduced = false

// Once per daemon, before the first plan: a notice that says what Plan Flow does and where to open it,
// since its pill and badge show only while a plan has open work.
export const useIntro = () => {
  const { t } = useTranslation(messages)
  const toast = useToast()
  const take = useRpc(introRpc)
  const { data } = useQuery({ queryKey: ['plan-flow', 'intro'], queryFn: () => take({}), staleTime: Number.POSITIVE_INFINITY, retry: false })
  useEffect(() => {
    if (data?.show !== true || introduced) return
    introduced = true
    toast.show(t('intro'), { variant: 'info', durationMs: INTRO_MS })
  }, [data, t, toast])
}
