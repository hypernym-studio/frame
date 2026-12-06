import { defineConfig, type UserConfig } from 'vite'

const config: UserConfig = defineConfig({
  server: { hmr: false },
})

export { config as default }
