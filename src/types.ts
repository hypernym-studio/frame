export type FrameProcess = (state: FrameState) => void

export interface FrameAddOptions {
  phase?: number | undefined
  loop?: boolean | undefined
  immediate?: boolean | undefined
}

/**
 * Use the `FrameAddOptions` interface instead.
 *
 * @deprecated
 */
export type FrameProcessOptions = FrameAddOptions

export interface FramePhase {
  schedule(
    process: FrameProcess,
    loop?: boolean,
    immediate?: boolean,
  ): FrameProcess
  run(): void
  delete(process: FrameProcess): void
}

export interface FrameState {
  delta: number
  timestamp: number
  isRunning: boolean
}

export interface Frame {
  add(
    process: FrameProcess,
    options?: FrameAddOptions | undefined,
  ): FrameProcess
  delete(process?: FrameProcess | undefined): void
  get state(): Readonly<FrameState>
}

export interface FrameOptions {
  scheduler?: (process: VoidFunction) => number | void | undefined
  loop?: boolean | undefined
}

export * from './index.ts'
