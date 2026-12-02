import type { Session } from '@supabase/supabase-js'
import { create } from 'zustand'

import type { AuthErrorKind } from '@/shared/lib/getAuthErrorKind'

interface AuthState {
	session: Session | null
	isLoading: boolean
	errorKind: AuthErrorKind | null
}

export const useAuthStore = create<AuthState>(() => ({
	session: null,
	isLoading: true,
	errorKind: null
}))
