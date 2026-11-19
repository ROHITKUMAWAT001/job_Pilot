"use client";

import {
  FormEvent,
  type Ref,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";

import { saveProfile } from "@/actions/profile";
import { ConnectedAccounts } from "@/components/profile/ConnectedAccounts";
import { CompletionIndicator } from "@/components/profile/CompletionIndicator";
import { ResumePanel } from "@/components/profile/ResumePanel";
import {
  getProfileValidationErrors,
  getMissingProfileFields,
  getProfileCompletion,
  profileStateFromRow,
} from "@/lib/profile";
import type { ProfileFormState, ProfileRow, WorkExperience } from "@/types/profile";

type ProfileFormProps = {
  initialProfile: ProfileRow | null;
  userEmail: string;
  loadError?: string;
};

function Field({
  label,
  value,
  placeholder,
  onChange,
  error,
  inputRef,
  type = "text",
  disabled = false,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-text-secondary">
        {label}
      </span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        ref={inputRef}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent disabled:bg-surface-secondary disabled:text-text-secondary"
      />
      {error ? <p className="mt-1 text-xs text-error">{error}</p> : null}
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
  error,
  inputRef,
}: {
  label: string;
  value: string;
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
  error?: string;
  inputRef?: Ref<HTMLSelectElement>;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-text-secondary">
        {label}
      </span>
      <select
        value={value}
        aria-invalid={Boolean(error)}
        ref={inputRef}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-text-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent"
      >
        <option value="" disabled>
          Select {label.toLowerCase()}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <p className="mt-1 text-xs text-error">{error}</p> : null}
    </label>
  );
}

export function ProfileForm({
  initialProfile,
  userEmail,
  loadError,
}: ProfileFormProps) {
  const [form, setForm] = useState<ProfileFormState>(() =>
    profileStateFromRow(initialProfile, userEmail),
  );
  const [skillInput, setSkillInput] = useState("");
  const [industryInput, setIndustryInput] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeUrl, setResumeUrl] = useState(
    initialProfile?.resume_pdf_url ?? null,
  );
  const [resumeError, setResumeError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState(loadError ?? "");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ProfileFormState, string>>
  >({});
  const [saveState, setSaveState] = useState<"idle" | "saved">("idle");
  const [isExtracting, setIsExtracting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isResumeGenerated, setIsResumeGenerated] = useState(false);
  const fieldRefs = useRef<
    Partial<Record<keyof ProfileFormState, HTMLElement | null>>
  >({});
  const [isPending, startTransition] = useTransition();

  const completion = useMemo(() => getProfileCompletion(form), [form]);
  const missingFields = useMemo(() => getMissingProfileFields(form), [form]);

  function update<K extends keyof ProfileFormState>(
    key: K,
    value: ProfileFormState[K],
  ): void {
    setForm((current) => ({ ...current, [key]: value }));
    setStatusMessage("");
    setErrorMessage("");
    setSaveState("idle");
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function addTag(
    key: "skills" | "industries",
    value: string,
    clear: (value: string) => void,
  ): void {
    const trimmed = value.trim();
    if (trimmed && !form[key].includes(trimmed)) {
      update(key, [...form[key], trimmed]);
    }
    clear("");
  }

  function updateExperience(
    index: number,
    key: keyof WorkExperience,
    value: string | boolean,
  ): void {
    const experiences = form.experiences.map((experience, experienceIndex) =>
      experienceIndex === index
        ? { ...experience, [key]: value }
        : experience,
    );
    update("experiences", experiences);
  }

  function addExperience(): void {
    if (form.experiences.length < 3) {
      update("experiences", [
        ...form.experiences,
        {
          company: "",
          title: "",
          startDate: "",
          endDate: "",
          current: false,
          responsibilities: "",
        },
      ]);
    }
  }

  function focusFirstError(
    errors: Partial<Record<keyof ProfileFormState, string>>,
  ): void {
    const fieldOrder: Array<keyof ProfileFormState> = [
      "fullName",
      "phone",
      "linkedin",
      "portfolio",
      "authorization",
      "currentTitle",
      "experienceLevel",
      "yearsExperience",
      "degree",
      "fieldOfStudy",
      "institution",
      "graduationYear",
      "jobTitles",
      "remotePreference",
      "salaryExpectation",
      "preferredLocations",
      "coverLetterTone",
    ];

    const firstKey = fieldOrder.find((key) => errors[key]);
    if (firstKey) {
      const element = fieldRefs.current[firstKey];
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.focus();
      }
    }
  }

  async function handleExtract(): Promise<void> {
    if (!resumeFile && !resumeUrl) {
      setResumeError("Please select a resume PDF first.");
      return;
    }

    setIsExtracting(true);
    setResumeError("");
    setErrorMessage("");
    setStatusMessage("");

    try {
      const formData = new FormData();
      if (resumeFile) {
        formData.append("file", resumeFile);
      } else {
        formData.append("useExisting", "true");
      }

      const response = await fetch("/api/resume/extract", {
        method: "POST",
        body: formData,
      });

      const rawText = await response.text();
      let result: { success?: boolean; error?: string; data?: Partial<ProfileFormState> } = {};
      try {
        result = rawText ? (JSON.parse(rawText) as typeof result) : {};
      } catch {
        console.error("[extract] Non-JSON response from server:", rawText.slice(0, 300));
        setErrorMessage("Server error — could not extract profile. Check the console for details.");
        return;
      }

      if (!response.ok || !result.success) {
        setErrorMessage(
          result.error ?? "Failed to extract profile details from this resume.",
        );
        return;
      }

      const extracted: Partial<ProfileFormState> = result.data ?? {};

      setForm((current) => {
        const next: ProfileFormState = { ...current };

        if (extracted.fullName?.trim()) next.fullName = extracted.fullName.trim();
        if (extracted.phone?.trim()) next.phone = extracted.phone.trim();
        if (extracted.location?.trim()) next.location = extracted.location.trim();
        if (extracted.linkedin?.trim()) next.linkedin = extracted.linkedin.trim();
        if (extracted.portfolio?.trim()) next.portfolio = extracted.portfolio.trim();
        if (extracted.authorization?.trim()) next.authorization = extracted.authorization.trim();
        if (extracted.currentTitle?.trim()) next.currentTitle = extracted.currentTitle.trim();
        if (extracted.experienceLevel?.trim()) next.experienceLevel = extracted.experienceLevel.trim();
        if (extracted.yearsExperience?.trim()) next.yearsExperience = extracted.yearsExperience.trim();
        if (Array.isArray(extracted.skills) && extracted.skills.length > 0) {
          const combined = Array.from(new Set([...next.skills, ...extracted.skills]));
          next.skills = combined;
        }
        if (Array.isArray(extracted.industries) && extracted.industries.length > 0) {
          const combined = Array.from(new Set([...next.industries, ...extracted.industries]));
          next.industries = combined;
        }
        if (Array.isArray(extracted.experiences) && extracted.experiences.length > 0) {
          next.experiences = extracted.experiences;
        }
        if (extracted.degree?.trim()) next.degree = extracted.degree.trim();
        if (extracted.fieldOfStudy?.trim()) next.fieldOfStudy = extracted.fieldOfStudy.trim();
        if (extracted.institution?.trim()) next.institution = extracted.institution.trim();
        if (extracted.graduationYear?.trim()) next.graduationYear = extracted.graduationYear.trim();
        if (extracted.jobTitles?.trim()) next.jobTitles = extracted.jobTitles.trim();
        if (extracted.remotePreference?.trim()) next.remotePreference = extracted.remotePreference.trim();
        if (extracted.salaryExpectation?.trim()) next.salaryExpectation = extracted.salaryExpectation.trim();
        if (extracted.preferredLocations?.trim()) next.preferredLocations = extracted.preferredLocations.trim();
        if (extracted.coverLetterTone?.trim()) next.coverLetterTone = extracted.coverLetterTone.trim();

        return next;
      });

      setSaveState("idle");
      setFieldErrors({});
      setStatusMessage(
        "Profile fields extracted from your resume. Review and edit any field below, then click Save Profile.",
      );
    } catch (err) {
      console.error("[extract]", err);
      setErrorMessage(
        "An unexpected error occurred while extracting resume data. Please try again.",
      );
    } finally {
      setIsExtracting(false);
    }
  }

  async function handleGenerateResume(): Promise<void> {
    if (!form.fullName.trim()) {
      setErrorMessage("Please enter your Full Name before generating a resume.");
      const element = fieldRefs.current["fullName"];
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.focus();
      }
      return;
    }

    setIsGenerating(true);
    setErrorMessage("");
    setStatusMessage("");
    setResumeError("");

    try {
      const response = await fetch("/api/resume/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const rawText = await response.text();
      let result: {
        success?: boolean;
        error?: string;
        url?: string;
        viewUrl?: string;
      } = {};
      try {
        result = rawText ? (JSON.parse(rawText) as typeof result) : {};
      } catch {
        console.error(
          "[generate] Non-JSON response from server:",
          rawText.slice(0, 300),
        );
        setErrorMessage(
          "Server error — could not generate resume. Check the console for details.",
        );
        return;
      }

      if (!response.ok || !result.success) {
        setErrorMessage(
          result.error ?? "Failed to generate resume. Please try again.",
        );
        return;
      }

      setResumeUrl(result.url ?? result.viewUrl ?? "/api/resume/view");
      setResumeFile(null);
      setIsResumeGenerated(true);
      setStatusMessage(
        "Resume generated successfully from your profile and saved to storage.",
      );
    } catch (err) {
      console.error("[generate] Network/client error:", err);
      setErrorMessage(
        "An unexpected error occurred while generating your resume.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setErrorMessage("");
    setStatusMessage("");

    const validationErrors = getProfileValidationErrors(form);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      focusFirstError(validationErrors);
      return;
    }

    const payload = new FormData();
    payload.set("profile", JSON.stringify(form));
    if (resumeFile) {
      payload.set("resume", resumeFile);
    }

    startTransition(async () => {
      const result = await saveProfile(payload);
      if (result.success) {
        setFieldErrors({});
        setSaveState("saved");
        setResumeError("");
        if (resumeFile) {
          setIsResumeGenerated(false);
        }
        setResumeUrl(result.resumePdfUrl ?? resumeUrl);
        setStatusMessage(result.message ?? "Profile saved successfully.");
        return;
      }
      const serverFieldErrors = result.fieldErrors ?? {};
      setFieldErrors(serverFieldErrors);
      setErrorMessage(result.error ?? "");
      if (Object.keys(serverFieldErrors).length > 0) {
        focusFirstError(serverFieldErrors);
      }
    });
  }

  return (
    <div className="space-y-5">
      {completion < 100 ? (
        <CompletionIndicator
          completion={completion}
          missingFields={missingFields}
        />
      ) : null}
      <ConnectedAccounts />
      <ResumePanel
        selectedFileName={resumeFile?.name ?? ""}
        existingResumeUrl={resumeUrl}
        onFileSelected={(file) => {
          setResumeFile(file);
          if (file) {
            setIsResumeGenerated(false);
          }
        }}
        onFileError={setResumeError}
        onExtract={handleExtract}
        isExtracting={isExtracting}
        fileError={resumeError}
        onGenerate={handleGenerateResume}
        isGenerating={isGenerating}
        isGenerated={isResumeGenerated}
      />
      {statusMessage ? (
        <p className="rounded-md border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-accent">
          {statusMessage}
        </p>
      ) : null}
      {loadError ? (
        <p className="rounded-md border border-error/20 bg-error/10 px-4 py-3 text-sm text-error">
          {loadError}
        </p>
      ) : null}
      {errorMessage && !loadError ? (
        <p className="rounded-md border border-error/20 bg-error/10 px-4 py-3 text-sm text-error">
          {errorMessage}
        </p>
      ) : null}
      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          <h2 className="text-base font-semibold text-text-primary">
            Profile Information
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            This context is used to accurately represent you in agent
            interactions.
          </p>
          <div className="mt-4 border-t border-border pt-6">
            <h3 className="text-sm font-semibold text-text-primary">Personal Info</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Full Name" value={form.fullName} placeholder="e.g. Alex Johnson" onChange={(value) => update("fullName", value)} />
              <Field label="Email" value={form.email} onChange={(value) => update("email", value)} disabled />
              <Field label="Phone Number" value={form.phone} placeholder="9876543210" onChange={(value) => update("phone", value)} type="tel" error={fieldErrors.phone} inputRef={(element) => { fieldRefs.current.phone = element; }} />
              <Field label="Location" value={form.location} placeholder="City, Country" onChange={(value) => update("location", value)} />
              <Field label="LinkedIn URL" value={form.linkedin} placeholder="https://linkedin.com/in/your-name" onChange={(value) => update("linkedin", value)} error={fieldErrors.linkedin} inputRef={(element) => { fieldRefs.current.linkedin = element; }} />
              <Field label="Portfolio / GitHub" value={form.portfolio} placeholder="https://yourportfolio.com" onChange={(value) => update("portfolio", value)} error={fieldErrors.portfolio} inputRef={(element) => { fieldRefs.current.portfolio = element; }} />
              <SelectField label="Work Authorization" value={form.authorization} error={fieldErrors.authorization} inputRef={(element) => { fieldRefs.current.authorization = element; }} options={[
                { label: "Citizen", value: "Citizen" },
                { label: "Permanent Resident", value: "Permanent Resident" },
                { label: "Visa Required", value: "Visa Required" },
              ]} onChange={(value) => update("authorization", value)} />
            </div>
          </div>
          <div className="mt-7 border-t border-border pt-7">
            <h3 className="text-sm font-semibold text-text-primary">Professional Info</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Current / Recent Job Title" value={form.currentTitle} placeholder="e.g. Frontend Engineer" onChange={(value) => update("currentTitle", value)} inputRef={(element) => { fieldRefs.current.currentTitle = element; }} />
              <div />
              <SelectField label="Experience Level" value={form.experienceLevel} error={fieldErrors.experienceLevel} inputRef={(element) => { fieldRefs.current.experienceLevel = element; }} options={[
                { label: "Junior", value: "Junior" },
                { label: "Mid-level", value: "Mid-level" },
                { label: "Senior", value: "Senior" },
                { label: "Lead", value: "Lead" },
              ]} onChange={(value) => update("experienceLevel", value)} />
              <Field label="Years of Experience" value={form.yearsExperience} placeholder="e.g. 4" onChange={(value) => update("yearsExperience", value)} type="number" error={fieldErrors.yearsExperience} inputRef={(element) => { fieldRefs.current.yearsExperience = element; }} />
            </div>
            <div className="mt-4">
              <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-text-secondary">Skills</span>
              <div className="flex gap-2">
                <input value={skillInput} placeholder="Add a skill" onChange={(event) => setSkillInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addTag("skills", skillInput, setSkillInput); } }} className="h-10 min-w-0 flex-1 rounded-md border border-border px-3 text-sm outline-none placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent" />
                <button type="button" onClick={() => addTag("skills", skillInput, setSkillInput)} className="rounded-md border border-border bg-surface px-4 py-2 text-xs font-medium text-text-primary shadow-sm transition-colors hover:bg-surface-secondary">Add</button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {form.skills.map((skill) => (
                  <span key={skill} className="inline-flex items-center gap-1 rounded-md bg-surface-secondary px-2.5 py-1 text-xs text-text-primary">
                    {skill}
                    <button type="button" onClick={() => update("skills", form.skills.filter((item) => item !== skill))} className="text-text-muted hover:text-text-primary">×</button>
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-text-secondary">Industries</span>
              <div className="flex gap-2">
                <input value={industryInput} placeholder="Add an industry" onChange={(event) => setIndustryInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addTag("industries", industryInput, setIndustryInput); } }} className="h-10 min-w-0 flex-1 rounded-md border border-border px-3 text-sm outline-none placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent" />
                <button type="button" onClick={() => addTag("industries", industryInput, setIndustryInput)} className="rounded-md border border-border bg-surface px-4 py-2 text-xs font-medium text-text-primary shadow-sm transition-colors hover:bg-surface-secondary">Add</button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {form.industries.map((industry) => (
                  <span key={industry} className="inline-flex items-center gap-1 rounded-md bg-surface-secondary px-2.5 py-1 text-xs text-text-primary">
                    {industry}
                    <button type="button" onClick={() => update("industries", form.industries.filter((item) => item !== industry))} className="text-text-muted hover:text-text-primary">×</button>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-7 border-t border-border pt-7">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text-primary">Work Experience (Max 3)</h3>
              {form.experiences.length < 3 ? (
                <button type="button" onClick={addExperience} className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary shadow-sm transition-colors hover:bg-surface-secondary">+ Add Role</button>
              ) : null}
            </div>
            <div className="mt-4 space-y-4">
              {form.experiences.map((experience, index) => (
                <div key={index} className="rounded-lg border border-border bg-surface-secondary/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-text-secondary">Role {index + 1}</span>
                    {form.experiences.length > 1 ? (
                      <button type="button" onClick={() => update("experiences", form.experiences.filter((_, i) => i !== index))} className="text-xs text-error hover:underline">Remove</button>
                    ) : null}
                  </div>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <Field label="Company" value={experience.company} placeholder="Company Name" onChange={(value) => updateExperience(index, "company", value)} />
                    <Field label="Job Title" value={experience.title} placeholder="Title" onChange={(value) => updateExperience(index, "title", value)} />
                    <Field label="Start Date" value={experience.startDate} placeholder="MM/YYYY or YYYY" onChange={(value) => updateExperience(index, "startDate", value)} />
                    <Field label="End Date" value={experience.endDate} placeholder="MM/YYYY or Present" disabled={experience.current} onChange={(value) => updateExperience(index, "endDate", value)} />
                  </div>
                  <label className="mt-3 flex items-center gap-2 text-xs text-text-secondary">
                    <input type="checkbox" checked={experience.current} onChange={(event) => updateExperience(index, "current", event.target.checked)} className="rounded border-border" />
                    Currently working here
                  </label>
                  <label className="mt-3 block">
                    <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-text-secondary">Key Responsibilities / Achievements</span>
                    <textarea value={experience.responsibilities} placeholder="Summary of duties and accomplishments" onChange={(event) => updateExperience(index, "responsibilities", event.target.value)} rows={3} className="w-full rounded-md border border-border bg-surface p-2.5 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent" />
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-7 border-t border-border pt-7">
            <h3 className="text-sm font-semibold text-text-primary">Education</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Highest Degree" value={form.degree} placeholder="E.g. Bachelor's, Master's" onChange={(value) => update("degree", value)} />
              <Field label="Field of Study" value={form.fieldOfStudy} placeholder="E.g. Computer Science" onChange={(value) => update("fieldOfStudy", value)} />
              <Field label="Institution Name" value={form.institution} placeholder="E.g. University Name" onChange={(value) => update("institution", value)} />
              <Field label="Graduation Year" value={form.graduationYear} placeholder="YYYY" onChange={(value) => update("graduationYear", value)} error={fieldErrors.graduationYear} inputRef={(element) => { fieldRefs.current.graduationYear = element; }} />
            </div>
          </div>
          <div className="mt-7 border-t border-border pt-7">
            <h3 className="text-sm font-semibold text-text-primary">Job Preferences</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Job Titles Seeking" value={form.jobTitles} placeholder="E.g. Senior Frontend, Full Stack" onChange={(value) => update("jobTitles", value)} />
              <SelectField label="Remote Preference" value={form.remotePreference} error={fieldErrors.remotePreference} inputRef={(element) => { fieldRefs.current.remotePreference = element; }} options={[
                { label: "Any", value: "Any" },
                { label: "Remote", value: "Remote" },
                { label: "Hybrid", value: "Hybrid" },
                { label: "Onsite", value: "Onsite" },
              ]} onChange={(value) => update("remotePreference", value)} />
              <Field label="Salary Expectation (Optional)" value={form.salaryExpectation} placeholder="E.g. $120k+" onChange={(value) => update("salaryExpectation", value)} />
              <div className="md:col-span-2"><Field label="Preferred Locations (Optional)" value={form.preferredLocations} placeholder="E.g. New York, London" onChange={(value) => update("preferredLocations", value)} /></div>
              <SelectField label="Cover Letter Tone" value={form.coverLetterTone} error={fieldErrors.coverLetterTone} inputRef={(element) => { fieldRefs.current.coverLetterTone = element; }} options={[
                { label: "Formal", value: "Formal" },
                { label: "Casual", value: "Casual" },
                { label: "Enthusiastic", value: "Enthusiastic" },
              ]} onChange={(value) => update("coverLetterTone", value)} />
            </div>
          </div>
          <div className="mt-7 border-t border-border pt-6">
            <button
              type="submit"
              disabled={isPending || Boolean(loadError)}
              className="w-full rounded-md bg-accent px-4 py-3 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending
                ? "Saving Profile..."
                : saveState === "saved"
                  ? "Saved"
                  : "Save Profile"}
            </button>
            {statusMessage ? (
              <p
                className="mt-2 text-center text-xs text-success-foreground"
                role="status"
              >
                {statusMessage}
              </p>
            ) : null}
          </div>
        </section>
      </form>
    </div>
  );
}
