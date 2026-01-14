interface ProgressBarProps {
  progress: number
  currentStep: number
  totalSteps: number
}

export default function ProgressBar({ progress, currentStep, totalSteps }: ProgressBarProps) {
  const percentage = Math.round(progress * 100)

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-slate-400">
          Step {currentStep} / {totalSteps}
        </span>
        <span className="text-indigo-400 font-medium">{percentage}%</span>
      </div>

      <div className="h-3 rounded-full bg-slate-700/50 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500
            transition-all duration-300 ease-out animate-gradient bg-300%"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="text-xs text-slate-500 text-center">
        {percentage < 100 ? 'Processing... This may take a few minutes.' : 'Almost done!'}
      </p>
    </div>
  )
}
