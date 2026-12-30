export interface RelatedCase {
  caseId: number;
  title: string;
  moduleName: string;
}

export interface CaseAttachment {
  attachmentId: number;
  displayFileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedAtUtc: string;
}

export interface CaseDetails {
  caseId: number;
  revisionId: number;
  versionNumber: number;

  createdAtUtc: string;
  publishedAtUtc: string;
  isOwner: boolean;

  moduleId: number;
  moduleName: string;
  moduleArabicName: string | null;

  title: string;
  problemDescription: string;
  errorMessage: string | null;
  rootCause: string | null;
  troubleshootingSteps: string;
  solution: string;
  verificationSteps: string;

  sqlScript: string | null;
  codeExplanation: string | null;
  erpVersion: string | null;
  warningsAndRisks: string | null;

  keywords: string[];
  relatedCases: RelatedCase[];
  attachments: CaseAttachment[];

  authorUserId: string | null;
  authorName: string | null;
  authorEmail: string | null;

  submittedByUserId: string | null;
  submittedByName: string | null;
  submittedByEmail: string | null;
}