// Adzuna API response shape (single job result)
export type AdzunaJob = {
  id: string;
  title: string;
  company: { display_name: string };
  location: { display_name: string };
  description: string;
  redirect_url: string;
  salary_min?: number;
  salary_max?: number;
  salary_is_predicted?: "0" | "1";
  contract_type?: string;
  created: string;
  category: { tag: string; label: string };
};

// AI scoring result for a single job
export type ScoredJob = {
  matchScore: number;
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
};

// Combined Adzuna job + AI scoring — ready for DB insert
export type ScoredAdzunaJob = {
  adzunaJob: AdzunaJob;
  scoring: ScoredJob;
};

// Profile data needed for scoring (subset of DB profile row)
export type ScoringProfile = {
  id: string;
  current_title: string | null;
  experience_level: string | null;
  years_experience: number | null;
  skills: string[];
  industries: string[];
  work_experience: {
    company: string;
    title: string;
    responsibilities: string;
  }[];
  job_titles_seeking: string[];
};

// Result from the discovery orchestrator
export type DiscoveryResult = {
  success: boolean;
  scoredJobs?: ScoredAdzunaJob[];
  totalFound?: number;
  strongMatches?: number;
  error?: string;
};

// Row shape for the jobs table (insert payload)
export type JobInsertPayload = {
  user_id: string;
  run_id: string;
  source: "search";
  source_url: string;
  external_apply_url: string;
  title: string;
  company: string;
  location: string;
  salary: string | null;
  job_type: string;
  about_role: string;
  match_score: number;
  match_reason: string;
  matched_skills: string[];
  missing_skills: string[];
  found_at: string;
};

// Structured dossier shape saved to jobs.company_research JSONB
export type CompanyResearchDossier = {
  companyOverview: string;
  techStack: string[];
  culture: string[];
  whyThisRole: string;
  yourEdge: string[];
  gapsToAddress: string[];
  smartQuestions: string[];
  interviewPrep: string[];
  sources: string[];
};

// Row shape returned from the jobs table (after select)
export type JobRow = {
  id: string;
  run_id: string | null;
  user_id: string;
  source: "search" | "url";
  source_url: string | null;
  external_apply_url: string | null;
  title: string;
  company: string;
  location: string | null;
  salary: string | null;
  job_type: string | null;
  about_role: string | null;
  responsibilities: string[] | null;
  requirements: string[] | null;
  nice_to_have: string[] | null;
  benefits: string[] | null;
  about_company: string | null;
  match_score: number;
  match_reason: string | null;
  matched_skills: string[];
  missing_skills: string[];
  company_research: CompanyResearchDossier | null;
  found_at: string;
};
