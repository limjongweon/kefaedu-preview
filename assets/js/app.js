"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const config=window.KEFA_CONFIG||{};

/* ---------- 페이지 전환 ---------- */
const PAGES=["home","method","field","cert","faq","instructor"];
function showPage(){
  let page=(location.hash||"#home").slice(1);
  // 구글 로그인 후 토큰 해시가 붙어 돌아온 경우 강사전용 화면으로 취급
  if(page.includes("access_token=")) page="instructor";
  if(!PAGES.includes(page)) page="home";
  $$(".page").forEach(p=>p.hidden=p.dataset.page!==page);
  $$("[data-nav]").forEach(a=>a.classList.toggle("active",a.dataset.nav===page));
  window.scrollTo({top:0});
}
addEventListener("hashchange",showPage);

/* ---------- 햄버거 메뉴 ---------- */
function bindMenu(){
  const btn=$("#menuBtn"), nav=$("#mainNav");
  if(!btn||!nav) return;
  const setOpen=open=>{
    nav.hidden=!open;
    btn.setAttribute("aria-expanded",String(open));
    btn.setAttribute("aria-label",open?"메뉴 닫기":"메뉴 열기");
  };
  btn.addEventListener("click",()=>setOpen(nav.hidden));
  nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setOpen(false)));
}

/* ---------- 교육 현장 월별 기록 (기존 홈페이지 내용) ---------- */
// [월, [[날짜, 기관, 지역, 강사]], ...] 강사가 비어 있으면 기존 홈페이지에 강사 표기가 없던 기록
const RECORDS=[
["2026년 12월 · 1회",[["12.10","강원중학교","","임종원 · 김미해 · 김옥경 · 유솔잎 · 이은진 · 주효서"]]],
["2026년 11월 · 11회",[
["11.2","평택","경기 평택","임종원 · 김옥경"],["11.6","수봉도서관","인천","임종원 · 김옥경 · 유솔잎"],
["11.7","천안청소년","충남 천안","임종원 · 김미해 · 김옥경 · 이은진"],["11.7","숭의누리도서관","인천","임종원"],
["11.10","삼산도서관","인천",""],["11.11","홍원연수원","경기 파주","임종원 · 김미해 · 유솔잎 · 주효서"],
["11.13","서창도서관","인천","임종원 · 김옥경 · 이지혜 · 주효서"],["11.18","홍원연수원","경기 파주","임종원 · 김옥경 · 유솔잎 · 주효서"],
["11.24","양덕중학교","강원 홍천","임종원"],["11.25","홍원연수원","경기 파주","임종원 · 김미해 · 유솔잎 · 주효서"],
["11.27","문막중학교","강원 원주","임종원"]]],
["2026년 10월 · 10회",[
["10.13","대구 3회차","대구","임종원 · 주효서"],["10.14","율목도서관","인천","임종원 · 김옥경 · 유솔잎"],
["10.14","서운도서관","인천","임종원 · 김옥경 · 유솔잎"],["10.16","홍원연수원","경기 파주","임종원 · 김옥경 · 유솔잎"],
["10.19","평택","경기 평택","임종원 · 김옥경"],["10.20","대구 4회차","대구","임종원 · 주효서"],
["10.21","홍원연수원","경기 파주","임종원 · 김옥경 · 유솔잎 · 주효서"],["10.26","평택","경기 평택","임종원 · 김옥경"],
["10.27","대구 5회차","대구","임종원 · 주효서"],["10.29","논산","충남 논산","임종원 · 김미해 · 김옥경 · 유솔잎 · 이지혜 · 정해영"]]],
["2026년 9월 · 8회",[
["9.3","검암도서관","인천","임종원 · 김옥경 · 유솔잎 · 주효서"],["9.8","삼산도서관","인천","임종원 · 이은진 · 정해영 · 주효서"],
["9.10","수봉도서관","인천","임종원 · 김옥경 · 유솔잎 · 주효서"],["9.11","파주","경기 파주","임종원 · 김옥경 · 유솔잎 · 주효서"],
["9.15","대구 1회차","대구","임종원 · 주효서"],["9.16","국제송도도서관","인천","임종원 · 김미해 · 김옥경 · 유솔잎"],
["9.16","화도진도서관","인천","임종원 · 김미해 · 김옥경 · 유솔잎"],["9.29","대구 2회차","대구","임종원 · 주효서"]]],
["2026년 7월 · 4회",[
["7.6","인천생활과학고","인천",""],["7.7","서창도서관","인천",""],["7.11","숭의누리도서관","인천",""],["7.13","인천금융고","인천",""]]],
["2026년 6월 · 3회",[
["6.11","검암도서관","인천",""],["6.19","인천뷰티예술고","인천",""],["6.23","청라국제도서관","인천",""]]],
["2026년 5월 · 4회",[
["5.22","서운도서관","인천",""],["5.22","화도진도서관","인천",""],["5.26","인천비즈니스고","인천",""],["5.26","남동논현도서관","인천",""]]],
["2026년 3월 · 1회",[["3.6","36사단","강원 원주","임종원"]]],
["2025년 12월 · 1회",[["12.12","홍원연수원","경기 파주","임종원"]]],
["2025년 11월 · 1회",[["11.28","송도국제도시도서관","인천 · 일반시민","임종원 · 김미해 · 정해영 · 황유진"]]],
["2025년 10월 · 3회",[
["10.2","인천해사고","인천 · 기관과 2학년",""],["10.20","재능대학교 (부평어울림센터)","인천 · 청년","임종원 · 김미해 · 정해영 · 주효서"],
["10.30","인천해사고","인천 · 항해과 2학년",""]]],
["2025년 8월 · 3회",[
["8.4","성공회원주나눔의집 햇살지역아동센터","강원 원주","임종원"],
["8.11","청년일자리센터 (제물포스마트타운)","인천",""],
["8.28","인천고용복지플러스센터 (제물포스마트타운)","인천","임종원 · 김미해 · 김재용 · 정해영"]]],
["2025년 7월 · 3회",[
["7.21","인천생활과학고","인천 · 3학년","임종원 · 김미해 · 정해영 · 주효서"],
["7.23","서원지역아동센터","","임종원"],["7.24","서원지역아동센터","","임종원"]]],
["2025년 6월 · 2회",[
["6.13","한국폴리텍대학 인천캠퍼스","인천 · 성인","임종원 · 김미해 · 신현정"],
["6.20","한국폴리텍대학 인천캠퍼스","인천 · 성인","임종원 · 주효서"]]],
["2025년 5월 · 2회",[
["5.30","한국폴리텍대학 인천캠퍼스","인천 · 성인",""],
["5.30","청년일자리센터 (제물포스마트타운)","인천 · 청년",""]]],
["2025년 4월 · 3회",[
["4.3","사내중학교","","임종원"],["4.21","새하늘지역아동센터","","임종원"],
["4.21","원주고등학교 위탁학생반","강원 원주","임종원"]]],
["2025년 2월 · 1회",[["2.19","한국청소년활동진흥원 전문연수","부산","임종원"]]],
["2023년 11월 · 1회",[["11월","횡성중학교","강원 횡성","임종원"]]],
["2023년 5월 · 1회",[["5.13","충북 단재교육연수원","충북","임종원"]]]
];
function renderRecords(){
  const box=$("#monthlyRecords"); if(!box) return;
  box.innerHTML=RECORDS.map(([month,items],i)=>`
    <details class="month" ${i===0?"open":""}>
      <summary>${month}</summary>
      <ul>${items.map(([date,place,region,teachers])=>`
        <li><span class="date">${date}</span><span class="place">${place}</span>
        ${region?`<span class="region">${region}</span>`:""}
        ${teachers?`<button type="button" class="teacher-btn" aria-expanded="false">강사 보기</button>
        <span class="teachers" hidden>${teachers}</span>`:""}
        </li>`).join("")}</ul>
    </details>`).join("");
  $$(".teacher-btn",box).forEach(btn=>btn.addEventListener("click",()=>{
    const t=btn.parentElement.querySelector(".teachers");
    const open=t.hidden; t.hidden=!open;
    btn.textContent=open?"접기":"강사 보기";
    btn.setAttribute("aria-expanded",String(open));
  }));
}

/* ---------- FAQ (기존 홈페이지 내용) ---------- */
const FAQ=[
["정식 등록된 교육기관인가요?","네, 한국경제금융교육원은 2021년에 설립된 사업자 등록 교육기관입니다. 경제교육과 강사 양성, 보드게임 기반 교육 콘텐츠 개발, 온라인 교육 서비스를 제공하는 교육 전문 기관입니다."],
["민간자격이면 국가 공인 자격과 다른가요?","민간자격은 국가가 직접 인정하는 자격과는 다릅니다. 다만 한국직업능력연구원에 등록된 민간자격은 법적 근거를 갖추고 있으며, 교육 현장에서 전문성을 보여 주는 자료로 활용할 수 있습니다. 한국경제금융교육원의 경제교육지도사는 민간자격 등록을 마쳤습니다(등록번호 2026-002819)."],
["지금 바로 자격을 취득할 수 있나요?","1기 2급 과정은 진행을 마쳤고, 2기는 2027년 1월에 진행할 예정입니다. 자세한 일정은 별도로 안내해 드립니다. 관심 등록을 해 주시면 우선 안내받으실 수 있습니다."],
["경제교육지도사가 되면 어디서 활동할 수 있나요?","유아 교육기관과 초·중·고등학교, 평생교육원, 지역 문화센터, 기업 교육 프로그램 등 다양한 현장에서 경제교육 강사로 활동할 수 있습니다. 다만 자격 취득 자체가 채용을 보장하지는 않으며, 실제 채용은 개인의 역량과 기관의 방침에 따라 달라질 수 있습니다."],
["경제나 교육 전공이 아니어도 가능한가요?","전공과 관계없이 경제교육에 관심과 학습 의지가 있다면 누구나 도전할 수 있도록 과정을 설계하고 있습니다. 다만 교육 현장 경험과 기초 경제 이해도에 따라 학습 난이도는 달라질 수 있습니다."],
["2급과 1급 중 어떤 것부터 취득해야 하나요?","원칙적으로 2급부터 시작하시기를 권장합니다. 1급은 2급 취득자나 이에 준하는 교육 경력이 있는 분을 대상으로 하며, 교육 설계와 컨설팅 역량을 더 깊이 다룹니다. 1급 과정은 2급 과정을 이수한 분을 대상으로 개설할 예정입니다."],
["이 자격증이 있으면 재테크나 투자 조언을 할 수 있나요?","아닙니다. 경제교육지도사는 교육 전문 자격으로, 금융상품 판매나 투자 자문 자격과는 다릅니다. 특정 금융상품을 추천하거나 개인 재무설계를 대행하려면 별도의 법적 자격이 필요합니다."],
["교육 과정 비용은 어떻게 되나요?","1기 2급 과정은 30만원으로 진행했고, 2기 2급 과정도 30만원으로 예정되어 있습니다. 1급 과정 비용은 추후 공지를 통해 안내해 드리겠습니다."],
["자격 갱신이나 보수 교육이 필요한가요?","네, 교육 품질을 유지하기 위해 보수 교육을 연 2회, 상반기와 하반기에 각 1회 실시합니다."],
["온라인으로도 수강이 가능한가요?","교육 방식(대면·온라인·블렌디드)은 교육과정 설계 과정에서 결정합니다. 체험형 교육의 특성상 일부 과정은 대면이 필요할 수 있으며, 이론 과정 등은 온라인 병행을 검토하고 있습니다."],
["자격을 취득하면 바로 강사로 취업이 보장되나요?","자격 취득이 취업을 보장하지는 않습니다. 경제교육지도사는 교육 현장에서의 전문성을 보여 주는 자격이며, 실제 채용 여부는 개인의 역량과 경력, 해당 기관의 채용 방침에 따라 달라집니다."]
];
function renderFaq(){
  const box=$("#faqList"); if(!box) return;
  box.innerHTML=FAQ.map(([q,a])=>`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join("");
}

/* ---------- Supabase (설정했을 때만 로드) ---------- */
let supabaseClient=null;
function supabaseConfigured(){return Boolean(config.supabaseUrl&&config.supabaseAnonKey);}
async function getSupabase(){
  if(supabaseClient) return supabaseClient;
  if(!supabaseConfigured()) return null;
  if(!window.supabase){
    await new Promise((resolve,reject)=>{
      const s=document.createElement("script");
      s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.onload=resolve; s.onerror=reject; document.head.appendChild(s);
    });
  }
  supabaseClient=window.supabase.createClient(config.supabaseUrl,config.supabaseAnonKey);
  return supabaseClient;
}

/* ---------- 문의 ---------- */
async function submitInquiry(e){
  e.preventDefault();
  const status=$("#inquiryStatus"), data=Object.fromEntries(new FormData(e.target).entries());
  const sb=await getSupabase().catch(()=>null);
  if(sb){
    const {error}=await sb.from("inquiries").insert({
      name:data.name, phone:data.phone, org:data.org||null,
      type:data.type, message:data.message
    });
    status.textContent=error?"문의 저장에 실패했습니다. 카카오톡으로 문의해 주세요.":"문의가 접수되었습니다. 감사합니다.";
    if(!error) e.target.reset();
  }else{
    // 설정 전에는 접수된 것처럼 속이지 않고, 카카오톡 안내와 함께 이 브라우저에만 임시 저장
    const drafts=JSON.parse(localStorage.getItem("kefa_inquiry_drafts")||"[]");
    drafts.push({...data,at:new Date().toISOString()});
    localStorage.setItem("kefa_inquiry_drafts",JSON.stringify(drafts));
    status.textContent="아직 문의 저장 연결 전이라 이 브라우저에만 임시 저장했습니다. 빠른 상담은 카카오톡으로 문의해 주세요.";
  }
}

/* ---------- 강사 로그인: Supabase Auth + Google OAuth + 관리자 승인 ---------- */
let currentUser=null, currentIsAdmin=false, currentApplication=null, previewMode=false;

async function googleLogin(){
  const status=$("#loginStatus");
  const sb=await getSupabase().catch(()=>null);
  if(!sb){
    status.textContent="아직 구글 로그인 연결 전입니다. config.js에 Supabase 값을 넣으면 실제 구글 로그인이 됩니다. (README 참고)";
    return;
  }
  // redirect_to에 #instructor 해시를 넣으면 Supabase가 인증 토큰 해시를
  // 그 뒤에 붙여(#instructor%23access_token=...) 세션을 인식하지 못합니다.
  // 해시 없이 현재 주소(경로까지만)로 돌아오게 하고, 돌아온 뒤
  // checkInstructorAccess가 강사전용 화면으로 이동시킵니다.
  let redirectTo=config.authRedirectTo||(location.origin+location.pathname);
  redirectTo=redirectTo.split("#")[0];
  const {error}=await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo}});
  if(error) status.textContent="구글 로그인을 시작하지 못했습니다: "+error.message;
}

/* 로그인 후 주소에 붙어 온 인증 토큰을 세션으로 처리하고 주소를 정리합니다.
   정상 형태(#access_token=...)와 예전 오류 형태
   (#instructor%23access_token=...)를 모두 처리합니다. */
async function consumeAuthHash(sb){
  const raw=location.hash||"";
  if(!raw.includes("access_token=")) return false;
  const decoded=decodeURIComponent(raw);
  const params=new URLSearchParams(decoded.slice(decoded.indexOf("access_token=")));
  const accessToken=params.get("access_token");
  const refreshToken=params.get("refresh_token");
  if(accessToken&&refreshToken){
    await sb.auth.setSession({access_token:accessToken,refresh_token:refreshToken}).catch(()=>null);
  }
  // 토큰이 주소에 남지 않게 강사전용 해시로 깨끗이 교체
  history.replaceState(null,"",location.pathname+location.search+"#instructor");
  showPage();
  return true;
}

async function checkInstructorAccess(){
  const sb=await getSupabase().catch(()=>null);
  if(!sb) return;
  const returnedFromLogin=await consumeAuthHash(sb);
  const {data:{session}}=await sb.auth.getSession();
  if(!session) return;
  // 로그인 직후 돌아왔거나 이미 로그인된 상태로 강사전용에 들어온 경우
  // 강사전용 화면에서 신청/대기/공지 중 맞는 화면을 보여줍니다.
  if(returnedFromLogin||location.hash==="#instructor"){
    if(location.hash!=="#instructor"){
      history.replaceState(null,"",location.pathname+location.search+"#instructor");
    }
    showPage();
  }
  currentUser=session.user;
  const email=currentUser.email||"";

  // 1) 관리자 여부: admins 테이블에 로그인 이메일이 있으면 관리자
  const adminRes=await sb.from("admins").select("email,name").eq("email",email).maybeSingle();
  if(!adminRes.error&&adminRes.data){
    currentIsAdmin=true;
    enterInstructor(`${adminRes.data.name||email} 관리자님`,true);
    loadNotices(); loadInquiries(); loadPhotos(); loadApplications();
    return;
  }
  currentIsAdmin=false;

  // 2) 일반 강사: 본인 승인 신청 상태 확인
  const appRes=await sb.from("instructor_applications")
    .select("*").eq("user_id",currentUser.id).maybeSingle();
  if(appRes.error){
    showApplicationPanel(null);
    $("#applicationStatus").textContent="신청 상태를 불러오지 못했습니다. 잠시 후 다시 로그인해 주세요.";
    return;
  }
  currentApplication=appRes.data||null;
  if(currentApplication&&currentApplication.status==="approved"){
    enterInstructor(`${currentApplication.name||email} 강사님`,false);
    loadNotices(); loadInquiries(); loadPhotos();
    return;
  }
  // 미신청/대기 중/거절: 강사 화면 대신 승인 신청 화면
  showApplicationPanel(currentApplication);
}

function showApplicationPanel(application){
  $("#loginPanel").hidden=true;
  $("#instructorApp").hidden=true;
  $("#applicationPanel").hidden=false;
  const email=currentUser?.email||application?.email||"";
  $("#applicationEmail").textContent=email?`로그인 계정: ${email}`:"";
  const nameInput=$("#applicationName"), phoneInput=$("#applicationPhone"),
        messageInput=$("#applicationMessage"), submitBtn=$("#applicationSubmitBtn"),
        intro=$("#applicationIntro"), status=$("#applicationStatus");
  if(application){
    nameInput.value=application.name||"";
    phoneInput.value=application.phone||"";
    messageInput.value=application.message||"";
  }else{
    const meta=currentUser?.user_metadata||{};
    nameInput.value=meta.full_name||meta.name||"";
  }
  submitBtn.disabled=false;
  status.classList.remove("error");
  if(application&&application.status==="pending"){
    intro.textContent="승인 신청이 접수되어 관리자 확인을 기다리고 있습니다. 승인되면 강사 화면이 열립니다.";
    status.textContent="현재 상태: 승인 대기 중";
    submitBtn.textContent="신청 내용 수정하기";
  }else if(application&&application.status==="rejected"){
    intro.textContent="이전 신청이 승인되지 않았습니다. 내용을 고쳐 다시 신청할 수 있습니다.";
    status.textContent="현재 상태: 승인되지 않음";
    submitBtn.textContent="다시 신청하기";
  }else{
    intro.textContent="구글 로그인이 확인됐습니다. 이름만 입력하면 신청할 수 있습니다. 연락처와 신청 메시지는 선택입니다.";
    status.textContent="";
    submitBtn.textContent="승인 신청하기";
  }
}

async function submitApplication(e){
  e.preventDefault();
  const status=$("#applicationStatus"), btn=$("#applicationSubmitBtn");
  const nameInput=$("#applicationName");
  const showError=msg=>{
    status.textContent=msg;
    status.classList.add("error");
    status.scrollIntoView({behavior:"smooth",block:"center"});
  };
  status.classList.remove("error");
  const name=nameInput.value.trim();
  if(!name){
    showError("이름을 입력해 주세요. 이름만 입력하면 신청할 수 있습니다.");
    nameInput.focus();
    return;
  }
  const originalText=btn.textContent;
  btn.disabled=true;
  btn.textContent="신청 중...";
  status.textContent="신청을 저장하고 있습니다...";
  try{
    const sb=await getSupabase().catch(()=>null);
    if(!sb) throw new Error("아직 로그인 연결 전이라 신청을 저장할 수 없습니다.");
    // 세션이 늦게 잡힌 경우를 대비해 현재 로그인 사용자를 다시 확인합니다.
    if(!currentUser){
      const {data:{session}}=await sb.auth.getSession();
      currentUser=session?.user||null;
    }
    if(!currentUser) throw new Error("로그인 상태가 확인되지 않았습니다. 로그아웃 후 다시 로그인해 주세요.");
    const payload={
      user_id:currentUser.id,
      email:currentUser.email,
      name,
      phone:$("#applicationPhone").value.trim()||null,
      message:$("#applicationMessage").value.trim()||null,
      status:"pending",
      reviewed_by:null,
      reviewed_at:null,
      updated_at:new Date().toISOString()
    };
    let result;
    if(currentApplication){
      result=await sb.from("instructor_applications")
        .update(payload).eq("id",currentApplication.id).select("*").maybeSingle();
    }else{
      result=await sb.from("instructor_applications")
        .insert(payload).select("*").maybeSingle();
    }
    if(result.error) throw new Error("신청 저장에 실패했습니다: "+result.error.message);
    currentApplication=result.data||{...payload,id:currentApplication?.id};
    showApplicationPanel(currentApplication);
    $("#applicationStatus").textContent="승인 신청이 접수됐습니다. 관리자 승인 후 강사 화면을 사용할 수 있습니다.";
  }catch(err){
    showError(err?.message||"신청 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
  }finally{
    btn.disabled=false;
    if(btn.textContent==="신청 중...") btn.textContent=originalText;
  }
}

/* ---------- 관리자: 승인 신청 목록 ---------- */
const APPLICATION_STATUS_LABEL={pending:"승인 대기 중",approved:"승인됨",rejected:"거절됨"};
async function loadApplications(){
  const box=$("#applicationList"); if(!box) return;
  const sb=previewMode?null:await getSupabase().catch(()=>null);
  if(!sb){
    // 배포 전 미리보기에서만 보이는 예시 (실제 데이터 아님)
    box.innerHTML=`<article class="card application-card">
      <h3>예시 신청 · 홍길동</h3>
      <p class="status">승인 대기 중</p>
      <p>teacher@example.com · 010-0000-0000</p>
      <p>경제교육지도사 수료, 수업 가능합니다.</p>
      <p class="note">미리보기 예시입니다. 실제 신청은 Supabase 연결 후 표시됩니다.</p></article>`;
    return;
  }
  if(!currentIsAdmin) return;
  const {data,error}=await sb.from("instructor_applications")
    .select("*").order("created_at",{ascending:false});
  if(error){box.innerHTML="<p class='note'>신청 목록을 불러오지 못했습니다.</p>";return;}
  if(!data||!data.length){box.innerHTML="<p class='note'>아직 승인 신청이 없습니다.</p>";return;}
  box.innerHTML=data.map(a=>`
    <article class="card application-card">
      <h3>${escapeHtml(a.name||"이름 없음")}</h3>
      <p class="status">${APPLICATION_STATUS_LABEL[a.status]||escapeHtml(a.status)}</p>
      <p>${escapeHtml(a.email||"")}${a.phone?" · "+escapeHtml(a.phone):""}</p>
      ${a.message?`<p>${escapeHtml(a.message)}</p>`:""}
      <p class="note">신청일 ${new Date(a.created_at).toLocaleString("ko-KR")}${
        a.reviewed_at?` · 처리일 ${new Date(a.reviewed_at).toLocaleString("ko-KR")}`:""}</p>
      <div class="btn-row">
        <button class="btn primary small" type="button" data-review-id="${a.id}" data-review-status="approved" ${a.status==="approved"?"disabled":""}>승인</button>
        <button class="btn ghost small" type="button" data-review-id="${a.id}" data-review-status="rejected" ${a.status==="rejected"?"disabled":""}>거절</button>
      </div>
    </article>`).join("");
  $$("[data-review-id]",box).forEach(btn=>btn.addEventListener("click",()=>
    reviewApplication(btn.dataset.reviewId,btn.dataset.reviewStatus)));
}
async function reviewApplication(id,status){
  const note=$("#applicationsStatus");
  const sb=await getSupabase().catch(()=>null);
  if(previewMode||!sb||!currentIsAdmin){note.textContent="미리보기에서는 승인/거절할 수 없습니다. 실제 관리자 로그인 후 처리하세요.";return;}
  const {error}=await sb.from("instructor_applications").update({
    status,
    reviewed_by:currentUser?.email||null,
    reviewed_at:new Date().toISOString(),
    updated_at:new Date().toISOString()
  }).eq("id",id);
  note.textContent=error
    ?"처리하지 못했습니다. 잠시 후 다시 시도해 주세요."
    :(status==="approved"?"승인했습니다. 해당 강사가 강사 화면을 사용할 수 있습니다.":"거절했습니다. 해당 강사는 다시 신청할 수 있습니다.");
  if(!error) loadApplications();
}

function enterInstructor(who,isAdmin=false){
  $("#loginPanel").hidden=true;
  $("#applicationPanel").hidden=true;
  $("#instructorApp").hidden=false;
  $("#instructorWho").textContent=who;
  const tab=$("#applicationsTabBtn");
  if(tab) tab.hidden=!isAdmin;
}
async function logout(){
  const sb=await getSupabase().catch(()=>null);
  if(sb) await sb.auth.signOut();
  currentUser=null; currentIsAdmin=false; currentApplication=null; previewMode=false;
  $("#instructorApp").hidden=true;
  $("#applicationPanel").hidden=true;
  $("#loginPanel").hidden=false;
}

/* ---------- 강사 데이터 (Supabase 연결 시) ---------- */
async function loadNotices(){
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const {data}=await sb.from("notices").select("*").order("created_at",{ascending:false});
  if(data&&data.length) $("#noticeList").innerHTML=data.map(n=>
    `<article class="card"><h3>${escapeHtml(n.title)}</h3><p>${escapeHtml(n.body||"")}</p>
     <p class="note">${new Date(n.created_at).toLocaleDateString("ko-KR")}</p></article>`).join("");
}
async function loadInquiries(){
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const {data}=await sb.from("inquiries").select("*").order("created_at",{ascending:false});
  if(data) $("#inquiryList").innerHTML=data.length?data.map(q=>
    `<article class="card"><h3>${escapeHtml(q.type||"문의")} · ${escapeHtml(q.name)}</h3>
     <p>${escapeHtml(q.org||"")} ${escapeHtml(q.phone||"")}</p><p>${escapeHtml(q.message||"")}</p>
     <p class="note">${new Date(q.created_at).toLocaleString("ko-KR")}</p></article>`).join("")
    :"<p class='note'>아직 문의가 없습니다.</p>";
}
async function loadPhotos(){
  const sb=await getSupabase().catch(()=>null); if(!sb) return;
  const {data}=await sb.from("lecture_photos").select("*").order("created_at",{ascending:false});
  if(!data) return;
  // 사진 저장소는 비공개입니다. 승인 강사(관리자 포함)로 로그인한
  // 상태에서만 1시간짜리 서명된 주소를 만들어 강사 화면에 보여줍니다.
  // 강사 업로드 사진은 공개 갤러리에 직접 노출하지 않습니다.
  const paths=data.map(p=>p.storage_path).filter(Boolean);
  const signed=new Map();
  if(paths.length){
    const {data:signedData}=await sb.storage.from("lecture-photos").createSignedUrls(paths,3600);
    (signedData||[]).forEach(item=>{
      if(item&&item.signedUrl&&!item.error) signed.set(item.path,item.signedUrl);
    });
  }
  const card=p=>{
    const url=signed.get(p.storage_path);
    const media=!url
      ?`<p class="note">사진을 불러올 수 없습니다. 다시 로그인해 주세요.</p>`
      :p.media_type==="video"
        ?`<video src="${escapeHtml(url)}" controls playsinline preload="metadata"></video>`
        :`<img src="${escapeHtml(url)}" alt="${escapeHtml(p.title||"강의 현장 사진")}">`;
    return `<figure>${media}<figcaption>${escapeHtml(p.title||"")} · ${escapeHtml(p.place||"")} · ${escapeHtml(p.teacher||"")}</figcaption></figure>`;
  };
  $("#instructorGallery").innerHTML=data.map(card).join("");
}
async function uploadPhoto(e){
  e.preventDefault();
  const status=$("#photoStatus"), file=$("#photoFile").files[0];
  if(!file) return;
  const sb=await getSupabase().catch(()=>null);
  if(!sb){status.textContent="아직 사진 저장 연결 전입니다. Supabase 연결 후 업로드됩니다.";return;}
  const path=`${Date.now()}-${file.name.replace(/[^\w.\-가-힣]/g,"_")}`;
  const up=await sb.storage.from("lecture-photos").upload(path,file);
  if(up.error){status.textContent="업로드 실패: "+up.error.message;return;}
  const {error}=await sb.from("lecture_photos").insert({
    title:$("#photoTitle").value, lecture_date:$("#photoDate").value||null,
    place:$("#photoPlace").value, teacher:$("#photoTeacher").value,
    visibility:"instructors",
    media_type:file.type.startsWith("video")?"video":"photo", storage_path:path
  });
  status.textContent=error?"사진 정보 저장 실패: "+error.message:"업로드되었습니다.";
  if(!error){e.target.reset();loadPhotos();}
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

/* ---------- 강사 탭 ---------- */
function bindTabs(){
  $$("[data-tab]").forEach(btn=>btn.addEventListener("click",()=>{
    $$("[data-tab]").forEach(b=>b.classList.toggle("active",b===btn));
    $$("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==btn.dataset.tab);
  }));
  $$("[data-ip-tab]").forEach(btn=>btn.addEventListener("click",()=>{
    $$("[data-ip-tab]").forEach(b=>b.classList.toggle("active",b===btn));
    $$("[data-ip-panel]").forEach(p=>p.hidden=p.dataset.ipPanel!==btn.dataset.ipTab);
  }));
}

/* ---------- IP 스튜디오 ---------- */
const PHRASES=["안녕!","감사합니다","좋아요","최고예요","힘내세요","축하해요","수고했어요","대단해요",
"궁금해요","알겠어요","잠깐만요","다시 해볼래요","돈을 모아요","저축해요","나눠요","선택해요",
"수업 시작!","질문 있어요","발표할래요","짝짝짝","웃음 가득","놀랐어요","신나요","졸려요",
"배고파요","사랑해요","미안해요","괜찮아요","응원해요","함께해요","내일 만나요","잘 자요"];
let ipImage=null, ipImageDataUrl="", selectedPhrase=0, generatingPhrase=-1, latestGeneratedImage="";
const generatedImages={}; // index -> dataUrl (AI 생성 결과)
function currentDesignImage(){ return generatedImages[selectedPhrase]||latestGeneratedImage||ipImageDataUrl; }
function setIpStatus(message,kind=""){
  ["#ipStatus","#ipGenerateStatus"].forEach(sel=>{const el=$(sel); if(el){el.textContent=message; el.classList.toggle("error",kind==="error"); el.classList.toggle("success",kind==="success");}});
}

function drawEmoticon(canvas,phrase,imgDataUrl){
  const ctx=canvas.getContext("2d"); canvas.width=360; canvas.height=360;
  ctx.clearRect(0,0,360,360);
  const drawText=()=>{
    ctx.font="900 44px sans-serif"; ctx.textAlign="center";
    ctx.lineWidth=10; ctx.strokeStyle="#ffffff"; ctx.fillStyle="#12283f";
    ctx.strokeText(phrase,180,330); ctx.fillText(phrase,180,330);
  };
  const src=imgDataUrl||ipImageDataUrl;
  if(src){
    const img=new Image();
    img.onload=()=>{
      const scale=Math.min(300/img.width,260/img.height);
      const w=img.width*scale,h=img.height*scale;
      ctx.drawImage(img,(360-w)/2,10+(260-h)/2,w,h); drawText();
    };
    img.src=src;
  }else{
    ctx.font="120px sans-serif"; ctx.textAlign="center"; ctx.fillText("🪙",180,190); drawText();
  }
}
function renderEmoticons(){
  const grid=$("#emoticonGrid"); if(!grid) return;
  grid.innerHTML="";
  PHRASES.forEach((phrase,i)=>{
    const card=document.createElement("div");
    card.className="emoticon-card"+(i===selectedPhrase?" selected":"")+(generatedImages[i]?" generated":"")+(i===generatingPhrase?" generating":"");
    const badge=i===generatingPhrase?"AI 생성 중…":(generatedImages[i]?"AI 적용됨":(i===selectedPhrase?"선택됨":""));
    card.innerHTML=`<canvas></canvas><span>${phrase}</span>${badge?`<em class="emoticon-badge">${badge}</em>`:""}`;
    card.addEventListener("click",()=>{selectedPhrase=i;renderEmoticons();renderMockups();setIpStatus(generatedImages[i]?`"${phrase}" 카드에 AI 이미지가 적용되어 있습니다. 다시 생성하면 새 이미지로 바뀝니다.`:`"${phrase}" 카드를 선택했습니다. "선택 카드 AI 생성"을 눌러 주세요.`);});
    grid.appendChild(card);
    drawEmoticon(card.querySelector("canvas"),phrase,generatedImages[i]);
  });
}
function renderMockups(){
  const designImage=currentDesignImage();
  const applied=!!(generatedImages[selectedPhrase]||latestGeneratedImage);
  const goods=[["티셔츠","#ffffff"],["머그컵","#fdf7e9"],["스티커","#fbe9a7"],["에코백","#f3ead2"]];
  $("#goodsGrid").innerHTML=goods.map(([name,bg])=>`
    <div class="mockup"><div class="stage" style="background:${bg}">
      ${designImage?`<img src="${designImage}" alt="${name} 디자인">`:"<span style='font-size:64px'>🪙</span>"}
    </div><p><strong>${name}</strong>${applied?` <em class="emoticon-badge">AI 적용됨</em>`:""}</p>
    <button class="btn ghost small" data-download-design="${name}">디자인 PNG 받기</button></div>`).join("");
  const chars=[["홈페이지 마스코트"],["SNS 프로필"],["수업 자료 표지"],["배너"]];
  $("#characterGrid").innerHTML=chars.map(([name])=>`
    <div class="mockup"><div class="stage">
      ${designImage?`<img src="${designImage}" alt="${name}">`:"<span style='font-size:64px'>🪙</span>"}
    </div><p><strong>${name}</strong>${applied?` <em class="emoticon-badge">AI 적용됨</em>`:""}</p>
    <button class="btn ghost small" data-download-design="${name}">PNG 받기</button></div>`).join("");
  $$("[data-download-design]").forEach(b=>b.addEventListener("click",()=>downloadDesign(b.dataset.downloadDesign)));
}
function downloadCanvas(canvas,name){
  const a=document.createElement("a");
  a.download=name+".png"; a.href=canvas.toDataURL("image/png"); a.click();
}
function downloadDesign(name){
  const canvas=document.createElement("canvas");
  drawEmoticon(canvas,"",currentDesignImage());
  setTimeout(()=>downloadCanvas(canvas,name),150);
}
function geminiErrorGuide(status,detail){
  const text=String(detail||"");
  let guide="";
  if(status===400){
    guide=/api key/i.test(text)
      ? "API 키가 올바르지 않을 수 있습니다. 키를 다시 복사해 저장해 주세요."
      : "요청 내용이 올바르지 않습니다. 그림 파일 형식과 크기를 확인해 주세요.";
  }else if(status===401||status===403){
    guide="API 키가 틀렸거나 이 키에 사용 권한이 없습니다. Google AI Studio에서 키 상태와 제한 설정을 확인해 주세요.";
  }else if(status===404){
    guide="이미지 생성 모델에 접근할 수 없습니다. 이 키로 사용할 수 있는 모델인지 확인해 주세요.";
  }else if(status===429){
    guide="사용량 한도를 넘었거나 요청이 너무 잦습니다. 잠시 뒤 다시 시도하거나 Google AI Studio에서 사용량을 확인해 주세요.";
  }else if(status>=500){
    guide="제미나이 서버 쪽 오류입니다. 잠시 뒤 다시 시도해 주세요.";
  }else{
    guide="키와 사용량을 확인해 주세요.";
  }
  const clean=text.replace(/AIza[0-9A-Za-z_-]+/g,"[키 숨김]").trim().slice(0,300);
  return guide+(clean?` (오류 내용: ${clean})`:"")+` [${status}]`;
}
async function geminiErrorFromResponse(res){
  let detail="";
  try{
    const body=await res.text();
    try{
      const json=JSON.parse(body);
      detail=json.error?.message||json.message||body;
      if(json.error?.status) detail+=` (${json.error.status})`;
    }catch(e){ detail=body; }
  }catch(e){}
  return new Error(geminiErrorGuide(res.status,detail));
}
async function checkGeminiKey(){
  const status=$("#geminiKeyStatus"), btn=$("#checkKeyBtn");
  const typed=$("#geminiKey")?.value.trim()||"";
  let key=typed;
  if(!key){ try{ key=localStorage.getItem("kefa_gemini_key")||""; }catch(e){} }
  if(!key){
    if(status) status.textContent="먼저 API 키를 붙여넣고 저장해 주세요.";
    $("#geminiKey")?.focus();
    return;
  }
  if(btn) btn.disabled=true;
  if(status) status.textContent="키를 확인하고 있습니다…";
  try{
    const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image",{
      headers:{"x-goog-api-key":key}
    });
    if(!res.ok) throw await geminiErrorFromResponse(res);
    if(status) status.textContent=typed
      ? "키가 유효합니다. '키 저장'을 눌러 이 브라우저에 저장하세요."
      : "저장된 키가 유효합니다. 이미지 생성 모델을 사용할 수 있습니다.";
  }catch(err){
    if(status) status.textContent="키 확인에 실패했습니다. "+(err instanceof TypeError
      ? "네트워크 연결을 확인해 주세요."
      : err.message);
  }finally{
    if(btn) btn.disabled=false;
  }
}
async function generateWithGemini(){
  const btn=$("#generateOneBtn");
  const targetPhrase=selectedPhrase;
  let key="";
  const typed=$("#geminiKey")?.value.trim()||"";
  try{ key=typed||localStorage.getItem("kefa_gemini_key")||""; }catch(e){ key=typed; }
  if(!ipImageDataUrl){setIpStatus("① 먼저 위에서 내 그림이나 사진을 올려 주세요. 그림이 없으면 AI 생성을 할 수 없습니다.","error");$("#ipFile")?.focus();return;}
  if(!key){setIpStatus("② Gemini API 키를 붙여넣고 '키 저장'을 눌러 주세요. 키가 없으면 AI 생성을 할 수 없습니다.","error");$("#geminiKey")?.focus();return;}
  if(typed){
    try{ localStorage.setItem("kefa_gemini_key",typed); $("#geminiKey").value=""; updateGeminiKeyState("API 키가 이 브라우저에 저장되어 있습니다. 화면에는 표시하지 않습니다."); }catch(e){}
  }
  generatingPhrase=targetPhrase;
  if(btn){btn.disabled=true;btn.textContent="AI 생성 중…";}
  renderEmoticons();
  setIpStatus(`"${PHRASES[targetPhrase]}" 카드 이미지를 AI로 생성하고 있습니다. 잠시 기다려 주세요.`);
  try{
    const base64=ipImageDataUrl.split(",")[1];
    const mime=ipImageDataUrl.match(/^data:(.*?);/)[1];
    const phrase=PHRASES[targetPhrase];
    const prompt=`Keep the exact same character from the uploaded drawing/photo: same face, hairstyle, colors, outfit, and drawing style. `+
      `Create one cute Korean emoticon sticker that clearly expresses the meaning of "${phrase}" through an exaggerated, easy-to-read facial expression, pose, and hand gesture. `+
      `Make the emotion obvious even at a very small size. Center the character with generous margins on a simple clean solid background. `+
      `Square composition. Do not include any text, letters, numbers, speech bubbles, logos, or watermarks in the image.`;
    const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-goog-api-key":key},
      body:JSON.stringify({contents:[{parts:[{text:prompt},{inline_data:{mime_type:mime,data:base64}}]}]})
    });
    if(!res.ok) throw await geminiErrorFromResponse(res);
    const json=await res.json();
    const part=json.candidates?.[0]?.content?.parts?.find(p=>p.inlineData||p.inline_data);
    const data=part?.inlineData?.data||part?.inline_data?.data;
    if(!data){
      const reason=json.promptFeedback?.blockReason||json.candidates?.[0]?.finishReason||"";
      const textPart=json.candidates?.[0]?.content?.parts?.find(p=>p.text)?.text||"";
      throw new Error("생성 이미지를 받지 못했습니다."+(reason?` 사유: ${reason}.`:"")+(textPart?` 응답: ${String(textPart).slice(0,200)}`:"")+" 다른 그림으로 다시 시도해 주세요.");
    }
    generatedImages[targetPhrase]="data:image/png;base64,"+data;
    latestGeneratedImage=generatedImages[targetPhrase];
    selectedPhrase=targetPhrase;
    generatingPhrase=-1;
    renderEmoticons(); renderMockups();
    setIpStatus(`생성 완료! "${phrase}" 카드와 굿즈·캐릭터 목업에 AI 이미지가 적용됐습니다. 마음에 들면 PNG로 내려받으세요.`,"success");
    document.querySelector(".emoticon-card.selected")?.scrollIntoView({behavior:"smooth",block:"center"});
  }catch(err){
    generatingPhrase=-1;
    renderEmoticons();
    setIpStatus("생성에 실패했습니다. "+(err instanceof TypeError
      ? "네트워크 연결을 확인해 주세요."
      : err.message),"error");
  }finally{
    generatingPhrase=-1;
    if(btn){btn.disabled=false;btn.textContent="선택 카드 AI 생성";}
  }
}
function updateGeminiKeyState(message){
  const input=$("#geminiKey"), status=$("#geminiKeyStatus"), saveBtn=$("#saveKeyBtn");
  if(!input||!status) return;
  let saved=false;
  try{ saved=!!localStorage.getItem("kefa_gemini_key"); }catch(err){}
  const typing=!!input.value.trim();
  if(saveBtn){
    saveBtn.textContent=typing?"키 저장":(saved?"✓ 저장되었습니다":"키 저장");
    saveBtn.classList.toggle("saved",saved&&!typing);
  }
  input.placeholder=saved
    ? "저장됨 (새 키를 넣으면 교체됩니다)"
    : "브라우저에만 보관됩니다";
  status.textContent=message!==undefined
    ? message
    : (typing ? "새 키를 입력했습니다. '키 저장'을 눌러 주세요." : (saved ? "API 키가 이 브라우저에 저장되어 있습니다." : ""));
}
function bindIpStudio(){
  updateGeminiKeyState();
  $("#ipFile")?.addEventListener("change",e=>{
    const file=e.target.files[0]; if(!file) return;
    const reader=new FileReader();
    reader.onload=()=>{
      ipImageDataUrl=reader.result;
      Object.keys(generatedImages).forEach(k=>delete generatedImages[k]);
      latestGeneratedImage=""; generatingPhrase=-1;
      const prev=$("#ipPreview"); prev.src=ipImageDataUrl; prev.hidden=false;
      renderEmoticons(); renderMockups();
      setIpStatus("그림을 올렸습니다. 키를 저장하고 문구 카드를 선택한 뒤 AI 생성을 눌러 주세요.","success");
    };
    reader.readAsDataURL(file);
  });
  $("#saveKeyBtn")?.addEventListener("click",()=>{
    const input=$("#geminiKey"), key=input.value.trim();
    if(!key){
      updateGeminiKeyState("키를 먼저 붙여넣어 주세요.");
      input.focus();
      return;
    }
    try{
      localStorage.setItem("kefa_gemini_key",key);
      if(localStorage.getItem("kefa_gemini_key")!==key) throw new Error("저장 확인 실패");
      input.value="";
      updateGeminiKeyState("API 키가 이 브라우저에 저장되어 있습니다. 화면에는 표시하지 않습니다.");
    }catch(err){
      updateGeminiKeyState("API 키 저장에 실패했습니다. 브라우저 저장 공간 설정을 확인해 주세요.");
    }
  });
  $("#clearKeyBtn")?.addEventListener("click",()=>{
    try{
      localStorage.removeItem("kefa_gemini_key");
      if(localStorage.getItem("kefa_gemini_key")) throw new Error("삭제 확인 실패");
      $("#geminiKey").value="";
      updateGeminiKeyState("API 키를 지웠습니다.");
    }catch(err){
      updateGeminiKeyState("API 키를 지우지 못했습니다. 브라우저 저장 공간 설정을 확인해 주세요.");
    }
  });
  $("#geminiKey")?.addEventListener("input",()=>updateGeminiKeyState());
  $("#checkKeyBtn")?.addEventListener("click",checkGeminiKey);
  $("#generateOneBtn")?.addEventListener("click",generateWithGemini);
  $("#downloadSelectedBtn")?.addEventListener("click",()=>{
    const canvas=document.createElement("canvas");
    drawEmoticon(canvas,PHRASES[selectedPhrase],generatedImages[selectedPhrase]);
    setTimeout(()=>downloadCanvas(canvas,"emoticon-"+String(selectedPhrase+1).padStart(2,"0")),150);
  });
  renderEmoticons(); renderMockups();
}

/* ---------- 시작 ---------- */
document.addEventListener("DOMContentLoaded",()=>{
  showPage(); bindMenu(); renderRecords(); renderFaq(); bindTabs(); bindIpStudio();
  $("#inquiryForm")?.addEventListener("submit",submitInquiry);
  $("#photoForm")?.addEventListener("submit",uploadPhoto);
  $("#googleLoginBtn")?.addEventListener("click",googleLogin);
  $("#logoutBtn")?.addEventListener("click",logout);
  $("#applicationLogoutBtn")?.addEventListener("click",logout);
  $("#applicationForm")?.addEventListener("submit",submitApplication);
  const preview=$("#previewBtn");
  if(preview){
    if(config.demoPreview===false) preview.hidden=true;
    preview.addEventListener("click",()=>{
      // 미리보기에서는 관리자 화면(승인 신청 탭 포함)을 확인할 수 있게 합니다.
      previewMode=true; currentIsAdmin=true;
      enterInstructor("미리보기 (배포 전 확인용)",true);
      loadApplications();
    });
  }
  checkInstructorAccess();
});
