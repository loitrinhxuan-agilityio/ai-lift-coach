import { useQuery } from '../../data/useQuery'
import { programWeeks } from '../../domain/plan'
import type { Ache, DayState, Exercise, FoodTargets, Goal, BodyReading, Profile, Program, Session, TrainingPlan } from '../../domain/types'

export interface PlanData {
  day: DayState
  profile: Profile
  program: Program
  plan: TrainingPlan
  sessions: Session[]
  exercises: Exercise[]
  goals: Goal[]
  readings: BodyReading[]
  targets: FoodTargets
  aches: Ache[]
}

export function usePlan() {
  return useQuery<PlanData>(async (s) => {
    const [day, profile, program, plan, sessions, exercises, goals, readings, targets, aches] = await Promise.all([
      s.getDay(), s.getProfile(), s.getProgram(), s.getTrainingPlan(), s.listSessions(), s.listExercises(), s.listGoals(),
      s.listBodyReadings(), s.getFoodTargets(), s.listAches(),
    ])
    return { day, profile, program, plan, sessions, exercises, goals, readings, targets, aches }
  })
}

/** Every week of the program, from the records. */
export function weeksOf({ day, profile, program, plan, sessions }: PlanData) {
  return programWeeks({
    days: plan.days, sessions, startDate: profile.startDate, weeks: program.weeks, today: day.today, restToday: day.state === 'none',
  })
}
