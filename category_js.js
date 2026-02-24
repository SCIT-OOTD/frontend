/* category_js.js - 상단 서브 카테고리 네비게이션 기능 및 위시리스트 연동 */

let allProducts = [];
let filteredProducts = [];
let displayedCount = 0;
const ITEMS_PER_PAGE = 40;

let currentGender = 'all';
let currentCategory = 'all';
let currentSubCategory = 'all';
let minPrice = 0;
let maxPrice = 1000000;

const CHO_HANGUL = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

function initCategoryPage(gender, category) {
    currentGender = gender;
    currentCategory = category;
    currentSubCategory = 'all';

    loadProducts();

    const stickyWrapper = document.querySelector('.sticky-wrapper');
    const header = document.querySelector('#main-header');
    const updateStickyPos = () => {
        if (!stickyWrapper || !header) return;
        stickyWrapper.style.top = `${header.offsetHeight}px`;
    };
    window.addEventListener('scroll', updateStickyPos);
    window.addEventListener('resize', updateStickyPos);
    updateStickyPos();

    window.addEventListener('scroll', handleInfiniteScroll);
}

async function loadProducts() {
    const MUSINSA_API = "http://1.235.196.59:8000/api/items/musinsa?skip=0&limit=3000";
    const TWENTY_NINE_API = "http://1.235.196.59:8000/api/items/29cm?skip=0&limit=3000";

    try {
        const [resMusinsa, res29cm] = await Promise.all([
            fetch(MUSINSA_API),
            fetch(TWENTY_NINE_API)
        ]);

        const dataMusinsa = resMusinsa.ok ? await resMusinsa.json() : [];
        const data29cm = res29cm.ok ? await res29cm.json() : [];

        const mapData = (list) => {
            const items = Array.isArray(list) ? list : (list.content || []);
            return items.map(item => {
                let mappedGender = 'unisex';
                const g = String(item.gender).toUpperCase().trim();
                if (g === 'F' || g === 'WOMEN' || g === 'FEMALE') mappedGender = 'women';
                else if (g === 'M' || g === 'MEN' || g === 'MALE') mappedGender = 'men';

                let mappedCategory = item.category;
                if (item.category === '아우터') mappedCategory = 'outer';
                else if (item.category === '상의') mappedCategory = 'top';
                else if (item.category === '바지' || item.category === '하의') mappedCategory = 'bottom';
                else if (item.category === '신발') mappedCategory = 'shoes';
                else if (item.category === '가방') mappedCategory = 'bag';

                return {
                    ...item,
                    final_price: item.price,
                    image: item.img_url,
                    gender: mappedGender,
                    category: mappedCategory,
                    id: item.id,
                    link: item.link
                };
            });
        };

        const fullData = [...mapData(dataMusinsa), ...mapData(data29cm)];

        allProducts = fullData.filter(item => {
            if (currentGender !== 'all' && item.gender !== currentGender) return false;
            if (currentCategory !== 'all' && item.category !== currentCategory) return false;
            if (currentCategory === 'all' && item.category === 'shoes') return false;
            return true;
        });

        generateSubCategoryNav(allProducts);
        generateSubCategoryFilter(allProducts);
        generateBrandFilter(allProducts);

        applyFilters();

    } catch (error) {
        console.error("데이터 로드 실패:", error);
        const container = document.getElementById('product-list-container');
        if (container) container.innerHTML = `<div class="col-span-full text-center py-20 text-gray-400">상품 로딩 실패</div>`;
    }
}

function generateSubCategoryNav(products) {
    const container = document.getElementById('dynamic-sub-nav');
    if (!container) return;

    const subCats = [...new Set(products.map(p => p.sub_category))].filter(Boolean).sort();
    const allActive = currentSubCategory === 'all' ? 'text-black border-b-2 border-black pb-1 font-bold' : 'text-gray-400 hover:text-black';
    let html = `<span class="cursor-pointer transition-colors ${allActive}" onclick="selectSubCategory('all')">전체</span>`;

    subCats.forEach(sub => {
        const isActive = currentSubCategory === sub;
        const activeClass = isActive ? 'text-black border-b-2 border-black pb-1 font-bold' : 'text-gray-400 hover:text-black';
        html += `<span class="cursor-pointer transition-colors ${activeClass}" onclick="selectSubCategory('${sub}')">${sub}</span>`;
    });

    container.innerHTML = html;
}

window.selectSubCategory = function(subCat) {
    currentSubCategory = subCat;
    document.querySelectorAll('.subcategory-check').forEach(cb => cb.checked = false);
    generateSubCategoryNav(allProducts);
    applyFilters();
};

function applyFilters() {
    const checkedBrands = Array.from(document.querySelectorAll('.brand-check:checked')).map(cb => cb.value);
    const checkedSubCats = Array.from(document.querySelectorAll('.subcategory-check:checked')).map(cb => cb.value);

    filteredProducts = allProducts.filter(item => {
        if (currentSubCategory !== 'all' && item.sub_category !== currentSubCategory) return false;

        const subCatMatch = checkedSubCats.length === 0 || checkedSubCats.includes(item.sub_category);
        const brandMatch = checkedBrands.length === 0 || checkedBrands.includes(item.brand);
        const itemPrice = item.final_price || 0;
        const priceMatch = itemPrice >= minPrice && itemPrice <= maxPrice;

        return brandMatch && subCatMatch && priceMatch;
    });

    const countEl = document.getElementById('product-count');
    if (countEl) countEl.innerText = filteredProducts.length;

    const container = document.getElementById('product-list-container');
    if (container) container.innerHTML = "";

    displayedCount = 0;
    renderChips();
    loadMoreProducts();
}

function loadMoreProducts() {
    const container = document.getElementById('product-list-container');
    if (!container) return;

    if (filteredProducts.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-20 text-gray-400">조건에 맞는 상품이 없습니다.</div>`;
        return;
    }

    if (displayedCount >= filteredProducts.length) return;

    const nextItems = filteredProducts.slice(displayedCount, displayedCount + ITEMS_PER_PAGE);
    const htmlString = nextItems.map(item => createProductHTML(item)).join('');
    container.insertAdjacentHTML('beforeend', htmlString);

    displayedCount += nextItems.length;
}

function handleInfiniteScroll() {
    if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 300) {
        loadMoreProducts();
    }
}

function createProductHTML(item) {
    const finalPrice = item.final_price.toLocaleString() + '원';

    // [핵심 1] ID와 Link 중 존재하는 값을 사용하여 위시리스트 등록 여부 검사
    const safeId = item.id || item.link;
    const isLiked = typeof WishlistService !== 'undefined' && WishlistService.isWished(safeId);

    return `
        <div class="product-card group cursor-pointer" onclick="goToDetail('${item.link}')">
            <div class="product-img-wrapper">
                <img src="${item.image}" alt="${item.title}" class="product-img">
                <button class="wish-icon ${isLiked ? 'active' : ''}"
                   onclick="event.stopPropagation(); toggleWish(this, event)"
                   data-id="${safeId}" data-brand="${item.brand}" data-title="${item.title}" data-price="${finalPrice}" data-img="${item.image}">
                   <i class="${isLiked ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <div class="brand">${item.brand}</div>
                <div class="name">${item.title}</div>
                <div class="price">${finalPrice}</div>
            </div>
        </div>`;
}

window.goToDetail = function(productLink) {
    const selectedProduct = allProducts.find(p => p.link === productLink);
    if (selectedProduct) {
        localStorage.setItem('current_product', JSON.stringify(selectedProduct));
        const safeId = selectedProduct.id || 0;
        location.href = '/product/detail?id=' + safeId;
    } else {
        alert("상품 정보를 로드할 수 없습니다.");
    }
};

function toggleWish(btn, event) {
    event.stopPropagation();
    const isLoggedIn = document.getElementById('auth-logout');

    if (!isLoggedIn) {
        if (confirm("로그인이 필요합니다. 로그인하시겠습니까?")) {
            sessionStorage.setItem('returnUrl', window.location.href);
            location.href = '/user/login';
        }
        return;
    }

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

function generateBrandFilter(products) {
    const container = document.getElementById('brand-list-container');
    if (!container) return;
    const brands = [...new Set(products.map(p => p.brand))].filter(Boolean).sort();
    container.innerHTML = `<div class="brand-list-container" style="display:grid; grid-template-columns: repeat(5, 1fr); gap: 10px;">` +
        brands.map(brand => `
            <label class="brand-item" style="display:flex; align-items:center; gap:4px; font-size:12px; cursor:pointer;">
                <input type="checkbox" class="brand-check accent-black" value="${brand}" onchange="applyFilters()">
                <span class="truncate w-full">${brand}</span>
            </label>
        `).join('') + `</div>`;
}

function getChosung(str) {
    let result = "";
    for (let i = 0; i < str.length; i++) {
        const code = str.charCodeAt(i) - 44032;
        if (code > -1 && code < 11172) result += CHO_HANGUL[Math.floor(code / 588)];
        else result += str.charAt(i);
    }
    return result;
}

function filterBrandList(input) {
    const filterText = input.value.toLowerCase().replace(/\s/g, "");
    const labels = document.querySelectorAll('.brand-item');
    labels.forEach(label => {
        const span = label.querySelector('span');
        const brandName = span.textContent;
        const brandLower = brandName.toLowerCase().replace(/\s/g, "");
        const brandChosung = getChosung(brandName);
        if (brandLower.includes(filterText) || brandChosung.includes(filterText)) label.style.display = 'flex';
        else label.style.display = 'none';
    });
}

function applyPriceFilter() {
    const minInput = document.getElementById('min-price-input');
    const maxInput = document.getElementById('max-price-input');
    const priceText = document.getElementById('price-range-text');
    if (minInput && maxInput) {
        const minVal = parseInt(minInput.value) || 0;
        const maxVal = parseInt(maxInput.value) || 1000000;
        if (minVal > maxVal) { alert("범위 오류"); return; }
        minPrice = minVal; maxPrice = maxVal;
        if (priceText) priceText.innerText = `${minPrice.toLocaleString()}원 ~ ${maxPrice.toLocaleString()}원`;
        applyFilters();
    }
}

function renderChips() {
    const container = document.getElementById('selected-chips');
    if (!container) return;
    container.innerHTML = '';

    document.querySelectorAll('.brand-check:checked').forEach(cb => {
        createChip(container, cb.value, () => { cb.checked = false; applyFilters(); });
    });
    document.querySelectorAll('.subcategory-check:checked').forEach(cb => {
        createChip(container, cb.value, () => { cb.checked = false; applyFilters(); });
    });
}

function createChip(container, text, removeCallback) {
    const chip = document.createElement('div');
    chip.className = 'flex items-center gap-1 bg-gray-100 text-xs px-2 py-1 rounded';
    chip.innerHTML = `<span class="cursor-pointer text-gray-400 hover:text-black">✕</span> <span>${text}</span>`;
    chip.querySelector('span').onclick = removeCallback;
    container.appendChild(chip);
}

function resetFilters() {
    document.querySelectorAll('.brand-check, .subcategory-check').forEach(cb => cb.checked = false);
    const brandSearch = document.querySelector('.brand-search');
    if (brandSearch) { brandSearch.value = ''; filterBrandList(brandSearch); }

    minPrice = 0; maxPrice = 1000000;
    const minInput = document.getElementById('min-price-input');
    const maxInput = document.getElementById('max-price-input');
    const priceText = document.getElementById('price-range-text');
    if (minInput) minInput.value = 0; if (maxInput) maxInput.value = 1000000;
    if (priceText) priceText.innerText = "0원 ~ 1,000,000원";

    currentSubCategory = 'all';
    generateSubCategoryNav(allProducts);

    applyFilters();
}

function toggleDropdown(id) {
    const menu = document.getElementById(id);
    if (!menu) return;
    const isActive = menu.classList.contains('active');
    document.querySelectorAll('.filter-dropdown').forEach(m => m.classList.remove('active'));
    if (!isActive) menu.classList.add('active');
}