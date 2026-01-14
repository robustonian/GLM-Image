import { Sparkles, Loader2 } from 'lucide-react'

interface GenerateButtonProps {
  onClick: () => void
  disabled?: boolean
  isGenerating?: boolean
}

export default function GenerateButton({ onClick, disabled, isGenerating }: GenerateButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="btn-primary w-full flex items-center justify-center gap-3 text-lg"
    >
      {isGenerating ? (
        <>
          <Loader2 className="w-6 h-6 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Sparkles className="w-6 h-6" />
          Generate Image
        </>
      )}
    </button>
  )
}
