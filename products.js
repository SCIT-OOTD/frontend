/* products.js - 상품 상세 페이지 로직 */

// [신규 추가] 사용자가 '확인'을 누른 옵션들을 담아둘 배열
let selectedOptions = [];

document.addEventListener("DOMContentLoaded", () => {
    // 1. localStorage에서 데이터 가져오기
    const productData = localStorage.getItem('current_product');

    if (!productData) {
        alert("상품 정보를 불러올 수 없습니다. 목록으로 돌아갑니다.");
        location.href = '/category/men';
        return;
    }

    const product = JSON.parse(productData);
    document.title = product.title + " - OOTD";

    // 텍스트 정보 매핑
    document.getElementById('product-brand').innerText = product.brand;
    document.getElementById('txt-category').innerText = product.category;
    document.getElementById('txt-subcategory').innerText = product.sub_category || '';
    document.getElementById('product-title').innerText = product.title;

    const rating = product.rating || 0;
    const reviewCount = product.review_count || 0;
    document.getElementById('txt-rating').innerText = rating;
    document.getElementById('txt-review-count').innerText = reviewCount;

    // 가격 정보 매핑
    const finalPrice = product.final_price || product.price || 0;
    let originalPrice = product.original_price;
    let discountRate = 0;

    if (originalPrice && originalPrice > finalPrice) {
        discountRate = Math.round(((originalPrice - finalPrice) / originalPrice) * 100);
    } else if (product.discount_rate) {
        discountRate = product.discount_rate;
    }

    const priceEl = document.getElementById('product-price');
    priceEl.innerText = finalPrice.toLocaleString() + '원';
    priceEl.dataset.rawPrice = finalPrice;

    const discountEl = document.getElementById('txt-discount');
    const originalEl = document.getElementById('txt-original-price');

    if (discountEl && originalEl) {
        if (discountRate > 0) {
            discountEl.innerText = discountRate + '%';
            discountEl.classList.remove('hidden');

            if (originalPrice) {
                originalEl.innerText = originalPrice.toLocaleString() + '원';
                originalEl.classList.remove('hidden');
            }
        }
    }

    // 좋아요(위시리스트) 초기화
    const likeCount = product.like_count || 0;
    const likeCountEl = document.getElementById('like-count');
    if (likeCountEl) {
        likeCountEl.innerText = likeCount.toLocaleString();
    }

    const safeId = product.id || product.link;
    if (typeof WishlistService !== 'undefined' && WishlistService.isWished(safeId)) {
        const heartIcon = document.querySelector('.fa-heart');
        if (heartIcon) {
            const likeBtn = heartIcon.closest('button');
            if (likeBtn) {
                heartIcon.classList.remove('far');
                heartIcon.classList.add('fas', 'text-red-500');
                likeBtn.classList.add('border-red-200');
            }
        }
    }

    /* 이미지 처리 */
    let mainImgUrl = product.image || product.img_url;
    if (!mainImgUrl && product.detail_images) {
        const tempDetails = Array.isArray(product.detail_images)
            ? product.detail_images
            : product.detail_images.split(',');
        if(tempDetails.length > 0) mainImgUrl = tempDetails[0].trim();
    }

    document.getElementById('main-image').src = mainImgUrl || 'https://placehold.co/600x800?text=No+Image';

    const detailContainer = document.getElementById('detail-images-container');
    let detailImagesList = [];

    if (product.detail_images) {
        if (Array.isArray(product.detail_images)) {
            detailImagesList = product.detail_images;
        } else if (typeof product.detail_images === 'string') {
            detailImagesList = product.detail_images.split(',').map(url => url.trim()).filter(url => url.length > 0);
        }
    }

    if (detailImagesList.length > 0) {
        detailContainer.innerHTML = detailImagesList.map(img =>
            `<img src="${img}" class="detail-img w-full object-cover mb-0 block" alt="상세 이미지" loading="lazy">`
        ).join('');
    } else {
        detailContainer.innerHTML = `<img src="${mainImgUrl}" class="detail-img w-full object-cover mb-0 block" alt="상세 이미지">`;
    }
});


/* =========================================================
   [신규 기능] 옵션 선택, 취소 및 장바구니/구매 연동
   ========================================================= */

// 1. 확인 버튼 클릭 시 옵션 리스트에 추가
function addOption() {
    const sizeSelect = document.getElementById('option-size');
    const qtyInput = document.getElementById('option-qty');
    const size = sizeSelect.value;
    const qty = parseInt(qtyInput.value) || 1;

    // 예외 처리: 사이즈를 선택하지 않은 경우
    if (!size) {
        alert('사이즈를 선택해주세요.');
        return;
    }

    // 예외 처리: 이미 담은 사이즈인 경우
    const existing = selectedOptions.find(opt => opt.option === size);
    if (existing) {
        alert('이미 추가된 옵션입니다. 수량을 수정하시려면 삭제 후 다시 추가해주세요.');
        return;
    }

    const price = parseInt(document.getElementById('product-price').dataset.rawPrice) || 0;

    // 배열에 옵션 데이터 추가
    selectedOptions.push({ option: size, quantity: qty, price: price });

    // 화면에 렌더링
    renderSelectedOptions();

    // 셀렉트 박스와 수량 초기화
    sizeSelect.value = '';
    qtyInput.value = 1;
}

// 2. X 버튼 클릭 시 옵션 리스트에서 삭제
function removeOption(size) {
    selectedOptions = selectedOptions.filter(opt => opt.option !== size);
    renderSelectedOptions();
}

// 3. 선택된 옵션을 화면(장바구니 버튼 위)에 그려주는 함수
function renderSelectedOptions() {
    const container = document.getElementById('selected-options-container');
    container.innerHTML = '';

    selectedOptions.forEach(opt => {
        const itemPrice = (opt.price * opt.quantity).toLocaleString();
        const div = document.createElement('div');
        div.className = 'flex justify-between items-center bg-gray-50 p-3 rounded border border-gray-200';
        div.innerHTML = `
            <div class="text-sm font-medium text-black">
                사이즈: ${opt.option} <span class="text-gray-400 ml-2">수량: ${opt.quantity}개</span>
            </div>
            <div class="flex items-center gap-4">
                <span class="font-bold text-black">${itemPrice}원</span>
                <button onclick="removeOption('${opt.option}')" class="text-gray-400 hover:text-red-500">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        container.appendChild(div);
    });
}

// 4. 장바구니에 담기
function addToCart() {
    // [중요] 옵션을 '확인' 누르지 않았으면 작동 안 함
    if (selectedOptions.length === 0) {
        alert('상품의 사이즈와 수량을 선택한 후 [확인] 버튼을 눌러주세요.');
        return;
    }

    const isLoggedIn = document.getElementById('auth-logout');
    if (!isLoggedIn) {
        if (confirm("로그인이 필요합니다. 로그인하시겠습니까?")) {
            sessionStorage.setItem('returnUrl', window.location.href);
            location.href = '/user/login';
        }
        return;
    }

    const title = document.getElementById('product-title').innerText;
    const brand = document.getElementById('product-brand').innerText;
    const image = document.getElementById('main-image').src;

    let cart = JSON.parse(localStorage.getItem('ootd_cart')) || [];

    // '확인'으로 추가된 모든 옵션들을 장바구니에 각각 Push
    selectedOptions.forEach(opt => {
        const product = {
            // 고유 식별자 생성 (시간 + 랜덤문자열)
            id: 'prod_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9),
            brand: brand,
            title: title,
            price: opt.price,
            image: image,
            option: opt.option,
            quantity: opt.quantity
        };
        cart.push(product);
    });

    localStorage.setItem('ootd_cart', JSON.stringify(cart));

    if (confirm('장바구니에 담겼습니다. 장바구니로 이동하시겠습니까?')) {
        location.href = '/cart';
    } else {
        // 장바구니에 담은 후 현재 화면의 선택 리스트는 깔끔하게 초기화
        selectedOptions = [];
        renderSelectedOptions();
    }
}

// 5. 바로 구매하기
function buyNow() {
    // [중요] 옵션을 '확인' 누르지 않았으면 작동 안 함
    if (selectedOptions.length === 0) {
        alert('상품의 사이즈와 수량을 선택한 후 [확인] 버튼을 눌러주세요.');
        return;
    }

    const isLoggedIn = document.getElementById('auth-logout');
    if (!isLoggedIn) {
        if (confirm("로그인이 필요합니다. 로그인하시겠습니까?")) {
            sessionStorage.setItem('returnUrl', window.location.href);
            location.href = '/user/login';
        }
        return;
    }

    alert('결제 페이지로 이동합니다. (현재 구현 대기 중)');
}

/* === 위시리스트 토글 (기존 유지) === */
function toggleLike(btn) {
    const isLoggedIn = document.getElementById('auth-logout');
    if (!isLoggedIn) {
        if (confirm("로그인이 필요합니다. 로그인하시겠습니까?")) {
            sessionStorage.setItem('returnUrl', window.location.href);
            location.href = '/user/login';
        }
        return;
    }

    const productTitle = document.getElementById('product-title').innerText;
    const productBrand = document.getElementById('product-brand').innerText;
    const productPrice = document.getElementById('product-price').innerText;
    const mainImage = document.getElementById('main-image').src;

    const originData = JSON.parse(localStorage.getItem('current_product') || '{}');
    const productId = originData.id || originData.link;

    if (!productId) {
        alert("상품 정보를 확인할 수 없습니다.");
        return;
    }

    const wishItem = {
        id: productId,
        brand: productBrand,
        title: productTitle,
        price: productPrice,
        img: mainImage
    };

    if (typeof WishlistService !== 'undefined') {
        const isAdded = WishlistService.toggle(wishItem);
        const icon = btn.querySelector('i');

        if (isAdded) {
            icon.classList.add('text-red-500', 'fas');
            icon.classList.remove('far');
            btn.classList.add('border-red-200');
        } else {
            icon.classList.remove('text-red-500', 'fas');
            icon.classList.add('far');
            btn.classList.remove('border-red-200');
        }

        const likeCountEl = document.getElementById('like-count');
        if (likeCountEl) {
            let currentCount = parseInt(likeCountEl.innerText.replace(/,/g, '')) || 0;
            likeCountEl.innerText = (isAdded ? currentCount + 1 : currentCount - 1).toLocaleString();
        }
    }
}