/* category_js.js - 최종 통합 풀코드 (자음 검색 포함) */

const API_URL = "/data/29cm_category_data.json";

// 전역 상태 관리
let allProducts = [];
let currentGender = 'all';
let currentCategory = 'all';
let minPrice = 0;
let maxPrice = 1000000;

// [신규] 한글 초성 리스트 (자음 검색용)
const CHO_HANGUL = [
    'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
];

/**
 * 1. 초기화 함수
 */
function initCategoryPage(gender, category) {
    currentGender = gender;
    currentCategory = category;

    loadProducts();

    // 스티키 위치 보정 로직
    const stickyWrapper = document.querySelector('.sticky-wrapper');
    const header = document.querySelector('#main-header');

    const updateStickyPos = () => {
        if (!stickyWrapper || !header) return;
        const headerHeight = header.offsetHeight;
        stickyWrapper.style.top = `${headerHeight}px`;
    };

    window.addEventListener('scroll', updateStickyPos);
    window.addEventListener('resize', updateStickyPos);
    updateStickyPos();
}

/**
 * 2. 데이터 불러오기
 */
async function loadProducts() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("데이터 로드 실패");

        const fullData = await response.json();

        let baseData = fullData.filter(item => item.gender === currentGender);
        if (currentCategory !== 'all') {
            baseData = baseData.filter(item => item.category === currentCategory);
        }

        allProducts = baseData;

        generateSubCategoryFilter(allProducts);
        generateBrandFilter(allProducts);
        applyFilters();

    } catch (error) {
        console.error("Load Error:", error);
    }
}

/**
 * 3. 서브 카테고리 필터 생성
 */
function generateSubCategoryFilter(products) {
    const container = document.getElementById('subcategory-list-container');
    if (!container) return;

    const subCats = [...new Set(products.map(p => p.sub_category))].filter(Boolean).sort();

    container.innerHTML = subCats.map(sub => `
        <label class="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
            <input type="checkbox" class="subcategory-check accent-black" value="${sub}" onchange="applyFilters()">
            <span class="text-xs text-gray-700">${sub}</span>
        </label>
    `).join('');
}

/**
 * 4. 브랜드 필터 생성
 */
function generateBrandFilter(products) {
    const container = document.getElementById('brand-list-container');
    if (!container) return;

    const brands = [...new Set(products.map(p => p.brand))].filter(Boolean).sort();

    container.innerHTML = `<div class="brand-list-container">` +
        brands.map(brand => `
            <label class="brand-item" style="display:flex;">
                <input type="checkbox" class="brand-check" value="${brand}" onchange="applyFilters()">
                <span>${brand}</span>
            </label>
        `).join('') + `</div>`;
}

/**
 * [핵심] 문자열에서 초성(자음)만 추출하는 함수
 * 예: "나이키" -> "ㄴㅇㅋ", "Nike" -> "Nike"
 */
function getChosung(str) {
    let result = "";
    for (let i = 0; i < str.length; i++) {
        const code = str.charCodeAt(i) - 44032;
        if (code > -1 && code < 11172) {
            result += CHO_HANGUL[Math.floor(code / 588)];
        } else {
            result += str.charAt(i);
        }
    }
    return result;
}

/**
 * [핵심] 브랜드 실시간 검색 기능 (자음 검색 지원)
 * * 이 함수는 상품 리스트(applyFilters)를 건드리지 않고,
 * * 드롭다운 내의 브랜드 라벨들의 표시 여부(display)만 변경합니다.
 */
function filterBrandList(input) {
    const filterText = input.value.toLowerCase().replace(/\s/g, ""); // 공백 제거
    const labels = document.querySelectorAll('.brand-item');

    labels.forEach(label => {
        const span = label.querySelector('span');
        const brandName = span.textContent; // 원래 브랜드명
        const brandLower = brandName.toLowerCase().replace(/\s/g, ""); // 소문자+공백제거
        const brandChosung = getChosung(brandName); // 브랜드명의 초성 (예: 나이키 -> ㄴㅇㅋ)

        // 1. 일반 텍스트 포함 여부 OR 2. 초성 포함 여부 확인
        if (brandLower.includes(filterText) || brandChosung.includes(filterText)) {
            label.style.display = 'flex';
        } else {
            label.style.display = 'none';
        }
    });
}

/**
 * 6. 가격 필터 적용
 */
function applyPriceFilter() {
    const minInput = document.getElementById('min-price-input');
    const maxInput = document.getElementById('max-price-input');
    const priceText = document.getElementById('price-range-text');

    if (minInput && maxInput) {
        const minVal = parseInt(minInput.value) || 0;
        const maxVal = parseInt(maxInput.value) || 1000000;

        if (minVal > maxVal) {
            alert("최저가는 최고가보다 클 수 없습니다.");
            return;
        }

        minPrice = minVal;
        maxPrice = maxVal;

        if (priceText) {
            priceText.innerText = `${minPrice.toLocaleString()}원 ~ ${maxPrice.toLocaleString()}원`;
        }

        applyFilters();
        document.getElementById('price-menu').classList.remove('active');
    }
}

/**
 * 7. 종합 필터 실행
 */
function applyFilters() {
    const checkedBrands = Array.from(document.querySelectorAll('.brand-check:checked')).map(cb => cb.value);
    const checkedSubCats = Array.from(document.querySelectorAll('.subcategory-check:checked')).map(cb => cb.value);

    const filtered = allProducts.filter(item => {
        const brandMatch = checkedBrands.length === 0 || checkedBrands.includes(item.brand);
        const subCatMatch = checkedSubCats.length === 0 || checkedSubCats.includes(item.sub_category);
        const itemPrice = item.final_price || 0;
        const priceMatch = itemPrice >= minPrice && itemPrice <= maxPrice;

        return brandMatch && subCatMatch && priceMatch;
    });

    renderProducts(filtered);
    renderChips();
}

/**
 * 8. 칩 렌더링
 */
function renderChips() {
    const container = document.getElementById('selected-chips');
    if (!container) return;
    container.innerHTML = '';

    document.querySelectorAll('.subcategory-check:checked').forEach(cb => {
        createChip(container, cb.value, () => {
            cb.checked = false;
            applyFilters();
        });
    });

    document.querySelectorAll('.brand-check:checked').forEach(cb => {
        createChip(container, cb.value, () => {
            cb.checked = false;
            applyFilters();
        });
    });
}

function createChip(container, text, removeCallback) {
    const chip = document.createElement('div');
    chip.className = 'filter-chip';
    chip.innerHTML = `<span class="remove-btn">✕</span> <span>${text}</span>`;
    chip.querySelector('.remove-btn').onclick = removeCallback;
    container.appendChild(chip);
}

/**
 * 9. 상품 그리드 렌더링
 */
function renderProducts(items) {
    const container = document.getElementById('product-list-container');
    const countEl = document.getElementById('product-count');
    if (countEl) countEl.innerText = items.length;
    if (!container) return;

    container.innerHTML = "";

    if (items.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-20 text-gray-400">조건에 맞는 상품이 없습니다.</div>`;
        return;
    }

    items.forEach(item => {
        const finalPrice = item.final_price.toLocaleString() + '원';
        const detailLink = `/product/detail?id=${encodeURIComponent(item.link)}`;
        const isLiked = typeof WishlistService !== 'undefined' && WishlistService.isWished(item.link);

        const html = `
            <div class="product-card group" onclick="location.href='${detailLink}'">
                <div class="product-img-wrapper">
                    <img src="${item.image}" alt="${item.title}" class="product-img">
                    <button class="wish-icon ${isLiked ? 'active' : ''}"
                       onclick="event.stopPropagation(); toggleWish(this, event)"
                       data-id="${item.link}" data-brand="${item.brand}" data-title="${item.title}" data-price="${finalPrice}" data-img="${item.image}">
                       <i class="${isLiked ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                    </button>
                </div>
                <div class="product-info">
                    <div class="brand">${item.brand}</div>
                    <div class="name">${item.title}</div>
                    <div class="price">${finalPrice}</div>
                </div>
            </div>`;
        container.innerHTML += html;
    });
}

/**
 * 10. 위시리스트 토글
 */
function toggleWish(btn, event) {
    event.stopPropagation();
    if (typeof WishlistService === 'undefined') return;

    const product = {
        id: btn.dataset.id,
        brand: btn.dataset.brand,
        title: btn.dataset.title,
        price: btn.dataset.price,
        img: btn.dataset.img
    };

    const isAdded = WishlistService.toggle(product);
    const icon = btn.querySelector('i');

    if (isAdded) {
        btn.classList.add('active');
        btn.style.color = "#ff4d4f";
        icon.classList.replace('fa-regular', 'fa-solid');
    } else {
        btn.classList.remove('active');
        btn.style.color = "rgba(255, 255, 255, 0.9)";
        icon.classList.replace('fa-solid', 'fa-regular');
    }
}

/**
 * 11. UI 유틸리티
 */
function toggleDropdown(id) {
    const menu = document.getElementById(id);
    if (!menu) return;
    const isActive = menu.classList.contains('active');

    document.querySelectorAll('.filter-dropdown').forEach(m => m.classList.remove('active'));

    if (!isActive) menu.classList.add('active');
}

function resetFilters() {
    document.querySelectorAll('.brand-check, .subcategory-check').forEach(cb => cb.checked = false);

    const brandSearch = document.querySelector('.brand-search');
    if (brandSearch) {
        brandSearch.value = '';
        filterBrandList(brandSearch);
    }

    minPrice = 0;
    maxPrice = 1000000;
    const minInput = document.getElementById('min-price-input');
    const maxInput = document.getElementById('max-price-input');
    const priceText = document.getElementById('price-range-text');

    if (minInput) minInput.value = 0;
    if (maxInput) maxInput.value = 1000000;
    if (priceText) priceText.innerText = "0원 ~ 1,000,000원";

    applyFilters();
}