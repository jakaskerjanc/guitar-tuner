import { ref, shallowRef, onUnmounted } from 'vue'
import { useTunerStore } from '../stores/tuner'

export function useAudioInput() {
  const store = useTunerStore()
  const analyserNode = shallowRef<AnalyserNode | null>(null)
  const isReady = ref(false)

  let audioContext: AudioContext | null = null
  let mediaStream: MediaStream | null = null

  async function start() {
    store.setPermissionState('requesting')
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })

      // Must create AudioContext inside user gesture handler
      audioContext = new AudioContext({ latencyHint: 'interactive' })

      // iOS Safari suspended state fix
      if (audioContext.state === 'suspended') {
        await audioContext.resume()
      }

      const source = audioContext.createMediaStreamSource(mediaStream)
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 2048
      analyser.smoothingTimeConstant = 0
      source.connect(analyser)

      analyserNode.value = analyser
      isReady.value = true
      store.setPermissionState('granted')
      store.startListening()
    } catch (err) {
      console.error('Microphone access error:', err)
      store.setPermissionState('denied')
      cleanup()
    }
  }

  function stop() {
    cleanup()
    store.stopListening()
  }

  function cleanup() {
    analyserNode.value = null
    isReady.value = false

    if (mediaStream) {
      mediaStream.getTracks().forEach(t => t.stop())
      mediaStream = null
    }
    if (audioContext) {
      audioContext.close()
      audioContext = null
    }
  }

  onUnmounted(cleanup)

  return { analyserNode, isReady, start, stop }
}
