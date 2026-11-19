import { createInsforgeServer } from "@/lib/insforge-server";

export async function GET(): Promise<Response> {
  const insforge = await createInsforgeServer();

  try {
    const { data: userData, error: userError } =
      await insforge.auth.getCurrentUser();

    if (userError || !userData.user) {
      return new Response("Authentication required.", { status: 401 });
    }

    const { data: profile, error: profileError } = await insforge.database
      .from("profiles")
      .select("resume_pdf_key")
      .eq("id", userData.user.id)
      .maybeSingle();

    if (profileError || !profile?.resume_pdf_key) {
      return new Response("Resume not found.", { status: 404 });
    }

    const { data: resume, error: resumeError } = await insforge.storage
      .from("resumes")
      .download(profile.resume_pdf_key);

    if (resumeError || !resume) {
      return new Response("Resume could not be opened.", { status: 404 });
    }

    return new Response(resume, {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": 'inline; filename="resume.pdf"',
        "Content-Type": "application/pdf",
      },
    });
  } catch (error) {
    console.error("[resume/view]", error);
    return new Response("Resume could not be opened.", { status: 500 });
  }
}
