import { useEffect } from 'react'
import { History, RefreshCw, Trash2, ImageIcon, Wand2 } from 'lucide-react'
import type { GalleryItem } from '../App'

interface GalleryProps {
  items: GalleryItem[]
  onItemClick: (item: GalleryItem) => void
  onItemDelete: (id: string) => void
  onRefresh: () => void
}

export default function Gallery({ items, onItemClick, onItemDelete, onRefresh }: GalleryProps) {
  useEffect(() => {
    onRefresh()
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-lg font-semibold text-white">
          <History className="w-5 h-5 text-indigo-400" />
          Gallery
        </div>
        <button
          onClick={onRefresh}
          className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          title="Refresh gallery"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No images generated yet</p>
          <p className="text-sm">Your creations will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="group relative aspect-square rounded-lg overflow-hidden cursor-pointer
                ring-2 ring-transparent hover:ring-indigo-500/50 transition-all"
              onClick={() => onItemClick(item)}
            >
              <img
                src={`data:image/png;base64,${item.image}`}
                alt=""
                className="w-full h-full object-cover"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent
                opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-0 inset-x-0 p-2">
                  <div className="flex items-center gap-1 text-xs text-white/80 mb-1">
                    {item.mode === 't2i' ? (
                      <Wand2 className="w-3 h-3" />
                    ) : (
                      <ImageIcon className="w-3 h-3" />
                    )}
                    <span>{item.width}x{item.height}</span>
                  </div>
                  <p className="text-xs text-white/60 line-clamp-2">
                    {item.prompt}
                  </p>
                </div>
              </div>

              {/* Delete button */}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onItemDelete(item.id)
                }}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-red-500/80 text-white
                  opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
