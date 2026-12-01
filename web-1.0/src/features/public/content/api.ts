/* The planned agent connection. Nothing here exists yet: the address is an example and the key is fake. */

export const MCP_URL = 'https://example.com/mcp'
export const DEMO_KEY = 'demo-agent-key-0000'

/** A tool call as an MCP client would send it, after the usual initialize step. */
export function toolCall(name: string, args: object): string {
  const body = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }
  return `POST ${MCP_URL}
Authorization: Bearer ${DEMO_KEY}
Content-Type: application/json
Accept: application/json, text/event-stream

${JSON.stringify(body, null, 2)}`
}

export const LOG_WORKOUT_CALL = toolCall('log_workout', {
  requestId: 'demo-request-1',
  date: '2026-12-01',
  exercises: [{ exercise: 'back squat', sets: [{ weightKg: 75, reps: 10 }] }],
})
