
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

export interface AuditLogDetails extends AuditLogListItem {
  metadata: string | null;
}

export interface AuditLogQuery {
  search?: string;
  actorUserId?: string;
  action?: string;
  targetType?: string;
  targetId?: string;
  outcome?: string;
  fromUtc?: string;
  toUtc?: string;
  sortBy?: "newest" | "oldest";
  page?: number;
  pageSize?: number;
}

export interface PaginatedAuditLogsResponse {
  items: AuditLogListItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  search: string | null;
  actorUserId: string | null;
  action: string | null;
  targetType: string | null;
  targetId: string | null;
  outcome: string | null;
  fromUtc: string | null;
  toUtc: string | null;
  sortBy: string;
}
