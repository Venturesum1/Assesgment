import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null

  return (
    <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 sm:px-6">
      <p className="text-sm text-gray-500">
        Page <span className="font-medium">{page}</span> of{' '}
        <span className="font-medium">{pages}</span>
      </p>
      <div className="flex gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 text-gray-600',
            'hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40',
          )}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {Array.from({ length: Math.min(pages, 5) }).map((_, i) => {
          const p = i + 1
          return (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-medium',
                p === page
                  ? 'border-brand-500 bg-brand-50 text-brand-600'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50',
              )}
            >
              {p}
            </button>
          )
        })}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === pages}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 text-gray-600',
            'hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40',
          )}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
