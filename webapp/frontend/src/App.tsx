import { useState, useCallback } from 'react'
import Header from './components/Header'
import TabSwitch from './components/TabSwitch'
import PromptInput from './components/PromptInput'
import ImageUpload from './components/ImageUpload'
import SettingsPanel from './components/SettingsPanel'
import GenerateButton from './components/GenerateButton'
import ProgressBar from './components/ProgressBar'
import ImageOutput from './components/ImageOutput'
import Gallery from './components/Gallery'

export type Mode = 't2i' | 'i2i'
export type QuantizationMode = 'none' | '8bit' | '4bit'

export interface Settings {
  width: number
  height: number
  megapixels: number
  steps: number
  guidanceScale: number
  seed: number | null
  quantization: QuantizationMode
}

export interface GenerationState {
  isGenerating: boolean
  progress: number
  currentStep: number
  totalSteps: number
  resultImage: string | null
  error: string | null
  seed: number | null
}

export interface GalleryItem {
  id: string
  image: string
  prompt: string
  mode: string
  width: number
  height: number
  steps: number
  guidance_scale: number
  seed: number
  created_at: string
}

function App() {
  const [mode, setMode] = useState<Mode>('t2i')
  const [prompt, setPrompt] = useState('')
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const [aspectRatioLocked, setAspectRatioLocked] = useState(true)
  const [settings, setSettings] = useState<Settings>({
    width: 1024,
    height: 1024,
    megapixels: 1.0,
    steps: 50,
    guidanceScale: 1.5,
    seed: null,
    quantization: '8bit'
  })
  const [generation, setGeneration] = useState<GenerationState>({
    isGenerating: false,
    progress: 0,
    currentStep: 0,
    totalSteps: 0,
    resultImage: null,
    error: null,
    seed: null
  })
  const [gallery, setGallery] = useState<GalleryItem[]>([])

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return
    if (mode === 'i2i' && uploadedImages.length === 0) return

    setGeneration({
      isGenerating: true,
      progress: 0,
      currentStep: 0,
      totalSteps: settings.steps,
      resultImage: null,
      error: null,
      seed: null
    })

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          images: mode === 'i2i' ? uploadedImages : null,
          width: settings.width,
          height: settings.height,
          num_inference_steps: settings.steps,
          guidance_scale: settings.guidanceScale,
          seed: settings.seed,
          quantization: settings.quantization
        })
      })

      const data = await response.json()
      const taskId = data.task_id

      const eventSource = new EventSource(`/api/progress/${taskId}`)

      eventSource.addEventListener('progress', (e) => {
        const progress = JSON.parse(e.data)
        setGeneration(prev => ({
          ...prev,
          progress: progress.progress,
          currentStep: progress.current_step,
          totalSteps: progress.total_steps
        }))
      })

      eventSource.addEventListener('complete', (e) => {
        const result = JSON.parse(e.data)
        setGeneration({
          isGenerating: false,
          progress: 1,
          currentStep: result.total_steps,
          totalSteps: result.total_steps,
          resultImage: result.image,
          error: null,
          seed: result.seed
        })
        eventSource.close()
        fetchGallery()
      })

      eventSource.addEventListener('error', (e) => {
        if (e instanceof MessageEvent) {
          const error = JSON.parse(e.data)
          setGeneration(prev => ({
            ...prev,
            isGenerating: false,
            error: error.error || 'Generation failed'
          }))
        }
        eventSource.close()
      })

    } catch (error) {
      setGeneration(prev => ({
        ...prev,
        isGenerating: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }))
    }
  }, [prompt, mode, uploadedImages, settings])

  const fetchGallery = useCallback(async () => {
    try {
      const response = await fetch('/api/gallery')
      const data = await response.json()
      setGallery(data)
    } catch (error) {
      console.error('Failed to fetch gallery:', error)
    }
  }, [])

  const handleGalleryItemClick = useCallback((item: GalleryItem) => {
    setPrompt(item.prompt)
    setSettings(prev => ({
      ...prev,
      width: item.width,
      height: item.height,
      megapixels: (item.width * item.height) / 1_000_000,
      steps: item.steps,
      guidanceScale: item.guidance_scale,
      seed: item.seed
    }))
    setMode(item.mode as Mode)
  }, [])

  const handleDeleteGalleryItem = useCallback(async (id: string) => {
    try {
      await fetch(`/api/gallery/${id}`, { method: 'DELETE' })
      setGallery(prev => prev.filter(item => item.id !== id))
    } catch (error) {
      console.error('Failed to delete item:', error)
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      <div className="fixed inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 25px 25px, rgba(99, 102, 241, 0.15) 2px, transparent 0)`,
          backgroundSize: '50px 50px'
        }}
      />

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-7xl">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          {/* Left Panel - Input */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <TabSwitch mode={mode} onModeChange={setMode} />

              <div className="mt-6">
                <PromptInput
                  value={prompt}
                  onChange={setPrompt}
                  disabled={generation.isGenerating}
                />
              </div>

              {mode === 'i2i' && (
                <div className="mt-6">
                  <ImageUpload
                    images={uploadedImages}
                    onImagesChange={setUploadedImages}
                    onImageSizeDetected={(width, height) => {
                      const megapixels = (width * height) / 1_000_000
                      setSettings(prev => ({ ...prev, width, height, megapixels }))
                      setAspectRatioLocked(true)
                    }}
                    disabled={generation.isGenerating}
                  />
                </div>
              )}

              <div className="mt-6">
                <GenerateButton
                  onClick={handleGenerate}
                  disabled={generation.isGenerating || !prompt.trim() || (mode === 'i2i' && uploadedImages.length === 0)}
                  isGenerating={generation.isGenerating}
                />
              </div>

              {generation.isGenerating && (
                <div className="mt-6">
                  <ProgressBar
                    progress={generation.progress}
                    currentStep={generation.currentStep}
                    totalSteps={generation.totalSteps}
                  />
                </div>
              )}

              {generation.error && (
                <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
                  {generation.error}
                </div>
              )}
            </div>

            {/* Output */}
            {generation.resultImage && (
              <div className="card">
                <ImageOutput
                  image={generation.resultImage}
                  seed={generation.seed}
                  prompt={prompt}
                />
              </div>
            )}
          </div>

          {/* Right Panel - Settings & Gallery */}
          <div className="space-y-6">
            <div className="card">
              <SettingsPanel
                settings={settings}
                onSettingsChange={setSettings}
                disabled={generation.isGenerating}
                mode={mode}
                aspectRatioLocked={aspectRatioLocked}
                onAspectRatioLockedChange={setAspectRatioLocked}
              />
            </div>

            <div className="card">
              <Gallery
                items={gallery}
                onItemClick={handleGalleryItemClick}
                onItemDelete={handleDeleteGalleryItem}
                onRefresh={fetchGallery}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
