/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Laravel API, including the `/api` prefix. */
  readonly VITE_API_BASE_URL?: string;
  /** Optional public origin serving Laravel storage files. */
  readonly VITE_API_ORIGIN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
