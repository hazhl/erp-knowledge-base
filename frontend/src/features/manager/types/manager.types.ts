
export interface PendingRegistration {
  registrationRequestId: number;
  requesterUserId: string;
  fullName: string;
  email: string;
  submittedAtUtc: string;
  status: "Pending";
}

export interface RegistrationDecisionResponse {
  registrationRequestId: number;
  status: "Approved" | "Rejected";
  accountStatus: "Active" | "Rejected";
  message: string;
}

export interface RejectRegistrationRequest {
  decisionNote?: string;
}
export interface ManagerEmployee {
  id: string;
  fullName: string;
  email: string;
  accountStatus: "Active" | "Deactivated" | "Pending" | "Rejected";
  createdAtUtc: string;
}

export interface EmployeeStatusResponse {
  id: string;
  fullName: string;
  previousStatus: string;
  accountStatus: "Active" | "Deactivated";
  message: string;
}