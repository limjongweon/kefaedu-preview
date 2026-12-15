-- 한국경제금융교육원 강의 사진 저장소 비공개 전환
-- 이미 schema.sql을 실행한 Supabase 프로젝트에서
-- 대시보드 > SQL Editor에 붙여넣어 한 번 실행하세요.
--
-- 목적: 아이들 사진이 올라갈 수 있는 lecture-photos 버킷을
-- 공개 읽기에서 비공개로 바꾸고, 승인 강사와 관리자만
-- 로그인 상태에서 서명된 주소(signed URL)로 볼 수 있게 합니다.
-- 강사가 올린 사진은 공개 갤러리에 직접 노출하지 않습니다.
-- 공개 갤러리는 홈페이지에 미리 넣은 대표 카드만 사용합니다.

-- 1) 버킷 비공개 전환 (없으면 비공개로 생성)
insert into storage.buckets (id, name, public)
values ('lecture-photos', 'lecture-photos', false)
on conflict (id) do update set public = false;

-- 2) 기존에 공개로 표시된 사진 정보도 강사 전용으로 되돌리기
update public.lecture_photos
set visibility = 'instructors'
where visibility = 'public';

-- 3) 사진 정보 테이블 정책 교체: 승인 강사(관리자 포함)만 읽기·업로드
drop policy if exists "read photos" on public.lecture_photos;
create policy "read photos" on public.lecture_photos
  for select using (public.is_approved_instructor());

drop policy if exists "instructors insert photos" on public.lecture_photos;
create policy "instructors insert photos" on public.lecture_photos
  for insert with check (public.is_approved_instructor());

drop policy if exists "admin manage photos" on public.lecture_photos;
create policy "admin manage photos" on public.lecture_photos
  for update using (public.is_admin()) with check (public.is_admin());

-- 4) 스토리지 파일 정책 교체
-- 기존 공개 읽기 정책을 반드시 제거합니다.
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
