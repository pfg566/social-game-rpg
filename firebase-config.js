// Firebase 연결 설정 — 선생님 프로젝트(social-game-rpg) 전용
// 이 값들은 웹사이트 주소처럼 공개돼도 괜찮은 값이에요. 데이터 보호는 보안 규칙이 맡아요.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDJ1KxRs-74do6d8MA3kBo00Tkh061bsMs",
  authDomain: "social-game-rpg.firebaseapp.com",
  databaseURL: "https://social-game-rpg-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "social-game-rpg",
  storageBucket: "social-game-rpg.firebasestorage.app",
  messagingSenderId: "607858512973",
  appId: "1:607858512973:web:2128c82d76a41ffdf3f804"
};
// 처음 만든 선생님 계정 — 공개 저장소에 이메일이 남지 않게 SHA-256 값만 둬요.
// 이 계정으로 로그인하면 관리자 목록(admins)에 스스로 등록되고, 보안 규칙은 그 목록만 봐요.
window.OWNER_HASH = "1219ae5c742ae3ca7cd0076dd0fedf4aa5e479ed718739a92ca8a4c24f96bf15";
window.ownerIs = async function(email){
  try{ const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(email||"").trim().toLowerCase()));
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")===window.OWNER_HASH; }catch(e){ return false; }
};
