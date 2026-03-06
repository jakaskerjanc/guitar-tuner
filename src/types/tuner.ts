export interface GuitarString {
  index: number
  name: string
  note: string
  frequency: number
}

export type TuningStatus = 'in-tune' | 'flat' | 'sharp' | null
export type PermissionState = 'idle' | 'requesting' | 'granted' | 'denied'

export interface TunerState {
  isListening: boolean
  permissionState: PermissionState
  detectedFrequency: number | null
  detectedNoteName: string | null
  centsDeviation: number | null
  targetStringIndex: number
  isAutoDetect: boolean
  detectionConfidence: number
}
