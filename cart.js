/* cart.js */

document.addEventListener('DOMContentLoaded', () => {
    // 1. 아이콘 초기화
    if (window.lucide) lucide.createIcons();

    // 2. 장바구니 데이터 로드 및 렌더링
    renderCartItems();

    // 3. 전체 선택 체크박스 이벤트
    const selectAll = document.getElementById('select-all');
    if (selectAll) {
        selectAll.addEventListener('change', function() {
            const allChecks = document.querySelectorAll('.item-checkbox');
            allChecks.forEach(c => c.checked = this.checked);
            updateTotalPrice();
        });
    }

    // 4. 초기 금액 및 뱃지 카운트 계산
    updateTotalPrice();
    updateCartCount();
});

/* ========== 1. 장바구니 화면 그리기 ========== */
function renderCartItems() {
    const container = document.getElementById('cart-items-container');
    const cart = JSON.parse(localStorage.getItem('ootd_cart')) || [];

    // 장바구니가 비어있는 경우
    if (cart.length === 0) {
        container.innerHTML = `<div class="bg-white p-10 text-center text-gray-500 font-bold">장바구니가 비어있습니다.</div>`;
        return;
    }

    // 브랜드를 기준으로 상품 묶어주기
    const grouped = cart.reduce((acc, item) => {
        (acc[item.brand] = acc[item.brand] || []).push(item);
        return acc;
    }, {});

    container.innerHTML = Object.keys(grouped).map(brand => {
        const itemsHtml = grouped[brand].map(item => {

            // [핵심] 수량에 맞게 금액 곱하기 (NaN 방지를 위해 parseInt 사용)
            const itemPrice = parseInt(item.price) || 0;
            const itemQty = parseInt(item.quantity) || 1;
            const itemTotal = itemPrice * itemQty; // 상품 가격 * 수량

            return `
            <div class="cart-item py-4 border-b last:border-0 flex gap-4 items-start" data-id="${item.id}" data-price="${itemTotal}">
                <input type="checkbox" class="item-checkbox w-4 h-4 accent-black mt-2" checked onchange="updateTotalPrice(); syncSelectAll()">
                
                <div class="w-24 h-32 bg-gray-100 shrink-0 rounded overflow-hidden">
                    <img src="${item.image}" class="w-full h-full object-cover" alt="Product">
                </div>
                
                <div class="flex-1">
                    <div class="flex justify-between items-start">
                        <h3 class="font-medium text-sm text-black">${item.title}</h3>
                        <button onclick="removeItem('${item.id}')" class="text-gray-400 hover:text-red-500 transition-colors">
                            <i data-lucide="x" width="18" height="18"></i>
                        </button>
                    </div>
                    
                    <div class="flex items-center gap-3 mt-2">
                        <span class="text-xs text-gray-500 font-bold">옵션: ${item.option}</span>
                        
                        <div class="flex items-center border border-gray-200 rounded">
                            <button onclick="changeQuantity('${item.id}', -1)" class="px-2 py-0.5 text-gray-500 hover:bg-gray-100">-</button>
                            <span class="px-3 text-xs font-bold text-center border-x border-gray-200 w-8">${itemQty}</span>
                            <button onclick="changeQuantity('${item.id}', 1)" class="px-2 py-0.5 text-gray-500 hover:bg-gray-100">+</button>
                        </div>
                    </div>
                    
                    <div class="mt-4 font-black text-lg text-black">
                        ${itemTotal.toLocaleString()}원
                    </div>
                </div>
            </div>
            `;
        }).join('');

        // 브랜드별 컨테이너
        return `
            <div class="bg-white p-6 shadow-sm cart-brand-section mb-4 rounded border border-gray-100">
                <div class="flex items-center gap-2 mb-4 border-b pb-2">
                    <i data-lucide="store" width="16" class="text-gray-400"></i>
                    <span class="font-bold text-lg text-black">${brand}</span>
                </div>
                ${itemsHtml}
            </div>
        `;
    }).join('');

    // 새로 생성된 HTML의 아이콘 렌더링
    if (window.lucide) lucide.createIcons();
}


/* ========== 2. 수량 증감 기능 ========== */
window.changeQuantity = function(id, change) {
    let cart = JSON.parse(localStorage.getItem('ootd_cart')) || [];
    const index = cart.findIndex(item => item.id === id);

    if (index > -1) {
        let currentQty = parseInt(cart[index].quantity) || 1;
        let newQty = currentQty + change;

        // 수량은 무조건 1개 이상이어야 함
        if (newQty < 1) newQty = 1;

        cart[index].quantity = newQty;
        localStorage.setItem('ootd_cart', JSON.stringify(cart));

        // 값 변경 후 화면 새로고침 및 총 금액 재계산
        renderCartItems();
        updateTotalPrice();
    }
};


/* ========== 3. 총 결제 금액 계산 ========== */
window.updateTotalPrice = function() {
    let total = 0;

    // 체크박스가 선택된 아이템만 찾아내서 더하기
    document.querySelectorAll('.item-checkbox:checked').forEach(check => {
        const itemRow = check.closest('.cart-item');
        // HTML 요소의 data-price 속성(이미 수량이 곱해진 금액)을 가져옴
        total += parseInt(itemRow.dataset.price) || 0;
    });

    const formatted = total.toLocaleString() + '원';

    // 화면 우측 결제 영역 금액 변경
    const finalPriceEl = document.getElementById('final-price');
    const btnPriceEl = document.getElementById('btn-total-price');

    if(finalPriceEl) finalPriceEl.innerText = formatted;
    if(btnPriceEl) btnPriceEl.innerText = formatted;
};


/* ========== 4. 아이템 삭제 관련 ========== */
window.removeItem = function(id) {
    if(!confirm("해당 상품을 삭제하시겠습니까?")) return;

    let cart = JSON.parse(localStorage.getItem('ootd_cart')) || [];
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('ootd_cart', JSON.stringify(cart));

    renderCartItems();
    updateTotalPrice();
    updateCartCount();
};

window.removeSelectedItems = function() {
    const checkedBoxes = document.querySelectorAll('.item-checkbox:checked');
    if(checkedBoxes.length === 0) {
        alert("삭제할 상품을 선택해주세요.");
        return;
    }

    if(!confirm("선택한 상품을 삭제하시겠습니까?")) return;

    let cart = JSON.parse(localStorage.getItem('ootd_cart')) || [];

    // 삭제할 아이템 ID 배열 추출
    const idsToRemove = Array.from(checkedBoxes).map(cb => cb.closest('.cart-item').dataset.id);

    // 필터링하여 남은 아이템만 다시 저장
    cart = cart.filter(item => !idsToRemove.includes(item.id));
    localStorage.setItem('ootd_cart', JSON.stringify(cart));

    renderCartItems();
    updateTotalPrice();
    updateCartCount();
};

window.syncSelectAll = function() {
    const selectAll = document.getElementById('select-all');
    const allItems = document.querySelectorAll('.item-checkbox');
    const checkedItems = document.querySelectorAll('.item-checkbox:checked');

    if (selectAll) {
        // 전체 아이템 개수와 체크된 아이템 개수가 같으면 전체선택 체크박스도 체크됨
        selectAll.checked = (allItems.length > 0 && allItems.length === checkedItems.length);
    }
};

window.updateCartCount = function() {
    const cart = JSON.parse(localStorage.getItem('ootd_cart')) || [];
    const countElement = document.getElementById('cart-count');
    if (countElement) countElement.innerText = cart.length;
};