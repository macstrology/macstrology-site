-- MACstrology Karma & Döngü daily reflection journal
-- Apply in Supabase SQL Editor before enabling the journal UI.

create table if not exists public.daily_questions (
  id uuid primary key default gen_random_uuid(),
  question_text text not null,
  category text not null check (category in ('love','career','mood','motivation','astrology')),
  language text not null default 'tr',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint daily_questions_text_language_unique unique(question_text, language)
);

create index if not exists daily_questions_active_category_idx
  on public.daily_questions(category, id) where active = true;

create table if not exists public.daily_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.daily_questions(id) on delete restrict,
  local_date date not null,
  answer text not null check (answer in ('yes','no','partial')),
  note text check (note is null or char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_feedback_one_per_day unique(user_id, local_date)
);

create index if not exists daily_feedback_user_date_idx
  on public.daily_feedback(user_id, local_date desc);

alter table public.daily_questions enable row level security;
alter table public.daily_feedback enable row level security;

drop policy if exists "Active Turkish daily questions are readable" on public.daily_questions;
create policy "Active Turkish daily questions are readable"
  on public.daily_questions for select to authenticated
  using (active = true and language = 'tr');

drop policy if exists "Users read their own daily feedback" on public.daily_feedback;
create policy "Users read their own daily feedback"
  on public.daily_feedback for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users insert their own daily feedback" on public.daily_feedback;
create policy "Users insert their own daily feedback"
  on public.daily_feedback for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users update their own daily feedback" on public.daily_feedback;
create policy "Users update their own daily feedback"
  on public.daily_feedback for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete their own daily feedback" on public.daily_feedback;
create policy "Users delete their own daily feedback"
  on public.daily_feedback for delete to authenticated
  using (auth.uid() = user_id);

grant select on public.daily_questions to authenticated;
grant select, insert, update, delete on public.daily_feedback to authenticated;
grant all on public.daily_questions to service_role;
grant all on public.daily_feedback to service_role;

insert into public.daily_questions (question_text, category) values
('Bugün bir ilişkinde kendini açıkça ifade edebildin mi?','love'),
('Birinden beklediğin ilgiyi alamadığında bunu kendinle ilgili yorumladın mı?','love'),
('Bugün bir ilişkide sınırını koruyabildin mi?','love'),
('Aklındaki kişiyle iletişim kurma isteğin gün içinde değişti mi?','love'),
('Bugün iş veya kariyerinle ilgili somut bir adım attın mı?','career'),
('Maddi bir konuda planına sadık kalabildin mi?','career'),
('İş hayatında ertelediğin bir konuşmayı düşündün mü?','career'),
('Bugün emeğinin karşılığını aldığını hissettin mi?','career'),
('Bugün duygusal olarak kendini nasıl hissettiğini fark ettin mi?','mood'),
('Gün içinde seni zorlayan bir duygu yaşadın mı?','mood'),
('Bugün kendine dinlenmek için alan açabildin mi?','mood'),
('Bir olayın ruh hâlini beklediğinden fazla etkilediğini fark ettin mi?','mood'),
('Bugün kendin için küçük de olsa bir hedef tamamladın mı?','motivation'),
('Ertelediğin bir işi başlatmak için ilk adımı attın mı?','motivation'),
('Bugün kendine verdiğin bir sözü tuttun mu?','motivation'),
('Bugün yeni bir şey öğrenmek veya denemek için istek duydun mu?','motivation'),
('Bugün gökyüzü veya Ay döngüsü içeriklerinden biri üzerine düşünmene neden oldu mu?','astrology'),
('Bugün bir astroloji yorumunu kendi deneyiminle karşılaştırdın mı?','astrology'),
('Bugün yaşadığın bir olayı farklı bir açıdan değerlendirmene yardımcı olan bir farkındalık yaşadın mı?','astrology'),
('Bugün kendini tekrar eden bir davranış döngüsünü fark ettin mi?','astrology')
on conflict (question_text, language) do nothing;
