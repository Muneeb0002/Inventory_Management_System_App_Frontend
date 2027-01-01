import { ScreenPlaceholder } from '@/components/ui';

export default function NewStaffScreen() {
  return (
    <ScreenPlaceholder
      title="Add Staff Member"
      routePath="/staff/new"
      phase="Phase 2"
      access="ADMIN"
      description="Create staff form (name, email, password min 8 chars, role ADMIN or CASHIER)."
    />
  );
}
