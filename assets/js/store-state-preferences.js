
    // دالة حفظ وتطبيق الألوان المخصصة (الإضافة الجديدة)
    function saveCustomColors() {
        const primary = document.getElementById('primaryColorPicker').value;
        const accent = document.getElementById('accentColorPicker').value;
        const text = document.getElementById('textColorPicker').value;

        // تطبيق الألوان على متغيرات الصفحة مباشرة
        document.documentElement.style.setProperty('--primary-color', primary);
        document.documentElement.style.setProperty('--accent-color', accent);
        document.documentElement.style.setProperty('--text-color', text);

        // حفظها في ذاكرة المتصفح (localStorage)
        localStorage.setItem('custom_primary', primary);
        localStorage.setItem('custom_accent', accent);
        localStorage.setItem('custom_text', text);

        alert("تم حفظ وتطبيق الألوان بنجاح! ✨");
    }

    // دالة تحميل الألوان المحفوظة تلقائياً عند فتح الموقع
    function loadCustomColors() {
        const primary = localStorage.getItem('custom_primary');
        const accent = localStorage.getItem('custom_accent');
        const text = localStorage.getItem('custom_text');

        if (primary) {
            document.documentElement.style.setProperty('--primary-color', primary);
            const pPicker = document.getElementById('primaryColorPicker');
            if (pPicker) pPicker.value = primary;
        }
        if (accent) {
            document.documentElement.style.setProperty('--accent-color', accent);
            const aPicker = document.getElementById('accentColorPicker');
            if (aPicker) aPicker.value = accent;
        }
        if (text) {
            document.documentElement.style.setProperty('--text-color', text);
            const tPicker = document.getElementById('textColorPicker');
            if (tPicker) tPicker.value = text;
        }
    }

    // استدعاء دالة التحميل فور فتح الصفحة
    window.addEventListener('DOMContentLoaded', loadCustomColors);

    // Clipboard helper with a fallback for browsers or contexts without Clipboard API access.
    async function bmCopyText(value) {
        const text = String(value == null ? '' : value);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (_) {
                // Continue with the compatibility fallback below.
            }
        }
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        field.style.pointerEvents = 'none';
        document.body.appendChild(field);
        field.select();
        let copied = false;
        try {
            copied = document.execCommand('copy');
        } finally {
            field.remove();
        }
        if (!copied) throw new Error('نسخ النص غير مدعوم في هذا المتصفح.');
        return true;
    }

    // Copy sponsor number and report both success and failure to the user.
    async function copySponsorCode() {
        const code = document.getElementById('sponsorCodeText')?.innerText || '';
        try {
            await bmCopyText(code);
            showToast(currentLang === 'ar' ? 'تم نسخ رقم العضوية بنجاح!' : 'Sponsor code copied successfully!');
        } catch (error) {
            console.error('Failed to copy sponsor code:', error);
            showToast(currentLang === 'ar' ? 'تعذر نسخ رقم العضوية. حاول مرة أخرى.' : 'Could not copy the sponsor code. Please try again.');
        }
    }



    let products = [
        {id: 1, arName: "ابدأ رحلتك مع فوريفر (Start Your Journey Pack)", enName: "Start Your Journey Pack", price: 1652, points: 2, img: "634.webp", category: "packs", keywords: ["باقة", "مجموعة", "رحلتك", "pack", "journey"]},
        {id: 2, arName: "فوريفر رويال جيلي (Forever Royal Jelly)", enName: "Forever Royal Jelly", price: 168, points: 0, img: "036.webp", category: "supplements", keywords: ["رويال", "جيلي", "عكبر", "مكمل", "royal", "jelly"]},
        {id: 3, arName: "سيروم المرطب (Hydrating Serum)", enName: "Hydrating Serum", price: 163, points: 0, img: "618.webp", category: "care", keywords: ["سيروم", "مرطب", "بشرة", "serum", "hydrating"]},
        {id: 4, arName: "فيتولايز للنساء (Vitolize Women)", enName: "Vitolize Women", price: 159, points: 0, img: "https://cdn.foreverliving.com/content/products/images/vit_lize__for_women_pd_category_256_X_256_1611595566378.jpg", category: "supplements", keywords: ["فيتولايز", "نساء", "مكمل", "vitolize"]},
        {id: 5, arName: "فوريفر أكتيك سي (Forever Arctic Sea)", enName: "Forever Arctic Sea", price: 168, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_arctic_sea__pd_category_256_X_256_1698782636568.jpg", category: "supplements", keywords: ["أكتيك", "أوميغا", "سمك", "arctic", "sea", "omega"]},
        {id: 6, arName: "فوريفر فايبر (Forever Fiber)", enName: "Forever Fiber", price: 153, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_fiber__pd_category_256_X_256_1611596538261.jpg", category: "weight", keywords: ["فايبر", "ألياف", "تخسيس", "fiber", "weight"]},
        {id: 7, arName: "كريم المرطب العميق (Deep Moisturizing Cream)", enName: "Deep Moisturizing Cream", price: 153, points: 0, img: "651.webp", category: "care", keywords: ["كريم", "مرطب", "عميق", "cream", "moisturizing"]},
        {id: 8, arName: "فوريفر غارسينيا بلس (Forever Garcinia Plus)", enName: "Forever Garcinia Plus", price: 146, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_garcinia_plus__pd_main_512_X_512_1611596473456.jpg", category: "weight", keywords: ["غارسينيا", "تخسيس", "حرق", "garcinia"]},
        {id: 9, arName: "ألو بيو-سللوز ماسك (Aloe Bio-cellulose Mask)", enName: "Aloe Bio-cellulose Mask", price: 144, points: 0, img: "664.webp", category: "care", keywords: ["ماسك", "قناع", "بشرة", "mask", "cellulose"]},
        {id: 10, arName: "ألو إم إس إم جل (Aloe MSM Gel)", enName: "Aloe MSM Gel", price: 123, points: 0, img: "https://cdn.foreverliving.com/content/products/images/ALOE_MSM_GEL_pd_category_256_X_256_1607847868172.png", category: "care", keywords: ["إم إس إم", "مفاصل", "جل", "msm", "gel"]},
        {id: 11, arName: "زيت الشعر المغذي (Nourishing Hair Oil)", enName: "Nourishing Hair Oil", price: 126, points: 0, img: "642.webp", category: "care", keywords: ["زيت", "شعر", "مغذي", "oil", "hair"]},
        {id: 12, arName: "شامبو ألو جوجوبا (Aloe Jojoba Shampoo)", enName: "Aloe Jojoba Shampoo", price: 102, points: 0, img: "640.webp", category: "care", keywords: ["شامبو", "جوجوبا", "شعر", "shampoo", "jojoba"]},
        {id: 13, arName: "فوريفر دايلي (Forever Daily)", enName: "Forever Daily", price: 93, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_daily__pd_category_256_X_256_1611596663001.jpg", category: "supplements", keywords: ["دايلي", "فيتامينات", "daily", "vitamins"]},
        {id: 14, arName: "ألو فيرا جيلي (Aloe Vera Gelly)", enName: "Aloe Vera Gelly", price: 76, points: 0, img: "https://cdn.foreverliving.com/content/products/images/aloe_vera_gelly__tube__pd_category_256_X_256_1786709177238.png", category: "care", keywords: ["جيلي", "صبار", "ألوفيرا", "gelly", "aloe"]},
        {id: 15, arName: "ألو هيت لوشن (Aloe Heat Lotion)", enName: "Aloe Heat Lotion", price: 76, points: 0, img: "064.jpg", category: "care", keywords: ["هيت", "لوشن", "مساج", "heat", "lotion"]},
        {id: 16, arName: "ألو بروبوليس كريم (Aloe Propolis Creme)", enName: "Aloe Propolis Creme", price: 101, points: 0, img: "051.webp", category: "care", keywords: ["بروبوليس", "عكبر", "كريم", "propolis", "creme"]},
        {id: 17, arName: "فوريفر برايت جل الأسنان (Forever Bright Toothgel)", enName: "Forever Bright Toothgel", price: 39, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_bright__toothgel_pd_category_256_X_256_1682957414744.jpg", category: "personal-care", keywords: ["أسنان", "برايت", "معجون", "toothgel", "bright"]},
        {id: 18, arName: "ألو لبس مع جوجوبا (Aloe Lips with Jojoba)", enName: "Aloe Lips with Jojoba", price: 18, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_aloe_lips__pd_category_256_X_256_1689274779742.jpg", category: "personal-care", keywords: ["لبس", "شفاه", "مرطب", "lips", "jojoba"]},
        {id: 19, arName: "فوريفر جارليك-ثايم (Forever Garlic-Thyme)", enName: "Forever Garlic-Thyme", price: 93, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_garlic-thyme__pd_category_256_X_256_1611596255282.jpg", category: "supplements", keywords: ["ثوم", "زعتر", "جارليك", "garlic", "thyme"]},
        {id: 20, arName: "فوريفر ثيرم (Forever Therm)", enName: "Forever Therm", price: 146, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_therm__pd_category_256_X_256_1698074353163.png", category: "weight", keywords: ["ثيرم", "حرق", "طاقة", "therm", "energy"]},
        {id: 21, arName: "ألو أكتيفيتور (Aloe Activator)", enName: "Aloe Activator", price: 77, points: 0, img: "612.webp", category: "care", keywords: ["أكتيفيتور", "منشط", "activator"]},
        {id: 22, arName: "فوريفر ألو سكراب (Forever Aloe Scrub)", enName: "Forever Aloe Scrub", price: 80, points: 0, img: "238.webp", category: "care", keywords: ["سكراب", "مقشر", "scrub"]},
        {id: 23, arName: "ألو فيرست (Aloe First)", enName: "Aloe First", price: 101, points: 0, img: "040.webp", category: "care", keywords: ["فيرست", "بخاخ", "first"]},
        {id: 24, arName: "ألو موسترايزينغ لوشن (Aloe Moisturizing Lotion)", enName: "Aloe Moisturizing Lotion", price: 76, points: 0, img: "063.webp", category: "care", keywords: ["لوشن", "مرطب", "moisturizing"]},
        {id: 25, arName: "ألو إيفر شيلد (Aloe Ever-Shield Deodorant)", enName: "Aloe Ever-Shield Deodorant", price: 38, points: 0, img: "https://cdn.foreverliving.com/content/products/images/aloe_ever-shield__pd_category_256_X_256_1698782781896.jpg", category: "personal-care", keywords: ["مزيل", "عرق", "إيفرشيلد", "deodorant", "shield"]},
        {id: 26, arName: "ألو أفوكادو فايس آند بودي صوب (Aloe Avocado Face & Body Soap)", enName: "Aloe Avocado Face & Body Soap", price: 39, points: 0, img: "https://cdn.foreverliving.com/content/products/images/aloe_avocado_face___body_soap_pd_category_256_X_256_1724968771489.png", category: "personal-care", keywords: ["صابون", "أفوكادو", "soap", "avocado"]},
        {id: 27, arName: "فوريفر ألُوفا (Forever Alofa)", enName: "Forever Alofa", price: 152, points: 0, img: "643.webp", category: "care", keywords: ["ألُوفا", "عطر", "parfum", "alofa"]},
        {id: 28, arName: "فوريفر مالوسي (Forever Malosi)", enName: "Forever Malosi", price: 152, points: 0, img: "644.webp", category: "care", keywords: ["مالوسي", "عطر", "parfum", "malosi"]},
        {id: 29, arName: "ألو بودي واش (Aloe Body Wash)", enName: "Aloe Body Wash", price: 122, points: 0, img: "646.webp", category: "care", keywords: ["بودي", "واش", "استحمام", "body", "wash"]},
        {id: 30, arName: "ألو بودي لوشن (Aloe Body Lotion)", enName: "Aloe Body Lotion", price: 122, points: 0, img: "647.webp", category: "care", keywords: ["بودي", "لوشن", "مرطب", "body", "lotion"]},
        {id: 31, arName: "فوريفر ألو فيرا جل (Forever Aloe Vera Gel)", enName: "Forever Aloe Vera Gel", price: 133, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_aloe_vera_gel__pd_category_256_X_256_1730754836654.jpg", category: "drinks", keywords: ["عصير", "صبار", "ألوفيرا", "جل", "aloe", "vera", "gel", "drink"]},
        {id: 32, arName: "ألو بيري نيكتار (Aloe Berry Nectar)", enName: "Aloe Berry Nectar", price: 133, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_aloe_berry_nectar__pd_category_256_X_256_1724256695085.jpg", category: "drinks", keywords: ["ألو", "بيري", "نيكتار", "عصير", "berry", "nectar"]},
        {id: 33, arName: "ألو بيتشز (Aloe Peaches)", enName: "Aloe Peaches", price: 133, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_aloe_peaches__pet__pd_category_256_X_256_1722888616079.jpg", category: "drinks", keywords: ["ألو", "بيتشز", "خوخ", "عصير", "peaches"]},
        {id: 34, arName: "فوريفر فريدوم (Forever Freedom)", enName: "Forever Freedom", price: 168, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_freedom___pd_category_256_X_256_1769623667369.jpg", category: "drinks", keywords: ["فريدوم", "مفاصل", "ألوفيرا", "freedom"]},
        {id: 35, arName: "أرجي بلس (ARGI+)", enName: "ARGI+", price: 387, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_argi___pd_main_512_X_512_1697839336499.png", category: "supplements", keywords: ["أرجي", "بلس", "أرجينين", "argi", "arginine"]},
        {id: 36, arName: "فوريفر أكتيف برو-بي (Forever Active Pro-B)", enName: "Forever Active Pro-B", price: 153, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_active_pro-b__pd_category_256_X_256_1611596588043.jpg", category: "supplements", keywords: ["بروبيوتيك", "أكتيف", "probiotic", "active", "pro-b"]},
        {id: 37, arName: "فوريفر كالسيوم (Forever Calcium)", enName: "Forever Calcium", price: 104, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_calcium__pd_category_256_X_256_1699909892861.png", category: "supplements", keywords: ["كالسيوم", "عظام", "calcium"]},
        {id: 38, arName: "فوريفر مالتي ماكا (Forever Multi-Maca)", enName: "Forever Multi-Maca", price: 129, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_multi-maca__pd_category_256_X_256_1611595808376.jpg", category: "supplements", keywords: ["ماكا", "طاقة", "multi", "maca"]},
        {id: 39, arName: "فوريفر كيدز (Forever Kids)", enName: "Forever Kids", price: 47, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_kids__pd_category_256_X_256_1668030591609.png", category: "supplements", keywords: ["أطفال", "فيتامينات", "kids"]},
        {id: 40, arName: "فوريفر فيلدز أوف غرينز (Forever Fields of Greens)", enName: "Forever Fields of Greens", price: 59, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_fields_of_greens__pd_category_256_X_256_1611596372969.png", category: "supplements", keywords: ["أعشاب", "غرينز", "greens", "fields"]},
        {id: 41, arName: "فوريفر أبزوربنت سي (Absorbent-C)", enName: "Absorbent-C", price: 88, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_absorbent-c__pd_category_256_X_256_1611596732223.jpg", category: "supplements", keywords: ["فيتامين", "سي", "vitamin", "c", "absorbent"]},
        {id: 42, arName: "فوريفر نيتشر-مين (Forever Nature-Min)", enName: "Forever Nature-Min", price: 88, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_nature-min__pd_category_256_X_256_1611595654282.jpg", category: "supplements", keywords: ["معادن", "نيتشر", "مين", "minerals", "nature-min"]},
        {id: 43, arName: "ألو مانجو (Aloe Mango)", enName: "Aloe Mango", price: 133, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_aloe_mango__pd_category_256_X_256_1724258010565.jpg", category: "drinks", keywords: ["ألو", "مانجو", "عصير", "aloe", "mango"]},
        {id: 44, arName: "كولاجين فوريفر البحري (Forever Marine Collagen)", enName: "Forever Marine Collagen", price: 386, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_marine_collagen__pd_main_512_X_512_1715790922795.png", category: "supplements", keywords: ["كولاجين", "بشرة", "بحري", "collagen", "marine"]},
        {id: 45, arName: "فوريفر موف (Forever Move)", enName: "Forever Move", price: 236, points: 0, img: "https://cdn.foreverliving.com/content/products/images/forever_move__pd_category_256_X_256_1611596074370.jpg", category: "supplements", keywords: ["موف", "مفاصل", "حركة", "move", "joints"]},
        {id: 46, arName: "فيتولايز للرجال (Vitolize for Men)", enName: "Vitolize for Men", price: 159, points: 0, img: "https://cdn.foreverliving.com/content/products/images/vit_lize__for_men_pd_category_256_X_256_1611595617630.jpg", category: "supplements", keywords: ["فيتولايز", "رجال", "مكمل", "vitolize", "men"]}
    ];


    // القائمة الرسمية المعتمدة للمتجر: عند نشر إصدار كتالوج جديد تُستبدل
    // أي نسخة محلية قديمة مرة واحدة، ثم تستمر تعديلات لوحة الإدارة بالحفظ بشكل طبيعي.
    const PRODUCT_CATALOG_VERSION = '2026-11-03-v1';
    try {
        const savedCatalogVersion = localStorage.getItem('store_product_catalog_version');
        const savedProducts = JSON.parse(localStorage.getItem('store_custom_products_v2_2025') || 'null');
        if (savedCatalogVersion === PRODUCT_CATALOG_VERSION && Array.isArray(savedProducts) && savedProducts.length) {
            products = savedProducts;
        } else {
            localStorage.setItem('store_custom_products_v2_2025', JSON.stringify(products));
            localStorage.setItem('store_product_catalog_version', PRODUCT_CATALOG_VERSION);
        }
    } catch (_) { }
    products = products.map(p => ({...p, points: Number.isFinite(Number(p.points)) ? Number(p.points) : 0}));
    const VAT_RATE = 0.15;
    const SHIPPING_FEE = 30;
    try {
        localStorage.setItem('store_custom_products_v2_2025', JSON.stringify(products));
        localStorage.setItem('store_product_catalog_version', PRODUCT_CATALOG_VERSION);
    } catch (_) { }
    let favorites = [];
    try {
        const savedFavorites = JSON.parse(localStorage.getItem('forever_favorites') || '[]');
        favorites = Array.isArray(savedFavorites) ? savedFavorites.map(Number).filter(Number.isFinite) : [];
    } catch (_) {favorites = [];}

    const translations = {
        ar: {
            metaTitle: "متجر د. محمد النبهاني | منتجات فوريفر ليفنق الرسمية",
            emailText: "البريد الإلكتروني:",
            country: "🇸🇦 السعودية",
            langBtn: "Eng",
            storePrefix: "متجر",
            storeOwner: "د. محمد النبهاني",
            home: "الرئيسية",
            products: "المنتجات",
            adminNav: "📊 لوحة التحكم",
            registerBtn: "تسجيل عضو جديد",
            sponsorLabel: "رقم الاسبونسر:",
            copyBtn: "نسخ",
            searchPlaceholder: "ابحث في المتجر (عصير، مكملات، صبار...)",
            cartBtn: "سلة المشتريات",
            catAll: "كل المنتجات",
            catDrinks: "عصير الصبار",
            catSupplements: "المكملات",
            catCare: "العناية بالشعر والبشرة",
            catPersonalCare: "العناية الشخصية",
            catWeight: "التخسيس ونزول الوزن",
            catPacks: "المجموعات",
            catSectionTitle: "تسوق حسب الفئة",
            slide1Title: 'الشكل الجديد لعصير <span>الألوفيرا جل</span>',
            slide1Desc: 'متوفر الآن في السوق السعودي! تصميم جديد وعصري، بنفس الفوائد الغذائية الأصلية التي تثق بها.',
            slide1Btn: 'اطلب الآن',
            slide2Title: 'متوفر الآن - مزيل العرق <span>ألو إيفر-شيلد</span>',
            slide2Desc: 'عاد للتوفر – بدون أملاح الألومنيوم، بخلاصة الألوفيرا، الكود 067.',
            slide2Btn: 'اطلبه الآن',
            slide3Title: 'ابتسامة مشرقة مع <span>فوريفر برايت</span>',
            slide3Desc: 'جل الأسنان المفضل بالصبار والعكبر (البروبوليس) لتنظيف عميق وحماية فائقة.',
            slide3Btn: 'تسوق الآن',
            promo1Title: "لماذا الألوفيرا؟",
            promo1Desc: "للآلوفيرا فوائد قوية تساعدك على الشعور والظهور بأفضل حال من الداخل والخارج، نصنع منتجاتنا المعتمدة من IASC من جل ورق الألوفيرا الداخلي.",
            promo1Btn: "اعرف المزيد",
            promo2Title: "ابدأ رحلتك (باقة متكاملة)",
            promo2Desc: "باقة متكاملة لبداية صحية – العناية بالبشرة + المكملات<br><b>السعر الموحد: 1,652 ر.س شامل ضريبة القيمة المضافة</b>",
            promo2Btn: "اطلبه الآن",
            productsSectionTitle: "قائمة المنتجات الكاملة",
            whyTitle: "لماذا تختارنا",
            whySubtitle: "التزام بالجودة منذ أكثر من 45 عاماً",
            whyCard1Title: "اعتماد IASC",
            whyCard1Desc: "ختم المجلس الدولي للألوفيرا",
            whyCard2Title: "ثقة عالمية",
            whyCard2Desc: "أكثر من 160 دولة وملايين العملاء",
            whyCard3Title: "مختبر علمياً",
            whyCard3Desc: "جودة معتمدة في كل دفعة إنتاج",
            whyCard4Title: "مكونات طبيعية",
            whyCard4Desc: "ألوفيرا وأعشاب نقية مزروعة بعناية",
            addCartBtn: "أضف للسلة 🛒",
            cartPageTitle: "سلة المشتريات الخاصة بك",
            clearCartBtn: "تفريغ السلة بالكامل 🗑️",
            cartBackBtn: "← العودة للتسوق",
            cartEmpty: "السلة فارغة حالياً",
            whatsappCheckout: "إتمام الطلب عبر الواتساب",
            footerDisclaimer: "جميع المنتجات والمكملات الغذائية المعروضة على هذا الموقع ليست دواءً، ولا يُستخدم لتشخيص أو علاج أو منع أي مرض.",
            footerRights: "جميع الحقوق محفوظة © شركة د. محمد النبهاني 2026 | تصميم وتطوير <b>BizmindMakers</b>",
            toastAdded: "تمت إضافة المنتج إلى السلة بنجاح!",
            deleteBtn: "حذف",
            sar: "ر.س",
            total: "الإجمالي",
            thProduct: "المنتج",
            thQty: "الكمية",
            thPrice: "سعر المنتج",
            thTotal: "الإجمالي شامل الضريبة",
            thAction: "إجراء"
        },
        en: {
            metaTitle: "Dr. Mohammed Al-Nabhani Store | Official Forever Living Products",
            emailText: "Email:",
            country: "🇸🇦 KSA",
            langBtn: "عربي",
            storePrefix: "Store of",
            storeOwner: "Dr. Mohammed Al-Nabhani",
            home: "Home",
            products: "Products",
            adminNav: "📊 Dashboard",
            registerBtn: "Register New Member",
            sponsorLabel: "Sponsor ID:",
            copyBtn: "Copy",
            searchPlaceholder: "Search store (juice, supplements, aloe...)",
            cartBtn: "Shopping Cart",
            catAll: "All Products",
            catDrinks: "Aloe Drinks",
            catSupplements: "Supplements",
            catCare: "Hair & Skin Care",
            catPersonalCare: "Personal Care",
            catWeight: "Weight Management",
            catPacks: "Packs",
            catSectionTitle: "Shop by Category",
            slide1Title: 'The New Look of <span>Aloe Vera Gel</span>',
            slide1Desc: 'Now available in the Saudi market! New and modern design, with the same original nutritional benefits you trust.',
            slide1Btn: 'Order Now',
            slide2Title: 'Now Available - <span>Aloe Ever-Shield</span> Deodorant',
            slide2Desc: 'Back in stock – Aluminum-free, with aloe extract, Code 067.',
            slide2Btn: 'Order Now',
            slide3Title: 'Bright Smile with <span>Forever Bright</span>',
            slide3Desc: 'Favorite toothgel with aloe and propolis for deep cleaning and superior protection.',
            slide3Btn: 'Shop Now',
            promo1Title: "Why Aloe Vera?",
            promo1Desc: "Aloe has powerful benefits helping you look and feel your best inside and out. Our IASC-certified products are made from inner leaf aloe gel.",
            promo1Btn: "Learn More",
            promo2Title: "Start Your Journey (Complete Pack)",
            promo2Desc: "An integrated package for a healthy start – Skin Care + Supplements<br><b>Standard price: SAR 1,652, VAT included</b>",
            promo2Btn: "Order Now",
            productsSectionTitle: "Complete Product List",
            whyTitle: "Why Choose Us",
            whySubtitle: "Commitment to quality for over 45 years",
            whyCard1Title: "IASC Certified",
            whyCard1Desc: "International Aloe Science Council seal",
            whyCard2Title: "Global Trust",
            whyCard2Desc: "Over 160 countries and millions of customers",
            whyCard3Title: "Scientifically Tested",
            whyCard3Desc: "Certified quality in every production batch",
            whyCard4Title: "Natural Ingredients",
            whyCard4Desc: "Pure aloe and herbs carefully cultivated",
            addCartBtn: "Add to Cart 🛒",
            cartPageTitle: "Your Shopping Cart",
            clearCartBtn: "Clear Cart 🗑️",
            cartBackBtn: "← Back to Shopping",
            cartEmpty: "Cart is currently empty",
            whatsappCheckout: "Checkout via WhatsApp",
            footerDisclaimer: "All products and dietary supplements displayed on this website are not medicines and are not used to diagnose, treat, cure, or prevent any disease.",
            footerRights: "All Rights Reserved © Dr. Mohammed Al-Nabhani 2026 | Designed & Developed by <b>BizmindMakers</b>",
            toastAdded: "Product added to cart successfully!",
            deleteBtn: "Delete",
            sar: "SAR",
            total: "Total",
            thProduct: "Product Price",
            thQty: "Quantity",
            thPrice: "Unit Price",
            thTotal: "Total Including Tax",
            thAction: "Action"
        }
    };

    let currentLang = localStorage.getItem('store_lang') || 'ar';

    // Load persisted cart defensively: corrupted or stale browser data must not
    // prevent the storefront scripts from initializing.
    function bmLoadPersistedCart() {
        try {
            const raw = localStorage.getItem('forever_cart');
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) {
                console.warn('Ignored invalid persisted cart: expected an array.');
                return [];
            }
            return parsed.reduce((items, item) => {
                if (!item || typeof item !== 'object' || Array.isArray(item)) return items;
                const name = typeof item.name === 'string' ? item.name.trim().slice(0, 180) : '';
                const qty = Number(item.qty);
                const price = Number(item.price);
                if (!name || !Number.isSafeInteger(qty) || qty < 1 || qty > 99 ||
                    !Number.isFinite(price) || price < 0) return items;
                const productId = Number(item.product_id ?? item.productId ?? item.id);
                const normalized = {
                    name,
                    price,
                    img: typeof item.img === 'string' ? item.img.slice(0, 2048) : '',
                    qty
                };
                if (Number.isSafeInteger(productId) && productId > 0) normalized.product_id = productId;
                items.push(normalized);
                return items;
            }, []);
        } catch (error) {
            console.warn('Could not restore persisted cart; keeping stored data untouched.', error);
            return [];
        }
    }

    let cart = bmLoadPersistedCart();
    let salesChartInstance = null;
    let trafficChartInstance = null;

