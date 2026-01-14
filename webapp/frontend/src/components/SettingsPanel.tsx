import { Settings2, Shuffle, Lock } from 'lucide-react'
import type { Settings, QuantizationMode } from '../App'

interface SettingsPanelProps {
  settings: Settings
  onSettingsChange: (settings: Settings) => void
  disabled?: boolean
}

const RESOLUTIONS = [
  { label: '512x512', width: 512, height: 512 },
  { label: '768x768', width: 768, height: 768 },
  { label: '1024x1024', width: 1024, height: 1024 },
  { label: '1024x1152', width: 1024, height: 1152 },
  { label: '1152x1024', width: 1152, height: 1024 },
  { label: '1536x1024', width: 1536, height: 1024 },
]

export default function SettingsPanel({ settings, onSettingsChange, disabled }: SettingsPanelProps) {
  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    onSettingsChange({ ...settings, [key]: value })
  }

  const handleResolutionChange = (width: number, height: number) => {
    onSettingsChange({ ...settings, width, height })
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
        <label className="text-sm font-medium text-slate-300">Resolution</label>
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
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-xs text-slate-500">Width</label>
            <input
              type="number"
              value={settings.width}
              onChange={(e) => updateSetting('width', Math.round(Number(e.target.value) / 32) * 32)}
              step={32}
              min={256}
              max={2048}
              disabled={disabled}
              className="input-field text-sm mt-1"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-slate-500">Height</label>
            <input
              type="number"
              value={settings.height}
              onChange={(e) => updateSetting('height', Math.round(Number(e.target.value) / 32) * 32)}
              step={32}
              min={256}
              max={2048}
              disabled={disabled}
              className="input-field text-sm mt-1"
            />
          </div>
        </div>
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
