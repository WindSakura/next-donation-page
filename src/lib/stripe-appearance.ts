import type { Appearance } from '@stripe/stripe-js'

// Stripe 的 iframe 运行在独立沙盒内，无法继承宿主 CSS 变量，这里按 globals.css 的 COUI 色值手动对齐。
export function getCheckoutAppearance(theme: 'light' | 'dark'): Appearance {
  const dark = theme === 'dark'
  const primary = dark ? '#1a8cff' : '#0080ff'
  const fill = dark ? '#2b2b2b' : '#f2f2f2'
  return {
    theme: dark ? 'night' : 'stripe',
    labels: 'above',
    variables: {
      colorPrimary: primary,
      colorBackground: dark ? '#1e1e1e' : '#ffffff',
      colorText: dark ? '#e6e6e6' : '#1a1a1a',
      colorTextSecondary: dark ? '#a3a3a3' : '#666666',
      colorTextPlaceholder: dark ? '#a3a3a3' : '#757575',
      colorDanger: dark ? '#ff6c61' : '#db382c',
      fontFamily: '"OPPO Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      fontSizeBase: '16px',
      spacingUnit: '4px',
      borderRadius: '16px',
      focusOutline: `2px solid ${primary}66`,
      focusBoxShadow: 'none',
    },
    rules: {
      // COUI 输入框是无描边的浅色填充，聚焦时只显示主题色描边。
      '.Input': {
        backgroundColor: fill,
        borderColor: 'transparent',
        boxShadow: 'none',
        padding: '12px 16px',
      },
      '.Input:focus': {
        borderColor: `${primary}66`,
      },
      '.Tab': {
        backgroundColor: fill,
        borderColor: 'transparent',
        boxShadow: 'none',
      },
      '.Tab--selected': {
        borderColor: primary,
        backgroundColor: dark ? '#19324c' : '#dbedff',
      },
      '.AccordionItem': {
        borderColor: dark ? '#3d3d3d' : '#e0e0e0',
        boxShadow: 'none',
      },
    },
  }
}
