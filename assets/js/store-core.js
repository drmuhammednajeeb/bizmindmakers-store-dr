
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

    // وظيفة نسخ رقم العضوية مع إشعار نجاح النسخ
    function copySponsorCode() {
        const code = document.getElementById('sponsorCodeText').innerText;
        navigator.clipboard.writeText(code).then(() => {
            showToast(currentLang === 'ar' ? 'تم نسخ رقم العضوية بنجاح!' : 'Sponsor code copied successfully!');
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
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
    let cart = JSON.parse(localStorage.getItem('forever_cart')) || [];
    let salesChartInstance = null;
    let trafficChartInstance = null;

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

    function calculateMembershipPrice(basePrice, rate) {
        return Math.round((Number(basePrice) * (1 - Number(rate) / 100) + Number.EPSILON) * 100) / 100;
    }

    function goToProductDetail(productId) {
        const product = products.find(p => Number(p.id) === Number(productId));
        if (!product) return;
        const shop = document.getElementById('mainShopContent');
        if (shop) shop.style.display = 'none';
        const detailPage = document.getElementById('productDetailPage');
        if (detailPage) detailPage.style.display = 'block';
        document.getElementById('subNavBar').style.display = 'none';
        document.getElementById('cartPageContainer').classList.remove('active');
        document.getElementById('favoritesPageContainer').classList.remove('active');
        document.getElementById('adminDashboardContainer').classList.add('hidden');
        window.currentProductDetailId = Number(product.id);
        renderProductDetailPage(product);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderProductDetailPage(product) {
        const host = document.getElementById('productDetailContent');
        if (!host || !product) return;
        const ar = currentLang === 'ar';
        const name = ar ? product.arName : product.enName;
        const safeName = String(name || '').replace(/'/g, "\\'");
        const safeImage = String(product.img || '').replace(/'/g, "\\'");
        const price = Number(product.price) || 0;
        const points = Number(product.points) || 0;
        const fixedPrice = product.fixedPrice === true || product.fixedPrice === 'true';
        const image = product.img ? '<img class="product-detail-image" src="' + product.img + '" alt="' + String(name).replace(/"/g, '&quot;') + '">' : '<div class="product-detail-image" style="min-height:220px;display:grid;place-items:center;font-size:64px">📦</div>';
        const rows = fixedPrice ? '' : membershipDiscountLevels.map((level, index) => {
            const levelName = ar ? level.ar : level.en;
            const savedPrice = product.membershipPrices && product.membershipPrices[String(level.rate)];
            const memberPrice = savedPrice !== undefined && savedPrice !== null
                ? Number(savedPrice)
                : calculateMembershipPrice(price, level.rate);
            const rowLabel = ar ? 'عرض شروط خصم ' + level.rate + '% - ' + levelName : 'View ' + level.rate + '% discount terms - ' + levelName;
            return '<tr class="membership-discount-row" role="button" tabindex="0" aria-label="' + rowLabel + '" onclick="openDiscountRegistrationModalByIndex(' + index + ')" onkeydown="if(event.key===\'Enter\'||event.key===\' \' ){event.preventDefault();openDiscountRegistrationModalByIndex(' + index + ')}"><td><strong>' + levelName + '</strong></td><td class="discount-percent"><button type="button" class="membership-discount-trigger" onclick="event.stopPropagation();openDiscountRegistrationModalByIndex(' + index + ')">' + level.rate + '%</button></td><td><button type="button" class="membership-price-action" onclick="event.stopPropagation();openDiscountRegistrationModalByIndex(' + index + ')">' + memberPrice.toFixed(2) + ' ' + (ar ? 'ر.س' : 'SAR') + '</button></td></tr>';
        }).join('');
        const buyLabel = ar ? 'أضف إلى السلة بالسعر الأساسي' : 'Add to cart at regular price';
        const note = fixedPrice
            ? (ar ? 'هذه الباقة بسعر ثابت معتمد، ولا تنطبق عليها مستويات خصومات العضوية.' : 'This pack has a fixed approved price and is not eligible for membership discount levels.')
            : (ar ? 'أسعار العضوية المعروضة توضيحية وتحفيزية وليست أسعار شراء متاحة للزائر. السعر الأساسي هو السعر المعتمد للشراء من هذا المتجر.' : 'Membership prices are for display only. The regular price is the only purchase price available in this store.');
        const membershipPanel = fixedPrice ? '' : '<div class="membership-prices-panel"><h2 class="membership-prices-title">' + (ar ? 'جدول أسعار العضوية والخصومات' : 'Membership Discount Price Guide') + '</h2><p class="membership-prices-note">' + (ar ? 'اضغط على أي سعر توضيحي لمعرفة شروط الحصول عليه.' : 'Tap any indicative price to view eligibility and registration details.') + '</p><div style="overflow-x:auto"><table class="membership-prices-table"><thead><tr><th>' + (ar ? 'المستوى' : 'Level') + '</th><th>' + (ar ? 'الخصم' : 'Discount') + '</th><th>' + (ar ? 'السعر التوضيحي' : 'Indicative price') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
        host.innerHTML = '<div class="product-detail-layout"><div class="product-detail-media">' + image + '</div><div class="product-detail-info"><h1 class="product-detail-title">' + name + '</h1><div class="product-detail-base-price">' + (ar ? 'السعر الأساسي للشراء: ' : 'Regular purchase price: ') + price.toFixed(2) + ' ' + (ar ? 'ر.س' : 'SAR') + '</div><div class="product-detail-points">★ ' + (ar ? 'نقاط المنتج: ' : 'Product points: ') + points.toFixed(3) + ' CC</div><button type="button" class="btn-add-cart product-detail-buy" onclick="addToCartDirect(' + JSON.stringify(name).replace(/"/g, '&quot;') + ', ' + price + ', ' + JSON.stringify(product.img || '').replace(/"/g, '&quot;') + ')">' + buyLabel + '</button><p class="membership-prices-note">' + note + '</p></div></div>' + membershipPanel;
        const back = document.getElementById('productDetailBackBtn');
        if (back) back.textContent = ar ? '← العودة للتسوق' : '← Back to shopping';
    }

    function openDiscountRegistrationModalByIndex(levelIndex) {
        const level = membershipDiscountLevels[Number(levelIndex)];
        if (!level) return;
        openDiscountRegistrationModal(currentLang === 'ar' ? level.ar : level.en);
    }

    function openDiscountRegistrationModal(levelName) {
        const modal = document.getElementById('discountRegistrationModal');
        const title = document.getElementById('discountModalTitle');
        const message = document.getElementById('discountModalMessage');
        const link = document.getElementById('discountRegisterLink');
        if (!modal) return;
        if (title) title.textContent = currentLang === 'ar' ? 'شروط الحصول على سعر الخصم' : 'Discount Price Eligibility';
        if (message) message.textContent = currentLang === 'ar'
            ? 'الأسعار المخفضة مخصصة للأعضاء المسجلين رسمياً فقط. للحصول على هذا الخصم، يجب إصدار عضوية جديدة.'
            : 'Discounted prices are exclusively for officially registered members. To receive this discount, a new membership must be issued.';
        if (link) {
            link.textContent = currentLang === 'ar' ? 'تسجيل عضوية جديدة' : 'Register a New Membership';
            link.href = 'https://foreverliving.com/join/sau/en-us/checkout/personalinfo';
        }
        modal.style.display = 'flex';
    }

    function closeDiscountRegistrationModal() {
        const modal = document.getElementById('discountRegistrationModal');
        if (modal) modal.style.display = 'none';
    }

    function showMainShop() {
        const shop = document.getElementById('mainShopContent');
        if (shop) shop.style.display = 'block';
        const detailPage = document.getElementById('productDetailPage');
        if (detailPage) detailPage.style.display = 'none';
        document.getElementById('subNavBar').style.display = 'flex';
        document.getElementById('cartPageContainer').classList.remove('active');
        document.getElementById('favoritesPageContainer').classList.remove('active');
        document.getElementById('adminDashboardContainer').classList.add('hidden');
        window.scrollTo({top: 0, behavior: 'smooth'});
    }

    function updateFavoritesCount() {
        const count = favorites.length;
        const badge = document.getElementById('favorites-count');
        const pageCount = document.getElementById('favorites-page-count');
        if (badge) badge.textContent = String(count);
        if (pageCount) pageCount.textContent = currentLang === 'ar' ? `${count} منتج` : `${count} product${count === 1 ? '' : 's'}`;
    }

    function showFavoritesPage() {
        const shop = document.getElementById('mainShopContent');
        if (shop) shop.style.display = 'none';
        const detailPage = document.getElementById('productDetailPage');
        if (detailPage) detailPage.style.display = 'none';
        document.getElementById('subNavBar').style.display = 'none';
        document.getElementById('cartPageContainer').classList.remove('active');
        document.getElementById('adminDashboardContainer').classList.add('hidden');
        document.getElementById('favoritesPageContainer').classList.add('active');
        renderFavoriteProducts();
        window.scrollTo({top: 0, behavior: 'smooth'});
    }

    function renderFavoriteProducts() {
        const grid = document.getElementById('favorites-products-container');
        if (!grid) return;
        updateFavoritesCount();
        const favoriteProducts = products.filter(product => favorites.includes(Number(product.id)));
        const title = document.getElementById('favorites-page-title');
        const subtitle = document.getElementById('favorites-page-subtitle');
        const backButton = document.getElementById('favoritesBackBtn');
        if (title) title.textContent = currentLang === 'ar' ? '♥ منتجاتي المفضلة' : '♥ My Favorites';
        if (subtitle) subtitle.textContent = currentLang === 'ar' ? 'المنتجات التي حفظتها لتعود إليها وقتما تشاء' : 'Products you saved to revisit anytime';
        if (backButton) backButton.textContent = currentLang === 'ar' ? '← العودة للتسوق' : '← Back to shopping';

        if (!favoriteProducts.length) {
            grid.innerHTML = `<div class="favorites-empty-state" style="grid-column:1/-1"><div class="favorites-empty-icon" aria-hidden="true">♡</div><h3>${currentLang === 'ar' ? 'قائمة المفضلة فارغة حالياً' : 'Your favorites list is empty'}</h3><p>${currentLang === 'ar' ? 'أضف المنتجات التي تعجبك إلى المفضلة لتجدها هنا بسهولة.' : 'Save products you like and they will appear here.'}</p><button type="button" class="favorites-back-btn" onclick="showMainShop()">${currentLang === 'ar' ? 'اكتشف المنتجات' : 'Explore products'}</button></div>`;
            return;
        }

        grid.innerHTML = favoriteProducts.map(product => {
            const name = currentLang === 'ar' ? product.arName : product.enName;
            const safeName = String(name || '').replace(/'/g, "\\'");
            const img = product.img ? `<img src="${product.img}" alt="${name}" loading="lazy" onclick="goToProductDetail(${Number(product.id)})" title="${currentLang === 'ar' ? 'عرض تفاصيل المنتج' : 'View product details'}">` : `<div style="height:150px;display:flex;align-items:center;justify-content:center;font-size:35px" onclick="goToProductDetail(${Number(product.id)})">📦</div>`;
            const qty = getProductQtyInCart(name);
            const cartAction = qty > 0
                ? `<button type="button" class="btn-add-cart" onclick="addToCartDirect('${safeName}', ${Number(product.price) || 0}, '${String(product.img || '').replace(/'/g, "\'")}')">${currentLang === 'ar' ? 'إضافة قطعة أخرى للسلة' : 'Add another to cart'}</button>`
                : `<button type="button" class="btn-add-cart" onclick="addToCartDirect('${safeName}', ${Number(product.price) || 0}, '${String(product.img || '').replace(/'/g, "\'")}')">${translations[currentLang].addCartBtn}</button>`;
            return `<article class="product-card dark:bg-gray-800 dark:border-gray-700"><div class="product-card-topline"><button type="button" class="favorite-btn is-favorite" aria-label="${currentLang === 'ar' ? 'إزالة من المفضلة' : 'Remove from favorites'}" title="${currentLang === 'ar' ? 'إزالة من المفضلة' : 'Remove from favorites'}" aria-pressed="true" onclick="toggleFavorite(${Number(product.id)})">♥</button></div>${img}<div><h3 class="dark:text-gray-200" onclick="goToProductDetail(${Number(product.id)})">${name}</h3><div class="price dark:text-emerald-400">${(Number(product.price) || 0).toFixed(2)} ${translations[currentLang].sar}</div><div class="product-points">★ ${currentLang === 'ar' ? 'النقاط' : 'Points'}: ${(Number(product.points) || 0).toFixed(3)} CC</div></div><div class="favorites-product-actions">${cartAction}<button type="button" class="favorite-remove-btn" onclick="toggleFavorite(${Number(product.id)})">${currentLang === 'ar' ? 'إزالة من المفضلة ✕' : 'Remove from favorites ✕'}</button></div></article>`;
        }).join('');
    }

    function showMainShopProducts() {
        showMainShop();
        const target = document.getElementById('products-grid');
        if (target) {
            target.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    }

    function showCartPage() {
        document.getElementById('mainShopContent').style.display = 'none';
        const detailPage = document.getElementById('productDetailPage');
        if (detailPage) detailPage.style.display = 'none';
        document.getElementById('subNavBar').style.display = 'none';
        document.getElementById('adminDashboardContainer').classList.add('hidden');
        document.getElementById('cartPageContainer').classList.add('active');
        document.getElementById('favoritesPageContainer').classList.remove('active');
        updateCartUI();
        window.scrollTo({top: 0, behavior: 'smooth'});
    }

    // لوحة التحكم الإدارية المحمية بكلمة مرور
    async function showAdminDashboard() {
        const adminButton = document.getElementById('nav-admin');
        if (adminButton) adminButton.disabled = true;

        try {
            // Legacy client-side password removed. Supabase Auth is enforced by the final admin controller.

            const shop = document.getElementById('mainShopContent');
            if (shop) shop.style.display = 'none';
            const detailPage = document.getElementById('productDetailPage');
            if (detailPage) detailPage.style.display = 'none';
            document.getElementById('subNavBar').style.display = 'none';
            document.getElementById('cartPageContainer').classList.remove('active');
            document.getElementById('favoritesPageContainer').classList.remove('active');
            document.getElementById('adminDashboardContainer').classList.remove('hidden');
            renderAdminProductsTable();
            renderCharts();
            window.scrollTo({top: 0, behavior: 'smooth'});
        } catch (error) {
            console.error("خطأ:", error);
        } finally {
            if (adminButton) adminButton.disabled = false;
        }
    }



    function getProductInCart(productName) {
        return cart.find(i => i.name === productName);
    }

    function getProductQtyInCart(productName) {
        const item = getProductInCart(productName);
        return item ? item.qty : 0;
    }

    function bmUpdatePublicProductCount() {
        const total = Array.isArray(window.products)
            ? window.products.length
            : (Array.isArray(products) ? products.length : 0);
        const count = document.getElementById('public-product-count');
        const button = document.getElementById('allProductsCountBtn');
        if (count) {
            count.textContent = currentLang === 'en'
                ? total + (total === 1 ? ' product available' : ' products available')
                : total + ' منتج متاح';
        }
        if (button) {
            button.setAttribute('aria-label', currentLang === 'en'
                ? 'View all ' + total + ' available products'
                : 'عرض جميع المنتجات وعددها ' + total);
        }
    }

    function renderProducts(productsArray = products) {
        const grid = document.getElementById('products-container');
        if (!grid) return;
        if (!Array.isArray(productsArray)) productsArray = products;

        const t = translations[currentLang];
        bmUpdatePublicProductCount();

        if (productsArray.length === 0) {
            grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #777; padding: 20px;">${currentLang === 'ar' ? 'عذراً، لم يتم العثور على منتجات مطابقة.' : 'Sorry, no matching products found.'}</p>`;
            return;
        }

        let html = '';
        productsArray.forEach(p => {
            const name = currentLang === 'ar' ? p.arName : p.enName;
            const safeName = name.replace(/'/g, "\\'");
            const imgTag = p.img ? `<img src="${p.img}" alt="${name}" loading="lazy" onclick="goToProductDetail(${p.id})" title="عرض تفاصيل المنتج">` : `<div style="height:150px; display:flex; align-items:center; justify-content:center; background:#f0f4f8; border-radius:8px; font-size:35px; margin-bottom:12px; cursor:pointer;" onclick="goToProductDetail(${p.id})">📦</div>`;

            const qtyInCart = getProductQtyInCart(name);

            let actionArea = '';
            if (qtyInCart === 0) {
                actionArea = `<button class="btn-add-cart" id="btn-add-${p.id}" onclick="addToCartDirectWithFlash(this, '${safeName}', ${p.price}, '${p.img}')">${t.addCartBtn}</button>`;
            } else {
                actionArea = `
                        <div class="product-qty-stepper">
                            <button class="stepper-btn" onclick="updateItemQty('${safeName}', ${p.price}, '${p.img}', ${qtyInCart - 1})">-</button>
                            <input type="text" class="stepper-input" value="${qtyInCart}" readonly>
                            <button class="stepper-btn" onclick="updateItemQty('${safeName}', ${p.price}, '${p.img}', ${qtyInCart + 1})">+</button>
                        </div>
                    `;
            }

            const isFavorite = favorites.includes(Number(p.id));
            const points = Number(p.points) || 0;
            const favoriteLabel = currentLang === 'ar'
                ? (isFavorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة')
                : (isFavorite ? 'Remove from favorites' : 'Add to favorites');
            html += `
                    <div class="product-card dark:bg-gray-800 dark:border-gray-700">
                        <div class="product-card-topline">
                            <button type="button" class="favorite-btn ${isFavorite ? 'is-favorite' : ''}" aria-label="${favoriteLabel}" title="${favoriteLabel}" aria-pressed="${isFavorite}" onclick="toggleFavorite(${Number(p.id)})">${isFavorite ? '♥' : '♡'}</button>
                        </div>
                        ${imgTag}
                        <div>
                            <h3 onclick="goToProductDetail(${p.id})" title="عرض تفاصيل المنتج" class="dark:text-gray-200">${name}</h3>
                            <div class="price dark:text-emerald-400">${Number(p.price).toFixed(2)} ${t.sar}</div>
                            <div class="product-points" title="${currentLang === 'ar' ? 'نقاط المنتج' : 'Product points'}">★ ${currentLang === 'ar' ? 'النقاط' : 'Points'}: ${points.toFixed(3)} CC</div>
                        </div>
                        <div class="product-card-actions">
                            ${actionArea}
                            <button type="button" class="btn-view-discounts" onclick="goToProductDetail(${Number(p.id)})">${currentLang === 'ar' ? 'عرض أسعار الخصومات' : 'View discount prices'}</button>
                        </div>
                    </div>
                `;
        });
        grid.innerHTML = html;
    }

    function toggleFavorite(productId) {
        const id = Number(productId);
        if (!Number.isFinite(id)) return;
        if (favorites.includes(id)) {
            favorites = favorites.filter(favoriteId => favoriteId !== id);
            showToast(currentLang === 'ar' ? 'تمت إزالة المنتج من المفضلة' : 'Removed from favorites');
        } else {
            favorites.push(id);
            showToast(currentLang === 'ar' ? 'تم حفظ المنتج في المفضلة' : 'Product saved to favorites');
        }
        localStorage.setItem('forever_favorites', JSON.stringify(favorites));
        updateFavoritesCount();
        renderProducts(getCurrentActiveFilteredProducts());
        const favoritesPage = document.getElementById('favoritesPageContainer');
        if (favoritesPage && favoritesPage.classList.contains('active')) renderFavoriteProducts();
    }

    function addToCartDirectWithFlash(buttonElem, productName, price, img) {
        if (buttonElem) {
            buttonElem.classList.add('white-active');
        }

        setTimeout(() => {
            addToCartDirect(productName, price, img);
        }, 180);
    }

    function addToCartDirect(productName, price, img) {
        const existingItem = cart.find(item => item.name === productName);
        if (existingItem) {
            existingItem.qty += 1;
        } else {
            cart.push({name: productName, price: price, img: img, qty: 1});
        }

        saveCart();
        renderProducts(getCurrentActiveFilteredProducts());
        showToast(translations[currentLang].toastAdded);
    }

    function updateItemQty(productName, price, img, newQty) {
        const index = cart.findIndex(item => item.name === productName);
        if (index !== -1) {
            if (newQty <= 0) {
                cart.splice(index, 1);
            } else {
                cart[index].qty = newQty;
            }
        } else if (newQty > 0) {
            cart.push({name: productName, price: price, img: img, qty: newQty});
        }

        saveCart();
        renderProducts(getCurrentActiveFilteredProducts());
    }

    function filterByCategory(category) {
        showMainShop();
        document.querySelectorAll('.sub-nav a').forEach(el => el.classList.remove('active-cat'));

        if (category === 'all') {
            const el = document.getElementById('cat-all');
            if (el) el.classList.add('active-cat');
            renderProducts(products);
        } else if (category === 'drinks') {
            const el = document.getElementById('cat-drinks');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'drinks'));
        } else if (category === 'supplements') {
            const el = document.getElementById('cat-supplements');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'supplements'));
        } else if (category === 'care') {
            const el = document.getElementById('cat-care');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'care'));
        } else if (category === 'personal-care') {
            const el = document.getElementById('cat-personal-care');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'personal-care'));
        } else if (category === 'weight') {
            const el = document.getElementById('cat-weight');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'weight'));
        } else if (category === 'packs') {
            const el = document.getElementById('cat-packs');
            if (el) el.classList.add('active-cat');
            renderProducts(products.filter(p => p.category === 'packs'));
        }

        const targetSection = document.getElementById('products-grid');
        if (targetSection) {
            targetSection.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    }

    function filterByProductSearch(keyword) {
        showMainShop();
        const filtered = products.filter(p => {
            return p.arName.toLowerCase().includes(keyword.toLowerCase()) ||
                p.enName.toLowerCase().includes(keyword.toLowerCase()) ||
                (p.keywords && p.keywords.some(kw => kw.toLowerCase().includes(keyword.toLowerCase())));
        });
        renderProducts(filtered);

        const targetSection = document.getElementById('products-grid');
        if (targetSection) {
            targetSection.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    }

    function filterProducts() {
        const query = document.getElementById('search-input').value.trim().toLowerCase();
        if (!query) {
            renderProducts(products);
            return;
        }

        showMainShop();
        const queryTerms = query.split(/\s+/);

        const filtered = products.filter(p => {
            const arName = p.arName.toLowerCase();
            const enName = p.enName.toLowerCase();
            const category = p.category.toLowerCase();
            const keywords = p.keywords || [];

            return queryTerms.every(term => {
                return arName.includes(term) ||
                    enName.includes(term) ||
                    category.includes(term) ||
                    keywords.some(kw => kw.toLowerCase().includes(term));
            });
        });

        renderProducts(filtered);
    }

    function getCurrentActiveFilteredProducts() {
        const searchVal = document.getElementById('search-input').value.trim().toLowerCase();
        if (searchVal) {
            const queryTerms = searchVal.split(/\s+/);
            return products.filter(p => {
                const arName = p.arName.toLowerCase();
                const enName = p.enName.toLowerCase();
                const category = p.category.toLowerCase();
                const keywords = p.keywords || [];
                return queryTerms.every(term => arName.includes(term) || enName.includes(term) || category.includes(term) || keywords.some(kw => kw.toLowerCase().includes(term)));
            });
        }

        const activeCatEl = document.querySelector('.sub-nav a.active-cat');
        if (activeCatEl) {
            const id = activeCatEl.id;
            if (id === 'cat-drinks') return products.filter(p => p.category === 'drinks');
            if (id === 'cat-supplements') return products.filter(p => p.category === 'supplements');
            if (id === 'cat-care') return products.filter(p => p.category === 'care');
            if (id === 'cat-personal-care') return products.filter(p => p.category === 'personal-care');
            if (id === 'cat-weight') return products.filter(p => p.category === 'weight');
            if (id === 'cat-packs') return products.filter(p => p.category === 'packs');
        }
        return products;
    }

    function showToast(message) {
        const toast = document.getElementById('toastNotification');
        const toastText = document.getElementById('toastText');
        if (!toast || !toastText) return;

        toastText.textContent = message;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    }

    function saveCart() {
        localStorage.setItem('forever_cart', JSON.stringify(cart));
        updateCartUI();
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        saveCart();
        renderProducts(getCurrentActiveFilteredProducts());
    }

    function clearCart() {
        cart = [];
        saveCart();
        renderProducts(getCurrentActiveFilteredProducts());
    }

    function updateCartUI() {
        const cartCount = document.getElementById('cart-count');
        const cartTableContainer = document.getElementById('cartTableContainer');
        const cartTotal = document.getElementById('cartTotal');
        const checkoutBtn = document.getElementById('whatsappCheckoutBtn');
        const t = translations[currentLang];

        if (!cartCount || !cartTableContainer || !cartTotal || !checkoutBtn) return;

        let totalCount = 0;
        let subtotalWithVat = 0; // المجموع الشامل للضريبة (كما يظهر للعميل)

        if (cart.length === 0) {
            cartTableContainer.innerHTML = `<p style="text-align: center; color: #888; padding: 35px;">${t.cartEmpty}</p>`;
            checkoutBtn.style.display = 'none';
            cartCount.textContent = '0';
            cartTotal.innerHTML = `${t.total}: 0.00 ${t.sar}`;
            return;
        }

        let tableHtml = `
        <table class="cart-table dark:text-gray-200">
            <thead>
                <tr>
                    <th>${t.thProduct}</th>
                    <th>${t.thPrice}</th>
                    <th>${t.thQty}</th>
                    <th>${t.thTotal}</th>
                    <th>${t.thAction}</th>
                </tr>
            </thead>
            <tbody>
    `;

        cart.forEach((item, index) => {
            totalCount += item.qty;
            let itemTotal = item.price * item.qty;
            subtotalWithVat += itemTotal;

            const safeName = item.name.replace(/'/g, "\\'");
            const imgTag = item.img ? `<img src="${item.img}" class="cart-product-img" alt="${item.name}">` : `<div style="width:45px;height:45px;display:flex;align-items:center;justify-content:center;background:#eee;border-radius:6px;font-size:20px;">📦</div>`;

            tableHtml += `
            <tr>
                <td>
                    <div class="cart-product-cell">
                        ${imgTag}
                        <b>${item.name}</b>
                    </div>
                </td>
                <td>${item.price} ${t.sar}</td>
                <td>
                    <div class="cart-table-stepper dark:bg-gray-700 dark:border-gray-600">
                        <button onclick="updateItemQty('${safeName}', ${item.price}, '${item.img}', ${item.qty - 1})">-</button>
                        <span>${item.qty}</span>
                        <button onclick="updateItemQty('${safeName}', ${item.price}, '${item.img}', ${item.qty + 1})">+</button>
                    </div>
                </td>
                <td><b>${itemTotal.toFixed(2)} ${t.sar}</b></td>
                <td><button class="btn-remove" onclick="removeFromCart(${index})">${t.deleteBtn}</button></td>
            </tr>
        `;
        });

        tableHtml += `</tbody></table>`;
        cartTableContainer.innerHTML = tableHtml;
        checkoutBtn.style.display = 'block';

        // استخراج قيمة المنتج الصافية وقيمة الضريبة المضمنة (15%)
        const netSubtotal = subtotalWithVat / 1.15;
        const vatAmount = subtotalWithVat - netSubtotal;

        // رسوم الشحن الثابتة (30 ريال)
        const shippingFee = subtotalWithVat > 0 ? 30 : 0;

        // المجموع الإجمالي النهائي (المجموع شامل الضريبة + رسوم الشحن)
        const finalTotal = subtotalWithVat + shippingFee;

        // تحديث تفاصيل الأسعار في واجهة السلة بشكل واضح ومفصل
        if (currentLang === 'ar') {
            cartTotal.innerHTML = `
            <div style="font-size: 13px; color: #;">قيمة المنتجات قبل الضريبة: ${netSubtotal.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">ضريبة القيمة المضافة (15% مشمولة): ${vatAmount.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">قيمة المنتجات بعد الضريبة: ${subtotalWithVat.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">رسوم الشحن الثابتة (غير خاضعة للضريبة): ${shippingFee.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 16px; font-weight: 800; color: #e74c3c; margin-top: 8px;">الإجمالي النهائي: ${finalTotal.toFixed(2)} ${t.sar}</div>
        `;
        } else {
            cartTotal.innerHTML = `
            <div style="font-size: 13px; color: #;">Products before VAT: ${netSubtotal.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">VAT (15% included): ${vatAmount.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">Products including VAT: ${subtotalWithVat.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 13px; color: #;">Fixed shipping (not subject to VAT): ${shippingFee.toFixed(2)} ${t.sar}</div>
            <div style="font-size: 16px; font-weight: 800; color: #e74c3c; margin-top: 8px;">Final Total: ${finalTotal.toFixed(2)} ${t.sar}</div>
        `;
        }

        // إعداد رسالة واتساب الاحترافية والمفصلة للطلب
        let rawMessage = currentLang === 'ar' ? "السلام عليكم، أرغب في طلب المنتجات التالية:\n\n" : "Hello, I would like to order the following products:\n\n";

        cart.forEach((item, index) => {
            rawMessage += (index + 1) + ". " + item.name + " (الكمية: " + item.qty + " - السعر: " + (item.price * item.qty).toFixed(2) + " " + t.sar + ")\n";
        });

        rawMessage += "\n-------------------";
        rawMessage += "\n" + (currentLang === 'ar' ? `المجموع الفرعي: ${subtotalWithVat.toFixed(2)} ${t.sar}` : `Subtotal: ${subtotalWithVat.toFixed(2)} ${t.sar}`);
        rawMessage += "\n" + (currentLang === 'ar' ? `(مضمنة ضريبة القيمة المضافة 15%: ${vatAmount.toFixed(2)} ${t.sar})` : `(Includes 15% VAT: ${vatAmount.toFixed(2)} ${t.sar})`);
        rawMessage += "\n" + (currentLang === 'ar' ? `رسوم الشحن: ${shippingFee.toFixed(2)} ${t.sar}` : `Shipping Fee: ${shippingFee.toFixed(2)} ${t.sar}`);
        rawMessage += "\n" + (currentLang === 'ar' ? `الإجمالي النهائي: ${finalTotal.toFixed(2)} ${t.sar}` : `Final Total: ${finalTotal.toFixed(2)} ${t.sar}`);

        const phone = "966546723820";
        checkoutBtn.href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(rawMessage);
        checkoutBtn.textContent = t.whatsappCheckout;
        cartCount.textContent = totalCount;
    }


    // Central checkout: create the order in Supabase before opening WhatsApp.
    window.bmOpenCheckoutModal = function () {
        if (!Array.isArray(cart) || cart.length === 0) {
            alert(currentLang === 'ar' ? 'السلة فارغة.' : 'Your cart is empty.');
            return;
        }
        let modal = document.getElementById('bmCheckoutModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'bmCheckoutModal';
            modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.62);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;';
            modal.innerHTML = `
              <form id="bmCheckoutForm" style="background:var(--card-bg,#fff);color:var(--text-color,#222);width:min(520px,100%);max-height:92vh;overflow:auto;border-radius:16px;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.25);direction:rtl;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;">
                  <h3 style="font-size:20px;font-weight:800;margin:0;">بيانات إتمام الطلب</h3>
                  <button type="button" id="bmCheckoutClose" aria-label="إغلاق" style="font-size:25px;border:0;background:transparent;cursor:pointer;">×</button>
                </div>
                <label style="display:block;margin:10px 0 5px;">الاسم الكامل *</label>
                <input name="name" required maxlength="120" autocomplete="name" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;">
                <label style="display:block;margin:10px 0 5px;">رقم الجوال *</label>
                <input name="phone" required maxlength="24" autocomplete="tel" inputmode="tel" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;">
                <label style="display:block;margin:10px 0 5px;">البريد الإلكتروني (اختياري)</label>
                <input name="email" type="email" maxlength="160" autocomplete="email" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;">
                <label style="display:block;margin:10px 0 5px;">المدينة *</label>
                <input name="city" required maxlength="100" autocomplete="address-level2" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;">
                <label style="display:block;margin:10px 0 5px;">العنوان بالتفصيل *</label>
                <textarea name="address" required maxlength="500" rows="2" autocomplete="street-address" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;resize:vertical;"></textarea>
                <fieldset style="border:1px solid #d8e2dc;border-radius:12px;padding:14px;margin:16px 0;background:#f8fbf8;">
                  <legend style="font-weight:900;padding:0 6px;">اختر طريقة التسعير</legend>
                  <label class="bm-pricing-choice" for="bmPricingVisitor" style="display:flex;gap:10px;align-items:flex-start;padding:12px;border:2px solid #176b45;border-radius:10px;background:#eef8f1;margin:8px 0;cursor:pointer;">
                    <input id="bmPricingVisitor" type="radio" name="pricing_option" value="visitor_5" checked style="margin-top:4px;accent-color:#176b45;">
                    <span style="display:block;flex:1;"><strong style="display:block;">خصم خاص للزوار 5%</strong><small style="display:block;color:#53645a;margin-top:4px;">خصم تلقائي 5% على المنتجات، دون الحاجة إلى رقم عضوية.</small></span>
                    <strong style="color:#176b45;white-space:nowrap;">−5%</strong>
                  </label>
                  <label class="bm-pricing-choice" for="bmPricingCatalog" style="display:flex;gap:10px;align-items:flex-start;padding:12px;border:1px solid #d8e2dc;border-radius:10px;background:#fff;margin:8px 0;cursor:pointer;">
                    <input id="bmPricingCatalog" type="radio" name="pricing_option" value="catalog" style="margin-top:4px;accent-color:#176b45;">
                    <span style="display:block;flex:1;"><strong style="display:block;">سعر الكتالوج الرسمي (Retail Price)</strong><small style="display:block;color:#53645a;margin-top:4px;">السعر الرسمي دون خصم الزائر.</small></span>
                  </label>
                  <div id="bmPricingPreview" aria-live="polite" style="border-top:1px solid #d8e2dc;padding-top:10px;margin-top:10px;font-size:13px;line-height:1.9;"></div>
                </fieldset>
                <label style="display:block;margin:10px 0 5px;">ملاحظات (اختياري)</label>
                <textarea name="notes" maxlength="1000" rows="2" style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;color:#222;resize:vertical;"></textarea>
                <p style="font-size:12px;color:#777;margin:12px 0;">سيتم احتساب الخصم على المنتجات فقط، مع إبقاء الشحن 30 ر.س وضريبة القيمة المضافة 15% وفق السعر المعروض. سيتم حفظ الطلب أولاً ثم فتح واتساب.</p>
                <button id="bmCheckoutSubmit" type="submit" style="width:100%;padding:14px;border:0;border-radius:9px;background:#176b45;color:white;font-weight:800;cursor:pointer;">تأكيد الطلب والمتابعة إلى واتساب</button>
                <p id="bmCheckoutError" role="alert" style="color:#c0392b;font-size:13px;margin:10px 0 0;display:none;"></p>
              </form>`;
            document.body.appendChild(modal);
            modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
            modal.querySelector('#bmCheckoutClose').addEventListener('click', () => modal.remove());
            modal.querySelector('#bmCheckoutForm').addEventListener('submit', window.bmSubmitCentralOrder);
            modal.querySelectorAll('input[name="pricing_option"]').forEach(input => input.addEventListener('change', window.bmUpdateCheckoutPricePreview));
        }
        const checkoutForm = modal.querySelector('#bmCheckoutForm');
        if (!checkoutForm.dataset.idempotencyKey) {
            checkoutForm.dataset.idempotencyKey = (window.crypto && crypto.randomUUID)
                ? crypto.randomUUID()
                : 'bm-' + Date.now() + '-' + Math.random().toString(36).slice(2, 12);
        }
        modal.style.display = 'flex';
        window.bmUpdateCheckoutPricePreview();
    };

    window.bmUpdateCheckoutPricePreview = function () {
        const modal = document.getElementById('bmCheckoutModal');
        if (!modal) return;
        const selected = modal.querySelector('input[name="pricing_option"]:checked')?.value || 'visitor_5';
        const catalogTotal = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0), 0);
        const discount = selected === 'visitor_5' ? Math.round(catalogTotal * 0.05 * 100) / 100 : 0;
        const productsTotal = Math.round((catalogTotal - discount) * 100) / 100;
        const shipping = catalogTotal > 0 ? 30 : 0;
        const preview = modal.querySelector('#bmPricingPreview');
        if (preview) preview.innerHTML = selected === 'visitor_5'
            ? '<div>قيمة المنتجات بسعر الكتالوج: <strong>' + catalogTotal.toFixed(2) + ' ر.س</strong></div><div style="color:#176b45;">خصم الزائر 5%: <strong>−' + discount.toFixed(2) + ' ر.س</strong></div><div>قيمة المنتجات بعد الخصم: <strong>' + productsTotal.toFixed(2) + ' ر.س</strong></div><div>الشحن: <strong>' + shipping.toFixed(2) + ' ر.س</strong></div><div style="font-size:16px;font-weight:900;margin-top:5px;">الإجمالي التقديري شامل الضريبة: ' + (productsTotal + shipping).toFixed(2) + ' ر.س</div>'
            : '<div>قيمة المنتجات بسعر الكتالوج: <strong>' + catalogTotal.toFixed(2) + ' ر.س</strong></div><div>الخصم: <strong>0.00 ر.س</strong></div><div>الشحن: <strong>' + shipping.toFixed(2) + ' ر.س</strong></div><div style="font-size:16px;font-weight:900;margin-top:5px;">الإجمالي التقديري شامل الضريبة: ' + (catalogTotal + shipping).toFixed(2) + ' ر.س</div>';
    };

    window.bmSubmitCentralOrder = async function (event) {
        event.preventDefault();
        const form = event.currentTarget;
        const submit = form.querySelector('#bmCheckoutSubmit');
        const errorBox = form.querySelector('#bmCheckoutError');
        if (form.dataset.submitting === 'true') return;
        form.dataset.submitting = 'true';
        const popup = window.open('about:blank', '_blank');
        const values = Object.fromEntries(new FormData(form).entries());
        submit.disabled = true;
        submit.textContent = 'جارٍ حفظ الطلب...';
        errorBox.style.display = 'none';
        try {
            const orderItems = cart.map(item => {
                const product = products.find(p =>
                    String(p.arName || p.name || '') === String(item.name) ||
                    String(p.enName || '') === String(item.name)
                ) || products.find(p => String(p.img || '') === String(item.img || '') && Number(p.price) === Number(item.price));
                if (!product || !Number.isSafeInteger(Number(product.id))) {
                    throw new Error('تعذر مطابقة أحد المنتجات مع الكتالوج. حدّث الصفحة ثم أعد المحاولة.');
                }
                return { product_id: Number(product.id), quantity: Number(item.qty) };
            });
            const idempotencyKey = form.dataset.idempotencyKey;
            const response = await fetch('https://cvdgsdqlwlaoipwbscrz.supabase.co/functions/v1/create-store-order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': 'sb_publishable_r-r-x_NGZ7vASqIQNIlVNA_GUjqV3Dx',
                    'x-idempotency-key': idempotencyKey
                },
                body: JSON.stringify({
                    customer: {
                        name: values.name,
                        phone: values.phone,
                        email: values.email,
                        city: values.city,
                        address: values.address,
                        notes: values.notes
                    },
                    items: orderItems,
                    pricing_option: values.pricing_option,
                    idempotency_key: idempotencyKey
                })
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || !result.success || !result.order) {
                throw new Error(result.error || 'لم يتم تأكيد حفظ الطلب. لم يتم تحويلك إلى واتساب.');
            }
            const order = result.order;
            const isEnglish = currentLang === 'en';
            const money = value => (Number(value) || 0).toFixed(2) + (isEnglish ? ' SAR' : ' ر.س');
            const visitorDiscount = Number(order.discount_amount) || 0;
            // Normalize customer-entered address to prevent city repetition.
            const normalizeAddressParts = (raw, city) => {
                const cityKey = String(city || '').trim().toLocaleLowerCase();
                const seen = new Set();
                return String(raw || '')
                    .split(/[\n\r،,]+/)
                    .map(part => part.trim().replace(/\s+/g, ' '))
                    .filter(Boolean)
                    .filter(part => {
                        const key = part.toLocaleLowerCase();
                        if (!key || key === cityKey || seen.has(key)) return false;
                        seen.add(key);
                        return true;
                    });
            };
            const city = String(values.city || '').trim().replace(/\s+/g, ' ');
            const addressParts = normalizeAddressParts(values.address, city);
            const addressBlockAr = [
                city ? 'المدينة: ' + city : '',
                addressParts.length ? 'العنوان التفصيلي: ' + addressParts.join('، ') : ''
            ].filter(Boolean);
            const addressBlockEn = [
                city ? 'City: ' + city : '',
                addressParts.length ? 'Address: ' + addressParts.join(', ') : ''
            ].filter(Boolean);
            const productLines = result.items.map((item, i) =>
                (i + 1) + '. ' + item.name + ' × ' + item.quantity + ' — ' + money(item.line_total_incl_vat)
            );
            const signatureAr = [
                '',
                '━━━━━━━━━━━━━━━━━━',
                'BizMindMakers',
                'متجر ذكي لتجربة تسوق أفضل.'
            ].join('\n');
            const signatureEn = [
                '',
                '━━━━━━━━━━━━━━━━━━',
                'BizMindMakers',
                'SMARTER CHOICES. BETTER LIVING.'
            ].join('\n');
            const message = isEnglish ? [
                'Hello, I would like to confirm my order from BizMindMakers.',
                '',
                '━━━━━━━━━━━━ ORDER DETAILS ━━━━━━━━━━━━',
                'Order: ' + order.order_number,
                'Name: ' + values.name,
                'Mobile: ' + values.phone,
                ...addressBlockEn,
                '',
                '━━━━━━━━━━━━ ORDER ITEMS ━━━━━━━━━━━━',
                ...productLines,
                '',
                '━━━━━━━━━━━━ INVOICE SUMMARY ━━━━━━━━━━━━',
                'Pricing: ' + (order.pricing_option === 'visitor_5' ? 'Visitor discount (5%)' : 'Official catalog price'),
                ...(visitorDiscount > 0 ? ['Catalog price: ' + money(order.catalog_products_total), 'Visitor discount (5%): −' + money(visitorDiscount)] : []),
                'Products total (incl. 15% VAT): ' + money(order.products_total_incl_vat),
                'Shipping (no VAT): ' + money(order.shipping_fee),
                'TOTAL DUE: ' + money(order.total),
                values.notes ? 'Notes: ' + values.notes : '',
                '',
                'Please confirm the order and send the payment details.'
            ].filter(Boolean).join('\n') + signatureEn : [
                'السلام عليكم ورحمة الله وبركاته،',
                '',
                'أرغب في تأكيد طلبي من متجر BizMindMakers.',
                '',
                '━━━━━━━━━━━━ بيانات الطلب ━━━━━━━━━━━━',
                'رقم الطلب: ' + order.order_number,
                'الاسم: ' + values.name,
                'الجوال: ' + values.phone,
                ...addressBlockAr,
                '',
                '━━━━━━━━━━━━ المنتجات المطلوبة ━━━━━━━━━━━━',
                ...productLines,
                '',
                '━━━━━━━━━━━━ ملخص الفاتورة ━━━━━━━━━━━━',
                'طريقة التسعير: ' + (order.pricing_option === 'visitor_5' ? 'خصم الزوار 5%' : 'سعر الكتالوج الرسمي'),
                ...(visitorDiscount > 0 ? ['سعر الكتالوج: ' + money(order.catalog_products_total), 'خصم الزائر (5%): ' + money(visitorDiscount)] : []),
                'قيمة المنتجات (شاملة ضريبة 15%): ' + money(order.products_total_incl_vat),
                'الشحن (غير خاضع للضريبة): ' + money(order.shipping_fee),
                'الإجمالي المستحق: ' + money(order.total),
                values.notes ? 'ملاحظات: ' + values.notes : '',
                '',
                'يرجى تأكيد الطلب وإرسال تفاصيل الدفع.'
            ].filter(Boolean).join('\n') + signatureAr;
            const waUrl = 'https://wa.me/966546723820?text=' + encodeURIComponent(message);
            if (popup) popup.location.href = waUrl;
            else window.location.href = waUrl;

            const modal = document.getElementById('bmCheckoutModal');
            if (modal) modal.remove();
        } catch (error) {
            if (popup) popup.close();
            errorBox.textContent = error.message || 'حدث خطأ أثناء حفظ الطلب.';
            errorBox.style.display = 'block';
            form.dataset.submitting = 'false';
            submit.disabled = false;
            submit.textContent = 'إعادة المحاولة';
        }
    };

    // إدارة محتوى المنتجات (CMS) في لوحة التحكم
    function renderAdminProductsTable() {
        const tbody = document.getElementById('adminProductsTableBody');
        document.getElementById('adminTotalProducts').textContent = products.length + " منتج";
        let html = '';
        products.forEach(p => {
            html += `
                    <tr class="border-b dark:border-gray-700">
                        <td class="p-3"><img src="${p.img}" class="w-10 h-10 object-contain bg-white rounded border"></td>
                        <td class="p-3 font-bold">${p.arName}</td>
                        <td class="p-3">${Number(p.price).toFixed(2)} ر.س</td>
                        <td class="p-3 font-bold">${Number(p.points) || 0}</td>
                        <td class="p-3">${p.category}</td>
                        <td class="p-3 flex gap-2">
                            <button onclick="editProduct(${p.id})" class="bg-blue-100 text-blue-600 px-2.5 py-1 rounded font-bold text-xs">تعديل</button>
                            <button onclick="deleteProduct(${p.id})" class="bg-red-100 text-red-600 px-2.5 py-1 rounded font-bold text-xs">حذف</button>
                        </td>
                    </tr>
                `;
        });
        tbody.innerHTML = html;
    }

    function openProductModal(id = null) {
        document.getElementById('productModal').classList.remove('hidden');
        if (id != null && id !== '') {
            // استخدام تحويل النصوص لضمان مطابقة ID بدقة بغض النظر عن نوعه
            const p = products.find(x => String(x.id) === String(id));
            if (p) {
                document.getElementById('modalTitle').textContent = "تعديل المنتج";
                document.getElementById('editProductId').value = p.id;
                document.getElementById('modalArName').value = p.arName || p.name || '';
                document.getElementById('modalEnName').value = p.enName || '';
                document.getElementById('modalPrice').value = p.price || 0;
                document.getElementById('modalPoints').value = Number(p.points) || 0;
                document.getElementById('modalCategory').value = p.category || 'care';
                document.getElementById('modalImg').value = p.img || p.image || '815.webp';
            }
        } else {
            document.getElementById('modalTitle').textContent = "إضافة منتج جديد";
            document.getElementById('editProductId').value = "";
            document.getElementById('modalArName').value = "";
            document.getElementById('modalEnName').value = "";
            document.getElementById('modalPrice').value = "";
            document.getElementById('modalPoints').value = "0";
            document.getElementById('modalCategory').value = "care";
            document.getElementById('modalImg').value = "815.webp";
        }
    }

    function closeProductModal() {
        document.getElementById('productModal').classList.add('hidden');
    }

    function saveProductFromModal() {
        const id = document.getElementById('editProductId').value;
        const arName = document.getElementById('modalArName').value;
        const enName = document.getElementById('modalEnName').value;
        const price = parseFloat(document.getElementById('modalPrice').value);
        const points = parseFloat(document.getElementById('modalPoints').value || '0');
        const category = document.getElementById('modalCategory').value;
        const img = document.getElementById('modalImg').value;

        if (!arName || !Number.isFinite(price) || price < 0 || !Number.isFinite(points) || points < 0) {
            alert("يرجى إدخال اسم المنتج وسعر ونقاط صحيحة (لا تقل عن صفر).");
            return;
        }

        if (id !== "") {
            const p = products.find(x => String(x.id) === String(id));
            if (p) {
                p.arName = arName;
                p.name = arName;
                p.enName = enName;
                p.price = price;
                p.points = points;
                p.category = category;
                p.img = img;
                p.image = img;
                showToast("تم تعديل المنتج بنجاح!");
            }
        } else {
            const newId = products.length > 0 ? Math.max(...products.map(p => Number(p.id) || 1)) + 1 : 1;
            products.push({
                id: newId,
                arName,
                name: arName,
                enName,
                price,
                points,
                category,
                img,
                image: img,
                keywords: [arName]
            });
            showToast("تمت إضافة المنتج الجديد بنجاح!");
        }

        localStorage.setItem('store_custom_products_v2_2025', JSON.stringify(products));
        closeProductModal();
        renderAdminProductsTable();
        renderProducts(products);
    }

    function editProduct(id) {
        openProductModal(id);
    }

    function deleteProduct(id) {
        if (confirm("هل أنت متأكد من حذف هذا المنتج؟")) {
            products = products.filter(p => String(p.id) !== String(id));
            favorites = favorites.filter(favoriteId => String(favoriteId) !== String(id));
            localStorage.setItem('forever_favorites', JSON.stringify(favorites));
            updateFavoritesCount();
            if (document.getElementById('favoritesPageContainer')?.classList.contains('active')) renderFavoriteProducts();
            localStorage.setItem('store_custom_products_v2_2025', JSON.stringify(products));
            renderAdminProductsTable();
            renderProducts(products);
            showToast("تم حذف المنتج بنجاح!");
        }
    }


    // نظام تصدير البيانات (CSV و JSON)
    function exportData(type) {
        if (type === 'json') {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(products, null, 2));
            const dlAnchor = document.createElement('a');
            dlAnchor.setAttribute("href", dataStr);
            dlAnchor.setAttribute("download", "forever_products.json");
            document.body.appendChild(dlAnchor);
            dlAnchor.click();
            dlAnchor.remove();
            showToast("تم تصدير ملف JSON بنجاح!");
        } else if (type === 'csv') {
            let csvContent = "data:text/csv;charset=utf-8,ID,Arabic Name,English Name,Price,Category\n";
            products.forEach(p => {
                csvContent += `${p.id},"${p.arName}","${p.enName}",${p.price},${p.category}\n`;
            });
            const encodedUri = encodeURI(csvContent);
            const dlAnchor = document.createElement('a');
            dlAnchor.setAttribute("href", encodedUri);
            dlAnchor.setAttribute("download", "forever_products.csv");
            document.body.appendChild(dlAnchor);
            dlAnchor.click();
            dlAnchor.remove();
            showToast("تم تصدير ملف CSV بنجاح!");
        }
    }

    // إعداد الرسوم البيانية التفاعلية باستخدام Chart.js
    function renderCharts() {
        if (salesChartInstance) salesChartInstance.destroy();
        if (trafficChartInstance) trafficChartInstance.destroy();

        const salesCtx = document.getElementById('salesChart').getContext('2d');
        salesChartInstance = new Chart(salesCtx, {
            type: 'bar',
            data: {
                labels: ['العصائر', 'المكملات', 'العناية', 'التخسيس', 'المجموعات'],
                datasets: [{
                    label: 'المبيعات (ر.س)',
                    data: [4200, 3100, 2500, 2200, 2250],
                    backgroundColor: '#163d2b',
                    borderRadius: 6
                }]
            },
            options: {responsive: true, plugins: {legend: {display: false}}}
        });

        const trafficCtx = document.getElementById('trafficChart').getContext('2d');
        trafficChartInstance = new Chart(trafficCtx, {
            type: 'line',
            data: {
                labels: ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
                datasets: [{
                    label: 'زوار المتجر',
                    data: [120, 190, 150, 220, 280, 310, 450],
                    borderColor: '#d4a017',
                    backgroundColor: 'rgba(212, 160, 23, 0.1)',
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {responsive: true, plugins: {legend: {display: false}}}
        });
    }


    <!-- كود السلايدر الجديد -->

    let currentNewSlideIdx = 0;
    const newSlides = document.querySelectorAll('.new-slide');
    const newDots = document.querySelectorAll('.new-dot');

    function showNewSlide(index) {
        if (!newSlides.length) return;
        newSlides.forEach(slide => slide.classList.remove('active'));
        newDots.forEach(dot => dot.classList.remove('active'));

        currentNewSlideIdx = (index + newSlides.length) % newSlides.length;

        const currentSlide = newSlides[currentNewSlideIdx];
        currentSlide.classList.add('active');
        if (newDots[currentNewSlideIdx]) {
            newDots[currentNewSlideIdx].classList.add('active');
        }

        // يبقى نص الزر ثابتاً، ويتغير رقم المنتج المستهدف مع الشريحة الحالية
        const orderButton = document.getElementById('sliderOrderBtn');
        if (orderButton) {
            orderButton.dataset.productId = currentSlide.dataset.productId || '';
            bmHighlightSliderOrderButton();
        }
    }

    // إبراز الزر باللون الأسود عند انتقال الشريحة أو تفاعل المستخدم
    let sliderOrderInteractionTimer;
    function bmHighlightSliderOrderButton() {
        const orderButton = document.getElementById('sliderOrderBtn');
        if (!orderButton) return;
        orderButton.classList.add('is-interacting');
        clearTimeout(sliderOrderInteractionTimer);
        sliderOrderInteractionTimer = setTimeout(() => {
            orderButton.classList.remove('is-interacting');
        }, 1100);
    }

    const sliderContainer = document.querySelector('.new-slider-container');
    const sliderOrderButton = document.getElementById('sliderOrderBtn');
    if (sliderContainer && sliderOrderButton) {
        sliderContainer.addEventListener('pointerenter', () => {
            sliderOrderButton.classList.add('is-interacting');
            clearTimeout(sliderOrderInteractionTimer);
        });
        sliderContainer.addEventListener('pointerleave', () => {
            sliderOrderButton.classList.remove('is-interacting');
        });
        sliderContainer.addEventListener('touchstart', bmHighlightSliderOrderButton, {passive: true});
        sliderContainer.addEventListener('pointermove', bmHighlightSliderOrderButton, {passive: true});
    }

    function setNewSlide(index) {
        showNewSlide(index);
    }

    // تقليب تلقائي كل 4 ثوانٍ
    setInterval(() => {
        showNewSlide(currentNewSlideIdx + 1);
    }, 4000);
