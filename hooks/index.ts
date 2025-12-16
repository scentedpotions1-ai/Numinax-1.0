// React Query-based hooks for better caching and performance
export { useUser } from './useUser'
export { useUserRoles } from './useUserRoles'
export { useMyClinic } from './useMyClinic'
export { useMyClients } from './useMyClients'
export { useProfile } from './useProfile'

// Legacy hooks (deprecated - use React Query hooks above)
// These are kept for backwards compatibility but should be migrated
export * from './useSupabase'
