/**
 * Permission keys (same catalogue as the API). Screens and menus check these; the
 * Roles screen stores permission ids.
 */
export const Permission = {
  LoginWeb: 'login:web',
  DashboardView: 'dashboard:view',
  ProfileView: 'profile:view',
  ReportsView: 'reports:view',
  UsersView: 'users:view',
  UsersCreate: 'users:create',
  UsersUpdate: 'users:update',
  UsersDelete: 'users:delete',
  RolesView: 'roles:view',
  RolesCreate: 'roles:create',
  RolesUpdate: 'roles:update',
  RolesDelete: 'roles:delete',
  SurgeonsView: 'surgeons:view',
  SurgeonsCreate: 'surgeons:create',
  SurgeonsUpdate: 'surgeons:update',
  SurgeonsDelete: 'surgeons:delete',
  PatientsView: 'patients:view',
  CasesView: 'cases:view',
  CasesCorrect: 'cases:correct',
  CasesDelete: 'cases:delete',
  FollowupsAdd: 'followups:add',
  LovsView: 'lovs:view',
  LovsCreate: 'lovs:create',
  LovsUpdate: 'lovs:update',
  LovsDelete: 'lovs:delete',
  AuditLogsView: 'audit-logs:view',
  PublicDashboardManage: 'public-dashboard:manage',
} as const;

export type PermissionKey = (typeof Permission)[keyof typeof Permission];
