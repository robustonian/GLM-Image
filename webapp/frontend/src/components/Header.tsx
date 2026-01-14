import { Sparkles } from 'lucide-react'

export default function Header() {
  return (
    <header className="text-center">
      <div className="inline-flex items-center gap-3 mb-4">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold gradient-text">GLM-Image Studio</h1>
      </div>
      <p className="text-slate-400 text-lg max-w-2xl mx-auto">
        Generate stunning images with text or transform existing ones.
        Powered by GLM-Image's hybrid autoregressive + diffusion architecture.
      </p>
    </header>
  )
}
