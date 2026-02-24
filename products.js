/* products.js - 상품 상세 페이지 로직 */

document.addEventListener("DOMContentLoaded", () => {
    // 1. localStorage에서 데이터 가져오기
    const productData = localStorage.getItem('current_product');

    if (!productData) {
        alert("상품 정보를 불러올 수 없습니다. 목록으로 돌아갑니다.");
        location.href = '/category/men';
        return;
    }

    const product = JSON.parse(productData);
    console.log("Loaded Product:", product);

    document.title = product.title + " - OOTD";

    // 1. Brand
    document.getElementById('product-brand').innerText = product.brand;

    // 2. Category > Sub Category
    document.getElementById('txt-category').innerText = product.category;
    document.getElementById('txt-subcategory').innerText = product.sub_category || '';

    // 3. Title
    document.getElementById('product-title').innerText = product.title;

    // 4. Rating & Review Count
    const rating = product.rating || 0;
    const reviewCount = product.review_count || 0;

    document.getElementById('txt-rating').innerText = rating;
    document.getElementById('txt-review-count').innerText = reviewCount;

    // 5. Price & Discount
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

    // 할인율 및 원가 처리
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

    // 6. Like Count
    const likeCount = product.like_count || 0;
    const likeCountEl = document.getElementById('like-count');
    if (likeCountEl) {
        likeCountEl.innerText = likeCount.toLocaleString();
    }

    /* === [핵심 2] 위시리스트 찜 여부 확인 후 화면 초기화 === */
    const safeId = product.id || product.link; // ID 기준 통일

    if (typeof WishlistService !== 'undefined' && WishlistService.isWished(safeId)) {
        // 하트 버튼 찾아서 빨간색으로 변경
        const heartIcon = document.querySelector('.fa-heart');
        if (heartIcon) {
            const likeBtn = heartIcon.closest('button');
            if (likeBtn) {
                heartIcon.classList.remove('far'); // 빈 하트 지우기
                heartIcon.classList.add('fas', 'text-red-500'); // 꽉 찬 빨간 하트 적용
                likeBtn.classList.add('border-red-200');
            }
        }
    }

    /* === 이미지 처리 === */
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

/* === 이벤트 핸들러 === */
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

    // [수정됨] 저장 시에도 originData.id 우선 사용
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

function addToCart() {
    const title = document.getElementById('product-title').innerText;
    const brand = document.getElementById('product-brand').innerText;
    const price = parseInt(document.getElementById('product-price').dataset.rawPrice);
    const image = document.getElementById('main-image').src;
    const quantity = parseInt(document.getElementById('quantity-input').value);

    const product = {
        id: 'prod_' + new Date().getTime(),
        brand: brand,
        title: title,
        price: price,
        image: image,
        option: 'FREE',
        quantity: quantity
    };

    let cart = JSON.parse(localStorage.getItem('ootdCart')) || [];
    cart.push(product);
    localStorage.setItem('ootdCart', JSON.stringify(cart));

    if (confirm('장바구니에 담겼습니다. 장바구니로 이동하시겠습니까?')) {
        location.href = '/cart';
    }
}