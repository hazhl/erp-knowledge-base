
export type CaseSortOption =
  | "relevance"
  | "newest"
  | "oldest"
  | "title";

export interface KnowledgeCase {
  caseId: number;
  revisionId: number;
  title: string;
  moduleId: number;
  moduleName: string;
  moduleArabicName: string | null;
  problemSummary: string;
  versionNumber: number | null;
  createdAtUtc: string;
  publishedAtUtc: string;
  isOwner: boolean;
  keywords: string[];
  relevanceScore?: number;
}

export interface PaginatedCasesResponse {
  items: KnowledgeCase[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  search?: string | null;
  moduleId?: number | null;
  erpVersion?: string | null;
  sortBy: CaseSortOption;
  isSearchApplied: boolean;
}

export interface CaseListParams {
  search?: string;
  moduleId?: number;
  erpVersion?: string;
  sortBy?: CaseSortOption;
  page?: number;
  pageSize?: number;
}
