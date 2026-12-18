import type { ExtensionAPI } from '@earendil-works/pi-coding-agent'

// Each script or call that waits, then checks, costs one more model request, which rereads the whole context. A wait in
// the background costs none: bg_run wakes the session when its command ends.
const SLEEP = /(?:^|[;&|(\s])sleep\s+(\d+(?:\.\d+)?)\b/g
// A short pause, such as before a retry, costs no round trip.
const LIMIT = 10
// A command with no timeout of its own stops after DEFAULT seconds, and none runs past MAX: a hung command otherwise
// holds the session forever.
const DEFAULT = 120
const MAX = 600
// A section of the system prompt, never a whole new prompt: Pi sends a change of a section as an update and keeps the
// prompt that the conversation started with, and with it the cache of the whole conversation.
const RULE = `A \`bash\` call with no \`timeout\` stops after ${DEFAULT} s, and none runs past ${MAX} s: run a longer command with \`bg_run\`, which wakes the session when it ends.`

export default function (pi: ExtensionAPI) {
  pi.on('before_agent_start', event => {
    event.systemPromptOptions.sections['wait-guard'] = RULE
  })

  pi.on('tool_call', event => {
    if (event.toolName !== 'bash') return
    const input = event.input as { command?: string; timeout?: number }
    const longest = Math.max(0, ...[...(input.command ?? '').matchAll(SLEEP)].map(m => Number(m[1])))
    if (longest >= LIMIT)
      return {
        block: true,
        reason: `A sleep of ${longest} s holds this turn, and checking again later costs one more request that rereads the whole context. Run the long work with bg_run, which wakes the session when it ends, do other work meanwhile, and act on that notice, a PR watch or a mail.`,
      }
    input.timeout = !input.timeout || input.timeout <= 0 ? DEFAULT : Math.min(input.timeout, MAX)
  })
}
