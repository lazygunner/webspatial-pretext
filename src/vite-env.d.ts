/// <reference types="vite/client" />

declare const __XR_ENV_BASE__: string

declare module '*.md?raw' {
  const content: string
  export default content
}
