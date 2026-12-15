// 사용법: 이 파일을 config.js 로 복사한 뒤, Supabase 프로젝트의 값을 넣으세요.
// 실제 키/비밀번호는 이 예시 파일에 넣지 마세요. anon(publishable) 키는 공개용 키이며,
// 실제 보안은 Supabase의 Row Level Security(RLS) 정책과 관리자 승인 신청/승인 상태와 RLS 정책으로 지킵니다.
window.KEFA_CONFIG = {
  // Supabase 프로젝트 주소 (예: https://xxxx.supabase.co)
  supabaseUrl: "",
  // Supabase anon / publishable 키
  supabaseAnonKey: "",
  // 구글 로그인 후 돌아올 주소. 배포 주소와 Supabase Auth Redirect URL에 똑같이 등록하세요.
  // 예: "https://kefaedu.co.kr/#instructor"
  authRedirectTo: "", // 비우면 현재 주소로 돌아옵니다. 해시(#instructor)를 넣으면 로그인 세션을 인식하지 못하니 넣지 마세요.
  // 제작 확인용 미리보기 버튼 표시 여부. 실제 배포 때는 반드시 false 로 바꾸세요.
  demoPreview: true
};
