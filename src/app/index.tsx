import { Redirect } from 'expo-router';

import { ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/store';
import { isAdmin } from '@/utils';

export default function IndexScreen() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  if (!isAuthenticated || !user) {
    return <Redirect href={ROUTES.LOGIN} />;
  }

  return <Redirect href={isAdmin(user) ? ROUTES.DASHBOARD : ROUTES.POS} />;
}
