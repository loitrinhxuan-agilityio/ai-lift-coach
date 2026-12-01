/** YYYY-MM-DD, handled in UTC. */
export type IsoDate = string

export type Equipment = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'kettlebell' | 'cardio'
export type Muscle =
  | 'chest' | 'shoulders' | 'biceps' | 'triceps' | 'forearms' | 'abs' | 'upperBack' | 'lats' | 'lowerBack'
  | 'glutes' | 'quads' | 'hamstrings' | 'calves' | 'adductors'
export type Effort = 'easy' | 'good' | 'hard' | 'allOut'
export type Feel = 'bad' | 'ok' | 'good' | 'great'

export interface Exercise {
  id: string
  name: string
  aliases: string[]
  equipment: Equipment
  main: Muscle[]
  also: Muscle[]
  notes: string[]
}

/** `weight` is per dumbbell for dumbbells and 0 for bodyweight. */
export interface Target {
  sets: number
  reps: number
  weight: number
}

export interface LiftSet {
  reps: number
  weight: number
  warmup?: boolean
  effort?: Effort
}

export interface SessionExercise {
  exerciseId: string
  target: Target
  sets: LiftSet[]
}

export interface Cardio {
  exerciseId: string
  distanceKm: number
  seconds: number
}

export interface Session {
  id: string
  date: IsoDate
  start: string
  /** null while the session is in progress. */
  end: string | null
  startedAtMs?: number
  kind: 'strength' | 'cardio' | 'outdoor'
  name: string
  exercises: SessionExercise[]
  cardio?: Cardio
  kcal: number
  effort?: Effort
  feel?: Feel
  source: string
  confirmed: boolean
}

export interface ExerciseEntry {
  date: IsoDate
  target: Target
  sets: LiftSet[]
}

export interface Recommendation {
  target: Target
  action: 'increase' | 'hold' | 'deload'
  /** How far the next target moves from the last session: kg, or reps for bodyweight. */
  change: number
  reason: string
}

export interface PlannedExercise {
  exerciseId: string
  target: Target
  reason: string
}

export interface PlannedWorkout {
  date: IsoDate
  name: string
  minutes: number
  exercises: PlannedExercise[]
}

export type DemoState = 'none' | 'before' | 'during' | 'after'

export interface DayState {
  state: DemoState
  today: IsoDate
  plan: PlannedWorkout | null
  sessionId: string | null
}

export interface Profile {
  name: string
  startDate: IsoDate
  weeklySessions: number
  weeklyMinutes: number
  agent: { name: string; lastHeard: string }
}

export interface Goal {
  id: string
  title: string
  /** What measures it: a body scan, the heaviest set of a lift, or the best time over a distance. */
  kind: 'bodyfat' | 'lift' | 'time'
  exerciseId?: string
  distanceKm?: number
  unit: string
  start: number
  target: number
  due: IsoDate
  setOn: IsoDate
  setBy: string
  why: string
}

export interface Habit {
  id: string
  title: string
  kind: 'sessions' | 'protein'
  perWeek: number
  /** For a protein habit: the amount a day needs to count. */
  grams?: number
  unit: string
}

export interface Benchmark {
  id: string
  title: string
  exerciseId: string
  measure: 'time' | 'reps'
  distanceKm?: number
}

export interface Ache {
  id: string
  area: string
  /** Oldest first. `level` runs from 0, none, to 10. */
  entries: { date: IsoDate; level: number; note: string }[]
}

export interface FoodTargets {
  focus: string
  /** Energy on an average day. */
  kcal: number
  trainingExtra: number
  restLess: number
  protein: number
  fat: number
  fibre: number
}

export interface SavedMeal {
  id: string
  name: string
  items: string[]
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export interface Meal {
  id: string
  date: IsoDate
  time: string
  name: string
  kcal: number
  protein: number
  carbs: number
  fat: number
  source: string
}

export interface Program {
  name: string
  week: number
  weeks: number
  phase: string
}

/** One day's body measurements; any of them may be missing. */
export interface BodyReading {
  date: IsoDate
  weightKg?: number
  waistCm?: number
  bodyFatPct?: number
  muscleKg?: number
  visceralFat?: number
  bmrKcal?: number
  restingHr?: number
  source: string
}

export type BodyField = Exclude<keyof BodyReading, 'date' | 'source'>

/** The state of something being loaded. */
export type Query<T> =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'ready'; data: T }

// Part 3: plan, coach, what changed and settings.

/** One day of the training week. `weekday` runs from 1, Monday, to 7. */
export interface PlanDay {
  weekday: number
  name: string
  minutes: number
  kind: 'strength' | 'outdoor'
  exerciseIds: string[]
}

/** A run of program weeks, `from` and `to` included. */
export interface ProgramPhase {
  name: string
  from: number
  to: number
  about: string
}

export interface TrainingPlan {
  days: PlanDay[]
  phases: ProgramPhase[]
}

export interface CheckIn {
  id: string
  name: string
  on: boolean
}

export type ChangeArea = 'sessions' | 'food' | 'body' | 'plan' | 'settings'

export interface Change {
  id: string
  date: IsoDate
  /** A clock time, or "just now" for what you did here. */
  time: string
  who: 'Claude' | 'You'
  area: ChangeArea
  summary: string
  details: string[]
  /** The screen that shows the record, while it exists. */
  to?: string
  /** What undoing does; null when it cannot be undone. */
  undo: string | null
  undone: boolean
}

export interface Account {
  deleted: boolean
  healthData: boolean
  healthAgreedOn: IsoDate
}

/** An agent or a script that may use the log. */
export interface Access {
  id: string
  kind: 'agent' | 'key'
  name: string
  addedOn: IsoDate
  /** The start of its key; the rest is not kept. */
  keyHint: string
  lastHeard: string | null
}

export interface Gym {
  barKg: number
  platesKg: number[]
  dumbbells: { min: number; max: number }
  kettlebellsKg: number[]
}

export interface Note {
  id: string
  area: 'training' | 'units' | 'diet' | 'other'
  text: string
  from: string
  date: IsoDate
  /** Deleted with the health data. */
  health?: boolean
}

export interface SetRef {
  sessionId: string
  exerciseIndex: number
  setIndex: number
}

/** Everything the log holds, without any key. */
export interface ExportData {
  exportedOn: IsoDate
  profile: Profile
  sessions: Session[]
  bodyReadings: BodyReading[]
  meals: Meal[]
  savedMeals: SavedMeal[]
  aches: Ache[]
  goals: Goal[]
  habits: Habit[]
  benchmarks: Benchmark[]
  program: Program
  trainingPlan: TrainingPlan
  foodTargets: FoodTargets
  gym: Gym | null
  notes: Note[]
  checkIns: CheckIn[]
  access: Access[]
  changes: Change[]
}
