export const appConfig = {
  appName: 'EventHire',
  isProduction: import.meta.env.PROD,
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
}

export function hasRequiredConfig() {
  return Boolean(appConfig.supabaseUrl && appConfig.supabaseAnonKey)
}
