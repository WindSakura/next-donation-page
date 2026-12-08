'use client'

import { useSyncExternalStore } from 'react'
import { useTheme } from 'next-themes'
import { Monitor, Sun, Moon } from 'lucide-react'
import { cn } from '@/lib/utils'

const emptySubscribe = () => () => {}
const getClientSnapshot = () => true
const getServerSnapshot = () => false

const THEME_OPTIONS = [
  { value: 'system', label: '跟随系统', Icon: Monitor },
  { value: 'light', label: '浅色', Icon: Sun },
  { value: 'dark', label: '深色', Icon: Moon },
] as const

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  )

  const currentTheme = mounted ? (theme ?? 'system') : null
  const activeIndex = THEME_OPTIONS.findIndex((option) => option.value === currentTheme)

  return (
    <div
      role="group"
      aria-label="界面主题切换"
      className="fixed top-4 right-4 sm:right-6 z-50 max-w-[calc(100vw-2rem)] inline-grid grid-cols-3 p-1 rounded-full border border-white/60 dark:border-white/10 bg-secondary/80 backdrop-blur-2xl"
    >
      {/* COUI 分段控件的滑块：三格等宽，按选中项平移并带一点回弹。 */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute left-1 top-1 bottom-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-segment-thumb shadow-[0_1px_4px_rgba(0,0,0,0.12)] transition-[transform,opacity] duration-300 ease-coui-spring motion-reduce:transition-none',
          activeIndex < 0 && 'opacity-0'
        )}
        style={{ transform: `translateX(${Math.max(activeIndex, 0) * 100}%)` }}
      />
      {THEME_OPTIONS.map(({ value, label, Icon }) => {
        const isActive = currentTheme === value
        return (
          <button
            key={value}
            type="button"
            disabled={!mounted}
            aria-pressed={mounted ? isActive : undefined}
            onClick={() => setTheme(value)}
            className={cn(
              'relative z-10 inline-flex items-center justify-center gap-1.5 h-11 min-h-[44px] px-3 sm:px-4 rounded-full text-xs font-medium whitespace-nowrap transition-[transform,color] duration-200 ease-coui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:opacity-60 disabled:cursor-not-allowed select-none active:scale-[0.95] motion-reduce:transform-none motion-reduce:transition-none',
              isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </button>
        )
      })}
    </div>
  )
}
