import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { revalidatePath } from "next/cache";

import { createInsforgeServer } from "@/lib/insforge-server";
import {
  generatePolishedResumeData,
  type ResumeGenerationInput,
} from "@/lib/ai";
import { ResumeDocument } from "@/components/resume/ResumeDocument";
import type { ProfileFormState, WorkExperience } from "@/types/profile";

export async function POST(request: Request): Promise<Response> {
  try {
    return await handleGenerate(request);
  } catch (fatal) {
    console.error("[api/resume/generate] Fatal error:", fatal);
    const message =
      fatal instanceof Error
        ? fatal.message
        : "Unexpected server error while generating resume.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function handleGenerate(request: Request): Promise<Response> {
  const insforge = await createInsforgeServer();

  const { data: userData, error: userError } =
    await insforge.auth.getCurrentUser();

  if (userError || !userData?.user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  const userId = userData.user.id;
  const userEmail = userData.user.email || "";

  // Optionally read form state provided in JSON body
  let bodyData: Partial<ProfileFormState> | null = null;
  try {
    const text = await request.text();
    if (text && text.trim()) {
      bodyData = JSON.parse(text) as Partial<ProfileFormState>;
    }
  } catch {
    // Body is optional; fallback to DB
    bodyData = null;
  }

  // Fetch current persisted profile from database
  const { data: profileRow, error: profileError } = await insforge.database
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    console.error("[api/resume/generate] Profile lookup error:", profileError);
    return NextResponse.json(
      { error: "Could not retrieve your profile details." },
      { status: 500 },
    );
  }

  // Synthesize resume generation input (body state takes precedence over DB)
  const fullName =
    bodyData?.fullName?.trim() || profileRow?.full_name?.trim() || "";

  if (!fullName) {
    return NextResponse.json(
      {
        error:
          "Please enter your Full Name in your profile before generating a resume.",
      },
      { status: 400 },
    );
  }

  const email = userEmail || bodyData?.email || profileRow?.email || "";
  const phone = bodyData?.phone || profileRow?.phone || "";
  const location = bodyData?.location || profileRow?.location || "";
  const linkedin = bodyData?.linkedin || profileRow?.linkedin_url || "";
  const portfolio = bodyData?.portfolio || profileRow?.portfolio_url || "";
  const currentTitle =
    bodyData?.currentTitle || profileRow?.current_title || "";
  const experienceLevel =
    bodyData?.experienceLevel || profileRow?.experience_level || "";
  const yearsExperience =
    bodyData?.yearsExperience ?? profileRow?.years_experience ?? "";

  const skills: string[] =
    bodyData?.skills && bodyData.skills.length > 0
      ? bodyData.skills
      : Array.isArray(profileRow?.skills)
        ? profileRow.skills
        : [];

  const rawExperiences: WorkExperience[] =
    bodyData?.experiences && bodyData.experiences.length > 0
      ? bodyData.experiences
      : Array.isArray(profileRow?.work_experience)
        ? profileRow.work_experience
        : [];

  const education = {
    degree: bodyData?.degree || profileRow?.education?.degree || "",
    fieldOfStudy:
      bodyData?.fieldOfStudy || profileRow?.education?.fieldOfStudy || "",
    institution:
      bodyData?.institution || profileRow?.education?.institution || "",
    graduationYear:
      bodyData?.graduationYear || profileRow?.education?.graduationYear || "",
  };

  const resumeInput: ResumeGenerationInput = {
    fullName,
    email,
    phone,
    location,
    linkedin,
    portfolio,
    currentTitle,
    experienceLevel,
    yearsExperience,
    skills,
    experiences: rawExperiences,
    degree: education.degree,
    fieldOfStudy: education.fieldOfStudy,
    institution: education.institution,
    graduationYear: education.graduationYear,
  };

  // 1. Polish resume content with Gemini
  const polishedData = await generatePolishedResumeData(resumeInput);

  // 2. Render to PDF buffer with @react-pdf/renderer
  const documentElement = ResumeDocument({ data: polishedData });
  const pdfBuffer = await renderToBuffer(documentElement);

  // 3. Upload to InsForge Storage
  const uploadedKey = `${userId}/${crypto.randomUUID()}.pdf`;
  const pdfFile = new File([new Uint8Array(pdfBuffer) as unknown as BlobPart], "resume.pdf", {
    type: "application/pdf",
  });

  const { data: uploadData, error: uploadError } = await insforge.storage
    .from("resumes")
    .upload(uploadedKey, pdfFile);

  if (uploadError || !uploadData?.url) {
    console.error("[api/resume/generate] Storage upload error:", uploadError);
    return NextResponse.json(
      { error: "Failed to save generated resume to storage." },
      { status: 500 },
    );
  }

  // 4. Update profile record in database
  const previousResumeKey = profileRow?.resume_pdf_key;
  const updatePayload = {
    resume_pdf_url: uploadData.url,
    resume_pdf_key: uploadedKey,
  };

  if (profileRow) {
    const { error: updateError } = await insforge.database
      .from("profiles")
      .update(updatePayload)
      .eq("id", userId);

    if (updateError) {
      console.error("[api/resume/generate] DB update error:", updateError);
      return NextResponse.json(
        { error: "Resume was generated but could not be linked to profile." },
        { status: 500 },
      );
    }
  } else {
    // If user has no row yet, insert a basic record
    const insertPayload = {
      id: userId,
      full_name: fullName,
      email,
      phone,
      location,
      current_title: currentTitle,
      skills,
      ...updatePayload,
      is_complete: false,
      completion_percentage: 20,
      missing_fields: [],
    };
    const { error: insertError } = await insforge.database
      .from("profiles")
      .insert([insertPayload]);

    if (insertError) {
      console.error("[api/resume/generate] DB insert error:", insertError);
    }
  }

  // 5. Clean up old resume from storage if it existed
  if (previousResumeKey && previousResumeKey !== uploadedKey) {
    const { error: cleanupError } = await insforge.storage
      .from("resumes")
      .remove(previousResumeKey);
    if (cleanupError) {
      console.warn("[api/resume/generate] Old resume cleanup error:", cleanupError);
    }
  }

  revalidatePath("/profile");

  return NextResponse.json({
    success: true,
    url: uploadData.url,
    key: uploadedKey,
    viewUrl: "/api/resume/view",
  });
}
