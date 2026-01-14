import { useCallback } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'

interface ImageUploadProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  onImageSizeDetected?: (width: number, height: number) => void
  disabled?: boolean
}

export default function ImageUpload({ images, onImagesChange, onImageSizeDetected, disabled }: ImageUploadProps) {
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    if (disabled) return

    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'))
    processFiles(files)
  }, [disabled, images, onImagesChange, onImageSizeDetected])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled || !e.target.files) return
    const files = Array.from(e.target.files)
    processFiles(files)
  }, [disabled, images, onImagesChange, onImageSizeDetected])

  const processFiles = (files: File[]) => {
    files.forEach((file, index) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result) {
          const dataUrl = e.target.result as string
          onImagesChange([...images, dataUrl])

          // Detect image size for the first uploaded image
          if (index === 0 && images.length === 0 && onImageSizeDetected) {
            const img = new Image()
            img.onload = () => {
              // Round to nearest multiple of 32
              const width = Math.round(img.width / 32) * 32
              const height = Math.round(img.height / 32) * 32
              // Clamp to valid range
              const clampedWidth = Math.max(256, Math.min(2048, width))
              const clampedHeight = Math.max(256, Math.min(2048, height))
              onImageSizeDetected(clampedWidth, clampedHeight)
            }
            img.src = dataUrl
          }
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    onImagesChange(images.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-slate-300">Reference Images</label>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors
          ${disabled
            ? 'border-slate-700 bg-slate-800/30 cursor-not-allowed'
            : 'border-slate-600 hover:border-indigo-500/50 hover:bg-indigo-500/5 cursor-pointer'
          }`}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        <Upload className="w-10 h-10 mx-auto text-slate-500 mb-3" />
        <p className="text-slate-400">Drag & drop images here or click to browse</p>
        <p className="text-xs text-slate-500 mt-1">First image sets output resolution automatically</p>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {images.map((img, i) => (
            <div key={i} className="relative group aspect-square rounded-lg overflow-hidden">
              <img src={img} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => removeImage(i)}
                disabled={disabled}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-red-500/80 text-white
                  opacity-0 group-hover:opacity-100 transition-opacity
                  hover:bg-red-500 disabled:cursor-not-allowed"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-0 inset-x-0 p-2 bg-gradient-to-t from-black/60 to-transparent">
                <div className="flex items-center gap-1 text-xs text-white/80">
                  <ImageIcon className="w-3 h-3" />
                  Image {i + 1}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
