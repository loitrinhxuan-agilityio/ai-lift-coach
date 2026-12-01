import { Navigate, Route, Routes } from 'react-router'
import { ActivityPage } from '../features/activity/ActivityPage'
import { AchePage } from '../features/body/AchePage'
import { BodyPage } from '../features/body/BodyPage'
import { MetricPage } from '../features/body/MetricPage'
import { ScanPage, ScansPage } from '../features/body/ScansPage'
import { CoachPage } from '../features/coach/CoachPage'
import { FoodPage } from '../features/food/FoodPage'
import { TargetsPage } from '../features/food/TargetsPage'
import { UsualPage, UsualsPage } from '../features/food/UsualsPage'
import { BenchmarkPage } from '../features/goals/BenchmarkPage'
import { GoalPage } from '../features/goals/GoalPage'
import { GoalsPage } from '../features/goals/GoalsPage'
import { HabitPage } from '../features/goals/HabitPage'
import { PlanPage } from '../features/plan/PlanPage'
import { ProgramPage } from '../features/plan/ProgramPage'
import { SetupPage } from '../features/plan/SetupPage'
import { WeekPage } from '../features/plan/WeekPage'
import { ZonesPage } from '../features/plan/ZonesPage'
import { publicRoutes } from '../features/public/routes'
import { AgentsPage } from '../features/settings/AgentsPage'
import { AppearancePage } from '../features/settings/AppearancePage'
import { ConnectPage } from '../features/settings/ConnectPage'
import { DataPage } from '../features/settings/DataPage'
import { GymPage } from '../features/settings/GymPage'
import { ManualEditPage } from '../features/settings/ManualEditPage'
import { NotesPage } from '../features/settings/NotesPage'
import { PrivacyPage } from '../features/settings/PrivacyPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { SubscriptionPage } from '../features/settings/SubscriptionPage'
import { AfterPage } from '../features/today/AfterPage'
import { BeforePage } from '../features/today/BeforePage'
import { DuringPage } from '../features/today/DuringPage'
import { TodayPage } from '../features/today/TodayPage'
import { ExercisesPage } from '../features/training/ExercisesPage'
import { ProgressPage } from '../features/training/ProgressPage'
import { SessionDetailPage } from '../features/training/SessionDetailPage'
import { SessionsPage } from '../features/training/SessionsPage'
import { TrainingLayout } from '../features/training/TrainingLayout'
import { AppShell } from './AppShell'
import { NotFound } from './NotFound'

export function AppRoutes() {
  return (
    <Routes>
      {publicRoutes}
      <Route element={<AppShell />}>
        <Route path="today" element={<TodayPage />} />
        <Route path="today/before" element={<BeforePage />} />
        <Route path="today/during" element={<DuringPage />} />
        <Route path="today/after/:id" element={<AfterPage />} />
        <Route path="training" element={<Navigate to="/training/sessions" replace />} />
        {/* One header and one set of tabs, kept while these three change under them. */}
        <Route element={<TrainingLayout />}>
          <Route path="training/sessions" element={<SessionsPage />} />
          <Route path="training/progress" element={<ProgressPage />} />
          <Route path="training/exercises/:id?" element={<ExercisesPage />} />
        </Route>
        <Route path="training/sessions/:id" element={<SessionDetailPage />} />
        <Route path="food" element={<FoodPage />} />
        <Route path="food/targets" element={<TargetsPage />} />
        <Route path="food/usuals" element={<UsualsPage />} />
        <Route path="food/usuals/:id" element={<UsualPage />} />
        <Route path="body" element={<BodyPage />} />
        <Route path="body/metrics/:id" element={<MetricPage />} />
        <Route path="body/scans" element={<ScansPage />} />
        <Route path="body/scans/:id" element={<ScanPage />} />
        <Route path="body/aches/:id" element={<AchePage />} />
        <Route path="goals" element={<GoalsPage />} />
        <Route path="goals/:id" element={<GoalPage />} />
        <Route path="goals/habits/:id" element={<HabitPage />} />
        <Route path="goals/benchmarks/:id" element={<BenchmarkPage />} />
        <Route path="coach" element={<CoachPage />} />
        <Route path="plan" element={<PlanPage />} />
        <Route path="plan/program" element={<ProgramPage />} />
        <Route path="plan/setup" element={<Navigate to="/plan/setup/focus" replace />} />
        <Route path="plan/setup/:step" element={<SetupPage />} />
        <Route path="plan/week/:id" element={<WeekPage />} />
        <Route path="plan/zones" element={<ZonesPage />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="settings/appearance" element={<AppearancePage />} />
        <Route path="settings/privacy" element={<PrivacyPage />} />
        <Route path="settings/subscription" element={<SubscriptionPage />} />
        <Route path="settings/data" element={<DataPage />} />
        <Route path="settings/gym" element={<GymPage />} />
        <Route path="settings/notes" element={<NotesPage />} />
        <Route path="settings/manual-edit" element={<ManualEditPage />} />
        <Route path="settings/agents" element={<AgentsPage />} />
        <Route path="connect" element={<ConnectPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
