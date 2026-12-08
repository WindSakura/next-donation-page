# Next Donation Page

基于 Next.js App Router、React、Tailwind CSS 和 Stripe Checkout Elements 的个人支持页面。

## 本地运行

需要 Node.js 22.12 或更高版本，建议使用 Node.js 24。统一使用 npm 和仓库中的 `package-lock.json`。

```sh
npm ci
```

复制 `.env.example` 为 `.env.local` 并填写环境变量：

| 变量 | 用途 |
| --- | --- |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe 可发布密钥，进入浏览器 bundle；本地使用 `pk_test_…` |
| `STRIPE_SECRET_KEY` | Stripe 服务端密钥，仅服务端使用；本地使用同一账户的 `sk_test_…` |
| `APP_URL` | 当前站点的 origin。本地为 `http://localhost:3000`；生产为 `https://donate.yakum0.moe` |

`APP_URL` 不能包含路径、查询参数或用户信息，非 localhost 地址必须使用 HTTPS。未配置时兼容现有生产域名。预览部署和自定义域名需要显式设置，否则来自该域名的支付创建请求将被拒绝。Stripe 返回地址使用这个固定 origin，不采用客户端的 `Origin` 或转发主机头。

```sh
npm run dev
```

访问 `http://localhost:3000`。未配置密钥时仍可构建和查看表单，支付功能会显示配置错误。`NEXT_PUBLIC_` 变量在构建时写入前端代码，修改后需要重新构建。

## 校验与构建

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

自动测试使用模拟 Stripe 响应，不会发起真实支付或创建真实 Checkout Session。支付组件测试使用 jsdom、真实 React Stripe Provider 和模拟 Stripe.js SDK，验证主题更新、输入保留、重复提交锁定、失败重试与快捷支付事件。生产启动使用 `npm start`。

`.github/workflows/ci.yml` 会在 main 推送和 PR 上执行安装、lint、类型检查、测试和生产构建，不需要 Stripe 密钥。

部署运行时同样需要上述环境变量。不要把 `.env.local` 或 Stripe 密钥提交到 Git。

## 金额规则

`src/lib/donation.ts` 同时供表单和 API 使用：

- 支持 CNY、USD、HKD、EUR、CAD、GBP、SGD。
- API 接收十进制字符串，例如 `{ "amount": "19.99", "currency": "USD" }`，金额单位为主货币单位。
- 服务端拆分整数和小数，准确转换为整数最小单位；不使用浮点金额乘以 100。
- CNY/HKD 的应用最低金额为 5，其他币种为 1，单次应用上限为 100000。预设金额在同一文件配置。
- 以上是本站的应用门槛，并不替代 Stripe 的结算币种、账户和支付方式限制。若 Stripe 要求更高的最低金额，API 会返回可读提示；请按实际账户调整共享配置。

旧版直接提交整数“分”的请求会返回 400；需要同步部署本轮前端和后端。

## 支付流程

1. 创建接口验证 JSON、金额、币种和请求来源。
2. 前端为每次确认金额生成幂等标识，重试同一次创建时复用，修改金额后生成新标识。
3. 服务端创建 `ui_mode: 'elements'` 的 Stripe Checkout Session，返回 `clientSecret` 和 `sessionId`。前端通过 `CheckoutElementsProvider` 渲染联系方式、支付方式和可用的快捷支付组件，敏感字段仍在 Stripe iframe 内。
4. 前端通过 `checkout.confirm` 确认支付，完成回调和支付方式返回链接进入 `/success?session_id=…`。
5. 结果页通过服务端向 Stripe 查询真实状态，区分已付款、等待到账、尚未完成、过期和查询失败。URL 参数的存在本身不表示付款成功。

查询接口只返回状态、金额和币种，不返回邮箱；支付接口响应禁止缓存，页面不发送 Referrer。

服务端 Stripe SDK 固定为 `23.1.0`，API 显式固定为该 SDK 对应的 `2026-10-28.endive`，与类型定义保持一致。为支持动态浅/深色，支付界面从整页 `embedded_page` 切换为 Checkout Elements，并移除该模式不接受的 `submit_type`；金额精度、幂等键和支付结果判断保持原有规则。后续升级时需要同时核对 SDK 迁移指南、API 版本和 Checkout 参数。此配置仅指定本站请求使用的版本，不修改 Stripe 账户默认 API 版本或其他 webhook 的版本。

回归测试除了模拟业务响应，也使用真实 SDK 和模拟 HTTP 传输，检查 API 版本头、Checkout 参数编码、查询结果以及 Stripe 错误的转换；不会访问 Stripe 或创建支付记录。部署后的实际支付体验仍需在 Stripe 测试模式验收。

本项目没有赞助榜、权益发放或本地捐赠数据库。如增加这些业务，应新增验签、幂等的 Stripe webhook，以支付事件更新持久化记录，并覆盖延迟付款成功和失败事件；不要以浏览器返回页面作为入账依据。

## 界面与主题

页面保留原有动漫背景和战队文案，视觉采用 ColorOS 17（COUI）风格：主题蓝、浅灰 / 纯黑底色、无描边的填充输入框、胶囊按钮与 Chip、分段式主题切换，以及按压缩放反馈。色值和圆角取自 [suqi8/coui](https://github.com/suqi8/coui) 与 [ItosEO/COUI-Kit](https://github.com/ItosEO/COUI-Kit) 的设计参数，集中在 `src/app/globals.css`；这两个库是 Kotlin Compose 组件库，本项目只参考参数，组件仍是 React + Tailwind + Radix。COUI 的平滑圆角通过 CSS `corner-shape` 渐进增强，不支持的浏览器显示普通圆角。桌面使用横向布局，小屏使用单列。动效包括卡片入场、结果页内容依次出现、状态图标弹入、金额 Chip 选中反馈和主题切换滑块，定义在 `globals.css` 的 `coui-*` 类里，只改变 transform、opacity 和 box-shadow，并遵循 `prefers-reduced-motion`。

右上角支持跟随系统、浅色、深色三种主题。Stripe 字段通过官方 Appearance API 在浅色时使用 `stripe`、深色时使用 `night`；颜色配置位于 `src/lib/stripe-appearance.ts`，需要与 `globals.css` 的色值手动保持一致。`next-themes` 的 `resolvedTheme` 同步系统偏好和手动选择，React Stripe Provider 通过 `changeAppearance` 更新字段外观，切换主题不会重新创建 Session 或重挂载输入框。快捷支付按钮的配色只能在创建时指定，所以切换主题时只重建快捷支付这一个元素，它不含用户输入。仅主动点击加载失败后的重试按钮才会重载组件，仍使用同一个 Session。

快捷支付组件将可用的 Link 排在前面，并展开所有可用按钮，不收进溢出菜单。排序和布局不能强制启用 Stripe 判定不可用的钱包；组件保持挂载，按 Stripe 的可用状态事件更新分隔提示，即使没有快捷支付也能使用普通支付表单。

如果 Link 未显示，请检查：

1. 在 Stripe 后台的 [支付方式设置](https://dashboard.stripe.com/settings/payment_methods) 中确认 Link 已启用。服务端保留动态支付方式，不使用固定列表过滤其他支付方式。
2. 在 [支付方式域名](https://dashboard.stripe.com/settings/payment_method_domains) 中注册实际付款页面的完整域名，例如 `donate.yakum0.moe`，并确认域名已启用；仅注册 `yakum0.moe` 不能覆盖其子域名。Link、Apple Pay、Google Pay 均在需要注册的范围内。上线前必须在正式模式注册，仅在测试环境注册不够；自定义域名与 Vercel 预览域名也分别核对。
3. 使用 HTTPS 和受支持的浏览器。按 Stripe 当前说明，Express Checkout 的 Link 支持桌面 Chrome、Edge、Safari 等，但不支持桌面 Firefox 或应用内 WebView；实际展示也受账户、地区与币种限制。

参考 Stripe 官方的 [域名注册说明](https://docs.stripe.com/payments/payment-methods/pmd-registration) 和 [Express Checkout 可用性说明](https://docs.stripe.com/elements/express-checkout-element)。测试中的模拟钱包事件仅验证前端配置与状态处理，不能证明正式账户已提供 Link。支付界面改动需要前后端一起部署。发布后建议在测试模式验证银行卡、钱包和跳转支付方式。

## 依赖说明

已迁移到 Next.js 16 / React 19，使用 ESLint 独立命令和 flat config。当前 Next.js lint 插件的 peer 范围需要 ESLint 9；开发依赖中对 `@typescript-eslint/typescript-estree` 的 `minimatch` 使用限定范围的 11.x 补丁 override，以处理旧版本的 glob 放大问题。升级该 lint 工具链后应重新评估并移除 override。
