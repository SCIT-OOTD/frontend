/* cart.js */

document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) lucide.createIcons();

    // 1. 장바구니 데이터 로드 및 렌더링
    renderCartItems();

    // 2. 전체 선택 이벤트 바인딩
    const selectAll = document.getElementById('select-all');
    if (selectAll) {
        selectAll.addEventListener('change', function() {
            const allChecks = document.querySelectorAll('.item-checkbox');
            allChecks.forEach(c => c.checked = this.checked);
            updateTotalPrice();
        });
    }

    // 초기 금액 계산
    updateTotalPrice();
    updateCartCount();
});

/* ========== 데이터 렌더링 ========== */
function renderCartItems() {
    const container = document.getElementById('cart-items-container');
    const cart = JSON.parse(localStorage.getItem('ootd_cart')) || [];

    if (cart.length === 0) {
        container.innerHTML = `<div class="bg-white p-10 text-center text-gray-500">장바구니가 비어있습니다.</div>`;
        return;
    }

    // 브랜드별로 그룹화
    const grouped = cart.reduce((acc, item) => {
        (acc[item.brand] = acc[item.brand] || []).push(item);
        return acc;
    }, {});

    container.innerHTML = Object.keys(grouped).map(brand => {
        const itemsHtml = grouped[brand].map(item => `
            <div class="cart-item py-4 border-b last:border-0 flex gap-4 items-start" data-id="${item.id}" data-price="${item.price * item.quantity}">
                <input type="checkbox" class="item-checkbox w-4 h-4 accent-black mt-2" checked onchange="updateTotalPrice(); syncSelectAll()">
                
                <div class="w-24 h-32 bg-gray-100 shrink-0 rounded overflow-hidden">
                    <img src="${item.image}" class="w-full h-full object-cover" alt="Product">
                </div>
                
                <div class="flex-1">
                    <div class="flex justify-between items-start">
                        <h3 class="font-medium text-sm text-black">${item.title}</h3>
                        <button onclick="removeItem('${item.id}')" class="text-gray-400 hover:text-red-500">
                            <i data-lucide="x" width="18" height="18"></i>
                        </button>
                    </div>
                    
                    <p class="text-xs text-gray-500 mt-2">
                        옵션: ${item.option} / 수량: ${item.quantity}개
                    </p>
                    
                    <div class="mt-4 font-bold text-lg text-black">
                        ${(item.price * item.quantity).toLocaleString()}원
                    </div>
                </div>
            </div>
        `).join('');

        return `
            <div class="bg-white p-6 shadow-sm cart-brand-section mb-4">
                <div class="flex items-center gap-2 mb-4 border-b pb-2">
                    <i data-lucide="store" width="16" class="text-gray-400"></i>
                    <span class="font-bold text-lg text-black">${brand}</span>
                </div>
                ${itemsHtml}
            </div>
        `;
    }).join('');

    // 아이콘 다시 렌더링 (동적 생성된 요소 때문)
    if (window.lucide) lucide.createIcons();
}

/* ========== 기능 로직 ========== */

// 총 금액 계산
function updateTotalPrice() {
    let total = 0;
    document.querySelectorAll('.item-checkbox:checked').forEach(check => {
        const itemRow = check.closest('.cart-item');
        total += parseInt(itemRow.dataset.price) || 0;
    });

    const formatted = total.toLocaleString() + '원';

    const finalPriceEl = document.getElementById('final-price');
    const btnPriceEl = document.getElementById('btn-total-price');

    if(finalPriceEl) finalPriceEl.innerText = formatted;
    if(btnPriceEl) btnPriceEl.innerText = formatted;
}

// 개별 삭제
function removeItem(id) {
    if(!confirm("해당 상품을 삭제하시겠습니까?")) return;

    let cart = JSON.parse(localStorage.getItem('ootd_cart')) || [];
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('ootd_cart', JSON.stringify(cart));

    // 화면 갱신
    renderCartItems();
    updateTotalPrice();
    updateCartCount();
}

// 선택 삭제
function removeSelectedItems() {
    const checkedBoxes = document.querySelectorAll('.item-checkbox:checked');
    if(checkedBoxes.length === 0) {
        alert("삭제할 상품을 선택해주세요.");
        return;
    }

    if(!confirm("선택한 상품을 삭제하시겠습니까?")) return;

    let cart = JSON.parse(localStorage.getItem('ootd_cart')) || [];

    // 체크된 아이템들의 ID 수집
    const idsToRemove = Array.from(checkedBoxes).map(cb => cb.closest('.cart-item').dataset.id);

    // ID가 일치하지 않는 것만 남김
    cart = cart.filter(item => !idsToRemove.includes(item.id));
    localStorage.setItem('ootd_cart', JSON.stringify(cart));

    renderCartItems();
    updateTotalPrice();
    updateCartCount();
}

// 전체 선택 체크박스 동기화
function syncSelectAll() {
    const selectAll = document.getElementById('select-all');
    const allItems = document.querySelectorAll('.item-checkbox');
    const checkedItems = document.querySelectorAll('.item-checkbox:checked');
    if (selectAll) selectAll.checked = (allItems.length > 0 && allItems.length === checkedItems.length);
}

// 헤더 장바구니 뱃지 업데이트
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('ootd_cart')) || [];
    const countElement = document.getElementById('cart-count');
    if (countElement) countElement.innerText = cart.length;
}