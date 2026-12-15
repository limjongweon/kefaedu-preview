-- 한국경제금융교육원 홈페이지 Supabase 스키마
-- Supabase 대시보드 > SQL Editor에 붙여넣어 실행하세요.
-- 실행 전에 README.md의 구글 로그인/강사 승인 신청 설명을 먼저 읽으세요.
--
-- 강사 승인 방식(2026-12-15 사용자 결정):
-- 강사 이메일을 미리 등록하지 않습니다. 강사가 구글 로그인 후 승인 신청을 하면
-- 관리자가 신청 목록을 보고 승인/거절합니다. 승인된 강사만 강사 화면 자료에
-- 접근할 수 있으며, 이 판정은 아래 RLS 정책으로 데이터베이스 쪽에서 강제합니다.

-- 1) 관리자 목록
-- 초기 관리자는 한국경제금융교육원 전용 계정입니다.
-- 관리자를 바꾸려면 이 값을 바꾸거나, 실행 후 admins 테이블에서 행을 수정하세요.
create table if not exists public.admins (
  email text primary key,
  name text,
  created_at timestamptz not null default now()
);

insert into public.admins (email, name)
values ('kefa0707@gmail.com', '임종원')
on conflict (email) do update set name = excluded.name;

-- 관리자 추가 예시:
-- insert into public.admins (email, name) values ('admin@example.com', '관리자 이름');

-- 2) 강사 승인 신청
-- 구글 로그인한 사용자가 본인 신청 1건을 만들고, 관리자가 상태를 바꿉니다.
create table if not exists public.instructor_applications (
  id bigint generated always as identity primary key,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  phone text,
  message text,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected')),
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3) 공지사항
create table if not exists public.notices (
  id bigint generated always as identity primary key,
  title text not null,
  body text,
  created_at timestamptz not null default now()
);

-- 4) 홈페이지 문의
create table if not exists public.inquiries (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null,
  org text,
  type text,
  message text not null,
  created_at timestamptz not null default now()
);

-- 5) 강의 현장 사진/짧은 영상
create table if not exists public.lecture_photos (
  id bigint generated always as identity primary key,
  title text,
  lecture_date date,
  place text,
  teacher text,
  visibility text not null default 'instructors' check (visibility in ('instructors','public')),
  media_type text not null default 'photo' check (media_type in ('photo','video')),
  storage_path text not null,
  created_at timestamptz not null default now()
);

-- 관리자인지 확인하는 함수 (로그인한 구글 이메일 기준)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admins
    where email = (auth.jwt() ->> 'email')
  );
$$;

-- 승인된 강사인지 확인하는 함수
-- 관리자는 자동으로 포함되고, 일반 강사는 승인 신청이 approved 상태여야 합니다.
create or replace function public.is_approved_instructor()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.instructor_applications
    where user_id = auth.uid() and status = 'approved'
  );
$$;

-- Row Level Security 켜기
alter table public.admins enable row level security;
alter table public.instructor_applications enable row level security;
alter table public.notices enable row level security;
alter table public.inquiries enable row level security;
alter table public.lecture_photos enable row level security;

-- 관리자 목록: 본인 행만 조회 가능(관리자 여부 확인용), 수정은 관리자만
drop policy if exists "own admin row" on public.admins;
create policy "own admin row" on public.admins
  for select using (email = (auth.jwt() ->> 'email') or public.is_admin());
drop policy if exists "admin manage admins" on public.admins;
create policy "admin manage admins" on public.admins
  for all using (public.is_admin()) with check (public.is_admin());

-- 승인 신청:
-- - 본인은 자기 신청만 보고, 처음 신청할 때 상태는 반드시 pending입니다.
-- - 본인은 대기 중/거절된 신청 내용을 고쳐 다시 신청할 수 있지만,
--   스스로 approved로 바꿀 수는 없습니다(RLS with check가 pending만 허용).
-- - 관리자는 모든 신청을 보고 승인/거절할 수 있습니다.
drop policy if exists "own application read" on public.instructor_applications;
create policy "own application read" on public.instructor_applications
  for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "own application insert" on public.instructor_applications;
create policy "own application insert" on public.instructor_applications
  for insert with check (
    user_id = auth.uid()
    and email = (auth.jwt() ->> 'email')
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
  );
drop policy if exists "own application update" on public.instructor_applications;
create policy "own application update" on public.instructor_applications
  for update using (
    user_id = auth.uid() and status in ('pending','rejected')
  ) with check (
    user_id = auth.uid()
    and email = (auth.jwt() ->> 'email')
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
  );
drop policy if exists "admin manage applications" on public.instructor_applications;
create policy "admin manage applications" on public.instructor_applications
  for all using (public.is_admin()) with check (public.is_admin());

-- 공지: 승인 강사(관리자 포함)만 읽기, 관리자만 쓰기
drop policy if exists "instructors read notices" on public.notices;
create policy "instructors read notices" on public.notices
  for select using (public.is_approved_instructor());
drop policy if exists "admin write notices" on public.notices;
create policy "admin write notices" on public.notices
  for all using (public.is_admin()) with check (public.is_admin());

-- 문의: 누구나 남기기 가능, 읽기는 승인 강사(관리자 포함)만
drop policy if exists "anyone insert inquiry" on public.inquiries;
create policy "anyone insert inquiry" on public.inquiries
  for insert with check (true);
drop policy if exists "instructors read inquiries" on public.inquiries;
create policy "instructors read inquiries" on public.inquiries
  for select using (public.is_approved_instructor());

-- 사진 정보: 승인 강사(관리자 포함)만 읽기·업로드
-- 강사가 올린 사진/영상은 공개 갤러리에 직접 노출하지 않습니다.
-- 공개 갤러리는 홈페이지에 미리 넣은 대표 카드만 사용합니다.
drop policy if exists "read photos" on public.lecture_photos;
create policy "read photos" on public.lecture_photos
  for select using (public.is_approved_instructor());
drop policy if exists "instructors insert photos" on public.lecture_photos;
create policy "instructors insert photos" on public.lecture_photos
  for insert with check (public.is_approved_instructor());
drop policy if exists "admin manage photos" on public.lecture_photos;
create policy "admin manage photos" on public.lecture_photos
  for update using (public.is_admin()) with check (public.is_admin());

-- 스토리지 버킷 (사진/짧은 영상)
-- 아이들 사진이 올라갈 수 있어 비공개 버킷으로 만듭니다.
-- 파일은 승인 강사(관리자 포함)가 로그인한 상태에서 만든
-- 서명된 주소(signed URL)로만 열립니다.
insert into storage.buckets (id, name, public)
values ('lecture-photos', 'lecture-photos', false)
on conflict (id) do update set public = false;

-- 스토리지 정책: 승인 강사(관리자 포함)만 읽기·업로드, 수정·삭제는 관리자만
drop policy if exists "public read lecture photos" on storage.objects;
drop policy if exists "instructors read lecture photos" on storage.objects;
create policy "instructors read lecture photos" on storage.objects
  for select using (bucket_id = 'lecture-photos' and public.is_approved_instructor());
drop policy if exists "instructors upload lecture photos" on storage.objects;
create policy "instructors upload lecture photos" on storage.objects
  for insert with check (bucket_id = 'lecture-photos' and public.is_approved_instructor());
drop policy if exists "admin manage lecture photos" on storage.objects;
create policy "admin manage lecture photos" on storage.objects
  for update using (bucket_id = 'lecture-photos' and public.is_admin())
  with check (bucket_id = 'lecture-photos' and public.is_admin());
drop policy if exists "admin delete lecture photos" on storage.objects;
create policy "admin delete lecture photos" on storage.objects
  for delete using (bucket_id = 'lecture-photos' and public.is_admin());
