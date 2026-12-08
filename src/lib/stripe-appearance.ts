import type { Appearance } from '@stripe/stripe-js'

// Stripe 的 iframe 运行在独立沙盒内，无法继承宿主 CSS 变量，这里按 globals.css 的 COUI 色值手动对齐。
export function getCheckoutAppearance(theme: 'light' | 'dark'): Appearance {
  const dark = theme === 'dark'
  const primary = dark ? '#1a8cff' : '#0080ff'
  // 三层明度：卡片底 < 支付方式条目 < 输入框，保证输入框在条目内外都能看清。
  const itemFill = dark ? '#262626' : '#f5f5f5'
  const inputFill = dark ? '#333333' : '#ebebeb'
  const itemRadius = '16px'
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
      // 快捷支付按钮只跟随这个变量；配合 48px 按钮高度得到 COUI 的胶囊形，
      // 其余组件在 rules 里改回 16px。
      borderRadius: '24px',
      focusOutline: `2px solid ${primary}66`,
      focusBoxShadow: 'none',
    },
    rules: {
      // COUI 输入框是无描边的浅色填充，聚焦时只显示主题色描边。
      '.Input': {
        backgroundColor: inputFill,
        borderColor: 'transparent',
        borderRadius: itemRadius,
        boxShadow: 'none',
        padding: '12px 16px',
      },
      '.Input:focus': {
        borderColor: `${primary}66`,
      },
      '.Tab': {
        backgroundColor: itemFill,
        borderColor: 'transparent',
        borderRadius: itemRadius,
        boxShadow: 'none',
      },
      '.Tab--selected': {
        borderColor: primary,
        backgroundColor: dark ? '#19324c' : '#dbedff',
      },
      '.AccordionItem': {
        backgroundColor: itemFill,
        borderColor: 'transparent',
        borderRadius: itemRadius,
        boxShadow: 'none',
      },
      '.AccordionItem--selected': {
        backgroundColor: itemFill,
        borderColor: `${primary}66`,
      },
      '.Block': {
        backgroundColor: itemFill,
        borderColor: 'transparent',
        borderRadius: itemRadius,
        boxShadow: 'none',
      },
      '.PickerItem': {
        borderRadius: itemRadius,
      },
    },
  }
}
