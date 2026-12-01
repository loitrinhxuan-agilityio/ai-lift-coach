/* What the planned approval offers. The tools are those in `docs/plan.md`. */

export const AGENT_NAMES = {
  claude: { choice: 'Claude', inSentence: 'Claude' },
  other: { choice: 'Another MCP client', inSentence: 'another MCP client' },
}

export type Agent = keyof typeof AGENT_NAMES

export interface Permission {
  id: 'read' | 'log' | 'change'
  label: string
  text: string
  /** Without it there is nothing to approve. */
  required?: boolean
  /** Ticked before the visitor chooses. Changing records is opted into. */
  on: boolean
}

export const PERMISSIONS: Permission[] = [
  { id: 'read', label: 'Read your training', text: 'Workouts, exercises, and next targets with their reasons. Always included.', required: true, on: true },
  { id: 'log', label: 'Log workouts', text: 'Add the sets you tell it about.', on: true },
  { id: 'change', label: 'Fix and delete sets', text: 'Change or remove sets already recorded.', on: false },
]

export const NEVER = [
  'See or change your password',
  'Create or revoke agent keys',
  'Delete your account',
]
