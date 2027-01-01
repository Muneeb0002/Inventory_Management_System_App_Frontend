import { Redirect, router } from 'expo-router';
import type { ReactNode } from 'react';

import { EmptyState, Screen } from '@/components/ui';
import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store';
import { isAdmin } from '@/utils';

interface AdminGuardProps {
  children: ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  if (!isAuthenticated || !user) {
    return <Redirect href={ROUTES.LOGIN} />;
  }

  if (!isAdmin(user)) {
    return (
      <Screen edges={['left', 'right', 'bottom']}>
        <EmptyState
          icon="shield-outline"
          title="Admin Access Required"
          description="Only Admin accounts can access this section."
          actionLabel="Go to POS"
          onAction={() => router.replace(ROUTES.POS)}
        />
      </Screen>
    );
  }

  return <>{children}</>;
}
