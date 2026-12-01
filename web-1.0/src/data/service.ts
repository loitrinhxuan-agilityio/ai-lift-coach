import type {
  Ache, Benchmark, BodyField, BodyReading, DayState, DemoState, Effort, Exercise, FoodTargets, Goal, Habit, IsoDate,
  Meal, PlannedWorkout, Profile, Program, SavedMeal, Session,
} from '../domain/types'
import type { Access, Account, Change, CheckIn, ExportData, Gym, Note, SetRef, TrainingPlan } from '../domain/types'

/** Everything the screens know about data. Step 2 replaces the implementation, not this. */
export interface LiftService {
  getProfile(): Promise<Profile>
  listExercises(): Promise<Exercise[]>
  /** Newest first, including a session in progress. */
  listSessions(): Promise<Session[]>
  getSession(id: string): Promise<Session | null>
  listBodyReadings(): Promise<BodyReading[]>
  getGoal(): Promise<Goal>
  listGoals(): Promise<Goal[]>
  listHabits(): Promise<Habit[]>
  listBenchmarks(): Promise<Benchmark[]>
  listAches(): Promise<Ache[]>
  /** Oldest first. */
  listMeals(): Promise<Meal[]>
  listSavedMeals(): Promise<SavedMeal[]>
  getFoodTargets(): Promise<FoodTargets>
  /** Corrects one measurement. */
  fixReading(date: IsoDate, field: BodyField, value: number): Promise<void>
  /** Removes one measurement, or the whole day's readings. */
  deleteReading(date: IsoDate, field?: BodyField): Promise<void>
  getProgram(): Promise<Program>
  getDay(): Promise<DayState>
  getNextWorkout(): Promise<PlannedWorkout | null>
  /** Rebuilds today from the seed. */
  setDemoState(state: DemoState): Promise<void>
  startSession(): Promise<Session>
  logSet(input: { reps: number; effort?: Effort }): Promise<Session>
  /** Null means no sets were logged, so the session was discarded. */
  finishSession(): Promise<Session | null>
  confirmSession(id: string): Promise<void>
  subscribe(listener: () => void): () => void

  // Part 3: plan, coach, what changed and settings.
  getTrainingPlan(): Promise<TrainingPlan>
  listCheckIns(): Promise<CheckIn[]>
  /** Newest first. */
  listChanges(): Promise<Change[]>
  undoChange(id: string): Promise<void>
  getAccount(): Promise<Account>
  listAccess(): Promise<Access[]>
  /** The key is returned here only; it is not kept. */
  createAccess(input: { kind: Access['kind']; name: string }): Promise<{ access: Access; key: string }>
  revokeAccess(id: string): Promise<void>
  getGym(): Promise<Gym | null>
  listNotes(): Promise<Note[]>
  /** Turning it off deletes the health records. */
  setHealthData(on: boolean): Promise<void>
  exportData(): Promise<ExportData>
  deleteAccount(): Promise<void>
  /** Zero minutes means editing by hand is closed. */
  getManualEdit(): Promise<{ minutesLeft: number }>
  openManualEdit(): Promise<void>
  closeManualEdit(): Promise<void>
  editSet(input: SetRef & { reps: number; weight: number }): Promise<void>
  deleteSet(ref: SetRef): Promise<void>
}
