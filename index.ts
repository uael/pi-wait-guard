import type { ExtensionAPI } from '@earendil-works/pi-coding-agent'

// Each script or call that waits, then checks, costs one more model request, which rereads the whole context. A wait in
// the background costs none: bg_run wakes the session when its command ends.
const SLEEP = /(?:^|[;&|(\s])sleep\s+(\d+(?:\.\d+)?)\b/g
// A short pause, such as before a retry, costs no round trip.
const LIMIT = 10

export default function (pi: ExtensionAPI) {
  pi.on('tool_call', event => {
    if (event.toolName !== 'bash') return
    const command = (event.input as { command?: string }).command ?? ''
    const longest = Math.max(0, ...[...command.matchAll(SLEEP)].map(m => Number(m[1])))
    if (longest < LIMIT) return
    return {
      block: true,
      reason: `A sleep of ${longest} s holds this turn, and checking again later costs one more request that rereads the whole context. Run the long work with bg_run, which wakes the session when it ends, do other work meanwhile, and act on that notice, a PR watch or a mail.`,
    }
  })
}
