// 한국경제금융교육원 홈페이지 설정
// publishable 키는 브라우저 공개용 키이며, 실제 보안은 Supabase RLS 정책과
// 관리자 승인 신청/승인 상태와 RLS 정책으로 지킵니다. secret(service_role) 키는 여기에 넣지 마세요.
window.KEFA_CONFIG = {
  supabaseUrl: "https://grsvyvgrjcjvgnewzvny.supabase.co",
  supabaseAnonKey: "sb_publishable_zBjMY0J0hJLfX2gJsrg4rA_N9Qa_wGi",
  authRedirectTo: "", // 비우면 현재 주소로 돌아옵니다. 해시(#instructor)를 넣으면 로그인 세션을 인식하지 못하니 넣지 마세요.
  demoPreview: true
};
