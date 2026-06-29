// Password Visibility Toggle
function togglePasswordVisibility(inputId, button) {
    const input = document.getElementById(inputId);
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Toast Notification Helper
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconClass = type === 'success' ? 'fa-circle-check' : 'fa-circle-xmark';
    
    toast.innerHTML = `
        <i class="fa-solid ${iconClass} toast-icon"></i>
        <div class="toast-message">${message}</div>
    `;

    container.appendChild(toast);

    // Force reflow to trigger slide-in animation
    toast.offsetHeight;
    toast.classList.add('show');

    // Remove toast after 4 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        toast.addEventListener('transitionend', () => {
            toast.remove();
        });
    }, 4000);
}

// Handle Register Form Submission
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const submitBtn = document.getElementById('submitBtn');
        submitBtn.classList.add('btn-loading');
        submitBtn.disabled = true;

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const address = document.getElementById('address').value.trim();
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, phone, address, password })
            });

            const data = await response.json();

            if (response.ok) {
                showToast(data.message || 'Registration successful!', 'success');
                // Optional: Redirect to login page after a short delay
                setTimeout(() => {
                    window.location.href = '/login-page';
                }, 1500);
            } else {
                // Handle backend validation errors or custom errors
                const errorMsg = data.detail || 'Registration failed. Please try again.';
                showToast(errorMsg, 'error');
            }
        } catch (error) {
            console.error('Registration Error:', error);
            showToast('Network error. Please check your connection.', 'error');
        } finally {
            submitBtn.classList.remove('btn-loading');
            submitBtn.disabled = false;
        }
    });
}

// Handle Login Form Submission
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const submitBtn = document.getElementById('submitBtn');
        submitBtn.classList.add('btn-loading');
        submitBtn.disabled = true;

        const email = document.getElementById('login_email').value.trim();
        const password = document.getElementById('login_password').value;

        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('userName', data.name || 'User');
                showToast(`Welcome back, ${data.name || 'User'}! Login successful.`, 'success');
                setTimeout(() => {
                    window.location.href = '/add-product-page';
                }, 1500);
            } else {
                const errorMsg = data.detail || 'Invalid credentials. Please try again.';
                showToast(errorMsg, 'error');
            }
        } catch (error) {
            console.error('Login Error:', error);
            showToast('Network error. Please check your connection.', 'error');
        } finally {
            submitBtn.classList.remove('btn-loading');
            submitBtn.disabled = false;
        }
    });
}

// Logout Helper
function logout() {
    localStorage.removeItem('userName');
    showToast('Logged out successfully!', 'success');
    setTimeout(() => {
        window.location.href = '/';
    }, 1500);
}

// ==========================================
// PRODUCT UPLOAD & MANAGEMENT
// ==========================================

// Drag and Drop Upload Handlers
const uploadDropzone = document.getElementById('uploadDropzone');
const fileInput = document.getElementById('product_image');
const uploadPreview = document.getElementById('uploadPreview');
const previewImg = document.getElementById('previewImg');
const btnRemovePreview = document.getElementById('btnRemovePreview');

if (uploadDropzone && fileInput) {
    // Click to select file
    uploadDropzone.addEventListener('click', (e) => {
        if (e.target !== btnRemovePreview && !btnRemovePreview.contains(e.target)) {
            fileInput.click();
        }
    });

    // Drag events
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadDropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            uploadDropzone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        uploadDropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            uploadDropzone.classList.remove('dragover');
        }, false);
    });

    // Handle dropped file
    uploadDropzone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            fileInput.files = files;
            handleImagePreview(files[0]);
        }
    });

    // Handle file selection via browse
    fileInput.addEventListener('change', (e) => {
        if (fileInput.files.length > 0) {
            handleImagePreview(fileInput.files[0]);
        }
    });

    // Remove preview
    btnRemovePreview.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.value = '';
        previewImg.src = '';
        uploadPreview.classList.remove('active');
    });
}

function handleImagePreview(file) {
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            uploadPreview.classList.add('active');
        };
        reader.readAsDataURL(file);
    } else {
        showToast('Please select a valid image file.', 'error');
    }
}

// Handle Add Product Form Submission
const productForm = document.getElementById('productForm');
if (productForm) {
    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = document.getElementById('submitBtn');
        submitBtn.classList.add('btn-loading');
        submitBtn.disabled = true;

        const name = document.getElementById('product_name').value.trim();
        const price = document.getElementById('product_price').value;
        const quantity = document.getElementById('product_qty').value;
        const description = document.getElementById('product_desc').value.trim();
        const imageFile = fileInput.files[0];

        if (!imageFile) {
            showToast('Please upload a product image.', 'error');
            submitBtn.classList.remove('btn-loading');
            submitBtn.disabled = false;
            return;
        }

        const formData = new FormData();
        formData.append('name', name);
        formData.append('price', price);
        formData.append('quantity', quantity);
        formData.append('description', description);
        formData.append('image', imageFile);

        try {
            const response = await fetch('/products/', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                showToast('Product added successfully!', 'success');
                // Reset form & preview
                productForm.reset();
                if (btnRemovePreview) btnRemovePreview.click();
                
                // Redirect to products list after a short delay
                setTimeout(() => {
                    window.location.href = '/products-page';
                }, 1500);
            } else {
                const errorMsg = data.detail || 'Failed to add product. Please try again.';
                showToast(errorMsg, 'error');
            }
        } catch (error) {
            console.error('Add Product Error:', error);
            showToast('Network error occurred while adding product.', 'error');
        } finally {
            submitBtn.classList.remove('btn-loading');
            submitBtn.disabled = false;
        }
    });
}

// ==========================================
// PRODUCTS LIST / GALLERY
// ==========================================
let allProducts = [];

// Fetch all products from API
async function fetchProducts() {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;

    try {
        const response = await fetch('/products/get/');
        if (response.ok) {
            allProducts = await response.json();
            renderProducts(allProducts);
        } else {
            productsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-circle-exclamation empty-icon" style="color: var(--error-color);"></i>
                    <h3 class="empty-title">Error Loading Products</h3>
                    <p class="empty-desc">Could not retrieve products from the database.</p>
                </div>
            `;
            showToast('Failed to fetch products.', 'error');
        }
    } catch (error) {
        console.error('Fetch Products Error:', error);
        productsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-wifi-slash empty-icon" style="color: var(--error-color);"></i>
                <h3 class="empty-title">Connection Error</h3>
                <p class="empty-desc">Please check your backend server connection.</p>
            </div>
        `;
    }
}

// Render products dynamically
function renderProducts(products) {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;

    if (products.length === 0) {
        productsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-boxes-open empty-icon"></i>
                <h3 class="empty-title">No Products Found</h3>
                <p class="empty-desc">We couldn't find any products matching your search or database is empty.</p>
                <a href="/add-product-page" class="btn-primary" style="display: inline-flex; width: auto; padding: 12px 24px; margin-top: 15px; text-decoration: none; align-items: center; gap: 8px;">
                    <i class="fa-solid fa-plus"></i> Add First Product
                </a>
            </div>
        `;
        return;
    }

    productsGrid.innerHTML = '';

    products.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        
        // Add staggered animation delay
        card.style.animationDelay = `${index * 0.08}s`;

        const isOutOfStock = product.quantity <= 0;
        const badgeClass = isOutOfStock ? 'badge-out-of-stock' : 'badge-in-stock';
        const badgeText = isOutOfStock ? 'Out of Stock' : `In Stock (${product.quantity})`;
        
        // Ensure image URL is formatted correctly (convert backslashes to forward slashes for Windows compatibility)
        const imageUrl = product.image ? '/' + product.image.replace(/\\/g, '/') : '/static/placeholder.png';

        card.innerHTML = `
            <div class="product-image-wrapper">
                <img src="${imageUrl}" alt="${escapeHtml(product.name)}" class="product-image" onerror="this.src='https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&q=80'">
                <span class="product-qty-badge ${badgeClass}">${badgeText}</span>
            </div>
            <div class="product-info">
                <h3 class="product-name">${escapeHtml(product.name)}</h3>
                <p class="product-desc">${escapeHtml(product.description)}</p>
                <div class="product-footer">
                    <div>
                        <div class="product-price-label">Price</div>
                        <div class="product-price">$${parseFloat(product.price).toFixed(2)}</div>
                    </div>
                    <button class="product-action-btn" title="View Details">
                        <i class="fa-solid fa-arrow-right"></i>
                    </button>
                </div>
            </div>
        `;
        productsGrid.appendChild(card);
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.toString().replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Search bar filtering
const searchBar = document.getElementById('searchBar');
if (searchBar) {
    searchBar.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        const filtered = allProducts.filter(product => 
            product.name.toLowerCase().includes(query) || 
            product.description.toLowerCase().includes(query)
        );
        renderProducts(filtered);
    });
}