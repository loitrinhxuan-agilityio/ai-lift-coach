import { DAY_STATE_LABEL, type ProgramDay } from '../../domain/plan'

/** What the day holds: the planned workout, or what was done instead. */
export const dayName = (day: ProgramDay) => day.plan?.name ?? day.sessions[0]?.name ?? null

/** For example "done, changed". */
export const stateWords = (day: ProgramDay) => (day.state === 'done' ? 'done as planned' : DAY_STATE_LABEL[day.state].toLowerCase())
