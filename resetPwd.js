/**
 * resetPwd.js
 * 비밀번호 재설정 페이지의 모든 로직을 관리합니다.
 */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Lucide 아이콘 초기화 (HTML 내부 스크립트 역할을 수행)
    if (window.lucide) {
        lucide.createIcons();
    }

    // 2. 실시간 입력 감지 및 에러 메시지 초기화
    const passwordCheck = document.getElementById('passwordCheck');
    const errorDiv = document.getElementById('pwdError');

    if (passwordCheck) {
        passwordCheck.addEventListener('input', () => {
            // 사용자가 다시 입력을 시작하면 빨간색 테두리와 에러 메시지 제거
            if (passwordCheck.classList.contains('border-red-500')) {
                passwordCheck.classList.remove('border-red-500', 'bg-red-50');
                if (errorDiv) errorDiv.innerText = '';
            }
        });
    }
});

/**
 * 폼 전송 시 실행되는 최종 유효성 검사 함수
 */
function validatePassword() {
    const password = document.getElementById('password');
    const passwordCheck = document.getElementById('passwordCheck');
    const errorDiv = document.getElementById('pwdError');

    // 메시지 초기화
    if (errorDiv) errorDiv.innerText = '';
    
    // 1. 비밀번호 입력 여부 확인
    if (!password || !password.value) {
        if (errorDiv) errorDiv.innerText = "새 비밀번호를 입력해주세요.";
        password.focus();
        return false;
    }

    // 2. 비밀번호 일치 여부 확인
    if (password.value !== passwordCheck.value) {
        if (errorDiv) errorDiv.innerText = "비밀번호가 일치하지 않습니다.";
        
        // 디자인 효과 (Tailwind 클래스 추가)
        passwordCheck.classList.add('border-red-500', 'bg-red-50');
        passwordCheck.focus();
        
        return false; // 전송 중단
    } 
    
    // 3. 비밀번호 정규식 검사 (영문, 숫자 조합 5~20자)
    const regExp = /^(?=.*[a-zA-Z])(?=.*[0-9]).{5,20}$/; 
    if (!regExp.test(password.value)) {
        if (errorDiv) errorDiv.innerText = "비밀번호는 영문, 숫자 조합 5~20자여야 합니다.";
        password.focus();
        return false;
    }

    // 성공 시 스타일 원복 및 폼 전송 진행
    passwordCheck.classList.remove('border-red-500', 'bg-red-50');
    return true; 
}