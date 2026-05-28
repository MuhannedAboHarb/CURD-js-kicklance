const STORAGE_KEY = 'products';
const title = document.getElementById('title');
const price = document.getElementById('price');
const taxes = document.getElementById('taxes');
const ads = document.getElementById('ads');
const discount = document.getElementById('discount');
const total = document.getElementById('total');
const category = document.getElementById('category');
const count = document.getElementById('count');
const createBtn = document.getElementById('create');
const allData = document.getElementById('allData');
const searchInput = document.getElementById('search');
const searchTitleBtn = document.getElementById('searchTitle');
const searchCategoryBtn = document.getElementById('searchCategory');
const deleteAllBtn = document.getElementById('deleteAll');

let productdata = [];
let searchMode = 'title';
let tmpIndex = null;

function loadProducts() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        productdata = [];
        return;
    }
    try {
        productdata = JSON.parse(raw) || [];
    } catch (error) {
        productdata = [];
    }
    productdata = productdata.map(item => ({
        title: item.title || '',
        price: item.price || '',
        taxes: item.taxes || '',
        ads: item.ads || '',
        discount: item.discount || '',
        total: item.total || '',
        category: item.category || item.catgory || '',
        count: Number.isInteger(item.count) ? item.count : parseInt(item.count, 10) || 1
    }));
}

function saveProducts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productdata));
}

function calcTotal() {
    if (price.value.trim() !== '') {
        const result = (+price.value + +taxes.value + +ads.value) - +discount.value;
        total.innerHTML = result;
        total.style.background = 'green';
    } else {
        total.innerHTML = '';
        total.style.background = 'red';
    }
}

function clearData() {
    title.value = '';
    price.value = '';
    taxes.value = '';
    ads.value = '';
    discount.value = '';
    category.value = '';
    count.value = '1';
    total.innerHTML = '';
    total.style.background = 'red';
    createBtn.innerText = 'Create';
    tmpIndex = null;
}

function getProductFromForm() {
    const quantity = parseInt(count.value, 10);
    return {
        title: title.value.trim(),
        price: price.value.trim(),
        taxes: taxes.value.trim(),
        ads: ads.value.trim(),
        discount: discount.value.trim(),
        total: total.innerHTML.trim(),
        category: category.value.trim(),
        count: Number.isNaN(quantity) || quantity < 1 ? 1 : quantity
    };
}

function createProduct() {
    const product = getProductFromForm();
    productdata.push(product);
    saveProducts();
}

function updateProductRecord(index) {
    const product = getProductFromForm();
    productdata[index] = product;
    saveProducts();
}

function renderTable(items) {
    let table = '';
    if (items.length === 0) {
        table = '<tr><td colspan="10" style="text-align:center;">لا توجد منتجات</td></tr>';
    } else {
        items.forEach((entry, rowIndex) => {
            const item = entry.item || entry;
            const index = entry.index != null ? entry.index : rowIndex;
            table += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${item.title}</td>
                    <td>${item.price}</td>
                    <td>${item.taxes}</td>
                    <td>${item.ads}</td>
                    <td>${item.discount}</td>
                    <td>${item.total}</td>
                    <td>${item.category}</td>
                    <td>${item.count}</td>
                    <td><button onclick="updateProduct(${index})">update</button></td>
                    <td><button onclick="deleteProduct(${index})">delete</button></td>
                </tr>`;
        });
    }
    allData.innerHTML = table;
    refreshDeleteAll();
}

function readData() {
    renderTable(productdata.map((item, index) => ({ item, index })));
}

function deleteProduct(index) {
    const name = productdata[index]?.title || `#${index + 1}`;
    if (!confirm(`هل تريد حذف المنتج "${name}"؟`)) return;
    productdata.splice(index, 1);
    saveProducts();
    readData();
}

function updateProduct(index) {
    const product = productdata[index];
    if (!product) return;
    title.value = product.title;
    price.value = product.price;
    taxes.value = product.taxes;
    ads.value = product.ads;
    discount.value = product.discount;
    category.value = product.category;
    count.value = product.count.toString();
    calcTotal();
    createBtn.innerText = 'Update';
    tmpIndex = index;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function refreshDeleteAll() {
    if (!deleteAllBtn) return;
    if (productdata.length > 0) {
        deleteAllBtn.style.display = 'inline-block';
        deleteAllBtn.innerText = `Delete All (${productdata.length})`;
    } else {
        deleteAllBtn.style.display = 'none';
    }
}

function setSearchMode(mode) {
    searchMode = mode;
    searchInput.placeholder = mode === 'title' ? 'Search by Title' : 'Search by Category';
    searchInput.value = '';
    readData();
    searchInput.focus();
}

createBtn.onclick = function () {
    if (createBtn.innerText.toLowerCase().includes('update') && tmpIndex !== null) {
        updateProductRecord(tmpIndex);
    } else {
        createProduct();
    }
    clearData();
    readData();
};

if (deleteAllBtn) {
    deleteAllBtn.onclick = function () {
        if (!confirm('هل أنت متأكد أنك تريد حذف كل المنتجات؟')) return;
        productdata = [];
        localStorage.removeItem(STORAGE_KEY);
        readData();
    };
}

searchTitleBtn.onclick = function () { setSearchMode('title'); };
searchCategoryBtn.onclick = function () { setSearchMode('category'); };

searchInput.onkeyup = function () {
    const val = this.value.trim().toLowerCase();
    if (val === '') {
        readData();
        return;
    }
    const filtered = productdata.filter(item => {
        const field = searchMode === 'title' ? item.title : item.category;
        return field.toLowerCase().includes(val);
    });
    renderTable(filtered);
};

price.onkeyup = taxes.onkeyup = ads.onkeyup = discount.onkeyup = calcTotal;

loadProducts();
clearData();
readData();
refreshDeleteAll();
