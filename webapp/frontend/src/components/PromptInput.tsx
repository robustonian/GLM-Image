import { Lightbulb } from 'lucide-react'

interface PromptInputProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

const PRESETS = [
  "A serene Japanese garden with cherry blossoms",
  "Cyberpunk city at night with neon lights",
  "Watercolor painting of a mountain landscape",
  "Portrait of a cat wearing a crown, renaissance style",
]

export default function PromptInput({ value, onChange, disabled }: PromptInputProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-300">Prompt</label>
        <span className="text-xs text-slate-500">{value.length} characters</span>
      </div>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="Describe the image you want to generate..."
        rows={4}
        className="input-field resize-none"
      />

      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-slate-500 flex items-center gap-1">
          <Lightbulb className="w-3 h-3" />
          Try:
        </span>
        {PRESETS.map((preset, i) => (
          <button
            key={i}
            onClick={() => onChange(preset)}
            disabled={disabled}
            className="text-xs px-3 py-1.5 rounded-full bg-slate-700/50 text-slate-300
              hover:bg-indigo-600/30 hover:text-indigo-300 transition-colors
              disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {preset.slice(0, 30)}...
          </button>
        ))}
      </div>
    </div>
  )
}
