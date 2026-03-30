/// <reference types="@webspatial/vite-plugin" />
/// <reference types="vite/client" />

interface Window {
  XR_ENV?: string
}

declare module '*.md?raw' {
  const content: string
  export default content
}
