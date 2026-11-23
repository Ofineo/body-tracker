'use client'
import { useCheckIns } from '@/hooks/useCheckIns'
import { useTrainingSessions } from '@/hooks/useTraining'
import { useProfile } from '@/hooks/useProfile'
import { computeProgressStatus } from '@/lib/calc/progressStatus'
import { format } from 'date-fns'
import QuickLog from '@/components/forms/QuickLog'
import DueTodayList from '@/components/shared/DueTodayList'
import SummaryCards from '@/components/dashboard/SummaryCards'
import RecoveryCard from '@/components/dashboard/RecoveryCard'
import StatusCard from '@/components/dashboard/StatusCard'
import GoalSection from '@/components/dashboard/GoalSection'
import MuscleFocusPanel from '@/components/dashboard/MuscleFocusPanel'
import DashboardCharts from '@/components/dashboard/DashboardCharts'
export default function HomePage() {
  const checkIns = useCheckIns(), sessions = useTrainingSessions(), profile = useProfile()
  const today = format(new Date(), 'yyyy-MM-dd')
  return (
    <div className="space-y-4">
      <QuickLog />
      <DueTodayList />
      <SummaryCards checkIns={checkIns} />
      <div className="grid sm:grid-cols-2 gap-4">
        <StatusCard result={computeProgressStatus(checkIns, sessions, today)} />
        <RecoveryCard checkIns={checkIns} />
      </div>
      <GoalSection checkIns={checkIns} profile={profile} />
      <MuscleFocusPanel checkIns={checkIns} sessions={sessions} />
      <DashboardCharts checkIns={checkIns} sessions={sessions} />
    </div>
  )
}
