import type { PlanDay, ProgramPhase, TrainingPlan } from '../../domain/types'
import { templates } from './history'

/** The usual week: the three lifting templates and the Saturday run. */
const days: PlanDay[] = [
  ...Object.entries(templates).map(([weekday, { name, minutes, lifts }]): PlanDay => ({
    weekday: Number(weekday), name, minutes, kind: 'strength', exerciseIds: lifts.map(([id]) => id),
  })),
  { weekday: 6, name: 'Easy run', minutes: 30, kind: 'outdoor', exerciseIds: ['running'] },
]

const phases: ProgramPhase[] = [
  { name: 'Base', from: 1, to: 6, about: 'Settle into the three lifting days and the Saturday run.' },
  { name: 'Build', from: 7, to: 14, about: 'The same days, adding weight or reps when every target set is hit.' },
  { name: 'Review', from: 15, to: 16, about: 'Look back at the goals and agree what comes next.' },
]

export const trainingPlan: TrainingPlan = { days, phases }
