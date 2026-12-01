/*
 * Sample documentation. It describes this demonstration and the planned design in
 * `docs/plan.md`; the backend and MCP server it mentions do not exist yet.
 */
import { DEMO_KEY, LOG_WORKOUT_CALL, MCP_URL, toolCall } from '../content/api'
import { RULES } from '../content/rules'

export type Block =
  | { type: 'text'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: string[] }
  | { type: 'code'; label: string; code: string }
  | { type: 'table'; label: string; head: string[]; rows: string[][] }
  | { type: 'links'; items: { to: string; label: string; text: string }[] }

export interface DocSection {
  id: string
  title: string
  blocks: Block[]
}

export type DocTab = 'guides' | 'api' | 'changelog'

export interface DocPage {
  path: string
  tab: DocTab
  /** The sidebar heading it sits under. */
  group: string
  title: string
  summary: string
  /** Describes something that is designed but not built. */
  planned?: boolean
  sections: DocSection[]
}

export const TABS: { tab: DocTab; name: string; to: string }[] = [
  { tab: 'guides', name: 'Guides', to: '/docs' },
  { tab: 'api', name: 'API reference', to: '/docs/api' },
  { tab: 'changelog', name: 'Changelog', to: '/docs/changelog' },
]

const text = (value: string): Block => ({ type: 'text', text: value })
const list = (...items: string[]): Block => ({ type: 'list', items })
const steps = (...items: string[]): Block => ({ type: 'steps', items })
const args = (...rows: [name: string, type: string, meaning: string][]): Block => ({
  type: 'table', label: 'Arguments', head: ['Name', 'Type', 'Meaning'], rows,
})
const result = (value: object): Block => ({ type: 'code', label: 'Result (sketch)', code: JSON.stringify(value, null, 2) })
const SKETCH = 'Field names are a sketch. They will be settled when the server is built.'

const guides: DocPage[] = [
  {
    path: '/docs', tab: 'guides', group: 'Get started', title: 'Introduction',
    summary: 'AI Lift Coach is a training log meant to be updated by talking to Claude. It works out the next weight and shows why.',
    sections: [
      {
        id: 'works-today', title: 'What works today',
        blocks: [
          text('This is a web demonstration on invented data. Nothing is saved: reloading the page resets it.'),
          list(
            'Today, and the screens before, during and after a workout, with sets logged by button.',
            'Training history, progress, and each lift’s next target with its reason.',
            'Food, body and goal screens.',
            'Plan, coach, change history and settings screens.',
          ),
        ],
      },
      {
        id: 'planned', title: 'What is planned',
        blocks: [
          list(
            'A backend that stores your log.',
            'An MCP server, so Claude can log workouts with an agent key.',
            'A dashboard that reads those records in place of invented ones.',
          ),
        ],
      },
      {
        id: 'next', title: 'Where to go next',
        blocks: [
          {
            type: 'links',
            items: [
              { to: '/docs/log-a-workout', label: 'Log a workout', text: 'The three screens, set by set.' },
              { to: '/docs/next-weight', label: 'How the next weight is chosen', text: 'The rules, in full.' },
              { to: '/docs/api', label: 'API overview', text: 'The planned tools for agents.' },
              { to: '/today', label: 'Open the demo', text: 'No account needed.' },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/docs/connect', tab: 'guides', group: 'Get started', title: 'Connect your agent', planned: true,
    summary: 'How Claude, or another agent that speaks MCP, is meant to get access to your log.',
    sections: [
      {
        id: 'steps', title: 'How it will work',
        blocks: [
          steps(
            'Make an agent key in the app.',
            'Add the server address to your agent as a connector.',
            'Approve what the agent may read and change.',
            'Say what you lifted.',
          ),
          { type: 'code', label: 'Connector settings (example)', code: `Server address: ${MCP_URL}\nAuthorization: Bearer ${DEMO_KEY}` },
        ],
      },
      {
        id: 'access', title: 'What you approve',
        blocks: [
          text('Reading your training is the least an agent can do anything with. Logging, and fixing or deleting sets, are chosen separately.'),
          { type: 'links', items: [{ to: '/connector', label: 'Preview the approval', text: 'The screens, with nothing behind them.' }] },
        ],
      },
      {
        id: 'revoke', title: 'Taking access away',
        blocks: [text('Revoking a key is meant to stop that agent at once. What it already logged stays until you fix or delete it.')],
      },
    ],
  },
  {
    path: '/docs/log-a-workout', tab: 'guides', group: 'Training', title: 'Log a workout',
    summary: 'Record a session set by set, with the demo’s buttons today and by talking to Claude later.',
    sections: [
      {
        id: 'buttons', title: 'In the demo, with buttons',
        blocks: [
          steps(
            'Open Before a workout and press Start workout.',
            'Set the reps you did, choose how hard it was if you like, and press Done.',
            'After the last set, check the summary and confirm it.',
          ),
          { type: 'links', items: [{ to: '/today/before', label: 'Open Before a workout', text: 'Today’s planned lifts and targets.' }] },
        ],
      },
      {
        id: 'talking', title: 'By talking to Claude (planned)',
        blocks: [
          text('You will say what you did in plain words, such as “Back squat 75 kg: 10, 10, 10”. Claude records it with log_workout and reads the next target back. The backend and MCP server for this do not exist yet.'),
        ],
      },
      {
        id: 'counts', title: 'What counts',
        blocks: [
          list(
            'A barbell weight is the total, including the bar.',
            'A dumbbell weight is per hand.',
            'Bodyweight exercises are judged on reps.',
            'Warm-up sets are ignored by the coaching rules.',
          ),
        ],
      },
    ],
  },
  {
    path: '/docs/next-weight', tab: 'guides', group: 'Training', title: 'How the next weight is chosen',
    summary: 'Fixed rules turn your logged sets into a next target, and say which sets led to it.',
    sections: [
      {
        id: 'default', title: 'The default target',
        blocks: [text('Each lift starts at 3 sets of 10 reps. A target counts as hit when every set reaches every rep.')],
      },
      {
        id: 'rules', title: 'The rules',
        blocks: [{ type: 'table', label: 'How the next target is chosen', head: ['What happened', 'Next target'], rows: RULES }],
      },
      {
        id: 'steps', title: 'Step sizes',
        blocks: [
          {
            type: 'table', label: 'Step sizes', head: ['Equipment', 'Step'],
            rows: [['Barbell, machine, cable, kettlebell', '2.5 kg'], ['Dumbbell', '2 kg per dumbbell'], ['Bodyweight', '1 rep']],
          },
        ],
      },
      {
        id: 'details', title: 'Edge cases',
        blocks: [
          list(
            'A deload rounds the weight down to the equipment’s step.',
            'A bodyweight deload lowers the target reps by about 10%.',
            'If working sets use different weights, the heaviest is the working weight, and every target set must be done at it.',
            'The count of misses starts again after a deload.',
            'Cardio and timed exercises get no recommendation.',
          ),
        ],
      },
    ],
  },
]

const api: DocPage[] = [
  {
    path: '/docs/api', tab: 'api', group: 'Overview', title: 'API overview', planned: true,
    summary: 'Agents are meant to reach the log through one MCP server that offers a few tools.',
    sections: [
      {
        id: 'server', title: 'One MCP server',
        blocks: [
          text('The tools call the same services as the web app’s own requests, so an agent and the dashboard see the same records. The address below is an example.'),
          { type: 'code', label: 'Server address (example)', code: MCP_URL },
        ],
      },
      {
        id: 'keys', title: 'Agent keys',
        blocks: [
          text('Each request carries an agent key. The key shown in these pages is fake and opens nothing.'),
          { type: 'code', label: 'Header (example)', code: `Authorization: Bearer ${DEMO_KEY}` },
        ],
      },
      {
        id: 'tools', title: 'The tools',
        blocks: [
          {
            type: 'table', label: 'Planned tools', head: ['Tool', 'What it does', 'Planned in'],
            rows: [
              ['log_workout', 'Records the sets of a workout', 'Step 2'],
              ['get_workout_history', 'Reads past workouts', 'Step 2'],
              ['fix_set', 'Corrects one recorded set', 'Step 2'],
              ['delete_set', 'Removes one recorded set', 'Step 2'],
              ['get_coaching_recommendations', 'Reads next targets with their reasons', 'Step 3'],
            ],
          },
        ],
      },
      {
        id: 'retries', title: 'Safe retries',
        blocks: [
          text('Every tool that writes is meant to be safe to retry: sending the same requestId again records nothing twice.'),
          text(SKETCH),
        ],
      },
    ],
  },
  {
    path: '/docs/api/log-workout', tab: 'api', group: 'Tools', title: 'log_workout', planned: true,
    summary: 'Records the sets of a workout.',
    sections: [
      {
        id: 'arguments', title: 'Arguments',
        blocks: [
          args(
            ['requestId', 'string', 'Chosen by the agent, so a retry is recorded once.'],
            ['date', 'date', 'The day of the workout, as YYYY-MM-DD.'],
            ['exercises', 'list', 'Each with a name or alias and its sets of weightKg and reps.'],
          ),
          text(SKETCH),
        ],
      },
      { id: 'request', title: 'Example request', blocks: [{ type: 'code', label: 'Request (example)', code: LOG_WORKOUT_CALL }] },
      {
        id: 'result', title: 'Result',
        blocks: [result({ sessionId: 'demo-session-1', recorded: [{ exercise: 'Back squat', sets: 1 }] })],
      },
    ],
  },
  {
    path: '/docs/api/get-workout-history', tab: 'api', group: 'Tools', title: 'get_workout_history', planned: true,
    summary: 'Reads past workouts, newest first.',
    sections: [
      {
        id: 'arguments', title: 'Arguments',
        blocks: [
          args(
            ['from', 'date, optional', 'The first day to include.'],
            ['to', 'date, optional', 'The last day to include.'],
            ['exercise', 'string, optional', 'Only workouts with this exercise.'],
          ),
          text(SKETCH),
        ],
      },
      {
        id: 'request', title: 'Example request',
        blocks: [{ type: 'code', label: 'Request (example)', code: toolCall('get_workout_history', { from: '2026-11-01', exercise: 'back squat' }) }],
      },
      {
        id: 'result', title: 'Result',
        blocks: [result({ workouts: [{ date: '2026-11-24', name: 'Lower A', exercises: [{ exercise: 'Back squat', sets: [{ weightKg: 85, reps: 10 }] }] }] })],
      },
    ],
  },
  {
    path: '/docs/api/fix-and-delete-sets', tab: 'api', group: 'Tools', title: 'fix_set and delete_set', planned: true,
    summary: 'Corrects or removes one recorded set.',
    sections: [
      {
        id: 'fix', title: 'fix_set',
        blocks: [
          args(
            ['requestId', 'string', 'So a retry changes the set once.'],
            ['setId', 'string', 'The set to correct.'],
            ['weightKg', 'number, optional', 'The corrected weight.'],
            ['reps', 'whole number, optional', 'The corrected reps.'],
          ),
          { type: 'code', label: 'Request (example)', code: toolCall('fix_set', { requestId: 'demo-request-2', setId: 'demo-set-1', reps: 9 }) },
        ],
      },
      {
        id: 'delete', title: 'delete_set',
        blocks: [
          args(['requestId', 'string', 'So a retry deletes once.'], ['setId', 'string', 'The set to remove.']),
          { type: 'code', label: 'Request (example)', code: toolCall('delete_set', { requestId: 'demo-request-3', setId: 'demo-set-1' }) },
          text(SKETCH),
        ],
      },
    ],
  },
  {
    path: '/docs/api/coaching-recommendations', tab: 'api', group: 'Tools', title: 'get_coaching_recommendations', planned: true,
    summary: 'Reads the next target for each exercise, with the reason.',
    sections: [
      {
        id: 'arguments', title: 'Arguments',
        blocks: [args(['exercises', 'list, optional', 'Names or aliases. Left out, every trained lift is answered.']), text(SKETCH)],
      },
      {
        id: 'request', title: 'Example request',
        blocks: [{ type: 'code', label: 'Request (example)', code: toolCall('get_coaching_recommendations', { exercises: ['back squat'] }) }],
      },
      {
        id: 'result', title: 'Result',
        blocks: [
          result({
            recommendations: [{
              exercise: 'Back squat', action: 'increase', target: { sets: 3, reps: 10, weightKg: 77.5 },
              reason: 'All 3 sets reached 10 reps at 75 kg on 1 Dec. Add 2.5 kg.',
            }],
          }),
          text('The action is increase, hold or deload.'),
        ],
      },
    ],
  },
]

const changelog: DocPage[] = [
  {
    path: '/docs/changelog', tab: 'changelog', group: 'Releases', title: 'Changelog',
    summary: 'What has changed in the web demonstration, newest first.',
    sections: [
      {
        id: 'plan-coach-settings', title: '1 December 2026: Plan, Coach and Settings',
        blocks: [list(
          'A plan with its program, weeks, setup and training zones.',
          'A coach page, and a change history where recent changes can be undone.',
          'Settings, including agents and keys, privacy and downloading your data.',
        )],
      },
      {
        id: 'public-pages', title: '1 December 2026: public pages',
        blocks: [list(
          'A front page with a working example of the next-weight rules.',
          'Demonstration sign-in and sign-up, sample privacy and terms, and a contact form that sends nothing.',
          'These docs, with search.',
          'A preview of approving an agent’s access.',
        )],
      },
      {
        id: 'food-body-goals', title: '1 December 2026: Food, Body and Goals',
        blocks: [list(
          'Food left today, targets and usual meals.',
          'Body readings that can be fixed or deleted, scans and aches.',
          'Goals, habits and benchmarks.',
        )],
      },
      {
        id: 'training', title: '1 December 2026: Today and Training',
        blocks: [list(
          'Today, with the planned lifts, their weights and the reasons.',
          'Logging a workout set by set.',
          'Sessions, progress and exercise history.',
        )],
      },
      {
        id: 'coming', title: 'Not started yet',
        blocks: [list(
          'A backend and MCP server for logging through an agent.',
          'The coaching rules running on that backend.',
          'Deployment and real sign-in.',
        )],
      },
    ],
  },
]

export const DOC_PAGES: DocPage[] = [...guides, ...api, ...changelog]
