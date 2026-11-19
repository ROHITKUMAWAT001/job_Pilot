"use server";

import { revalidatePath } from "next/cache";

import { createInsforgeServer } from "@/lib/insforge-server";
import {
  getProfileValidationErrors,
  getMissingProfileFields,
  getProfileCompletion,
  isProfileComplete,
  splitCommaSeparated,
} from "@/lib/profile";
import type {
  ProfileActionResult,
  ProfileFormState,
  WorkExperience,
} from "@/types/profile";

const MAX_RESUME_SIZE = 5 * 1024 * 1024;

type ProfilePayload = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  current_title: string;
  experience_level: string;
  years_experience: number | null;
  skills: string[];
  industries: string[];
  work_experience: WorkExperience[];
  education: {
    degree: string;
    fieldOfStudy: string;
    institution: string;
    graduationYear: string;
  };
  job_titles_seeking: string[];
  remote_preference: string;
  preferred_locations: string[];
  salary_expectation: string | null;
  cover_letter_tone: string;
  linkedin_url: string | null;
  portfolio_url: string | null;
  work_authorization: string;
  is_complete: boolean;
  completion_percentage: number;
  missing_fields: string[];
  resume_pdf_url?: string;
  resume_pdf_key?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProfileFormState(value: unknown): value is ProfileFormState {
  if (!isRecord(value)) return false;
  return (
    typeof value.fullName === "string" &&
    typeof value.email === "string" &&
    typeof value.phone === "string" &&
    typeof value.location === "string" &&
    typeof value.currentTitle === "string" &&
    typeof value.experienceLevel === "string" &&
    typeof value.yearsExperience === "string" &&
    Array.isArray(value.skills) &&
    value.skills.every((item) => typeof item === "string") &&
    Array.isArray(value.industries) &&
    value.industries.every((item) => typeof item === "string") &&
    Array.isArray(value.experiences) &&
    value.experiences.length <= 3 &&
    value.experiences.every(
      (experience) =>
        isRecord(experience) &&
        typeof experience.company === "string" &&
        typeof experience.title === "string" &&
        typeof experience.startDate === "string" &&
        typeof experience.endDate === "string" &&
        typeof experience.current === "boolean" &&
        typeof experience.responsibilities === "string",
    ) &&
    typeof value.degree === "string" &&
    typeof value.fieldOfStudy === "string" &&
    typeof value.institution === "string" &&
    typeof value.graduationYear === "string" &&
    typeof value.jobTitles === "string" &&
    typeof value.remotePreference === "string" &&
    typeof value.salaryExpectation === "string" &&
    typeof value.preferredLocations === "string" &&
    typeof value.coverLetterTone === "string" &&
    typeof value.linkedin === "string" &&
    typeof value.portfolio === "string" &&
    typeof value.authorization === "string"
  );
}

function getResumeFile(formData: FormData): File | null {
  const value = formData.get("resume");
  return value instanceof File && value.size > 0 ? value : null;
}

function getProfilePayload(
  form: ProfileFormState,
  userId: string,
  authenticatedEmail: string,
): ProfilePayload {
  const yearsExperience = Number.parseInt(form.yearsExperience, 10);
  const missingFields = getMissingProfileFields(form);
  return {
    id: userId,
    full_name: form.fullName.trim(),
    email: authenticatedEmail,
    phone: form.phone.trim(),
    location: form.location.trim(),
    current_title: form.currentTitle.trim(),
    experience_level: form.experienceLevel.toLowerCase(),
    years_experience: Number.isNaN(yearsExperience) ? null : yearsExperience,
    skills: form.skills.map((skill) => skill.trim()).filter(Boolean),
    industries: form.industries.map((industry) => industry.trim()).filter(Boolean),
    work_experience: form.experiences,
    education: {
      degree: form.degree.trim(),
      fieldOfStudy: form.fieldOfStudy.trim(),
      institution: form.institution.trim(),
      graduationYear: form.graduationYear.trim(),
    },
    job_titles_seeking: splitCommaSeparated(form.jobTitles),
    remote_preference: form.remotePreference.toLowerCase(),
    preferred_locations: splitCommaSeparated(form.preferredLocations),
    salary_expectation: form.salaryExpectation.trim() || null,
    cover_letter_tone: form.coverLetterTone.toLowerCase(),
    linkedin_url: form.linkedin.trim() || null,
    portfolio_url: form.portfolio.trim() || null,
    work_authorization: form.authorization.toLowerCase(),
    is_complete: isProfileComplete(form),
    completion_percentage: getProfileCompletion(form),
    missing_fields: missingFields,
  };
}

export async function saveProfile(
  formData: FormData,
): Promise<ProfileActionResult> {
  let uploadedKey: string | null = null;

  try {
    const rawProfile = formData.get("profile");
    if (typeof rawProfile !== "string") {
      return { success: false, error: "Profile details were not provided." };
    }

    let form: unknown;
    try {
      form = JSON.parse(rawProfile);
    } catch {
      return { success: false, error: "Profile details could not be read." };
    }

    if (!isProfileFormState(form)) {
      return { success: false, error: "Please review the profile fields and try again." };
    }

    const fieldErrors = getProfileValidationErrors(form);
    if (Object.keys(fieldErrors).length > 0) {
      return { success: false, fieldErrors };
    }

    const insforge = await createInsforgeServer();
    const { data: userData, error: userError } =
      await insforge.auth.getCurrentUser();

    if (userError || !userData.user) {
      return { success: false, error: "Your session has expired. Please sign in again." };
    }

    const userId = userData.user.id;
    const authenticatedEmail = userData.user.email?.trim();
    if (!authenticatedEmail) {
      return { success: false, error: "Your account email is unavailable. Please sign in again." };
    }
    const { data: existingProfile, error: readError } = await insforge
      .database.from("profiles")
      .select("id, resume_pdf_url, resume_pdf_key")
      .eq("id", userId)
      .maybeSingle();

    if (readError) {
      throw new Error("Could not verify the existing profile.");
    }

    const resume = getResumeFile(formData);
    let resumePdfUrl: string | null = null;
    let resumePdfKey: string | null = null;

    if (resume) {
      if (resume.type !== "application/pdf") {
        return { success: false, error: "Please upload a PDF resume." };
      }
      if (resume.size > MAX_RESUME_SIZE) {
        return { success: false, error: "Resume files must be 5MB or smaller." };
      }

      uploadedKey = `${userId}/${crypto.randomUUID()}.pdf`;
      const { data: uploadData, error: uploadError } = await insforge.storage
        .from("resumes")
        .upload(uploadedKey, resume);

      if (uploadError || !uploadData?.url) {
        return { success: false, error: "We could not upload your resume. Please try again." };
      }
      resumePdfUrl = uploadData.url;
      resumePdfKey = uploadedKey;
    }

    const profilePayload: ProfilePayload = {
      ...getProfilePayload(form, userId, authenticatedEmail),
      ...(resumePdfUrl
        ? { resume_pdf_url: resumePdfUrl, resume_pdf_key: resumePdfKey ?? undefined }
        : {}),
    };

    const writeResult = existingProfile
      ? await insforge
          .database.from("profiles")
          .update(profilePayload)
          .eq("id", userId)
      : await insforge.database.from("profiles").insert([profilePayload]);

    if (writeResult.error) {
      throw new Error("Could not save your profile.");
    }

    if (
      uploadedKey &&
      existingProfile?.resume_pdf_key &&
      existingProfile.resume_pdf_key !== uploadedKey
    ) {
      const { error: oldResumeCleanupError } = await insforge.storage
        .from("resumes")
        .remove(existingProfile.resume_pdf_key);
      if (oldResumeCleanupError) {
        console.error("[actions/profile] old resume cleanup failed", oldResumeCleanupError);
      }
    }

    revalidatePath("/profile");
    return {
      success: true,
      message: `Profile saved at ${getProfileCompletion(form)}% complete.`,
      resumePdfUrl: resumePdfUrl ?? existingProfile?.resume_pdf_url ?? null,
    };
  } catch (error) {
    console.error("[actions/profile]", error);
    if (uploadedKey) {
      try {
        const insforge = await createInsforgeServer();
        const { error: cleanupError } = await insforge.storage
          .from("resumes")
          .remove(uploadedKey);
        if (cleanupError) {
          console.error("[actions/profile] resume cleanup failed", cleanupError);
        }
      } catch (cleanupError) {
        console.error("[actions/profile] resume cleanup failed", cleanupError);
      }
    }
    return {
      success: false,
      error: "Failed to save your profile. Please try again.",
    };
  }
}
