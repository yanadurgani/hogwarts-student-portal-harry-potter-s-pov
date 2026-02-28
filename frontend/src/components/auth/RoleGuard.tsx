import React from 'react';
import { Navigate } from '@tanstack/react-router';
import { useAuthContext } from '../../lib/authContext';
import { Role } from '../../backend';

interface RoleGuardProps {
  requiredRole: Role;
  children: React.ReactNode;
}

export function RoleGuard({ requiredRole, children }: RoleGuardProps) {
  const { session } = useAuthContext();

  if (!session) {
    return <Navigate to="/" />;
  }

  if (session.role !== requiredRole) {
    const dashboardMap: Record<Role, string> = {
      [Role.investor]: '/investor/dashboard',
      [Role.buyer]: '/buyer/dashboard',
      [Role.seller]: '/seller/dashboard',
    };
    return <Navigate to={dashboardMap[session.role]} />;
  }

  return <>{children}</>;
}
