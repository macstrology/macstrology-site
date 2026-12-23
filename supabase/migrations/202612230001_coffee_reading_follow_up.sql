-- Add one contextual follow-up question and answer to each completed coffee reading.
alter table public.coffee_reading_jobs
  add column if not exists follow_up_question text,
  add column if not exists follow_up_answer text;

grant select, update on table public.coffee_reading_jobs to service_role;
