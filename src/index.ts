import type {
  FrameProcess,
  FrameAddOptions,
  FramePhase,
  FrameState,
  FrameOptions,
  Frame,
} from './types.ts'

const { min, max } = Math

const noop: () => void = () => {}

const defaultState = (): FrameState => ({
  delta: 0,
  timestamp: 0,
  isRunning: false,
})

/**
 * Creates a universal `Frame` manager.
 *
 * @example
 *
 * ```ts
 * import { createFrame } from '@hypernym/frame'
 *
 * const frame = createFrame()
 *
 * const process = frame.add((state) => console.log(state), { loop: true }) // Adds the process to the `Frame` manager and enables looping
 *
 * frame.delete(process) // Deletes a specific process from the `Frame` manager
 *
 * frame.add((state) => console.log(state), { phase: 1 }) // Adds the process to a specific phase (default is 0)
 *
 * frame.delete() // Deletes all processes, phases and resets the frame state
 * ```
 *
 * @see [Repository](https://github.com/hypernym-studio/frame)
 */
export function createFrame<P extends number[] = number[]>(
  options: FrameOptions<P> = {},
): Frame<P> {
  let {
    scheduler = typeof window !== 'undefined'
      ? requestAnimationFrame
      : undefined,
    loop: allowLoop = true,
    defaultPhase = 0,
    phases: strictPhases,
  } = options

  let order: number[] = []
  const phases = new Map<number, FramePhase>()
  let loops = new WeakSet<FrameProcess>()
  const isStrict = !!strictPhases?.length

  const maxDelta = 40
  const defaultDelta = 1000 / 60
  let useDefaultDelta = true
  let isScheduled = false
  let runNextFrame = false

  let state: FrameState = defaultState()

  const createPhase = (): FramePhase => {
    let thisFrame = new Set<FrameProcess>()
    let nextFrame = new Set<FrameProcess>()

    let isRunning = false
    let flushNextFrame = false

    return {
      schedule(
        process: FrameProcess,
        loop?: boolean,
        immediate?: boolean,
      ): FrameProcess {
        const queue = immediate && isRunning ? thisFrame : nextFrame
        const isLoop = allowLoop && loop

        if (!isLoop) runNextFrame = true
        if (isLoop && !loops.has(process)) loops.add(process)
        queue.add(process)

        return process
      },
      run(): void {
        if (isRunning) {
          flushNextFrame = true
          return
        }

        isRunning = true
        const prevFrame = thisFrame
        thisFrame = nextFrame
        nextFrame = prevFrame

        for (const process of thisFrame) {
          if (allowLoop && loops.has(process)) {
            runNextFrame = true
            this.schedule(process, true)
          }
          process(state)
        }

        thisFrame.clear()
        isRunning = false

        if (flushNextFrame) {
          flushNextFrame = false
          this.run()
        }
      },
      delete(process: FrameProcess): void {
        loops.delete(process)
        if (state.isRunning && !isRunning) return
        nextFrame.delete(process)
      },
    }
  }

  const initPhase = (id: number): FramePhase => {
    let p = phases.get(id)
    if (!p) {
      order.push(id)
      order.sort((a, b) => a - b)
      p = createPhase()
      phases.set(id, p)
    }
    return p
  }

  const getStrictPhase = (id: number): FramePhase => {
    if (!strictPhases!.includes(id)) id = defaultPhase
    return phases.get(id)!
  }

  const scheduleFrame = (): void => {
    if (!isScheduled) {
      isScheduled = true
      scheduler?.(runFrame)
    }
  }

  const runFrame = (): void => {
    isScheduled = runNextFrame = false

    const now = performance.now()

    state.delta = useDefaultDelta
      ? defaultDelta
      : min(max(now - state.timestamp, 1), maxDelta)

    state.timestamp = now
    state.isRunning = true
    for (const id of order) phases.get(id)!.run()
    state.isRunning = false

    useDefaultDelta = !runNextFrame

    if (runNextFrame) scheduleFrame()
  }

  if (isStrict) for (const id of strictPhases) initPhase(id)
  else initPhase(defaultPhase)

  return {
    add(
      process: FrameProcess,
      options?: FrameAddOptions<P> | undefined,
    ): FrameProcess {
      if (!scheduler) return noop
      const id = options?.phase ?? defaultPhase
      const p = isStrict ? getStrictPhase(id) : initPhase(id)
      if (!state.isRunning) scheduleFrame()
      return p.schedule(process, options?.loop, options?.immediate)
    },
    delete(process?: FrameProcess | undefined): void {
      if (arguments.length) {
        if (process) for (const phase of phases.values()) phase.delete(process)
        return
      }
      phases.clear()
      order = []
      loops = new WeakSet()
      state = defaultState()
      isScheduled = runNextFrame = false
    },
    get state(): Readonly<FrameState> {
      return state
    },
  }
}
