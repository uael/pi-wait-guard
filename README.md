# pi-wait-guard

Keeps [Pi](https://pi.dev) from waiting in the foreground.

An agent that waits for a build, CI or another agent often sleeps in a `bash` call, checks, and starts again. Each check is one more model request, and each request rereads the whole context, often hundreds of thousands of tokens. This extension refuses each `bash` call that sleeps 10 seconds or more, also from a codemode script, and tells the model to run the long work with `bg_run`, which wakes the session when it ends.

A command that never ends holds the session as long. So a `bash` call with no `timeout` stops after 120 seconds, and none runs past 600 seconds. A section of the system prompt tells the model so. It never replaces the whole prompt, which would write the whole conversation to the cache again at each change of the prompt.

## Install

```sh
pi install git:github.com/uael/pi-wait-guard
```

It needs a tool that runs a command in the background and wakes the session at its end, such as `bg_run` of `pi-rex-adapter`. A sleep inside such a background command is allowed.

## Use

Nothing to call. A refused call tells the model why and what to run instead. A shorter pause, such as before a retry, passes.
