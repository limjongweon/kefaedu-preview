# 한국경제금융교육원 홈페이지 제작본

기존 홈페이지(kefaedu.co.kr)를 페이지 구성으로 나눈 배포 가능한 정적 사이트 제작본입니다.
**아직 실제 도메인이나 GitHub 저장소에 배포하지 않았습니다.** 배포 전 사용자 승인이 필요합니다.

## 구성

- 홈: 기관 수업 문의 우선, 경제교육지도사 2급 2기 모집 배너
- 교육 방식: 캐시플로우 키즈 사진과 수업 방식, 함께하는 곳
- 교육 현장: 월별 다녀온 곳 기록 49회(강사 이름은 강사 보기 눌러야 보임), 현장 갤러리
- 자격증: 경제교육지도사 자격 체계와 모집 안내
- FAQ·문의: 기존 FAQ, 카카오톡 채널(http://pf.kakao.com/_qeRSX), 문의 양식
- 강사전용: 구글 로그인 → 승인 신청 → 관리자 승인 후 입장. 공지사항(첫 화면) · 승인 신청(관리자만) · 강의 현장 공유 · 문의 내역 · VOD · IP 스튜디오

색감은 따뜻한 아이보리 배경 + KEFA 로고 네이비 + 노란 포인트입니다.

## 파일 구조

```
index.html                  페이지 전체
config.example.js           Supabase 설정 예시 (config.js로 복사해 사용)
assets/css/style.css        스타일
assets/js/app.js            페이지 전환, 월별 기록, FAQ, 로그인, 업로드, IP 스튜디오
assets/img/logo.svg         KEFA 로고 (배포 전 원본 로고 파일로 교체 권장)
assets/img/cashflow.svg     캐시플로우 사진 자리 (배포 전 기존 홈페이지 사진 원본으로 교체)
supabase/schema.sql         데이터베이스/스토리지/권한 정책
CNAME                       kefaedu.co.kr (GitHub Pages 커스텀 도메인)
```

> 로고와 캐시플로우 사진은 제작본에서 SVG로 자리를 잡아 두었습니다.
> 실제 배포 전에 기존 GitHub 저장소(limjongweon/test)에 있는 원본 이미지 파일로 교체하세요.
> 기존 내용·링크·사진을 임의로 빼거나 바꾸지 않는 것이 원칙입니다.

## 로컬에서 보기

```bash
cd kefaedu-homepage
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

강사 화면은 로그인 연결 전에는 "배포 전 미리보기" 버튼으로 확인할 수 있습니다.

---

## 구글 로그인 연결 순서 (Supabase Auth + Google OAuth)

강사전용 구글 로그인은 **Supabase Auth**를 통해 연결합니다.
전용 구글 계정(한국경제금융교육원 계정)으로 프로젝트를 만드는 것을 권장합니다.
실제 계정 생성과 키 입력은 관리자 본인이 직접 해야 합니다.

### 1. Supabase 프로젝트 만들기

1. 전용 구글 계정으로 https://supabase.com 에 로그인합니다.
2. 새 프로젝트를 만듭니다. (이름 예: `kefaedu`, 지역은 가까운 곳, 비밀번호는 안전하게 보관)
3. 프로젝트가 준비되면 **Project Settings > API**에서 아래 두 값을 확인합니다.
   - Project URL (예: `https://xxxx.supabase.co`)
   - anon / publishable 키 (공개용 키입니다. service_role 키는 절대 홈페이지에 넣지 마세요.)

### 2. Google Cloud에서 OAuth 클라이언트 만들기

1. 전용 구글 계정으로 https://console.cloud.google.com 에 로그인합니다.
2. 새 프로젝트를 만듭니다. (이름 예: `kefaedu-homepage`)
3. **API 및 서비스 > OAuth 동의 화면**을 설정합니다.
   - 사용자 유형: 외부(External)
   - 앱 이름: 한국경제금융교육원 강사전용
   - 지원 이메일/개발자 연락처: 전용 계정 이메일
4. **API 및 서비스 > 사용자 인증 정보 > 사용자 인증 정보 만들기 > OAuth 클라이언트 ID**를 만듭니다.
   - 애플리케이션 유형: 웹 애플리케이션
   - 승인된 리디렉션 URI에 Supabase 콜백 주소를 넣습니다.
     형식: `https://<Supabase프로젝트ID>.supabase.co/auth/v1/callback`
     (Supabase 대시보드 Authentication > Providers > Google 화면에도 이 주소가 표시됩니다.)
5. 만들어진 **클라이언트 ID**와 **클라이언트 보안 비밀번호**를 복사합니다.
   이 값들은 Supabase에만 입력하고, 홈페이지 코드나 채팅에 넣지 마세요.

### 3. Supabase에서 Google 로그인 켜기

1. Supabase 대시보드 **Authentication > Providers > Google**을 켭니다.
2. 위에서 만든 클라이언트 ID와 보안 비밀번호를 붙여넣고 저장합니다.
3. **Authentication > URL Configuration**에서 아래를 등록합니다.
   - Site URL: `https://kefaedu.co.kr`
   - Redirect URLs: `https://kefaedu.co.kr/#instructor`
     (로컬 테스트를 하려면 `http://localhost:8000/#instructor`도 추가)

### 4. 데이터베이스와 강사 승인 신청 만들기

강사 이메일을 미리 등록하지 않습니다. **강사가 구글 로그인으로 들어와 승인 신청을 하면,
관리자(임종원)가 신청 목록을 보고 승인해 주는 방식**입니다.

1. Supabase 대시보드 **SQL Editor**에 `supabase/schema.sql` 내용을 붙여넣어 실행합니다.
   - `admins` 테이블: 관리자 목록. 초기 관리자는 전용 계정 `kefa0707@gmail.com`으로 들어갑니다.
   - `instructor_applications` 테이블: 강사 승인 신청(이름·연락처·신청 메시지·상태).
   - 공지·문의·사진 테이블과 RLS 권한 정책, 사진 스토리지 버킷도 함께 만들어집니다.
2. 관리자를 바꾸려면 SQL Editor에서 `admins` 테이블을 수정합니다.

```sql
-- 관리자 추가
insert into public.admins (email, name) values ('admin@example.com', '관리자 이름');
-- 관리자 교체(기존 관리자 삭제 후 새 관리자 추가)
delete from public.admins where email = 'kefa0707@gmail.com';
```

**동작 방식:**

1. 강사가 구글 로그인을 합니다. (이메일 사전 등록 불필요)
2. 아직 승인되지 않았으면 강사 화면 대신 **승인 신청 화면**이 나옵니다.
   이름, 연락처, 신청 메시지를 남기면 신청 상태가 `pending`(승인 대기 중)으로 저장됩니다.
   이미 신청했으면 "승인 대기 중"으로 보이고, 거절됐으면 내용을 고쳐 다시 신청할 수 있습니다.
3. 관리자가 전용 계정으로 로그인하면 강사 메뉴에 **승인 신청** 탭이 보입니다.
   신청 목록에서 이름·이메일·연락처·메시지를 보고 **승인/거절**을 누릅니다.
4. 승인된 강사만 공지사항·강의 현장 공유·문의 내역·VOD·IP 스튜디오를 사용할 수 있습니다.
   이 판정은 버튼 숨기기가 아니라 데이터베이스 RLS 정책
   (`is_admin()`, `is_approved_instructor()`)으로 강제하므로,
   승인 전 계정으로는 주소나 API를 알아도 공지·문의·사진을 볼 수 없고,
   신청자가 스스로 자기 상태를 승인으로 바꿀 수도 없습니다.
5. 관리자는 승인 신청을 거절하거나, 승인했던 강사를 다시 거절 상태로 바꿔
   접근을 막을 수도 있습니다. (승인 신청 탭에서 거절 버튼)

### 5. 홈페이지에 설정 넣기

1. `config.example.js`를 `config.js`로 복사합니다.
2. `config.js`에 Supabase Project URL과 anon 키, 로그인 후 돌아올 주소를 넣습니다.
3. `demoPreview`를 `false`로 바꿉니다. (미리보기 버튼이 사라집니다.)

```js
window.KEFA_CONFIG = {
  supabaseUrl: "https://xxxx.supabase.co",
  supabaseAnonKey: "anon 키",
  authRedirectTo: "https://kefaedu.co.kr/#instructor",
  demoPreview: false
};
```

### 6. 스토리지 주의사항

- `supabase/schema.sql`은 사진 버킷(`lecture-photos`)을 비공개(private)로 만듭니다.
- 강사가 올린 사진/영상은 승인 강사와 관리자만 로그인 상태에서
  서명 URL(signed URL)로 볼 수 있으며, 공개 갤러리에 직접 노출되지 않습니다.
  공개 갤러리는 홈페이지에 미리 넣은 대표 카드만 사용합니다.
- 이미 공개 버킷으로 만든 프로젝트는 `supabase/storage-private.sql`을
  Supabase SQL Editor에서 한 번 실행해 비공개로 전환하세요.

## 문의/사진/VOD/IP 스튜디오 동작

- **문의 양식**: Supabase 연결 후 `inquiries` 테이블에 저장되고, 강사 화면 문의 내역에서 봅니다.
  연결 전에는 접수된 것처럼 보이지 않게 안내하고 브라우저에만 임시 저장합니다.
- **강의 현장 공유**: 관리자 승인을 받은 강사가 사진/짧은 영상을 올리면 비공개 스토리지와 `lecture_photos`에 저장됩니다.
  승인 강사와 관리자만 강사 화면에서 서명 URL로 볼 수 있습니다.
- **VOD**: 관리자만 등록하고 강사는 보기만 합니다. 예시로 구글 드라이브 영상 1개를 넣어 두었습니다.
  드라이브 공유 권한은 승인 강사 계정만 볼 수 있게 설정하세요.
- **IP 스튜디오**: 이모티콘 만들기, 굿즈 디자인, 캐릭터 패키지.
  본인 Gemini API 키는 각 강사 브라우저에만 보관하고 화면에 표시하지 않습니다.
  카카오 제안 시 생성형 AI만으로 만든 제안은 제한될 수 있으니,
  본인 그림 바탕과 사람의 수정 과정을 남기세요.

## GitHub Pages 배포 순서 (승인 후에만)

1. 기존 저장소 `limjongweon/test`를 백업합니다. (기존 홈페이지 파일 보관)
2. 새 브랜치(예: `new-homepage`)를 만들어 이 제작본 파일들을 올립니다.
3. 로고와 캐시플로우 사진을 원본 파일로 교체했는지 확인합니다.
4. `config.js`를 만들고 `demoPreview: false`인지 확인합니다.
5. 미리보기 주소에서 홈/교육 방식/교육 현장/자격증/FAQ·문의/강사전용,
   모바일 헤더, 카카오톡 버튼, 구글 로그인을 확인합니다.
6. **사용자 승인 후** main 브랜치에 반영합니다. `CNAME` 파일(kefaedu.co.kr)이 포함되어 있어야 합니다.
7. GitHub 저장소 Settings > Pages에서 배포 소스와 커스텀 도메인, HTTPS 적용을 확인합니다.

## 배포 전 체크리스트

- [ ] 로고 원본 파일로 교체
- [ ] 캐시플로우 사진 원본 파일로 교체 (교육 방식 페이지)
- [ ] Supabase 프로젝트 생성, Google OAuth 연결
- [ ] schema.sql 실행, 관리자 이메일(kefa0707@gmail.com) 확인, 테스트 계정으로 신청→승인 흐름 확인
- [ ] config.js 작성, demoPreview 끄기
- [x] 사진 버킷 비공개 결정 (기존 프로젝트는 `supabase/storage-private.sql` 실행 필요)
- [ ] 모바일에서 헤더·메뉴·버튼 겹침 확인
- [ ] 사용자 최종 승인
