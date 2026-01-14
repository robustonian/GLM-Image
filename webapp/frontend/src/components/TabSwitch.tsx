import { ImagePlus, Wand2 } from 'lucide-react'
import type { Mode } from '../App'

interface TabSwitchProps {
  mode: Mode
  onModeChange: (mode: Mode) => void
}

export default function TabSwitch({ mode, onModeChange }: TabSwitchProps) {
  return (
    <div className="flex gap-2 p-1.5 rounded-xl bg-slate-800/50">
      <button
        onClick={() => onModeChange('t2i')}
        className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-300
          ${mode === 't2i'
            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
            : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
          }`}
      >
        <Wand2 className="w-5 h-5" />
        <span>Text to Image</span>
      </button>
      <button
        onClick={() => onModeChange('i2i')}
        className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-300
          ${mode === 'i2i'
            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
            : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
          }`}
      >
        <ImagePlus className="w-5 h-5" />
        <span>Image to Image</span>
      </button>
    </div>
  )
}
