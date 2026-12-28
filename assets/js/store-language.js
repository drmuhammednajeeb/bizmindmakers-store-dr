    // تفعيل الوضع الداكن (Dark Mode)
    function toggleDarkMode() {
        const html = document.getElementById('html-root');
        if (html.classList.contains('dark')) {
            html.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        } else {
            html.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
    }

    if (localStorage.getItem('theme') === 'dark') {
        document.getElementById('html-root').classList.add('dark');
    }

    function toggleLanguage() {
        currentLang = currentLang === 'ar' ? 'en' : 'ar';
        localStorage.setItem('store_lang', currentLang);
        applyLanguage();
        renderProducts(products);
        const detailPage = document.getElementById('productDetailPage');
        if (detailPage && detailPage.style.display !== 'none' && window.currentProductDetailId) {
            const activeProduct = products.find(p => Number(p.id) === Number(window.currentProductDetailId));
            if (activeProduct) renderProductDetailPage(activeProduct);
        }
        updateCartUI();
    }

    function applyLanguage() {
        const t = translations[currentLang];
        const html = document.getElementById('html-root');
        html.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');
        html.setAttribute('lang', currentLang);

        const whatsappFloat = document.getElementById('whatsappFloatLink');
        if (whatsappFloat) {
            const whatsappInquiry = currentLang === 'en'
                ? 'Hello, I would like to inquire about Forever products.'
                : 'السلام عليكم، أرغب بالاستفسار عن منتجات فوريفر';
            whatsappFloat.href = 'https://wa.me/966546723820?text=' + encodeURIComponent(whatsappInquiry);
            whatsappFloat.title = currentLang === 'en' ? 'Contact us on WhatsApp' : 'تواصل معنا عبر واتساب';
            whatsappFloat.setAttribute('aria-label', whatsappFloat.title);
        }

        document.getElementById('meta-title').textContent = t.metaTitle;
        document.getElementById('topbar-email').innerHTML = `${t.emailText} <a href="mailto:drmuhammed.najeeb2020@gmail.com" class="text-primary dark:text-emerald-400">drmuhammed.najeeb2020@gmail.com</a> ✉️`;
        document.getElementById('topbar-country').textContent = t.country;
        document.getElementById('langToggleBtn').textContent = t.langBtn;

        document.getElementById('store-title-prefix').textContent = t.storePrefix;
        document.getElementById('store-owner').textContent = t.storeOwner;
        document.getElementById('sponsor-label').textContent = t.sponsorLabel;
        document.getElementById('nav-home').textContent = t.home;
        document.getElementById('nav-products').textContent = t.products;
        document.getElementById('nav-admin').textContent = t.adminNav;
        document.getElementById('register-btn-text').textContent = t.registerBtn;
        document.getElementById('copyBtnText').textContent = t.copyBtn;
        document.getElementById('search-input').placeholder = t.searchPlaceholder;
        document.getElementById('cart-btn-text').textContent = t.cartBtn;
        document.querySelectorAll('[data-store-ar][data-store-en]').forEach((element) => {
            element.textContent = currentLang === 'en' ? element.dataset.storeEn : element.dataset.storeAr;
        });
        bmUpdatePublicProductCount();

        document.getElementById('cat-all').textContent = t.catAll;
        document.getElementById('cat-drinks').textContent = t.catDrinks;
        document.getElementById('cat-supplements').textContent = t.catSupplements;
        document.getElementById('cat-care').textContent = t.catCare;
        document.getElementById('cat-personal-care').textContent = t.catPersonalCare;
        document.getElementById('cat-weight').textContent = t.catWeight;
        document.getElementById('cat-packs').textContent = t.catPacks;

        document.getElementById('cat-section-title').textContent = t.catSectionTitle;
        document.getElementById('cat-title-all').textContent = t.catAll;
        document.getElementById('cat-title-drinks').textContent = t.catDrinks;
        document.getElementById('cat-title-supplements').textContent = t.catSupplements;
        document.getElementById('cat-title-care').textContent = t.catCare;
        document.getElementById('cat-title-personal-care').textContent = t.catPersonalCare;
        document.getElementById('cat-title-weight').textContent = t.catWeight;
        document.getElementById('cat-title-packs').textContent = t.catPacks;

        const _slide1_title = document.getElementById('slide1-title');
        if (_slide1_title) _slide1_title.innerHTML = t.slide1Title;
        const _slide1_desc = document.getElementById('slide1-desc');
        if (_slide1_desc) _slide1_desc.textContent = t.slide1Desc;
        const _slide1_btn = document.getElementById('slide1-btn');
        if (_slide1_btn) _slide1_btn.textContent = t.slide1Btn;
        const _slide2_title = document.getElementById('slide2-title');
        if (_slide2_title) _slide2_title.innerHTML = t.slide2Title;
        const _slide2_desc = document.getElementById('slide2-desc');
        if (_slide2_desc) _slide2_desc.textContent = t.slide2Desc;
        const _slide2_btn = document.getElementById('slide2-btn');
        if (_slide2_btn) _slide2_btn.textContent = t.slide2Btn;
        const _slide3_title = document.getElementById('slide3-title');
        if (_slide3_title) _slide3_title.innerHTML = t.slide3Title;
        const _slide3_desc = document.getElementById('slide3-desc');
        if (_slide3_desc) _slide3_desc.textContent = t.slide3Desc;
        const _slide3_btn = document.getElementById('slide3-btn');
        if (_slide3_btn) _slide3_btn.textContent = t.slide3Btn;

        document.getElementById('promo1-title').textContent = t.promo1Title;
        document.getElementById('promo1-desc').textContent = t.promo1Desc;
        document.getElementById('promo1-btn').textContent = t.promo1Btn;
        document.getElementById('promo2-title').textContent = t.promo2Title;
        document.getElementById('promo2-desc').innerHTML = t.promo2Desc;
        document.getElementById('promo2-btn').textContent = t.promo2Btn;

        document.getElementById('products-grid').textContent = t.productsSectionTitle;

        // ترجمة قسم لماذا تختارنا
        document.getElementById('why-title').textContent = t.whyTitle;
        document.getElementById('why-subtitle').textContent = t.whySubtitle;
        document.getElementById('why-card1-title').textContent = t.whyCard1Title;
        document.getElementById('why-card1-desc').textContent = t.whyCard1Desc;
        document.getElementById('why-card2-title').textContent = t.whyCard2Title;
        document.getElementById('why-card2-desc').textContent = t.whyCard2Desc;
        document.getElementById('why-card3-title').textContent = t.whyCard3Title;
        document.getElementById('why-card3-desc').textContent = t.whyCard3Desc;
        document.getElementById('why-card4-title').textContent = t.whyCard4Title;
        document.getElementById('why-card4-desc').textContent = t.whyCard4Desc;

        document.getElementById('cart-page-title').textContent = t.cartPageTitle;
        document.getElementById('btnClearCartText').textContent = t.clearCartBtn;
        document.getElementById('cartBackBtnText').textContent = t.cartBackBtn;
        document.getElementById('footer-disclaimer').textContent = t.footerDisclaimer;
        document.getElementById('footer-rights').innerHTML = t.footerRights;
    }

    const membershipDiscountLevels = [
        { ar: 'عضو جديد', en: 'New Member', rate: 5 },
        { ar: 'مساعد مشرف', en: 'Assistant Supervisor', rate: 30 },
        { ar: 'مشرف', en: 'Supervisor', rate: 38 },
        { ar: 'مساعد مدير', en: 'Assistant Manager', rate: 43 },
        { ar: 'مدير', en: 'Manager', rate: 48 }
    ];
