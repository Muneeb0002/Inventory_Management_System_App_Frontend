import { ScreenPlaceholder } from '@/components/ui';
import { ROUTES } from '@/constants/routes';

export default function StaffIndexScreen() {
  return (
    <ScreenPlaceholder
      title="Staff Management"
      routePath="/staff"
      phase="Phase 2"
      access="ADMIN"
      description="List of Admin and Cashier staff accounts with active status badges."
      actions={[{ label: 'Add Staff Member', href: ROUTES.STAFF_NEW }]}
    />
  );
}
