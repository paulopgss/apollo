import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/auth.service';
import { trpc } from '@/lib/trpc';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const setUser = useAuth((state) => state.setUser);
  const setBackendUser = useAuth((state) => state.setBackendUser);
  const setLoading = useAuth((state) => state.setLoading);
  const user = useAuth((state) => state.user);

  // Busca dados do usuário no backend
  const { data: backendUserData } = trpc.user.getMe.useQuery(undefined, {
    enabled: !!user,
  });

  useEffect(() => {
    if (backendUserData) {
      setBackendUser(backendUserData as any);
    }
  }, [backendUserData, setBackendUser]);

  useEffect(() => {
    // Observa mudanças no estado de autenticação do Firebase
    const unsubscribe = authService.onAuthStateChange(async (user) => {
      if (user) {
        // Atualiza o token no localStorage
        const token = await user.getIdToken();
        localStorage.setItem('firebase_token', token);
      } else {
        setBackendUser(null);
      }
      setUser(user);
    });

    return () => unsubscribe();
  }, [setUser, setLoading, setBackendUser]);

  return <>{children}</>;
}
