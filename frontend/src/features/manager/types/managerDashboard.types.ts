
export interface ManagerDashboard {
  generatedAtUtc: string;
  summary: DashboardSummary;
  editRequests: EditRequestStatistics;
  casesByModule: ModuleStatistics[];
  dailyActivity: DailyActivity[];
  recentActivity: AuditLogListItem[];
}

export interface DashboardSummary {
  activeEmployees: number;
  deactivatedEmployees: number;
  pendingRegistrations: number;
  publishedCases: number;
}

export interface EditRequestStatistics {
  pending: number;
  approved: number;
  rejected: number;
  outdatedPending: number;
  total: number;
}

export interface ModuleStatistics {
  moduleId: number;
  moduleName: string;
  moduleArabicName: string | null;
  caseCount: number;
}

export interface DailyActivity {
  date: string;
  casesCreated: number;
  casesUpdated: number;
  editRequestsSubmitted: number;
  editRequestsApproved: number;
  editRequestsRejected: number;
}

export interface AuditLogListItem {
  auditLogId: number;
  actorUserId: string | null;
  actorName: string | null;
  actorEmail: string | null;
  action: string;
  targetType: string;
  targetId: string;
  outcome: string;
  occurredAtUtc: string;
}
