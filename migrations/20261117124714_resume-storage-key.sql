alter table public.profiles
  add column if not exists resume_pdf_key text;
