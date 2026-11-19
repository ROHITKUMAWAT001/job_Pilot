import { NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";

import { createInsforgeServer } from "@/lib/insforge-server";
import { extractProfileFromResumeText } from "@/lib/ai";

const MAX_RESUME_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request): Promise<Response> {
  try {
    return await handleExtract(request);
  } catch (fatal) {
    console.error("[api/resume/extract] Unhandled fatal error:", fatal);
    const message =
      fatal instanceof Error ? fatal.message : "Unexpected server error during resume extraction.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function handleExtract(request: Request): Promise<Response> {
  const insforge = await createInsforgeServer();

  try {
    const { data: userData, error: userError } =
      await insforge.auth.getCurrentUser();

    if (userError || !userData?.user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    const formData = await request.formData();
    const uploadedFile = formData.get("file");
    const useExisting = formData.get("useExisting") === "true";

    let pdfBuffer: Buffer | null = null;

    if (uploadedFile && uploadedFile instanceof File) {
      if (uploadedFile.type !== "application/pdf") {
        return NextResponse.json(
          { error: "Please upload a valid PDF resume." },
          { status: 400 },
        );
      }
      if (uploadedFile.size > MAX_RESUME_SIZE) {
        return NextResponse.json(
          { error: "Resume file must be 5MB or smaller." },
          { status: 400 },
        );
      }
      const arrayBuffer = await uploadedFile.arrayBuffer();
      pdfBuffer = Buffer.from(arrayBuffer);
    } else if (useExisting) {
      const { data: profile, error: profileError } = await insforge.database
        .from("profiles")
        .select("resume_pdf_key")
        .eq("id", userData.user.id)
        .maybeSingle();

      if (profileError || !profile?.resume_pdf_key) {
        return NextResponse.json(
          { error: "No existing resume found on your profile." },
          { status: 404 },
        );
      }

      const { data: resumeBlob, error: downloadError } = await insforge.storage
        .from("resumes")
        .download(profile.resume_pdf_key);

      if (downloadError || !resumeBlob) {
        return NextResponse.json(
          { error: "Existing resume could not be downloaded." },
          { status: 404 },
        );
      }

      const arrayBuffer = await resumeBlob.arrayBuffer();
      pdfBuffer = Buffer.from(arrayBuffer);
    } else {
      return NextResponse.json(
        { error: "Please provide a resume PDF file to extract from." },
        { status: 400 },
      );
    }

    if (!pdfBuffer || pdfBuffer.length === 0) {
      return NextResponse.json(
        { error: "The provided resume PDF is empty." },
        { status: 400 },
      );
    }

    let extractedText = "";
    const parser = new PDFParse({ data: pdfBuffer });
    try {
      const textResult = await parser.getText();
      extractedText = textResult?.text ?? "";
    } finally {
      await parser.destroy().catch(() => {});
    }

    if (!extractedText || extractedText.trim().length < 50) {
      return NextResponse.json(
        {
          error:
            "Could not extract readable text from this PDF. Please ensure it is a text-based PDF (not a flat image or scanned document) and try again.",
        },
        { status: 400 },
      );
    }

    const profileData = await extractProfileFromResumeText(extractedText);

    return NextResponse.json({
      success: true,
      data: profileData,
    });
  } catch (error) {
    console.error("[api/resume/extract]", error);
    const message =
      error instanceof Error ? error.message : "Failed to extract profile from resume.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
