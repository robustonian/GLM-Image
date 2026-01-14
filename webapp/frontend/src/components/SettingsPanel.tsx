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

const MEGAPIXEL_PRESETS = [
  { label: '0.5', value: 0.5 },
  { label: '1.0', value: 1.0 },
  { label: '1.5', value: 1.5 },
  { label: '2.0', value: 2.0 },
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
    const megapixels = (width * height) / 1_000_000
    onSettingsChange({ ...settings, width, height, megapixels })
  }

  const handleWidthChange = (newWidth: number) => {
    const roundedWidth = Math.round(newWidth / 32) * 32
    const clampedWidth = Math.max(256, Math.min(2048, roundedWidth))

    if (aspectRatioLocked && settings.width > 0) {
      const aspectRatio = settings.height / settings.width
      const newHeight = Math.round((clampedWidth * aspectRatio) / 32) * 32
      const clampedHeight = Math.max(256, Math.min(2048, newHeight))
      const megapixels = (clampedWidth * clampedHeight) / 1_000_000
      onSettingsChange({ ...settings, width: clampedWidth, height: clampedHeight, megapixels })
    } else {
      const megapixels = (clampedWidth * settings.height) / 1_000_000
      onSettingsChange({ ...settings, width: clampedWidth, megapixels })
    }
  }

  const handleHeightChange = (newHeight: number) => {
    const roundedHeight = Math.round(newHeight / 32) * 32
    const clampedHeight = Math.max(256, Math.min(2048, roundedHeight))

    if (aspectRatioLocked && settings.height > 0) {
      const aspectRatio = settings.width / settings.height
      const newWidth = Math.round((clampedHeight * aspectRatio) / 32) * 32
      const clampedWidth = Math.max(256, Math.min(2048, newWidth))
      const megapixels = (clampedWidth * clampedHeight) / 1_000_000
      onSettingsChange({ ...settings, width: clampedWidth, height: clampedHeight, megapixels })
    } else {
      const megapixels = (settings.width * clampedHeight) / 1_000_000
      onSettingsChange({ ...settings, height: clampedHeight, megapixels })
    }
  }

  const handleMegapixelsChange = (newMegapixels: number) => {
    const targetPixels = newMegapixels * 1_000_000
    const aspectRatio = settings.width / settings.height

    // Calculate new dimensions maintaining aspect ratio
    let newHeight = Math.sqrt(targetPixels / aspectRatio)
    let newWidth = aspectRatio * newHeight

    // Round to nearest 32
    newWidth = Math.round(newWidth / 32) * 32
    newHeight = Math.round(newHeight / 32) * 32

    // Clamp to valid range
    newWidth = Math.max(256, Math.min(2048, newWidth))
    newHeight = Math.max(256, Math.min(2048, newHeight))

    // Recalculate actual megapixels after rounding
    const actualMegapixels = (newWidth * newHeight) / 1_000_000

    onSettingsChange({ ...settings, width: newWidth, height: newHeight, megapixels: actualMegapixels })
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

      {/* Megapixels */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label className="text-sm font-medium text-slate-300">Megapixels</label>
          <span className="text-sm text-indigo-400">{settings.megapixels.toFixed(2)} MP</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {MEGAPIXEL_PRESETS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => handleMegapixelsChange(preset.value)}
              disabled={disabled}
              className={`px-2 py-1.5 text-sm rounded-lg transition-all
                ${Math.abs(settings.megapixels - preset.value) < 0.1
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                }
                disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {preset.label} MP
            </button>
          ))}
        </div>
        <input
          type="range"
          value={settings.megapixels}
          onChange={(e) => handleMegapixelsChange(Number(e.target.value))}
          min={0.25}
          max={4.0}
          step={0.05}
          disabled={disabled}
          className="slider-track"
        />
        <p className="text-xs text-slate-500">
          Adjusts resolution while maintaining aspect ratio ({(settings.width / settings.height).toFixed(2)}:1)
        </p>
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
          {(['none', 'fp8', 'nf4'] as QuantizationMode[]).map((q) => (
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
              {q === 'none' ? 'Full' : q.toUpperCase()}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500">Lower bit = less VRAM, slightly lower quality</p>
      </div>
    </div>
  )
}
