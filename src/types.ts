export type FrameProcess = (state: FrameState) => void

export interface FramePhase {
  schedule(
    process: FrameProcess,
    loop?: boolean,
    immediate?: boolean,
  ): FrameProcess
  run(): void
  delete(process: FrameProcess): void
}

export type FramePhases<T extends number = 0> = T

export interface FrameAddOptions<T extends number = number> {
  /**
   * @default 0
   */
  phase?: ([T] extends [never] ? number : T) | undefined
  /**
   * @default undefined
   */
  loop?: boolean | undefined
  /**
   * @default undefined
   */
  immediate?: boolean | undefined
}

export interface FrameState {
  delta: number
  timestamp: number
  isRunning: boolean
}

export interface FrameOptions<T extends number = number> {
  /**
   * @default requestAnimationFrame
   */
  scheduler?: (process: VoidFunction) => number | void | undefined
  /**
   * @default true
   */
  loop?: boolean | undefined
  /**
   * @default 0
   */
  defaultPhase?: number | undefined
  /**
   * @default undefined
   */
  phases?: ([T] extends [never] ? number[] : T[]) | undefined
}

export interface Frame<T extends number = number> {
  add(
    process: FrameProcess,
    options?: FrameAddOptions<T> | undefined,
  ): FrameProcess
  delete(process?: FrameProcess | undefined): void
  get state(): Readonly<FrameState>
}

export * from './index.ts'
