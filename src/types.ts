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

export type FramePhaseIds<T extends number[] = [0]> = [...T]

export interface FrameAddOptions<P extends number[] = number[]> {
  /**
   * @default 0
   */
  phase?: (P extends [] ? number[] : P)[number] | undefined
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

export interface FrameOptions<P extends number[] = number[]> {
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
  phases?: [...P] | undefined
}

export interface Frame<P extends number[] = number[]> {
  add(
    process: FrameProcess,
    options?: FrameAddOptions<P> | undefined,
  ): FrameProcess
  delete(process?: FrameProcess | undefined): void
  get state(): Readonly<FrameState>
}

export * from './index.ts'
