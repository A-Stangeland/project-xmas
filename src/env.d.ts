interface ImportMetaEnv {
  readonly PUBLIC_SUPABASE_URL?: string;
  readonly PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly PUBLIC_FAMILY_EMAIL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
