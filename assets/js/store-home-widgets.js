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
