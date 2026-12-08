///report/report.types.ts

import { FundingSource } from "../../grants/models/grant.model";
import { CollaboratorStatus } from "../../projects/collaborators/models/collaborator.model";

export interface IReportFilter {
  dateFrom?: Date;
  dateTo?: Date;

  grant?: string;
  call?: string;
  workspace?: string;
  organization?: string;
  calendar?: string;
  stage?: string;

  fundingSource?: FundingSource;
}


export interface IDashboardReport {
  portfolio: IPortfolioReport;
  applications: IApplicationReport;
  reviewers: IReviewersReport;
  verifications: IVerificationReport;
  departments: IDepartmentReport[];
}


export interface IPortfolioReport {
  totalProjects: number;
  draftProjects: number;
  approvedProjects: number;
  refusedProjects: number;
  grantedProjects: number;
  completedProjects: number;
  terminatedProjects: number;
  verifiedProjects: number;
}

export interface IApplicationReport {
  total: number;
  submitted: number;
  shortlisted: number;
  notShortlisted: number;
  accepted: number;
  rejected: number;
  shortlistingRate: number;
  acceptanceRate: number;
  averageScore: number | null;
}

export interface IVerificationReport {
  totalVerifications: number;
  submittedVerifications: number;
  verifiedVerifications: number;
  rejectedVerifications: number;
  verificationRate: number;          // percentage, 0-100
  rejectionRate: number;             // percentage, 0-100
  averageScore: number | null;       // null if no scores
  averageReviewTime: number | null;  // in days, null if nothing reviewed yet
  averageVerificationAttempts: number;
}

export interface IReviewersReport {
  totalReviews: number;
  completedReviews: number;
  pendingReviews: number;
  declinedReviews: number;
  rejectedReviews: number;
  completionRate: number;
  averageScore: number | null;
}




export interface ICollaboratorReport {
  // Overall collaboration statistics
  totalCollaborations: number;
  totalCollaborators: number;
  projectsWithCollaborators: number;
  projectsWithoutCollaborators: number;

  // Collaboration status
  pendingCollaborations: number;
  verifiedCollaborations: number;
  declinedCollaborations: number;

  // Collaboration roles (unique members)
  leadCollaborators: number;
  coInvestigators: number;

  // Participation averages
  averageCollaboratorsPerProject: number;
  averageProjectsPerCollaborator: number;

  // Status breakdown
  byStatus: {
    status: CollaboratorStatus;
    count: number;
  }[];

  // Role breakdown
  byRole: {
    role: string;
    count: number;
  }[];

  // Institutional breakdown
  byCollege: {
    college: string;
    count: number;
  }[];

  byDepartment: {
    department: string;
    count: number;
  }[];

  // Project breakdown
  byProject: {
    project: string;
    count: number;
  }[];
}




export interface IResearcherReport {
  totalResearchers: number;

  activeResearchers: number;
  inactiveResearchers: number;

  leadResearchers: number;
  collaboratingResearchers: number;

  maleResearchers: number;
  femaleResearchers: number;
  unknownGender: number;

  activeMaleResearchers: number;
  activeFemaleResearchers: number;
  activeUnknownGender: number;

  researchersWithProjects: number;
  researchersWithoutProjects: number;

  averageProjectsPerResearcher: number;
  averageTeamSize: number;

  byCollege: {
    college: string;
    count: number;
  }[];

  bySpecialization: {
    specialization: string;
    count: number;
  }[];
}





export interface IDepartmentReport {
  _id: string;
  name: string;
  projects: number;
  totalBudget: number;
  completed: number;
  approved: number;
  granted: number;
  terminated: number;
}


export interface IDirectorateFinancialReport {
  _id: string;
  name: string;

  allocated: number;
  committed: number;
  used: number;

  remaining: number;
  unallocated: number;

  utilization: number;
  commitmentRate: number;

  overCommitted: boolean;

  grantCount: number;
  projectCount: number;
}

export interface IFinancialReport {
  totalGrantAmount: number;        // total awarded
  usedGrantBudget: number;         // used
  committedGrantBudget: number;    // committed (approved but not yet spent)
  unallocatedGrantBudget: number;  // awarded - used - committed
  remainingGrantBudget: number;    // awarded - used (keep if other code uses it)
  utilizationRate: number;         // used / awarded * 100
  internalFunding: number;
  externalFunding: number;
}



////

export interface IPhaseReport {
  total: number;
  active: number;
  completed: number;
  terminated: number;
  completionRate: number;
}

export interface IOrganizationMetric {
  organization: string;
  name: string;
  count: number;
}


