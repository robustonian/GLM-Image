import { useState } from 'react'
import { Download, ZoomIn, ZoomOut, Copy, Check, Hash } from 'lucide-react'

interface ImageOutputProps {
  image: string
  seed: number | null
  prompt: string
}

export default function ImageOutput({ image, seed, prompt }: ImageOutputProps) {
  const [isZoomed, setIsZoomed] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = `data:image/png;base64,${image}`
    link.download = `glm-image-${seed || Date.now()}.png`
    link.click()
  }

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Generated Image</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setIsZoomed(!isZoomed)}
            className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            title={isZoomed ? 'Zoom out' : 'Zoom in'}
          >
            {isZoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
          </button>
          <button
            onClick={handleDownload}
            className="p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors"
            title="Download image"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        className={`relative rounded-xl overflow-hidden transition-all duration-300
          ${isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
        onClick={() => setIsZoomed(!isZoomed)}
      >
        <img
          src={`data:image/png;base64,${image}`}
          alt="Generated"
          className={`w-full transition-transform duration-300
            ${isZoomed ? 'scale-150' : 'scale-100'}`}
        />
      </div>

      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Hash className="w-4 h-4" />
          Seed: <span className="text-indigo-400 font-mono">{seed}</span>
        </div>
        <button
          onClick={handleCopyPrompt}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm
            bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-green-400" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy prompt
            </>
          )}
        </button>
      </div>
    </div>
  )
}
