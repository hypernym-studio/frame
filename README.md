<h1 align="center">@hypernym/frame</h1>

<p align="center">Universal Frame Manager.</p>

<p align="center">
  <a href="https://github.com/hypernym-studio/frame">Repository</a>
  <span>|</span>
  <a href="https://www.npmjs.com/package/@hypernym/frame">Package</a>
  <span>|</span>
  <a href="https://github.com/hypernym-studio/frame/releases">Releases</a>
  <span>|</span>
  <a href="https://github.com/hypernym-studio/frame/discussions">Discussions</a>
</p>

<br>

<pre align="center">pnpm add @hypernym/frame</pre>

<p align="center">
  <sub>Size: <code>~1.21 KB</code> min, <code>~0.70 KB</code> gzip</sub>
</p>

<br>

## Features

- Ultra-Lightweight & Powerful
- Framework-Independent
- Cross-Browser Support
- Written in TypeScript
- Built-in Type Declarations
- No External Dependencies
- Native SSR Support
- API-Friendly

## Core Concepts

- Frame Scheduling
- Dynamic Phases
- Strict Queue Order
- Custom Scheduler
- Frame State
- Modular Code
- Type-safe

## Installation

```sh
pnpm add @hypernym/frame
```

```sh
npm install @hypernym/frame
```

## CDN

### ESM (minified)

```html
<script type="module">
  import { createFrame } from 'https://unpkg.com/@hypernym/frame/dist/index.min.js'
  const frame = createFrame()
</script>
```

### IIFE (minified)

```html
<script src="https://unpkg.com/@hypernym/frame/dist/index.iife.js"></script>
<script>
  const { createFrame } = Frame
  const frame = createFrame()
</script>
```

### UMD (minified)

```html
<script src="https://unpkg.com/@hypernym/frame/dist/index.umd.js"></script>
<script>
  const { createFrame } = Frame
  const frame = createFrame()
</script>
```

## Quick Start

```ts
import { createFrame } from '@hypernym/frame'

// Creates a main `frame` manager with the default phase
const frame = createFrame()

let index = 0

// Adds a custom process to the `default` phase and enables looping
const process = frame.add(
  (state) => {
    index++
    console.log('Process Loop', index)

    if (index > 100) {
      frame.delete(process)
      console.log('Process Loop: Done!', state)
    }
  },
  { loop: true },
)
```

Phases always run from the lowest number to the highest.

```ts
frame.add(() => console.log('Phase 2: Render'), { phase: 2 })
frame.add(() => console.log('Phase 1: Update'), { phase: 1 })
frame.add(() => console.log('Phase 0: Read'))
frame.add(() => console.log('Phase 2: Render'), { phase: 2 })
frame.add(() => console.log('Phase 0: Read'))
frame.add(() => console.log('Phase 1: Update'), { phase: 1 })
```

Output:

```txt
Phase 0: Read
Phase 0: Read
Phase 1: Update
Phase 1: Update
Phase 2: Render
Phase 2: Render
```

## API

```ts
import { createFrame } from '@hypernym/frame'

// Main Frame
const frame = createFrame(options)

// Methods
frame.add(process, options)
frame.delete(process)

// Getters
frame.state
```

## add

- Type: `(process: FrameProcess, options?: FrameAddOptions): FrameProcess`

Adds a specific process to the frame update cycle.

> [!NOTE]
>
> By default, the process will be executed only once.

```ts
frame.add(process, options)
```

## loop

- Type: `boolean`
- Default: `undefined`

Specifies whether the phase process should continue to repeat, without stopping after the first execution.

> [!NOTE]
>
> Repeating processes need to be removed manually using the `frame.delete(process)` method.

```ts
frame.add(process, { loop: true })
```

## delete

- Type: `(process?: FrameProcess): void`

Deletes a specific process from the frame update cycle.

> [!NOTE]
>
> Calling `frame.delete()` without the `process` parameter resets the main `frame` instance, resulting in the deletion of all processes, phases, and state.

```ts
frame.delete(process) // Deletes a specific process
frame.delete() // Deletes all processes, phases and resets the frame state
```

## phase

- Type: `number`
- Default: `0`

Specifies a custom frame phase.

Phases are processed in ascending numerical order, meaning lower run before higher ones.

```ts
frame.add(process, { phase: -1 }) // Runs before 0
frame.add(process) // Default phase is 0
frame.add(process, { phase: 1 }) // Runs after 0
frame.add(process, { phase: 2 }) // Runs after 1
// ...
```

## immediate

- Type: `boolean`
- Default: `undefined`

Controls the scheduling behavior.

By default, the process is scheduled to the next loop cycle. When enabled, it skips scheduling and executes at the end of the current frame.

```ts
let index = 0

frame.add(() => {
  index++
  frame.add(() => index++, { immediate: true })
})
frame.add(() => console.log('Index: ', index), { phase: 1 }) // => Index 2
```

## state

- Type: `object`

Provides read‑only info about the frame’s internal `state` at any given point.

```ts
frame.add((state) => console.log(state))

// Gets the `state` via getter
console.log(frame.state)
```

## Options

### scheduler

- Type: `(process: VoidFunction) => number | void`
- Default: `requestAnimationFrame`

Specifies the scheduling system for the frame cycle.

Determines how the frame updates are processed, whether through the `requestAnimationFrame` or `microtask`.

```ts
import { createFrame } from '@hypernym/frame'

const frame = createFrame({ scheduler: queueMicrotask, loop: false })
```

### loop

- Type: `boolean`
- Default: `true`

Specifies global looping across all processes.

```ts
import { createFrame } from '@hypernym/frame'

const frame = createFrame({ loop: false })
```

### defaultPhase

- Type: `number`
- Default: `0`

Specifies the default frame phase to which all processes are assigned if no phase is explicitly defined during addition.

```ts
import { createFrame } from '@hypernym/frame'

const frame = createFrame({ defaultPhase: 3 }) // Defines phase `3` as the default frame phase

frame.add(process) // Adds the process to the new default phase `3`
```

### phases

- Type: `number[]`
- Default: `undefined`

Specifies a strict list of phases with automatic type inference.

When defined, only those custom phases will be accepted during addition. For example, if the entered value is not predefined within the phases array, a type error will be thrown, and the process will be assigned to the default phase.

```ts
import { createFrame } from '@hypernym/frame'

const frame = createFrame({ phases: [-20, -10, 0, 10, 20] }) // Defines strict custom phases

frame.add(process, { phase: -13 }) // Throws a type error because `-13` is not a valid value, and adds the process to the default phase

frame.add(process, { phase: -10 }) // Adds the `process` to strict phase `-10`
```

This is completely type-safe and super flexible, meaning that the phases can be easily expanded or reduced at any time by adding or removing numbers from the array.

Here is an example of how a strict frame manager can be defined:

```ts
import { createFrame } from '@hypernym/frame'

/**
 * Phases order:
 * - `0` - Setup (compute)
 * - `10` - Read (read)
 * - `20` - Update (compute)
 * - `30` - Render (write)
 */
const frame = createFrame({ phases: [0, 10, 20, 30] }) // Defines strict custom phases
```

Leaving space between phases allows for subsequent additions (optional):

```ts
import { createFrame } from '@hypernym/frame'

/**
 * Phases order:
 * - `0` - Setup (compute)
 * - `10` - Read (read)
 * - `19` - Pre:Update (compute)
 * - `20` - Update (compute)
 * - `21` - Post:Update (compute)
 * - `29` - Pre:Render (write)
 * - `30` - Render (write)
 * - `31` - Post:Render (write)
 */
const frame = createFrame({ phases: [0, 10, 19, 20, 21, 29, 30, 31] }) // Defines strict custom phases
```

It is also possible to use type helpers to easily manage various object options.

```ts
import {
  createFrame,
  type FramePhaseIds,
  type FrameAddOptions,
  type Frame,
} from '@hypernym/frame'

type FramePhases = FramePhaseIds<[0, 10, 20]> // Defines a reusable type helper

const frame: Frame<FramePhases> = createFrame({ phases: [0, 10, 20] }) // Defines strict custom phases

const options10: FrameAddOptions<FramePhases> = { phase: 10 } // Defines custom options with strict types

frame.add(process10, options10) // Adds the `process10` to strict phase `10`

const options20: FrameAddOptions<FramePhases> = { phase: 20, loop: true } // Defines custom options with strict types

frame.add(process20, options20) // Adds the `process20` to strict phase `20` and enables looping
```

## License

Developed in 🇭🇷 Croatia.

Copyright © Ivo Dolenc.

Licensed under the [MIT](LICENSE.txt) License.
