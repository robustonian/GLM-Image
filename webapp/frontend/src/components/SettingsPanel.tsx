import { Settings2, Shuffle, Lock, Link, Unlink } from 'lucide-react'
import type { Settings, QuantizationMode, Mode } from '../App'

interface SettingsPanelProps {
  settings: Settings
  onSettingsChange: (settings: Settings) => void
  disabled?: boolean
  mode?: Mode
  aspectRatioLocked?: boolean
  onAspectRatioLockedChange?: (locked: boolean) => void
}

const RESOLUTIONS = [
  { label: '512x512', width: 512, height: 512 },
  { label: '768x768', width: 768, height: 768 },
  { label: '1024x1024', width: 1024, height: 1024 },
  { label: '1024x1152', width: 1024, height: 1152 },
  { label: '1152x1024', width: 1152, height: 1024 },
  { label: '1536x1024', width: 1536, height: 1024 },
]

export default function SettingsPanel({
  settings,
  onSettingsChange,
  disabled,
  mode = 't2i',
  aspectRatioLocked = false,
  onAspectRatioLockedChange
}: SettingsPanelProps) {
  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    onSettingsChange({ ...settings, [key]: value })
  }

  const handleResolutionChange = (width: number, height: number) => {
    onSettingsChange({ ...settings, width, height })
  }

  const handleWidthChange = (newWidth: number) => {
    const roundedWidth = Math.round(newWidth / 32) * 32
    const clampedWidth = Math.max(256, Math.min(2048, roundedWidth))

    if (aspectRatioLocked && settings.width > 0) {
      const aspectRatio = settings.height / settings.width
      const newHeight = Math.round((clampedWidth * aspectRatio) / 32) * 32
      const clampedHeight = Math.max(256, Math.min(2048, newHeight))
      onSettingsChange({ ...settings, width: clampedWidth, height: clampedHeight })
    } else {
      updateSetting('width', clampedWidth)
    }
  }

  const handleHeightChange = (newHeight: number) => {
    const roundedHeight = Math.round(newHeight / 32) * 32
    const clampedHeight = Math.max(256, Math.min(2048, roundedHeight))

    if (aspectRatioLocked && settings.height > 0) {
      const aspectRatio = settings.width / settings.height
      const newWidth = Math.round((clampedHeight * aspectRatio) / 32) * 32
      const clampedWidth = Math.max(256, Math.min(2048, newWidth))
      onSettingsChange({ ...settings, width: clampedWidth, height: clampedHeight })
    } else {
      updateSetting('height', clampedHeight)
    }
  }

  const randomizeSeed = () => {
    updateSetting('seed', Math.floor(Math.random() * 2147483647))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-white">
        <Settings2 className="w-5 h-5 text-indigo-400" />
        Settings
      </div>

      {/* Resolution */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-slate-300">Resolution</label>
          {mode === 'i2i' && onAspectRatioLockedChange && (
            <button
              onClick={() => onAspectRatioLockedChange(!aspectRatioLocked)}
              disabled={disabled}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all
                ${aspectRatioLocked
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-white'
                }
                disabled:opacity-50 disabled:cursor-not-allowed`}
              title={aspectRatioLocked ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
            >
              {aspectRatioLocked ? (
                <>
                  <Link className="w-3.5 h-3.5" />
                  Locked
                </>
              ) : (
                <>
                  <Unlink className="w-3.5 h-3.5" />
                  Unlocked
                </>
              )}
            </button>
          )}
        </div>

        {mode === 't2i' && (
          <div className="grid grid-cols-2 gap-2">
            {RESOLUTIONS.map((res) => (
              <button
                key={res.label}
                onClick={() => handleResolutionChange(res.width, res.height)}
                disabled={disabled}
                className={`px-3 py-2 text-sm rounded-lg transition-all
                  ${settings.width === res.width && settings.height === res.height
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {res.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="text-xs text-slate-500">Width</label>
            <input
              type="number"
              value={settings.width}
              onChange={(e) => handleWidthChange(Number(e.target.value))}
              step={32}
              min={256}
              max={2048}
              disabled={disabled}
              className="input-field text-sm mt-1"
            />
          </div>

          {mode === 'i2i' && (
            <button
              onClick={() => onAspectRatioLockedChange?.(!aspectRatioLocked)}
              disabled={disabled}
              className={`p-3 rounded-xl transition-all mb-0.5
                ${aspectRatioLocked
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-white'
                }
                disabled:opacity-50 disabled:cursor-not-allowed`}
              title={aspectRatioLocked ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
            >
              {aspectRatioLocked ? <Link className="w-5 h-5" /> : <Unlink className="w-5 h-5" />}
            </button>
          )}

          <div className="flex-1">
            <label className="text-xs text-slate-500">Height</label>
            <input
              type="number"
              value={settings.height}
              onChange={(e) => handleHeightChange(Number(e.target.value))}
              step={32}
              min={256}
              max={2048}
              disabled={disabled}
              className="input-field text-sm mt-1"
            />
          </div>
        </div>

        {mode === 'i2i' && (
          <p className="text-xs text-slate-500">
            {aspectRatioLocked
              ? `Aspect ratio locked (${(settings.width / settings.height).toFixed(2)}:1)`
              : 'Upload an image to auto-detect size'}
          </p>
        )}
      </div>

      {/* Steps */}
      <div className="space-y-2">
        <div className="flex justify-between">
          <label className="text-sm font-medium text-slate-300">Steps</label>
          <span className="text-sm text-indigo-400">{settings.steps}</span>
        </div>
        <input
          type="range"
          value={settings.steps}
          onChange={(e) => updateSetting('steps', Number(e.target.value))}
          min={1}
          max={100}
          disabled={disabled}
          className="slider-track"
        />
      </div>

      {/* Guidance Scale */}
      <div className="space-y-2">
        <div className="flex justify-between">
          <label className="text-sm font-medium text-slate-300">Guidance Scale</label>
          <span className="text-sm text-indigo-400">{settings.guidanceScale.toFixed(1)}</span>
        </div>
        <input
          type="range"
          value={settings.guidanceScale}
          onChange={(e) => updateSetting('guidanceScale', Number(e.target.value))}
          min={0.1}
          max={20}
          step={0.1}
          disabled={disabled}
          className="slider-track"
        />
      </div>

      {/* Seed */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-300">Seed</label>
        <div className="flex gap-2">
          <input
            type="number"
            value={settings.seed ?? ''}
            onChange={(e) => updateSetting('seed', e.target.value ? Number(e.target.value) : null)}
            placeholder="Random"
            disabled={disabled}
            className="input-field text-sm flex-1"
          />
          <button
            onClick={randomizeSeed}
            disabled={disabled}
            className="p-3 rounded-xl bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white
              transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Random seed"
          >
            <Shuffle className="w-5 h-5" />
          </button>
          <button
            onClick={() => updateSetting('seed', null)}
            disabled={disabled}
            className={`p-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed
              ${settings.seed === null
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            title="Use random seed each time"
          >
            <Lock className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Quantization */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-300">Quantization</label>
        <div className="grid grid-cols-3 gap-2">
          {(['none', '8bit', '4bit'] as QuantizationMode[]).map((q) => (
            <button
              key={q}
              onClick={() => updateSetting('quantization', q)}
              disabled={disabled}
              className={`px-3 py-2 text-sm rounded-lg transition-all
                ${settings.quantization === q
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                }
                disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {q === 'none' ? 'Full' : q}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500">Lower bit = less VRAM, slightly lower quality</p>
      </div>
    </div>
  )
}
