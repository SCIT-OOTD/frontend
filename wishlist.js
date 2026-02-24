/* wishlist.js - 수정본 (상세 이동 로직 추가) */

let currentTab = 'all';
let wishlistData = []; // [추가] 데이터를 전역에서 접근하기 위해 변수 선언

document.addEventListener("DOMContentLoaded", () => {
    renderWishlist();
});

function filterCategory(category) {
    currentTab = category;

    document.querySelectorAll('.category-btn').forEach(btn => {
        if(btn.dataset.category === category) {
            btn.classList.add('text-black', 'border-b-2', 'border-black');
            btn.classList.remove('text-gray-400');
        } else {
            btn.classList.remove('text-black', 'border-b-2', 'border-black');
            btn.classList.add('text-gray-400');
        }
    });
    renderWishlist();
}

function renderWishlist() {
    const container = document.getElementById('wishlist-grid');
    const countEl = document.getElementById('wish-count');
    const emptyState = document.getElementById('empty-state');

    if (typeof WishlistService === 'undefined') return;

    // 1. 전체 데이터 가져오기
    wishlistData = WishlistService.getAll(); // 전역 변수에 저장

    // 2. 카테고리 필터링 (필요하다면 로직 유지)
    let filteredList = wishlistData;
    if (currentTab !== 'all') {
        // category 정보가 저장되어 있다면 필터링 가능하지만,
        // 현재 저장된 데이터 구조(id, brand, title, price, img)에는 category가 없을 수도 있음.
        // 데이터가 없으면 필터링이 안 될 수 있으니 참고하세요.
    }

    // 개수 업데이트
    if (countEl) countEl.innerText = filteredList.length;

    // 3. 비어있을 때 처리
    if (filteredList.length === 0) {
        if (container) container.innerHTML = '';
        if (emptyState) emptyState.classList.remove('hidden');
        return;
    }

    // 4. 그리기
    if (emptyState) emptyState.classList.add('hidden');

    if (container) {
        container.innerHTML = filteredList.map(item => `
            <div class="product-card group relative cursor-pointer" onclick="goToDetailFromWishlist('${item.id}')">
                <div class="product-img-wrapper relative aspect-[3/4] overflow-hidden mb-3 bg-gray-100 rounded-lg">
                    <img src="${item.img}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
                    
                    <button class="absolute bottom-3 right-3 text-red-500 text-xl z-20 hover:scale-110 transition-transform"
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

// [핵심 추가] 위시리스트에서 클릭 시 데이터 갱신 후 이동
function goToDetailFromWishlist(id) {
    // 1. 클릭한 상품 찾기
    const item = wishlistData.find(p => String(p.id) === String(id));

    if (item) {
        // 2. 상세 페이지가 인식할 수 있는 형태로 변환 (img -> image 등)
        const productForDetail = {
            id: item.id,
            brand: item.brand,
            title: item.title,
            price: 0, // 문자열 "32,000원" 등일 수 있어서 일단 0 또는 파싱 필요
            final_price: item.price, // 화면 표시용
            image: item.img, // 중요: wishlist는 img키를 쓰지만 detail은 image를 선호함
            gender: 'all',   // 정보 없음 기본값
            category: '전체' // 정보 없음 기본값
        };

        // 3. localStorage 업데이트
        localStorage.setItem('current_product', JSON.stringify(productForDetail));

        // 4. 이동 (서버 에러 방지용 ID 포함)
        location.href = '/product/detail?id=' + encodeURIComponent(item.id);
    }
}

// 삭제 후 새로고침 (이전 코드 유지)
function removeAndReload(id) {
    if (confirm("정말 삭제하시겠습니까?")) {
        WishlistService.remove(id);
        renderWishlist(); // 화면 갱신
    }
}