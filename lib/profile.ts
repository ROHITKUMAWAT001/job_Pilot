import type {
  ProfileFormState,
  ProfileRow,
  WorkExperience,
} from "@/types/profile";

export const DEFAULT_PROFILE_FORM: ProfileFormState = {
  fullName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  portfolio: "",
  authorization: "",
  currentTitle: "",
  experienceLevel: "",
  yearsExperience: "",
  skills: [],
  industries: [],
  experiences: [
    {
      company: "",
      title: "",
      startDate: "",
      endDate: "",
      current: false,
      responsibilities: "",
    },
  ],
  degree: "",
  fieldOfStudy: "",
  institution: "",
  graduationYear: "",
  jobTitles: "",
  remotePreference: "",
  salaryExpectation: "",
  preferredLocations: "",
  coverLetterTone: "",
};

function stringValue(value: string | null | undefined, fallback = ""): string {
  return value ?? fallback;
}

function selectValue(
  value: string | null,
  options: string[],
): string {
  const normalized = value
    ?.trim()
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .replace(/\s+level$/, "");
  return (
    options.find(
      (option) =>
        option
          .toLowerCase()
          .replace(/[_-]/g, " ")
          .replace(/\s+level$/, "") === normalized,
    ) ?? ""
  );
}

export type ProfileValidationErrors = Partial<
  Record<keyof ProfileFormState, string>
>;

export function getProfileValidationErrors(
  form: ProfileFormState,
): ProfileValidationErrors {
  const errors: ProfileValidationErrors = {};
  const allowedValues: Array<[string, string, string[]]> = [
    ["work authorization", form.authorization, [
      "Citizen",
      "Permanent Resident",
      "Visa Required",
    ]],
    ["experience level", form.experienceLevel, [
      "Junior",
      "Mid-level",
      "Senior",
      "Lead",
    ]],
    ["remote preference", form.remotePreference, [
      "Any",
      "Remote",
      "Hybrid",
      "Onsite",
    ]],
    ["cover letter tone", form.coverLetterTone, [
      "Formal",
      "Casual",
      "Enthusiastic",
    ]],
  ];

  for (const [label, value, options] of allowedValues) {
    if (value && !options.includes(value)) {
      const field =
        label === "work authorization"
          ? "authorization"
          : label === "experience level"
            ? "experienceLevel"
            : label === "remote preference"
              ? "remotePreference"
              : "coverLetterTone";
      errors[field] = `Select a valid ${label}.`;
    }
  }

  if (form.yearsExperience && !/^\d{1,2}$/.test(form.yearsExperience.trim())) {
    errors.yearsExperience = "Enter years as a whole number.";
  }

  if (
    form.phone &&
    !/^(?:\+91[\s-]?)?[6-9]\d{9}$/.test(form.phone.trim())
  ) {
    errors.phone = "Enter a valid 10-digit Indian mobile number.";
  }

  for (const [label, value] of [
    ["LinkedIn URL", form.linkedin],
    ["Portfolio URL", form.portfolio],
  ] as const) {
    if (value) {
      try {
        const url = new URL(value);
        if (!["http:", "https:"].includes(url.protocol)) {
          errors[label === "LinkedIn URL" ? "linkedin" : "portfolio"] =
            `${label} must use a valid web URL.`;
        }
      } catch {
        errors[label === "LinkedIn URL" ? "linkedin" : "portfolio"] =
          `${label} must use a valid web URL.`;
      }
    }
  }

  if (form.graduationYear && !/^\d{4}$/.test(form.graduationYear.trim())) {
    errors.graduationYear = "Enter a four-digit graduation year.";
  }

  return errors;
}

export function validateProfileForm(form: ProfileFormState): string | null {
  const errors = getProfileValidationErrors(form);
  return Object.values(errors)[0] ?? null;
}

function normalizeExperiences(value: WorkExperience[] | null | undefined): WorkExperience[] {
  return Array.isArray(value) ? value : [];
}

function hasCompletedExperience(experience: WorkExperience): boolean {
  return Boolean(
    experience.company.trim() &&
      experience.title.trim() &&
      experience.startDate.trim() &&
      (experience.current || experience.endDate.trim()) &&
      experience.responsibilities.trim(),
  );
}

function hasEducation(form: ProfileFormState): boolean {
  return Boolean(
    form.degree.trim() &&
      form.fieldOfStudy.trim() &&
      form.institution.trim() &&
      form.graduationYear.trim(),
  );
}

function getRequiredProfileSections(
  form: ProfileFormState,
): Array<{ label: string; complete: boolean }> {
  return [
    { label: "FULL NAME", complete: Boolean(form.fullName.trim()) },
    { label: "EMAIL", complete: Boolean(form.email.trim()) },
    { label: "PHONE", complete: Boolean(form.phone.trim()) },
    { label: "LOCATION", complete: Boolean(form.location.trim()) },
    {
      label: "PROFESSIONAL INFO",
      complete: Boolean(
        form.currentTitle.trim() &&
          form.experienceLevel.trim() &&
          form.yearsExperience.trim(),
      ),
    },
    {
      label: "SKILLS",
      complete: form.skills.some((skill) => Boolean(skill.trim())),
    },
    {
      label: "WORK EXPERIENCE",
      complete: form.experiences.some(hasCompletedExperience),
    },
    { label: "EDUCATION", complete: hasEducation(form) },
    { label: "JOB TITLES", complete: Boolean(form.jobTitles.trim()) },
    {
      label: "REMOTE PREFERENCE",
      complete: Boolean(form.remotePreference.trim()),
    },
  ];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function normalizedExperiences(value: unknown): WorkExperience[] {
  if (!Array.isArray(value)) return [];

  return value.filter(isRecord).map((experience) => ({
    company: typeof experience.company === "string" ? experience.company : "",
    title: typeof experience.title === "string" ? experience.title : "",
    startDate:
      typeof experience.startDate === "string" ? experience.startDate : "",
    endDate: typeof experience.endDate === "string" ? experience.endDate : "",
    current: experience.current === true,
    responsibilities:
      typeof experience.responsibilities === "string"
        ? experience.responsibilities
        : "",
  }));
}

export function parseProfileRow(value: unknown): ProfileRow | null {
  if (!isRecord(value) || typeof value.id !== "string") return null;

  const education = isRecord(value.education) ? value.education : null;
  const yearsExperience =
    typeof value.years_experience === "number" ? value.years_experience : null;

  return {
    id: value.id,
    full_name: typeof value.full_name === "string" ? value.full_name : null,
    email: typeof value.email === "string" ? value.email : null,
    phone: typeof value.phone === "string" ? value.phone : null,
    location: typeof value.location === "string" ? value.location : null,
    current_title:
      typeof value.current_title === "string" ? value.current_title : null,
    experience_level:
      typeof value.experience_level === "string"
        ? value.experience_level
        : null,
    years_experience: yearsExperience,
    skills: stringArray(value.skills),
    industries: stringArray(value.industries),
    work_experience: normalizedExperiences(value.work_experience),
    education: education
      ? {
          degree:
            typeof education.degree === "string" ? education.degree : undefined,
          fieldOfStudy:
            typeof education.fieldOfStudy === "string"
              ? education.fieldOfStudy
              : undefined,
          institution:
            typeof education.institution === "string"
              ? education.institution
              : undefined,
          graduationYear:
            typeof education.graduationYear === "string"
              ? education.graduationYear
              : undefined,
        }
      : null,
    job_titles_seeking: stringArray(value.job_titles_seeking),
    remote_preference:
      typeof value.remote_preference === "string"
        ? value.remote_preference
        : null,
    preferred_locations: stringArray(value.preferred_locations),
    salary_expectation:
      typeof value.salary_expectation === "string"
        ? value.salary_expectation
        : null,
    cover_letter_tone:
      typeof value.cover_letter_tone === "string"
        ? value.cover_letter_tone
        : null,
    linkedin_url:
      typeof value.linkedin_url === "string" ? value.linkedin_url : null,
    portfolio_url:
      typeof value.portfolio_url === "string" ? value.portfolio_url : null,
    work_authorization:
      typeof value.work_authorization === "string"
        ? value.work_authorization
        : null,
    resume_pdf_url:
      typeof value.resume_pdf_url === "string" ? value.resume_pdf_url : null,
    resume_pdf_key:
      typeof value.resume_pdf_key === "string" ? value.resume_pdf_key : null,
    is_complete: value.is_complete === true,
    completion_percentage:
      typeof value.completion_percentage === "number"
        ? value.completion_percentage
        : 0,
    missing_fields: stringArray(value.missing_fields),
  };
}

export function profileStateFromRow(
  row: ProfileRow | null,
  email: string,
): ProfileFormState {
  if (!row) {
    return { ...DEFAULT_PROFILE_FORM, email };
  }

  return {
    fullName: stringValue(row.full_name),
    email,
    phone: stringValue(row.phone),
    location: stringValue(row.location),
    linkedin: stringValue(row.linkedin_url),
    portfolio: stringValue(row.portfolio_url),
    authorization: selectValue(row.work_authorization, [
      "Citizen",
      "Permanent Resident",
      "Visa Required",
    ]),
    currentTitle: stringValue(row.current_title),
    experienceLevel: selectValue(row.experience_level, [
      "Junior",
      "Mid-level",
      "Senior",
      "Lead",
    ]),
    yearsExperience:
      row.years_experience === null ? "" : String(row.years_experience),
    skills: Array.isArray(row.skills) ? row.skills : [],
    industries: Array.isArray(row.industries) ? row.industries : [],
    experiences: normalizeExperiences(row.work_experience),
    degree: stringValue(row.education?.degree),
    fieldOfStudy: stringValue(row.education?.fieldOfStudy),
    institution: stringValue(row.education?.institution),
    graduationYear: stringValue(row.education?.graduationYear),
    jobTitles: row.job_titles_seeking.join(", "),
    remotePreference: selectValue(row.remote_preference, [
      "Any",
      "Remote",
      "Hybrid",
      "Onsite",
    ]),
    salaryExpectation: stringValue(row.salary_expectation),
    preferredLocations: row.preferred_locations.join(", "),
    coverLetterTone: selectValue(row.cover_letter_tone, [
      "Formal",
      "Casual",
      "Enthusiastic",
    ]),
  };
}

export function getMissingProfileFields(form: ProfileFormState): string[] {
  return getRequiredProfileSections(form)
    .filter((section) => !section.complete)
    .map((section) => section.label);
}

export function getProfileCompletion(form: ProfileFormState): number {
  const sections = getRequiredProfileSections(form);
  return Math.round(
    (sections.filter((section) => section.complete).length / sections.length) *
      100,
  );
}

export function isProfileComplete(form: ProfileFormState): boolean {
  return getRequiredProfileSections(form).every((section) => section.complete);
}

export function splitCommaSeparated(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
