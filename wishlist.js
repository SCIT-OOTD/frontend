/* wishlist.js */

// 현재 선택된 카테고리 상태 (기본값: 전체)
let currentTab = 'all';

document.addEventListener("DOMContentLoaded", () => {
    renderWishlist();
});

// 카테고리 버튼 클릭 시 호출되는 함수 (HTML에서 호출)
function filterCategory(category) {
    currentTab = category;

    // 1. 버튼 디자인 변경
    document.querySelectorAll('.category-btn').forEach(btn => {
        if(btn.dataset.category === category) {
            btn.classList.add('text-black', 'border-b-2', 'border-black');
            btn.classList.remove('text-gray-400');
        } else {
            btn.classList.remove('text-black', 'border-b-2', 'border-black');
            btn.classList.add('text-gray-400');
        }
    });

    // 2. 화면 다시 그리기
    renderWishlist();
}

function renderWishlist() {
    const container = document.getElementById('wishlist-grid');
    const countEl = document.getElementById('wish-count');
    const emptyState = document.getElementById('empty-state');

    if (typeof WishlistService === 'undefined') return;

    // 1. 전체 데이터 가져오기
    let list = WishlistService.getAll();

    // 2. 카테고리 필터링 적용 (상의, 하의 등)
    if (currentTab !== 'all') {
        list = list.filter(item => item.category === currentTab);
    }

    // 3. 개수 표시
    if (countEl) countEl.innerText = list.length;

    // 4. 상품이 없을 때
    if (list.length === 0) {
        if (emptyState) emptyState.classList.remove('hidden');
        if (container) container.innerHTML = "";
        return;
    }

    // 5. 상품이 있을 때 그리기
    if (emptyState) emptyState.classList.add('hidden');
    if (container) {
        container.innerHTML = list.map(item => `
            <div class="product-card group relative cursor-pointer" onclick="location.href='/product/detail?id=${encodeURIComponent(item.id)}'">
                <div class="product-img-wrapper relative aspect-[3/4] overflow-hidden mb-3 bg-gray-100 rounded-lg">
                    <img src="${item.img}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
                    <button class="absolute bottom-3 right-3 text-red-500 text-xl z-20"
                       onclick="event.stopPropagation(); removeAndReload('${item.id}')">
                       <i class="fa-solid fa-heart"></i>
                    </button>
                </div>
                <div class="product-info text-left">
                    <div class="brand text-[10px] font-bold text-gray-400 uppercase mb-1 truncate">${item.brand || ''}</div>
                    <div class="name text-xs text-gray-900 font-bold truncate mb-1 group-hover:underline">${item.title}</div>
                    <div class="price text-sm font-bold text-gray-900 mt-1">${item.price}</div>
                </div>
            </div>
        `).join('');
    }
}

function removeAndReload(id) {
    if (confirm("관심 상품에서 삭제하시겠습니까?")) {
        WishlistService.remove(id);
        renderWishlist();
    }
}