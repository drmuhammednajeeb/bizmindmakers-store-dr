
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
        {
            "id": 1,
            "img": "634.webp",
            "name": "ابدأ رحلتك مع فوريفر (Start Your Journey Pack)",
            "image": "634.webp",
            "price": 1652,
            "arName": "ابدأ رحلتك مع فوريفر (Start Your Journey Pack)",
            "enName": "Start Your Journey Pack",
            "points": 2,
            "category": "packs",
            "keywords": [
                "باقة",
                "مجموعة",
                "رحلتك",
                "pack",
                "journey"
            ],
            "fixedPrice": true,
            "productCode": 634
        },
        {
            "id": 2,
            "img": "036.webp",
            "name": "فوريفر رويال جيلي (Forever Royal Jelly)",
            "image": "036.webp",
            "price": 168.44,
            "arName": "فوريفر رويال جيلي (Forever Royal Jelly)",
            "enName": "Forever Royal Jelly",
            "points": 0.148,
            "category": "supplements",
            "keywords": [
                "رويال",
                "جيلي",
                "عكبر",
                "مكمل",
                "royal",
                "jelly"
            ],
            "productCode": 36,
            "membershipPrices": {
                "5": 160.02,
                "30": 117.91,
                "38": 104.43,
                "43": 96.01,
                "48": 87.59
            }
        },
        {
            "id": 3,
            "img": "618.webp",
            "price": 163.17,
            "arName": "سيروم المرطب (Hydrating Serum)",
            "enName": "Hydrating Serum",
            "points": 0.144,
            "category": "care",
            "keywords": [
                "سيروم",
                "مرطب",
                "بشرة",
                "serum",
                "hydrating"
            ],
            "productCode": 618,
            "membershipPrices": {
                "5": 155.01,
                "30": 114.22,
                "38": 101.17,
                "43": 93.01,
                "48": 84.85
            }
        },
        {
            "id": 4,
            "productCode": "375",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/375-Vitolize-For-Women",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/vit_lize__for_women_pd_category_256_X_256_1611595566378.jpg",
            "price": 159,
            "arName": "فيتولايز للنساء (Vitolize Women)",
            "enName": "Vitolize Women",
            "points": 0,
            "category": "supplements",
            "keywords": [
                "فيتولايز",
                "نساء",
                "مكمل",
                "vitolize"
            ]
        },
        {
            "id": 5,
            "img": "https://cdn.foreverliving.com/content/products/images/forever_arctic_sea__pd_category_256_X_256_1698782636568.jpg",
            "price": 168.27,
            "arName": "فوريفر أكتيك سي (Forever Arctic Sea)",
            "enName": "Forever Arctic Sea",
            "points": 0.143,
            "category": "supplements",
            "keywords": [
                "أكتيك",
                "أوميغا",
                "سمك",
                "arctic",
                "sea",
                "omega"
            ],
            "productCode": 376,
            "membershipPrices": {
                "5": 159.86,
                "30": 117.79,
                "38": 104.33,
                "43": 95.91,
                "48": 87.5
            }
        },
        {
            "id": 6,
            "img": "https://cdn.foreverliving.com/content/products/images/forever_fiber__pd_category_256_X_256_1611596538261.jpg",
            "price": 152.81,
            "arName": "فوريفر فايبر (Forever Fiber)",
            "enName": "Forever Fiber",
            "points": 0.13,
            "category": "weight",
            "keywords": [
                "فايبر",
                "ألياف",
                "تخسيس",
                "fiber",
                "weight"
            ],
            "productCode": 464,
            "membershipPrices": {
                "5": 145.17,
                "30": 106.97,
                "38": 94.74,
                "43": 87.1,
                "48": 79.46
            }
        },
        {
            "id": 7,
            "img": "651.webp",
            "price": 153.13,
            "arName": "كريم المرطب العميق (Deep Moisturizing Cream)",
            "enName": "Deep Moisturizing Cream",
            "points": 0.133,
            "category": "care",
            "keywords": [
                "كريم",
                "مرطب",
                "عميق",
                "cream",
                "moisturizing"
            ],
            "productCode": 651,
            "membershipPrices": {
                "5": 153.13,
                "30": 153.13,
                "38": 153.13,
                "43": 153.13,
                "48": 153.13
            }
        },
        {
            "id": 8,
            "img": "https://cdn.foreverliving.com/content/products/images/forever_garcinia_plus__pd_main_512_X_512_1611596473456.jpg",
            "price": 168.28,
            "arName": "فوريفر غارسينيا بلس (Forever Garcinia Plus)",
            "enName": "Forever Garcinia Plus",
            "points": 0.148,
            "category": "weight",
            "keywords": [
                "غارسينيا",
                "تخسيس",
                "حرق",
                "garcinia"
            ],
            "productCode": 71,
            "membershipPrices": {
                "5": 159.87,
                "30": 117.8,
                "38": 104.33,
                "43": 95.92,
                "48": 87.51
            }
        },
        {
            "id": 9,
            "img": "664.webp",
            "price": 144.27,
            "arName": "ألو بيو-سللوز ماسك (Aloe Bio-cellulose Mask)",
            "enName": "Aloe Bio-cellulose Mask",
            "points": 0.127,
            "category": "care",
            "keywords": [
                "ماسك",
                "قناع",
                "بشرة",
                "mask",
                "cellulose"
            ],
            "productCode": 664,
            "membershipPrices": {
                "5": 144.27,
                "30": 144.27,
                "38": 144.27,
                "43": 144.27,
                "48": 144.27
            }
        },
        {
            "id": 10,
            "img": "https://cdn.foreverliving.com/content/products/images/ALOE_MSM_GEL_pd_category_256_X_256_1607847868172.png",
            "price": 123.28,
            "arName": "ألو إم إس إم جل (Aloe MSM Gel)",
            "enName": "Aloe MSM Gel",
            "points": 0.109,
            "category": "care",
            "keywords": [
                "إم إس إم",
                "مفاصل",
                "جل",
                "msm",
                "gel"
            ],
            "productCode": 205,
            "membershipPrices": {
                "5": 117.12,
                "30": 86.3,
                "38": 76.43,
                "43": 70.27,
                "48": 64.11
            }
        },
        {
            "id": 11,
            "img": "642.webp",
            "price": 126.1,
            "arName": "زيت الشعر المغذي (Nourishing Hair Oil)",
            "enName": "Nourishing Hair Oil",
            "points": 0.111,
            "category": "care",
            "keywords": [
                "زيت",
                "شعر",
                "مغذي",
                "oil",
                "hair"
            ],
            "productCode": 642,
            "membershipPrices": {
                "5": 119.8,
                "30": 88.27,
                "38": 78.18,
                "43": 71.88,
                "48": 65.57
            }
        },
        {
            "id": 12,
            "img": "640.webp",
            "price": 102.35,
            "arName": "شامبو ألو جوجوبا (Aloe Jojoba Shampoo)",
            "enName": "Aloe Jojoba Shampoo",
            "points": 0.09,
            "category": "care",
            "keywords": [
                "شامبو",
                "جوجوبا",
                "شعر",
                "shampoo",
                "jojoba"
            ],
            "productCode": 640,
            "membershipPrices": {
                "5": 97.23,
                "30": 71.65,
                "38": 63.46,
                "43": 58.34,
                "48": 53.22
            }
        },
        {
            "id": 13,
            "productCode": "439",
            "productCodeSource": "https://foreverliving.com/shop/are/en-us/products/439-FOREVER-DAILY",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_daily__pd_category_256_X_256_1611596663001.jpg",
            "price": 93,
            "arName": "فوريفر دايلي (Forever Daily)",
            "enName": "Forever Daily",
            "points": 0.090,
            "category": "supplements",
            "keywords": [
                "دايلي",
                "فيتامينات",
                "daily",
                "vitamins"
            ]
        },
        {
            "id": 14,
            "img": "https://cdn.foreverliving.com/content/products/images/aloe_vera_gelly__tube__pd_category_256_X_256_1786709177238.png",
            "price": 76.46,
            "arName": "ألو فيرا جيلي (Aloe Vera Gelly)",
            "enName": "Aloe Vera Gelly",
            "points": 0.067,
            "category": "care",
            "keywords": [
                "جيلي",
                "صبار",
                "ألوفيرا",
                "gelly",
                "aloe"
            ],
            "productCode": 61,
            "membershipPrices": {
                "5": 72.64,
                "30": 53.52,
                "38": 47.41,
                "43": 43.58,
                "48": 39.76
            }
        },
        {
            "id": 15,
            "img": "064.jpg",
            "price": 76.46,
            "arName": "ألو هيت لوشن (Aloe Heat Lotion)",
            "enName": "Aloe Heat Lotion",
            "points": 0.067,
            "category": "care",
            "keywords": [
                "هيت",
                "لوشن",
                "مساج",
                "heat",
                "lotion"
            ],
            "productCode": 64,
            "membershipPrices": {
                "5": 72.64,
                "30": 53.52,
                "38": 47.41,
                "43": 43.58,
                "48": 39.76
            }
        },
        {
            "id": 16,
            "img": "051.webp",
            "price": 101.19,
            "arName": "ألو بروبوليس كريم (Aloe Propolis Creme)",
            "enName": "Aloe Propolis Creme",
            "points": 0.089,
            "category": "care",
            "keywords": [
                "بروبوليس",
                "عكبر",
                "كريم",
                "propolis",
                "creme"
            ],
            "productCode": 51,
            "membershipPrices": {
                "5": 96.13,
                "30": 70.83,
                "38": 62.74,
                "43": 57.68,
                "48": 52.62
            }
        },
        {
            "id": 17,
            "img": "https://cdn.foreverliving.com/content/products/images/forever_bright__toothgel_pd_category_256_X_256_1682957414744.jpg",
            "price": 39.2,
            "arName": "فوريفر برايت جل الأسنان (Forever Bright Toothgel)",
            "enName": "Forever Bright Toothgel",
            "points": 0.035,
            "category": "personal-care",
            "keywords": [
                "أسنان",
                "برايت",
                "معجون",
                "toothgel",
                "bright"
            ],
            "productCode": 28,
            "membershipPrices": {
                "5": 37.24,
                "30": 27.44,
                "38": 24.3,
                "43": 22.34,
                "48": 20.38
            }
        },
        {
            "id": 18,
            "img": "https://cdn.foreverliving.com/content/products/images/forever_aloe_lips__pd_category_256_X_256_1689274779742.jpg",
            "price": 18.42,
            "arName": "ألو لبس مع جوجوبا (Aloe Lips with Jojoba)",
            "enName": "Aloe Lips with Jojoba",
            "points": 0.016,
            "category": "personal-care",
            "keywords": [
                "لبس",
                "شفاه",
                "مرطب",
                "lips",
                "jojoba"
            ],
            "productCode": 22,
            "membershipPrices": {
                "5": 17.5,
                "30": 12.89,
                "38": 11.42,
                "43": 10.5,
                "48": 9.58
            }
        },
        {
            "id": 19,
            "img": "https://cdn.foreverliving.com/content/products/images/forever_garlic-thyme__pd_category_256_X_256_1611596255282.jpg",
            "price": 92.62,
            "arName": "فوريفر جارليك-ثايم (Forever Garlic-Thyme)",
            "enName": "Forever Garlic-Thyme",
            "points": 0.081,
            "category": "supplements",
            "keywords": [
                "ثوم",
                "زعتر",
                "جارليك",
                "garlic",
                "thyme"
            ],
            "productCode": 65,
            "membershipPrices": {
                "5": 87.99,
                "30": 64.83,
                "38": 57.42,
                "43": 52.79,
                "48": 48.16
            }
        },
        {
            "id": 20,
            "img": "https://cdn.foreverliving.com/content/products/images/forever_therm__pd_category_256_X_256_1698074353163.png",
            "price": 146.36,
            "arName": "فوريفر ثيرم (Forever Therm)",
            "enName": "Forever Therm",
            "points": 0.129,
            "category": "weight",
            "keywords": [
                "ثيرم",
                "حرق",
                "طاقة",
                "therm",
                "energy"
            ],
            "productCode": 463,
            "membershipPrices": {
                "5": 139.04,
                "30": 102.45,
                "38": 90.74,
                "43": 83.43,
                "48": 76.11
            }
        },
        {
            "id": 21,
            "img": "612.webp",
            "price": 77.29,
            "arName": "ألو أكتيفيتور (Aloe Activator)",
            "enName": "Aloe Activator",
            "points": 0.066,
            "category": "care",
            "keywords": [
                "أكتيفيتور",
                "منشط",
                "activator"
            ],
            "productCode": 612,
            "membershipPrices": {
                "5": 73.43,
                "30": 54.1,
                "38": 47.92,
                "43": 44.06,
                "48": 40.19
            }
        },
        {
            "id": 22,
            "img": "238.webp",
            "price": 80.1,
            "arName": "فوريفر ألو سكراب (Forever Aloe Scrub)",
            "enName": "Forever Aloe Scrub",
            "points": 0.07,
            "category": "care",
            "keywords": [
                "سكراب",
                "مقشر",
                "scrub"
            ],
            "productCode": 238,
            "membershipPrices": {
                "5": 76.1,
                "30": 56.07,
                "38": 49.66,
                "43": 45.66,
                "48": 41.65
            }
        },
        {
            "id": 23,
            "img": "040.webp",
            "price": 101.19,
            "arName": "ألو فيرست (Aloe First)",
            "enName": "Aloe First",
            "points": 0.089,
            "category": "care",
            "keywords": [
                "فيرست",
                "بخاخ",
                "first"
            ],
            "productCode": 40,
            "membershipPrices": {
                "5": 96.13,
                "30": 70.83,
                "38": 62.74,
                "43": 57.68,
                "48": 52.62
            }
        },
        {
            "id": 24,
            "img": "063.webp",
            "price": 76.46,
            "arName": "ألو موسترايزينغ لوشن (Aloe Moisturizing Lotion)",
            "enName": "Aloe Moisturizing Lotion",
            "points": 0.067,
            "category": "care",
            "keywords": [
                "لوشن",
                "مرطب",
                "moisturizing"
            ],
            "productCode": 63,
            "membershipPrices": {
                "5": 72.64,
                "30": 53.52,
                "38": 47.41,
                "43": 43.58,
                "48": 39.76
            }
        },
        {
            "id": 25,
            "img": "https://cdn.foreverliving.com/content/products/images/aloe_ever-shield__pd_category_256_X_256_1698782781896.jpg",
            "price": 39,
            "arName": "ألو إيفر شيلد (Aloe Ever-Shield Deodorant)",
            "enName": "Aloe Ever-Shield Deodorant",
            "points": 0.032,
            "category": "personal-care",
            "keywords": [
                "مزيل",
                "عرق",
                "إيفرشيلد",
                "deodorant",
                "shield"
            ],
            "productCode": 67,
            "membershipPrices": {
                "5": 37.05,
                "30": 27.3,
                "38": 24.18,
                "43": 22.23,
                "48": 20.28
            }
        },
        {
            "id": 26,
            "img": "https://cdn.foreverliving.com/content/products/images/aloe_avocado_face___body_soap_pd_category_256_X_256_1724968771489.png",
            "price": 38.64,
            "arName": "ألو أفوكادو فايس آند بودي صوب (Aloe Avocado Face & Body Soap)",
            "enName": "Aloe Avocado Face & Body Soap",
            "points": 0.034,
            "category": "personal-care",
            "keywords": [
                "صابون",
                "أفوكادو",
                "soap",
                "avocado"
            ],
            "productCode": 284,
            "membershipPrices": {
                "5": 36.71,
                "30": 27.05,
                "38": 23.96,
                "43": 22.02,
                "48": 20.09
            }
        },
        {
            "id": 27,
            "img": "643.webp",
            "price": 152.23,
            "arName": "فوريفر ألُوفا (Forever Alofa)",
            "enName": "Forever Alofa",
            "points": 0.134,
            "category": "care",
            "keywords": [
                "ألُوفا",
                "عطر",
                "parfum",
                "alofa"
            ],
            "productCode": 643,
            "membershipPrices": {
                "5": 144.62,
                "30": 106.56,
                "38": 94.38,
                "43": 86.77,
                "48": 79.16
            }
        },
        {
            "id": 28,
            "img": "644.webp",
            "price": 152.23,
            "arName": "فوريفر مالوسي (Forever Malosi)",
            "enName": "Forever Malosi",
            "points": 0.134,
            "category": "care",
            "keywords": [
                "مالوسي",
                "عطر",
                "parfum",
                "malosi"
            ],
            "productCode": 644,
            "membershipPrices": {
                "5": 144.62,
                "30": 106.56,
                "38": 94.38,
                "43": 86.77,
                "48": 79.16
            }
        },
        {
            "id": 29,
            "img": "646.webp",
            "price": 121.81,
            "arName": "ألو بودي واش (Aloe Body Wash)",
            "enName": "Aloe Body Wash",
            "points": 0.107,
            "category": "care",
            "keywords": [
                "بودي",
                "واش",
                "استحمام",
                "body",
                "wash"
            ],
            "productCode": 646,
            "membershipPrices": {
                "5": 115.72,
                "30": 85.27,
                "38": 75.52,
                "43": 69.43,
                "48": 63.34
            }
        },
        {
            "id": 30,
            "img": "647.webp",
            "price": 121.81,
            "arName": "ألو بودي لوشن (Aloe Body Lotion)",
            "enName": "Aloe Body Lotion",
            "points": 0.107,
            "category": "care",
            "keywords": [
                "بودي",
                "لوشن",
                "مرطب",
                "body",
                "lotion"
            ],
            "productCode": 647,
            "membershipPrices": {
                "5": 115.72,
                "30": 85.27,
                "38": 75.52,
                "43": 69.43,
                "48": 63.34
            }
        },
        {
            "id": 31,
            "img": "https://cdn.foreverliving.com/content/products/images/forever_aloe_vera_gel__pd_category_256_X_256_1730754836654.jpg",
            "price": 129.21,
            "arName": "فوريفر ألو فيرا جل (Forever Aloe Vera Gel)",
            "enName": "Forever Aloe Vera Gel",
            "points": 0.113,
            "category": "drinks",
            "keywords": [
                "عصير",
                "صبار",
                "ألوفيرا",
                "جل",
                "aloe",
                "vera",
                "gel",
                "drink"
            ],
            "productCode": 15,
            "membershipPrices": {
                "5": 122.75,
                "30": 90.45,
                "38": 80.11,
                "43": 73.65,
                "48": 67.19
            }
        },
        {
            "id": 32,
            "productCode": "034",
            "productCodeSource": "https://foreverliving.com/shop/sau/en-us/products/034-ALOE-BERRY-NECTAR",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_aloe_berry_nectar__pd_category_256_X_256_1724256695085.jpg",
            "price": 133,
            "arName": "ألو بيري نيكتار (Aloe Berry Nectar)",
            "enName": "Aloe Berry Nectar",
            "points": 0,
            "category": "drinks",
            "keywords": [
                "ألو",
                "بيري",
                "نيكتار",
                "عصير",
                "berry",
                "nectar"
            ]
        },
        {
            "id": 33,
            "productCode": "877",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/877-FOREVER-ALOE-PEACHES-PET",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_aloe_peaches__pet__pd_category_256_X_256_1722888616079.jpg",
            "price": 133,
            "arName": "ألو بيتشز (Aloe Peaches)",
            "enName": "Aloe Peaches",
            "points": 0.113,
            "category": "drinks",
            "keywords": [
                "ألو",
                "بيتشز",
                "خوخ",
                "عصير",
                "peaches"
            ]
        },
        {
            "id": 34,
            "productCode": "896",
            "productCodeSource": "https://foreverliving.com/shop/are/en-us/products/896-FOREVER-FREEDOM",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_freedom___pd_category_256_X_256_1769623667369.jpg",
            "price": 168,
            "arName": "فوريفر فريدوم (Forever Freedom)",
            "enName": "Forever Freedom",
            "points": 0.162,
            "category": "drinks",
            "keywords": [
                "فريدوم",
                "مفاصل",
                "ألوفيرا",
                "freedom"
            ]
        },
        {
            "id": 35,
            "productCode": "504",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/504-Forever-ARGI",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_argi___pd_main_512_X_512_1697839336499.png",
            "price": 387,
            "arName": "أرجي بلس (ARGI+)",
            "enName": "ARGI+",
            "points": 0.341,
            "category": "supplements",
            "keywords": [
                "أرجي",
                "بلس",
                "أرجينين",
                "argi",
                "arginine"
            ]
        },
        {
            "id": 36,
            "productCode": "610",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/610-Forever-Active-Pro-B",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_active_pro-b__pd_category_256_X_256_1611596588043.jpg",
            "price": 153,
            "arName": "فوريفر أكتيف برو-بي (Forever Active Pro-B)",
            "enName": "Forever Active Pro-B",
            "points": 0.157,
            "category": "supplements",
            "keywords": [
                "بروبيوتيك",
                "أكتيف",
                "probiotic",
                "active",
                "pro-b"
            ]
        },
        {
            "id": 37,
            "productCode": "206",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/206-Forever-Calcium",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_calcium__pd_category_256_X_256_1699909892861.png",
            "price": 104,
            "arName": "فوريفر كالسيوم (Forever Calcium)",
            "enName": "Forever Calcium",
            "points": 0.109,
            "category": "supplements",
            "keywords": [
                "كالسيوم",
                "عظام",
                "calcium"
            ]
        },
        {
            "id": 38,
            "productCode": "215",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/215-Forever-Multi-Maca",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_multi-maca__pd_category_256_X_256_1611595808376.jpg",
            "price": 129,
            "arName": "فوريفر مالتي ماكا (Forever Multi-Maca)",
            "enName": "Forever Multi-Maca",
            "points": 0.118,
            "category": "supplements",
            "keywords": [
                "ماكا",
                "طاقة",
                "multi",
                "maca"
            ]
        },
        {
            "id": 39,
            "productCode": "354",
            "productCodeSource": "https://foreverliving.com/shop/are/en-us/products/354-KIDS",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_kids__pd_category_256_X_256_1668030591609.png",
            "price": 47,
            "arName": "فوريفر كيدز (Forever Kids)",
            "enName": "Forever Kids",
            "points": 0.068,
            "category": "supplements",
            "keywords": [
                "أطفال",
                "فيتامينات",
                "kids"
            ]
        },
        {
            "id": 40,
            "productCode": "068",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/068-Forever-Fields-Of-Greens",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_fields_of_greens__pd_category_256_X_256_1611596372969.png",
            "price": 59,
            "arName": "فوريفر فيلدز أوف غرينز (Forever Fields of Greens)",
            "enName": "Forever Fields of Greens",
            "points": 0.054,
            "category": "supplements",
            "keywords": [
                "أعشاب",
                "غرينز",
                "greens",
                "fields"
            ]
        },
        {
            "id": 41,
            "productCode": "048",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/048-Forever-Absorbent-C",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_absorbent-c__pd_category_256_X_256_1611596732223.jpg",
            "price": 88,
            "arName": "فوريفر أبزوربنت سي (Absorbent-C)",
            "enName": "Absorbent-C",
            "points": 0.079,
            "category": "supplements",
            "keywords": [
                "فيتامين",
                "سي",
                "vitamin",
                "c",
                "absorbent"
            ]
        },
        {
            "id": 42,
            "productCode": "037",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/037-Forever-Nature-Min",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_nature-min__pd_category_256_X_256_1611595654282.jpg",
            "price": 88,
            "arName": "فوريفر نيتشر-مين (Forever Nature-Min)",
            "enName": "Forever Nature-Min",
            "points": 0.081,
            "category": "supplements",
            "keywords": [
                "معادن",
                "نيتشر",
                "مين",
                "minerals",
                "nature-min"
            ]
        },
        {
            "id": 43,
            "productCode": "836",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/836-FOREVER-ALOE-MANGO-PET",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_aloe_mango__pd_category_256_X_256_1724258010565.jpg",
            "price": 133,
            "arName": "ألو مانجو (Aloe Mango)",
            "enName": "Aloe Mango",
            "points": 0,
            "category": "drinks",
            "keywords": [
                "ألو",
                "مانجو",
                "عصير",
                "aloe",
                "mango"
            ]
        },
        {
            "id": 44,
            "productCode": "613",
            "productCodeSource": "https://foreverliving.com/shop/are/en-us/products/613-FOREVER-MARINE-COLLAGEN",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_marine_collagen__pd_main_512_X_512_1715790922795.png",
            "price": 386,
            "arName": "كولاجين فوريفر البحري (Forever Marine Collagen)",
            "enName": "Forever Marine Collagen",
            "points": 0.327,
            "category": "supplements",
            "keywords": [
                "كولاجين",
                "بشرة",
                "بحري",
                "collagen",
                "marine"
            ]
        },
        {
            "id": 45,
            "productCode": "551",
            "productCodeSource": "https://foreverliving.com/shop/usa/en-us/products/551-FOREVER-MOVE",
            "productCodeVerifiedAt": "2026-12-31",
            "img": "https://cdn.foreverliving.com/content/products/images/forever_move__pd_category_256_X_256_1611596074370.jpg",
            "price": 236,
            "arName": "فوريفر موف (Forever Move)",
            "enName": "Forever Move",
            "points": 0.290,
            "category": "supplements",
            "keywords": [
                "موف",
                "مفاصل",
                "حركة",
                "move",
                "joints"
            ]
        },
        {
            "id": 46,
            "img": "https://cdn.foreverliving.com/content/products/images/vit_lize__for_men_pd_category_256_X_256_1611595617630.jpg",
            "price": 159.49,
            "arName": "فيتولايز للرجال (Vitolize for Men)",
            "enName": "Vitolize for Men",
            "points": 0.136,
            "category": "supplements",
            "keywords": [
                "فيتولايز",
                "رجال",
                "مكمل",
                "vitolize",
                "men"
            ],
            "productCode": 374,
            "membershipPrices": {
                "5": 151.52,
                "30": 111.64,
                "38": 98.88,
                "43": 90.91,
                "48": 82.93
            }
        },
        {
            "id": 47,
            "img": "https://cdn.foreverliving.com/content/products/images/logic_by_forever__aloe_gel_cleanser__pd_main_512_X_512_1745955749763.jpg",
            "name": "لوجيك من فوريفر - غسول جل الألوة (Logic by Forever Aloe Gel Cleanser)",
            "image": "https://cdn.foreverliving.com/content/products/images/logic_by_forever__aloe_gel_cleanser__pd_main_512_X_512_1745955749763.jpg",
            "price": 117.27,
            "arName": "لوجيك من فوريفر - غسول جل الألوة",
            "enName": "Logic by Forever™ Aloe Gel Cleanser",
            "points": 0.100,
            "category": "care",
            "keywords": [
                "لوجيك",
                "غسول",
                "جل الألوة",
                "تنظيف البشرة",
                "logic",
                "aloe gel cleanser"
            ],
            "description": "نظّف بشرتك برغوة لطيفة خالية من الكبريتات تحتوي على أكثر من 96% من المكونات الطبيعية، بما في ذلك تمر الصحراء والجوجوبا. الحجم: 88 مل.",
            "productCode": 667,
            "membershipPrices": {
                "5": 111.41,
                "30": 82.09,
                "38": 72.91,
                "43": 66.04,
                "48": 61.18
            }
        },
        {
            "id": 48,
            "img": "https://cdn.foreverliving.com/content/products/images/logic_soothing_gel_moisturizer___pd_main_512_X_512_1745915176525.png",
            "name": "لوجيك من فوريفر - جل مرطب مهدئ (Logic by Forever Soothing Gel Moisturizer)",
            "image": "https://cdn.foreverliving.com/content/products/images/logic_soothing_gel_moisturizer___pd_main_512_X_512_1745915176525.png",
            "price": 124.06,
            "arName": "لوجيك من فوريفر - جل مرطب مهدئ",
            "enName": "Logic by Forever™ Soothing Gel Moisturizer",
            "points": 0.106,
            "category": "care",
            "keywords": [
                "لوجيك",
                "جل مرطب",
                "مرطب مهدئ",
                "ترطيب البشرة",
                "logic",
                "soothing gel moisturizer"
            ],
            "description": "رطّب بشرتك بأكثر من 94% من المكونات الطبيعية، بما في ذلك مستخلص بذور الباوباب ومستخلص فاكهة الرمان. الحجم: 59 مل.",
            "productCode": 669,
            "membershipPrices": {
                "5": 117.86,
                "30": 86.84,
                "38": 76.92,
                "43": 70.71,
                "48": 64.51
            }
        },
        {
            "id": 49,
            "img": "https://cdn.foreverliving.com/content/products/images/LOGIC_BALANCING_ALOE_ESSENCE_pd_main_512_X_512_1770363049867.jpg",
            "name": "لوجيك من فوريفر - جوهر الألوة المتوازن (Logic by Forever Balancing Aloe Essence)",
            "image": "https://cdn.foreverliving.com/content/products/images/LOGIC_BALANCING_ALOE_ESSENCE_pd_main_512_X_512_1770363049867.jpg",
            "price": 112.64,
            "arName": "لوجيك من فوريفر - جوهر الألوة المتوازن",
            "enName": "Logic by Forever™ Balancing Aloe Essence",
            "points": 0.096,
            "category": "care",
            "keywords": [
                "لوجيك",
                "جوهر الألوة",
                "توازن البشرة",
                "ترطيب",
                "logic",
                "balancing aloe essence"
            ],
            "description": "وازن ورطّب بشرتك بأكثر من 98% من المكونات الطبيعية، بما في ذلك هيالورونات الصوديوم والخيار. الحجم: 73 مل.",
            "productCode": 668,
            "membershipPrices": {
                "5": 107.01,
                "30": 78.85,
                "38": 69.84,
                "43": 64.2,
                "48": 58.57
            }
        },
        {
            "id": 50,
            "img": "https://cdn.foreverliving.com/content/products/images/ALOE_LIQUID_SOAP_pd_main_512_X_512_1658908257699.jpg",
            "name": "صابون ألو السائل (Aloe Liquid Soap)",
            "image": "https://cdn.foreverliving.com/content/products/images/ALOE_LIQUID_SOAP_pd_main_512_X_512_1658908257699.jpg",
            "price": 100.15,
            "arName": "صابون ألو السائل",
            "enName": "Aloe Liquid Soap",
            "points": 0.088,
            "category": "care",
            "keywords": [
                "صابون",
                "صابون سائل",
                "ألو",
                "ألوفيرا",
                "aloe liquid soap"
            ],
            "description": "تعمل المنظفات المستخلصة بشكل طبيعي على غسل الأوساخ والشوائب من الجسم بالكامل وتغذي البشرة بالألوفيرا النقية ومزيج من زيوت الجوجوبا والأرغان للاستمتاع بإحساس منعش ومتجدد.",
            "productCode": 633,
            "membershipPrices": {
                "5": 95.14,
                "30": 70.11,
                "38": 62.09,
                "43": 57.09,
                "48": 52.08
            }
        },
        {
            "id": 51,
            "img": "https://foreverliving.gr/media/CACHE/images/product/photo/5c/5cdd/5cdd7128/5cdd712807144ca6/3acc9e6ea5357ecf8f1270db60013211.jpg",
            "name": "بلسم ألو جوجوبا (Aloe-Jojoba Conditioner)",
            "image": "https://foreverliving.gr/media/CACHE/images/product/photo/5c/5cdd/5cdd7128/5cdd712807144ca6/3acc9e6ea5357ecf8f1270db60013211.jpg",
            "price": 110.2,
            "arName": "بلسم ألو جوجوبا",
            "enName": "Aloe-Jojoba Conditioner",
            "points": 0.097,
            "category": "care",
            "keywords": [
                "بلسم",
                "ألو جوجوبا",
                "العناية بالشعر",
                "aloe jojoba conditioner"
            ],
            "description": "حافظي على نعومة شعرك ولمعانه وسهولة تصفيفه باستخدام تركيبة البلسم الخفيفة والمتوازنة والمعززة بفيتامين ب5 وزيت الجوجوبا لتقوية الشعر.",
            "productCode": 641,
            "membershipPrices": {
                "5": 104.69,
                "30": 77.14,
                "38": 68.32,
                "43": 62.81,
                "48": 57.3
            }
        },
        {
            "id": 52,
            "img": "https://cdn.foreverliving.com/content/products/images/FOREVER_BEE_HONEY_pd_main_512_X_512_1610449874717.png",
            "name": "عسل نحل فوريفر (Forever Bee Honey)",
            "image": "https://cdn.foreverliving.com/content/products/images/FOREVER_BEE_HONEY_pd_main_512_X_512_1610449874717.png",
            "price": 86.35,
            "arName": "عسل نحل فوريفر",
            "enName": "Forever Bee Honey",
            "points": 0.075,
            "category": "supplements",
            "keywords": [
                "عسل",
                "عسل فوريفر",
                "عسل نحل",
                "bee honey",
                "forever bee honey"
            ],
            "description": "استمتع بحلاوة وطعم ونكهة عسل النحل الطبيعي 100% المقطوف في الجبال.",
            "productCode": 207,
            "membershipPrices": {
                "5": 82.03,
                "30": 60.45,
                "38": 53.54,
                "43": 49.22,
                "48": 44.9
            }
        },
        {
            "id": 53,
            "img": "https://cdn.foreverliving.com/content/products/images/replenishing_skin_oil_pd_main_512_X_512_1721379923674.jpg",
            "name": "زيت تجديد الجلد (Replenishing Skin Oil)",
            "image": "https://cdn.foreverliving.com/content/products/images/replenishing_skin_oil_pd_main_512_X_512_1721379923674.jpg",
            "price": 137.47,
            "arName": "زيت تجديد الجلد",
            "enName": "Replenishing Skin Oil",
            "points": 0.121,
            "category": "care",
            "keywords": [
                "زيت",
                "زيت تجديد الجلد",
                "ريتينول",
                "العناية بالبشرة",
                "replenishing skin oil"
            ],
            "description": "احصلي على بشرة أكثر نعومة وترطيباً مع هذا السائل الخفيف الخالي من السيليكون والذي يحتوي على الريتينول ومزيج من فيتامين هـ والألوفيرا وزيت بذور لسان الثور.",
            "productCode": 653,
            "membershipPrices": {
                "5": 130.6,
                "30": 96.23,
                "38": 85.23,
                "43": 78.36,
                "48": 71.48
            }
        },
        {
            "id": 54,
            "img": "",
            "name": "برينجراج زيت للعناية بالشعر (Forever Bhringraj Hair Oil)",
            "image": "",
            "price": 56.80,
            "arName": "برينجراج زيت للعناية بالشعر",
            "enName": "Forever Bhringraj Hair Oil",
            "points": 0.05,
            "category": "care",
            "keywords": [
                "برينجراج",
                "زيت برينجراج",
                "زيت الشعر",
                "عناية بالشعر",
                "bhringraj",
                "hair oil"
            ],
            "productCode": 82,
            "membershipPrices": {
                "5": 53.96,
                "30": 39.76,
                "38": 35.22,
                "43": 32.38,
                "48": 29.54
            }
        },
        {
            "id": 55,
            "productCode": 673,
            "img": "https://cdn.foreverliving.com/content/products/images/logic_by_forever__aloe_gel_cleanser__pd_main_512_X_512_1745955749763.jpg",
            "image": "https://cdn.foreverliving.com/content/products/images/logic_by_forever__aloe_gel_cleanser__pd_main_512_X_512_1745955749763.jpg",
            "name": "نظام العناية بالبشرة لوجيك من فوريفر (Logic by Forever™ Skin Care System)",
            "arName": "نظام العناية بالبشرة لوجيك من فوريفر",
            "enName": "Logic by Forever™ Skin Care System",
            "price": 336.98,
            "points": 0.275,
            "category": "care",
            "keywords": [
                "لوجيك",
                "مجموعة لوجيك",
                "نظام العناية بالبشرة",
                "العناية بالبشرة",
                "logic",
                "logic skin care system",
                "skin care system"
            ],
            "description": "مجموعة لوجيك من فوريفر المكوّنة من ثلاثة منتجات: غسول جل الألوة، جل مرطب مهدئ، وجوهر الألوة المتوازن.",
            "galleryImages": [
                {
                    "src": "https://cdn.foreverliving.com/content/products/images/logic_by_forever__aloe_gel_cleanser__pd_main_512_X_512_1745955749763.jpg",
                    "ar": "غسول جل الألوة",
                    "en": "Aloe Gel Cleanser"
                },
                {
                    "src": "https://cdn.foreverliving.com/content/products/images/logic_soothing_gel_moisturizer___pd_main_512_X_512_1745915176525.png",
                    "ar": "جل مرطب مهدئ",
                    "en": "Soothing Gel Moisturizer"
                },
                {
                    "src": "https://cdn.foreverliving.com/content/products/images/LOGIC_BALANCING_ALOE_ESSENCE_pd_main_512_X_512_1770363049867.jpg",
                    "ar": "جوهر الألوة المتوازن",
                    "en": "Balancing Aloe Essence"
                }
            ]
        },
    ];

    // Snapshot the bundled catalogue before restoring a customer's saved catalogue.
    const bundledCatalogProducts = products.map(product => ({ ...product }));

    // القائمة الرسمية المعتمدة للمتجر: عند نشر إصدار كتالوج جديد تُستبدل
    // أي نسخة محلية قديمة مرة واحدة، ثم تستمر تعديلات لوحة الإدارة بالحفظ بشكل طبيعي.
    const PRODUCT_CATALOG_VERSION = '2027-01-01-v10';
    try {
        const savedProducts = JSON.parse(localStorage.getItem('store_custom_products_v2_2025') || 'null');
        if (Array.isArray(savedProducts) && savedProducts.length) {
            // Reconcile SKU #082 with the bundled canonical record while preserving other saved products.
            products = savedProducts.filter(item => Number(item?.productCode) !== 82);
            const canonicalBhringraj = bundledCatalogProducts.find(item => Number(item.productCode) === 82);
            if (canonicalBhringraj) {
                const canonicalId = Number(canonicalBhringraj.id);
                const idIsAvailable = Number.isSafeInteger(canonicalId) && canonicalId > 0 &&
                    !products.some(item => Number(item.id) === canonicalId);
                const nextId = idIsAvailable ? canonicalId :
                    products.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
                products.push({ ...canonicalBhringraj, id: nextId });
            }
        } else {
            products = bundledCatalogProducts;
        }

        // Reconcile verified CC for SKU #653 into previously saved browser catalogues.
        // Preserve all other saved product fields and admin edits.
        const canonicalSkinOil = bundledCatalogProducts.find(item => Number(item?.productCode) === 653);
        if (canonicalSkinOil) {
            const verifiedSkinOilPoints = Number(canonicalSkinOil.points);
            if (Number.isFinite(verifiedSkinOilPoints) && verifiedSkinOilPoints > 0) {
                products = products.map(item => Number(item?.productCode) === 653
                    ? { ...item, points: verifiedSkinOilPoints }
                    : item);
            }
        }

        // Reconcile verified UAE CC for SKUs #551L (catalogue code 551) and #610.
        // Preserve all other saved product fields and admin edits.
        for (const [productCode, verifiedPoints] of [[551, 0.290], [610, 0.157]]) {
            const canonicalProduct = bundledCatalogProducts.find(item => Number(item?.productCode) === productCode);
            if (canonicalProduct && Number(canonicalProduct.points) === verifiedPoints) {
                products = products.map(item => Number(item?.productCode) === productCode
                    ? { ...item, points: verifiedPoints }
                    : item);
            }
        }

        // Reconcile verified UAE CC for SKU #896 (Forever Freedom).
        // Preserve all other saved product fields and admin edits.
        const canonicalFreedom = bundledCatalogProducts.find(item => Number(item?.productCode) === 896);
        if (canonicalFreedom && Number(canonicalFreedom.points) === 0.162) {
            products = products.map(item => Number(item?.productCode) === 896
                ? { ...item, points: 0.162 }
                : item);
        }

        // Reconcile verified UAE CC for SKU #206 (Forever Calcium).
        // Preserve all other saved product fields and admin edits.
        const canonicalCalcium = bundledCatalogProducts.find(item => Number(item?.productCode) === 206);
        if (canonicalCalcium && Number(canonicalCalcium.points) === 0.109) {
            products = products.map(item => Number(item?.productCode) === 206
                ? { ...item, points: 0.109 }
                : item);
        }

        // Reconcile six confirmed product CC values into saved browser catalogues.
        // Preserve all other saved product fields and admin edits.
        for (const [productCode, verifiedPoints] of [[667, 0.100], [669, 0.106], [668, 0.096], [633, 0.088], [641, 0.097], [207, 0.075]]) {
            const canonicalProduct = bundledCatalogProducts.find(item => Number(item?.productCode) === productCode);
            if (canonicalProduct && Number(canonicalProduct.points) === verifiedPoints) {
                products = products.map(item => Number(item?.productCode) === productCode
                    ? { ...item, points: verifiedPoints }
                    : item);
            }
        }

        // Reconcile UAE price-list CC for exact SKU matches into saved browser catalogues.
        // Preserve all other saved product fields and admin edits.
        for (const [productCode, verifiedPoints] of [[439, 0.090], [877, 0.113], [354, 0.068], [37, 0.081], [613, 0.327], [68, 0.054], [215, 0.118], [48, 0.079], [504, 0.341]]) {
            const canonicalProduct = bundledCatalogProducts.find(item => Number(item?.productCode) === productCode);
            if (canonicalProduct && Number(canonicalProduct.points) === verifiedPoints) {
                products = products.map(item => Number(item?.productCode) === productCode
                    ? { ...item, points: verifiedPoints }
                    : item);
            }
        }

        // Reconcile the new Logic Skin Care System (SKU #673) into previously saved browser catalogues.
        // This is essential because returning visitors restore their saved product list instead of the bundled array.
        const canonicalLogicSystem = bundledCatalogProducts.find(item => Number(item?.productCode) === 673);
        if (canonicalLogicSystem) {
            const existingLogicIndex = products.findIndex(item => Number(item?.productCode) === 673);
            if (existingLogicIndex >= 0) {
                products[existingLogicIndex] = {
                    ...products[existingLogicIndex],
                    ...canonicalLogicSystem,
                    id: products[existingLogicIndex].id
                };
            } else {
                const preferredId = Number(canonicalLogicSystem.id);
                const idAvailable = Number.isSafeInteger(preferredId) && preferredId > 0 &&
                    !products.some(item => Number(item?.id) === preferredId);
                const nextId = idAvailable ? preferredId :
                    products.reduce((max, item) => Math.max(max, Number(item?.id) || 0), 0) + 1;
                products.push({ ...canonicalLogicSystem, id: nextId });
            }
        }

        localStorage.setItem('store_custom_products_v2_2025', JSON.stringify(products));
        localStorage.setItem('store_product_catalog_version', PRODUCT_CATALOG_VERSION);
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

