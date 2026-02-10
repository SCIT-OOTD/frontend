/**
 * findPwd.js
 * 비밀번호 찾기(이메일 발송 요청) 페이지의 로직을 관리합니다.
 */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Lucide 아이콘 초기화
    if (window.lucide) {
        lucide.createIcons();
    }

    // 2. 폼 제출 시 버튼 상태 제어 (중복 클릭 방지 및 로딩 표시)
    const findPwdForm = document.querySelector('form');
    const submitBtn = findPwdForm ? findPwdForm.querySelector('button[type="submit"]') : null;

    if (findPwdForm && submitBtn) {
        findPwdForm.addEventListener('submit', () => {
            // 버튼 비활성화
            submitBtn.disabled = true;
            
            // 기존 텍스트 저장 및 로딩 텍스트로 변경
            const originalContent = submitBtn.innerHTML;
            submitBtn.innerHTML = `
                <span class="flex items-center justify-center gap-2">
                    <svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    전송 중...
                </span>
            `;

            // 실제 서버 전송 후 페이지가 결과(성공/실패)와 함께 새로고침되므로 
            // 별도의 복구 로직은 필요하지 않으나, 에러 처리가 복잡할 경우 추가 로직이 필요할 수 있습니다.
        });
    }
});