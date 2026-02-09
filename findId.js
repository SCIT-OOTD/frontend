// findId.js

// [초기화] 아이콘 로드
document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) {
        lucide.createIcons();
    }
    
    // 포트원(아임포트) 라이브러리 초기화 (가맹점 식별코드 입력 필요)
    // 실제 운영 시 'imp00000000' 부분을 본인의 가맹점 코드로 변경하세요.
    if (window.IMP) {
        window.IMP.init("imp00000000"); 
    }
});

/**
 * 본인인증 프로세스 시작 함수
 */
function startIdentityVerification() {
    const btn = document.getElementById('cert-btn');
    const originalText = btn.innerHTML;

    // 1. 버튼 로딩 상태 전환
    setLoadingState(btn, true);

    // 2. 포트원 인증 창 호출
    // API 연동 전 테스트를 위해 아래 IMP.certification 부분은 주석 처리하고
    // mockSuccessProcess()를 호출하여 UI 흐름을 확인하세요.
    
    /* [REAL API CODE - 나중에 주석 해제 및 사용]
    window.IMP.certification({
        pg: 'inicis_unified', // or 'danal', 'nice'
        merchant_uid: 'cert_' + new Date().getTime(), // 주문 번호
        m_redirect_url: '/user/findId/mobile-callback', // 모바일 리디렉션 URL
        popup: false 
    }, function (rsp) {
        if (rsp.success) {
            // 인증 성공 시 서버 검증 요청
            verifyIdentityOnServer(rsp.imp_uid);
        } else {
            // 인증 실패
            alert("인증에 실패하였습니다.\n" + rsp.error_msg);
            setLoadingState(btn, false, originalText);
        }
    });
    */

    // [TEST CODE - 백엔드 연동 전 UI 테스트용]
    // 실제 연동 시 이 함수 호출을 지우고 위 코드를 활성화하세요.
    mockSuccessProcess(btn, originalText);
}

/**
 * 서버로 인증 정보 전송 및 아이디 조회 (실제 로직)
 */
function verifyIdentityOnServer(impUid) {
    // 백엔드 API 호출 (예시)
    fetch("/api/auth/find-id/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imp_uid: impUid })
    })
    .then(response => {
        if (!response.ok) throw new Error("서버 통신 오류");
        return response.json();
    })
    .then(data => {
        if (data.success) {
            // 성공: 결과 화면으로 전환
            showResultStep(data.userId, data.joinDate);
        } else {
            alert("일치하는 회원 정보를 찾을 수 없습니다.");
            location.reload();
        }
    })
    .catch(error => {
        console.error("Error:", error);
        alert("시스템 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
        location.reload();
    });
}

/**
 * UI 테스트를 위한 가짜 성공 처리 함수
 */
function mockSuccessProcess(btn, originalText) {
    setTimeout(() => {
        // 가짜 데이터로 결과 화면 표시
        showResultStep("ootd_user1234", "2024.02.04");
    }, 1500);
}

/**
 * Step 1 -> Step 2 화면 전환 및 데이터 바인딩
 */
function showResultStep(userId, joinDate) {
    // Step 1 숨김
    document.getElementById('step-1').classList.add('hidden');
    
    // 데이터 바인딩
    // 보안을 위해 아이디 뒷자리 마스킹 처리 (필요 시)
    const maskedId = userId.length > 4 ? userId.substring(0, userId.length - 4) + "****" : userId;
    
    document.getElementById('found-id-text').innerText = maskedId;
    document.getElementById('found-date-text').innerText = `가입일: ${joinDate}`;
    
    // Step 2 표시
    const step2 = document.getElementById('step-2');
    step2.classList.remove('hidden');
    
    // 애니메이션 재실행을 위한 클래스 토글 (선택 사항)
    step2.classList.add('animate-fade-in');
}

/**
 * 버튼 로딩 상태 제어
 */
function setLoadingState(btn, isLoading, originalText = "") {
    if (isLoading) {
        btn.disabled = true;
        btn.innerHTML = '<span class="animate-spin mr-2">⏳</span> 처리중...';
    } else {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}