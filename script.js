// Основной скрипт сайта SkyCelling - Продвинутая версия с полной интеграцией бэкенда
document.addEventListener('DOMContentLoaded', function() {
    
    // ===== КОНФИГУРАЦИЯ API =====
    const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:3000'
        : ''; // Для продакшена используем относительные пути
    
    console.log('SkyCelling Pro: Продвинутая версия загружена');
    console.log('API Base URL:', API_BASE || 'Текущий домен');
    
    // ===== ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ =====
    let galleryPage = 1;
    const galleryLimit = 12;
    let currentGalleryFilter = 'all';
    
    // ===== МОБИЛЬНОЕ МЕНЮ =====
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav');
    const phone = document.querySelector('.phone');
    
    burger.addEventListener('click', function() {
        burger.classList.toggle('active');
        nav.classList.toggle('active');
        phone.classList.toggle('active');
        
        // Блокировка скролла
        document.body.style.overflow = nav.classList.contains('active') ? 'hidden' : 'auto';
    });
    
    // Закрытие меню при клике вне
    document.addEventListener('click', function(event) {
        const isBurgerClicked = burger.contains(event.target);
        const isNavClicked = nav.contains(event.target);
        const isPhoneClicked = phone.contains(event.target);
        const isMenuActive = nav.classList.contains('active');
        
        if (isMenuActive && !isBurgerClicked && !isNavClicked && !isPhoneClicked) {
            burger.classList.remove('active');
            nav.classList.remove('active');
            phone.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });
    
    // Закрытие меню при клике на ссылку
    document.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', () => {
            burger.classList.remove('active');
            nav.classList.remove('active');
            phone.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    });
    
    // ===== ИЗМЕНЕНИЕ ХЕДЕРА ПРИ СКРОЛЛЕ =====
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
    
    // ===== МОДАЛЬНОЕ ОКНО =====
    const modal = document.getElementById('orderModal');
    const openFormButtons = document.querySelectorAll('.open-form');
    const closeModal = document.querySelector('.modal__close');
    const formTypeInput = document.getElementById('formType');
    
    openFormButtons.forEach(button => {
        button.addEventListener('click', function() {
            const type = this.getAttribute('data-type');
            formTypeInput.value = type;
            
            // Изменение заголовка модального окна
            const modalTitle = document.querySelector('.modal__title');
            const modalSubtitle = document.querySelector('.modal__subtitle');
            const modalIcon = document.querySelector('.modal__icon i');
            
            if (type === 'measurement') {
                modalTitle.textContent = 'Бесплатный замер';
                modalSubtitle.textContent = 'Мы перезвоним в течение 15 минут для уточнения деталей';
                if (modalIcon) modalIcon.className = 'fas fa-ruler-combined';
            } else if (type === 'calculation') {
                modalTitle.textContent = 'Заказ с расчётом';
                modalSubtitle.textContent = 'Получите точный расчёт стоимости под ключ';
                if (modalIcon) modalIcon.className = 'fas fa-calculator';
            } else {
                modalTitle.textContent = 'Обратный звонок';
                modalSubtitle.textContent = 'Мы свяжемся с вами в удобное время';
                if (modalIcon) modalIcon.className = 'fas fa-phone-alt';
            }
            
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        });
    });
    
    closeModal.addEventListener('click', function() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });
    
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
    
    // ===== ПРОДВИНУТЫЙ КАЛЬКУЛЯТОР =====
    function initCalculator() {
        const areaInput = document.getElementById('area');
        const areaSlider = document.getElementById('areaSlider');
        const lightsInput = document.getElementById('lights');
        const chandeliersInput = document.getElementById('chandeliers');
        const materialOptions = document.querySelectorAll('.material-option');
        const totalPriceElement = document.getElementById('totalPrice');
        
        const prices = {
            'matt': 1000,
            'glossy': 1150,
            'satin': 1300,
            'design': 2000
        };
        
        let currentMaterial = 'matt';
        const lightPrice = 600;
        const chandelierPrice = 1000;
        
        // Связка слайдера и инпута для площади
        if (areaInput && areaSlider) {
            areaInput.addEventListener('input', function() {
                areaSlider.value = this.value;
                calculateTotal();
                updateDetails();
            });
            
            areaSlider.addEventListener('input', function() {
                areaInput.value = this.value;
                calculateTotal();
                updateDetails();
            });
        }
        
        // Выбор материала
        materialOptions.forEach(option => {
            option.addEventListener('click', function() {
                materialOptions.forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
                
                currentMaterial = this.getAttribute('data-material');
                calculateTotal();
                updateDetails();
            });
        });
        
        // Счётчики для светильников и люстр
        document.querySelectorAll('.counter-btn').forEach(button => {
            button.addEventListener('click', function() {
                const target = this.getAttribute('data-target');
                const input = document.getElementById(target);
                const isPlus = this.classList.contains('plus');
                
                let value = parseInt(input.value) || 0;
                value = isPlus ? value + 1 : Math.max(0, value - 1);
                input.value = value;
                
                calculateTotal();
                updateDetails();
            });
        });
        
        // Прямое изменение инпутов
        if (lightsInput) {
            lightsInput.addEventListener('input', function() {
                calculateTotal();
                updateDetails();
            });
        }
        
        if (chandeliersInput) {
            chandeliersInput.addEventListener('input', function() {
                calculateTotal();
                updateDetails();
            });
        }
        
        // Расчет стоимости
        function calculateTotal() {
            const area = parseFloat(areaInput.value) || 15;
            const lights = parseInt(lightsInput.value) || 0;
            const chandeliers = parseInt(chandeliersInput.value) || 0;
            
            const materialPrice = prices[currentMaterial];
            let total = area * materialPrice;
            total += lights * lightPrice;
            total += chandeliers * chandelierPrice;
            
            // Округление до сотен
            total = Math.round(total / 100) * 100;
            
            if (totalPriceElement) {
                totalPriceElement.textContent = total.toLocaleString('ru-RU') + ' ₽';
            }
            
            // Логируем расчет
            logCalculation(area, currentMaterial, lights, chandeliers, total);
        }
        
        // Обновление деталей
        function updateDetails() {
            const area = parseFloat(areaInput.value) || 15;
            const lights = parseInt(lightsInput.value) || 0;
            const chandeliers = parseInt(chandeliersInput.value) || 0;
            
            const materialNames = {
                'matt': 'Матовый',
                'glossy': 'Глянцевый',
                'satin': 'Сатиновый',
                'design': 'Дизайнерский'
            };
            
            const materialDetail = document.getElementById('materialDetail');
            const areaDetail = document.getElementById('areaDetail');
            const lightsDetail = document.getElementById('lightsDetail');
            const chandeliersDetail = document.getElementById('chandeliersDetail');
            
            if (materialDetail) materialDetail.textContent = materialNames[currentMaterial];
            if (areaDetail) areaDetail.textContent = area + ' м²';
            if (lightsDetail) lightsDetail.textContent = lights + ' шт';
            if (chandeliersDetail) chandeliersDetail.textContent = chandeliers + ' шт';
        }
        
        // Логирование расчета
        async function logCalculation(area, material, lights, chandeliers, totalPrice) {
            try {
                await fetch(`${API_BASE}/api/calculator/log`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        area,
                        material,
                        lights,
                        chandeliers,
                        totalPrice
                    })
                });
            } catch (error) {
                console.error('Ошибка логирования расчета:', error);
            }
        }
        
        // Инициализация
        calculateTotal();
        updateDetails();
    }
    
    // Запускаем калькулятор, если он есть на странице
    if (document.getElementById('calculator')) {
        initCalculator();
    }
    
    // ===== ГАЛЕРЕЯ С БЭКЕНДА =====
    async function loadGallery(filter = 'all', append = false) {
        try {
            const galleryGrid = document.querySelector('.gallery__grid');
            if (!galleryGrid) return;
            
            if (!append) {
                galleryGrid.innerHTML = '';
                galleryPage = 1;
            }
            
            console.log(`Загружаю галерею с фильтром: ${filter}`);
            const response = await fetch(`${API_BASE}/api/gallery?category=${filter}&limit=${galleryLimit}&offset=${(galleryPage - 1) * galleryLimit}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('Данные с сервера:', result);
            
            let galleryItems = [];
            
            if (result.success) {
                if (result.data && Array.isArray(result.data.items)) {
                    galleryItems = result.data.items;
                } else if (Array.isArray(result.items)) {
                    galleryItems = result.items;
                }
            }
            
            if (galleryItems.length > 0) {
                console.log(`Загружено ${galleryItems.length} элементов галереи`);
                renderGallery(galleryItems, append);
                galleryPage++;
            } else if (!append) {
                console.warn('Нет данных галереи с сервера');
                showNoGalleryItems(filter);
            }
        } catch (error) {
            console.error('Ошибка загрузки галереи:', error);
            if (!append) {
                showGalleryError();
            }
        }
    }
    
    function renderGallery(items, append = false) {
        const galleryGrid = document.querySelector('.gallery__grid');
        if (!galleryGrid) return;
        
        if (!append) {
            galleryGrid.innerHTML = '';
        }
        
        if (!Array.isArray(items)) {
            console.error('items не является массивом:', items);
            return;
        }
        
        if (items.length === 0 && !append) {
            showNoGalleryItems(currentGalleryFilter);
            return;
        }
        
        items.forEach((item, index) => {
            if (!item) return;
            
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item fade-in';
            galleryItem.style.animationDelay = `${index * 0.1}s`;
            
            // Проверяем наличие category
            let categoryStr = '';
            if (item.category) {
                if (Array.isArray(item.category)) {
                    categoryStr = item.category.join(' ');
                } else if (typeof item.category === 'string') {
                    categoryStr = item.category;
                }
            }
            galleryItem.setAttribute('data-category', categoryStr);
            
            // Проверяем и исправляем путь к изображению
            let imgSrc = item.img || item.image_url || '';
            
            // Если путь начинается с /uploads, добавляем базовый URL
            if (imgSrc.startsWith('/uploads/')) {
                imgSrc = `${API_BASE}${imgSrc}`;
            }
            
            const title = item.title || 'Пример работы';
            
            galleryItem.innerHTML = `
                <img src="${imgSrc}" alt="${title}" loading="lazy" 
                    onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2YxZjVmOSIvPjx0ZXh0IHg9IjIwMCIgeT0iMTUwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5NDk0OTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiPk5vIGltYWdlPC90ZXh0Pjwvc3ZnPg=='">
                <div class="gallery-item__overlay">
                    <h4>${title}</h4>
                    <p>${categoryStr}</p>
                </div>
            `;
            
            galleryGrid.appendChild(galleryItem);
        });
        
        // Наблюдатель для анимаций
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, observerOptions);
        
        document.querySelectorAll('.gallery-item.fade-in').forEach(el => observer.observe(el));
    }
    
    function showNoGalleryItems(filter) {
        const galleryGrid = document.querySelector('.gallery__grid');
        if (!galleryGrid) return;
        
        galleryGrid.innerHTML = `
            <div class="no-items" style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                <div style="font-size: 3rem; margin-bottom: 20px;">🖼️</div>
                <h3 style="margin-bottom: 20px;">Пока нет работ в категории "${filter}"</h3>
                <p>Скоро мы добавим новые работы. Попробуйте выбрать другую категорию.</p>
            </div>
        `;
    }
    
    function showGalleryError() {
        const galleryGrid = document.querySelector('.gallery__grid');
        if (!galleryGrid) return;
        
        galleryGrid.innerHTML = `
            <div class="error-message" style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                <div style="font-size: 3rem; margin-bottom: 20px; color: var(--color-error);">❌</div>
                <h3 style="margin-bottom: 20px;">Ошибка загрузки галереи</h3>
                <p>Пожалуйста, попробуйте позже или обновите страницу.</p>
                <button class="btn btn--outline" onclick="location.reload()" style="margin-top: 20px;">
                    <i class="fas fa-redo"></i> Обновить страницу
                </button>
            </div>
        `;
    }
    
    // Фильтрация галереи
    document.querySelectorAll('.filter-btn').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            currentGalleryFilter = this.getAttribute('data-filter');
            loadGallery(currentGalleryFilter);
        });
    });
    
    // Кнопка "Показать ещё"
    const loadMoreBtn = document.getElementById('loadMoreGallery');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function() {
            loadGallery(currentGalleryFilter, true);
        });
    }
    
    // Загружаем галерею при загрузке страницы
    if (document.getElementById('gallery')) {
        loadGallery();
    }
    
    // ===== ОТЗЫВЫ С БЭКЕНДА =====
    async function loadReviews() {
        try {
            const response = await fetch(`${API_BASE}/api/reviews?limit=6`);
            const result = await response.json();
            
            let reviews = [];
            
            if (result.success && result.data && result.data.reviews) {
                reviews = result.data.reviews;
            } else if (result.reviews) {
                reviews = result.reviews;
            }
            
            if (reviews.length > 0) {
                renderReviews(reviews);
            } else {
                renderLocalReviews();
            }
        } catch (error) {
            console.error('Ошибка загрузки отзывов:', error);
            renderLocalReviews();
        }
    }
    
    function renderReviews(reviews) {
        const reviewsContainer = document.querySelector('.reviews__container');
        if (!reviewsContainer) return;
        
        reviewsContainer.innerHTML = '';
        
        reviews.forEach((review, index) => {
            const reviewCard = document.createElement('div');
            reviewCard.className = 'review-card fade-in';
            reviewCard.style.animationDelay = `${index * 0.1}s`;
            
            const date = review.date 
                ? new Date(review.date).toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                })
                : 'Недавно';
            
            const stars = '★'.repeat(review.rating || 5);
            
            reviewCard.innerHTML = `
                <div class="review-header">
                    <div class="review-author">${review.author || review.author_name || 'Клиент'}</div>
                    <div class="review-date">${date}</div>
                </div>
                <div class="stars">${stars}</div>
                <p>${review.text || 'Отличная работа!'}</p>
            `;
            
            reviewsContainer.appendChild(reviewCard);
        });
        
        // Наблюдатель для анимаций
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, observerOptions);
        
        document.querySelectorAll('.review-card.fade-in').forEach(el => observer.observe(el));
    }
    
    function renderLocalReviews() {
        const localReviews = [
            {
                author: 'Анна К.',
                date: new Date().toISOString(),
                rating: 5,
                text: 'Отличная работа! Установили потолок за 1 день, очень аккуратно. Мастера профессиональные, всё чисто убрали после работы. Рекомендую!'
            },
            {
                author: 'Дмитрий С.',
                date: new Date().toISOString(),
                rating: 5,
                text: 'Сделали глянцевый потолок на кухне 15м² с 6 светильниками. Выглядит шикарно, как зеркало! Цена соответствовала смете, без доплат. Спасибо!'
            },
            {
                author: 'Мария В.',
                date: new Date().toISOString(),
                rating: 5,
                text: 'Заказывала натяжной потолок в детскую. Беспокоилась о безопасности материалов - предоставили сертификаты. Быстро, чисто, ребёнок доволен!'
            }
        ];
        
        renderReviews(localReviews);
    }
    
    // Загружаем отзывы при загрузке страницы
    if (document.getElementById('reviews')) {
        loadReviews();
    }
    
    // ===== ФОРМА ОТЗЫВОВ =====
    const reviewForm = document.getElementById('reviewForm');
    if (reviewForm) {
        // Обработка изменения рейтинга
        const ratingInputs = document.querySelectorAll('input[name="rating"]');
        const ratingText = document.getElementById('ratingText');
        
        if (ratingInputs.length > 0 && ratingText) {
            ratingInputs.forEach(input => {
                input.addEventListener('change', function() {
                    const value = parseInt(this.value);
                    const texts = {
                        5: 'Отлично (5/5)',
                        4: 'Хорошо (4/5)',
                        3: 'Нормально (3/5)',
                        2: 'Плохо (2/5)',
                        1: 'Ужасно (1/5)'
                    };
                    ratingText.textContent = texts[value] || 'Оцените нас';
                });
            });
        }
        
        // Счетчик символов
        const reviewText = document.getElementById('reviewText');
        const charCount = document.getElementById('charCount');
        
        if (reviewText && charCount) {
            reviewText.addEventListener('input', function() {
                const length = this.value.length;
                charCount.textContent = length;
                
                if (length < 10) {
                    charCount.style.color = 'var(--color-error)';
                } else if (length > 900) {
                    charCount.style.color = 'orange';
                } else {
                    charCount.style.color = 'var(--color-accent)';
                }
            });
            
            // Инициализируем счетчик
            charCount.textContent = reviewText.value.length;
        }
        
        // Маска для телефона в отзывах
        const reviewPhoneInput = document.getElementById('reviewPhone');
        if (reviewPhoneInput) {
            reviewPhoneInput.addEventListener('input', function(e) {
                let value = this.value.replace(/\D/g, '');
                
                if (value.length === 0) value = '';
                else if (value.length <= 1) value = '+7 (' + value;
                else if (value.length <= 4) value = '+7 (' + value.substring(1, 4);
                else if (value.length <= 7) value = '+7 (' + value.substring(1, 4) + ') ' + value.substring(4, 7);
                else if (value.length <= 9) value = '+7 (' + value.substring(1, 4) + ') ' + value.substring(4, 7) + '-' + value.substring(7, 9);
                else value = '+7 (' + value.substring(1, 4) + ') ' + value.substring(4, 7) + '-' + value.substring(7, 9) + '-' + value.substring(9, 11);
                
                this.value = value;
            });
        }
        
        // Отправка формы отзыва
        reviewForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';
            submitBtn.disabled = true;
            
            // Маска для телефона
            let phone = data.phone || '';
            if (phone) {
                phone = phone.replace(/\D/g, '');
                if (phone.startsWith('8')) {
                    phone = '7' + phone.substring(1);
                }
            }
            
            try {
                const response = await fetch(`${API_BASE}/api/reviews`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        author_name: data.name.trim(),
                        text: data.text.trim(),
                        rating: parseInt(data.rating) || 5,
                        phone: phone || null
                    })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    if (result.vk_url) {
                        showSuccessPopup(
                            'Спасибо за ваш отзыв!<br><br>' +
                            '✅ Отзыв опубликован в нашей группе ВКонтакте.<br>' +
                            '<a href="' + result.vk_url + '" target="_blank" style="color: var(--color-primary); text-decoration: underline;">Посмотреть отзыв</a>'
                        );
                    } else {
                        showSuccessPopup(
                            'Спасибо за ваш отзыв!<br><br>' +
                            '📝 Отзыв отправлен на модерацию.<br>' +
                            'Он появится на сайте и в группе ВКонтакте после проверки.'
                        );
                    }
                    
                    this.reset();
                    
                    // Сбрасываем рейтинг на 5 звёзд
                    document.getElementById('star5').checked = true;
                    if (ratingText) ratingText.textContent = 'Отлично (5/5)';
                    if (charCount) charCount.textContent = '0';
                    
                    // Обновляем список отзывов через 3 секунды
                    setTimeout(() => {
                        loadReviews();
                    }, 3000);
                    
                } else {
                    showErrorPopup(result.error || 'Не удалось отправить отзыв');
                }
            } catch (error) {
                console.error('Ошибка отправки отзыва:', error);
                showErrorPopup('Ошибка сети. Пожалуйста, попробуйте позже или напишите отзыв напрямую в нашей группе ВКонтакте.');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // ===== ФОРМА ЗАЯВКИ =====
    const orderForm = document.getElementById('orderForm');
    
    if (orderForm) {
        // Маска для телефона
        const phoneInput = document.getElementById('phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', function(e) {
                let value = this.value.replace(/\D/g, '');
                
                if (value.length === 0) value = '';
                else if (value.length <= 1) value = '+7 (' + value;
                else if (value.length <= 4) value = '+7 (' + value.substring(1, 4);
                else if (value.length <= 7) value = '+7 (' + value.substring(1, 4) + ') ' + value.substring(4, 7);
                else if (value.length <= 9) value = '+7 (' + value.substring(1, 4) + ') ' + value.substring(4, 7) + '-' + value.substring(7, 9);
                else value = '+7 (' + value.substring(1, 4) + ') ' + value.substring(4, 7) + '-' + value.substring(7, 9) + '-' + value.substring(9, 11);
                
                this.value = value;
            });
        }
        
        // Отправка формы
        orderForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';
            submitBtn.disabled = true;
            
            try {
                const response = await fetch(`${API_BASE}/api/orders`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        name: data.name.trim(),
                        phone: data.phone.trim(),
                        form_type: data.form_type || 'callback',
                        address: data.address ? data.address.trim() : null,
                        comment: data.comment ? data.comment.trim() : null
                    })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    showSuccessPopup(
                        'Заявка отправлена!<br><br>' +
                        '✅ Мы свяжемся с вами в течение 15 минут.<br>' +
                        '📞 Ожидайте звонка на указанный номер.'
                    );
                    
                    this.reset();
                    modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                    
                } else {
                    showErrorPopup(result.error || 'Ошибка при отправке заявки');
                }
            } catch (error) {
                console.error('Ошибка отправки формы:', error);
                showErrorPopup('Ошибка сети. Пожалуйста, позвоните нам: ' + document.querySelector('.phone').textContent);
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
    
    // ===== SWIPER ДЛЯ ГЕРОЯ =====
    async function initHeroSwiper() {
        try {
            const response = await fetch(`${API_BASE}/api/hero-slides`);
            const result = await response.json();
            
            const wrapper = document.getElementById('heroSwiperWrapper');
            if (!wrapper) return;
            
            wrapper.innerHTML = '';
            
            let slides = [];
            
            if (result.success && result.data && result.data.items) {
                slides = result.data.items;
            }
            
            if (slides.length > 0) {
                slides.forEach(slide => {
                    const slideDiv = document.createElement('div');
                    slideDiv.className = 'swiper-slide';
                    
                    let imgSrc = slide.img || slide.image_url || '';
                    if (imgSrc.startsWith('/uploads/')) {
                        imgSrc = `${API_BASE}${imgSrc}`;
                    }
                    
                    const slideBadge = slide.category || 'Наши работы';
                    const slideTitle = slide.title || 'Профессиональная установка натяжных потолков';
                    
                    slideDiv.innerHTML = `
                        <div class="slide-content">
                            <div class="slide-badge">${slideBadge}</div>
                            <div class="slide-title">${slideTitle}</div>
                        </div>
                        <img src="${imgSrc}" alt="${slideTitle}" style="width:100%;height:100%;object-fit:cover;">
                    `;
                    wrapper.appendChild(slideDiv);
                });
            } else {
                // Статические слайды, если нет данных
                const staticSlides = [
                    {
                        badge: 'Глянцевый',
                        title: 'Идеально ровная поверхность'
                    },
                    {
                        badge: 'Матовый',
                        title: 'Классика без бликов'
                    },
                    {
                        badge: 'Сатиновый',
                        title: 'Мягкий благородный блеск'
                    }
                ];
                
                staticSlides.forEach((slide, index) => {
                    const slideDiv = document.createElement('div');
                    slideDiv.className = 'swiper-slide';
                    slideDiv.innerHTML = `
                        <div class="slide-content">
                            <div class="slide-badge">${slide.badge}</div>
                            <div class="slide-title">${slide.title}</div>
                        </div>
                    `;
                    wrapper.appendChild(slideDiv);
                });
            }
            
            // Инициализация Swiper
            if (typeof Swiper !== 'undefined') {
                window.heroSwiper = new Swiper('.hero-swiper', {
                    loop: true,
                    autoplay: {
                        delay: 5000,
                        disableOnInteraction: false,
                    },
                    speed: 800,
                    effect: 'fade',
                    fadeEffect: {
                        crossFade: true
                    },
                    navigation: {
                        nextEl: '.swiper-button-next',
                        prevEl: '.swiper-button-prev',
                    },
                    pagination: {
                        el: '.swiper-pagination',
                        clickable: true,
                        dynamicBullets: true,
                    },
                });
            }
        } catch (error) {
            console.error('Ошибка загрузки hero-слайдов:', error);
            // Создаем статические слайды при ошибке
            const wrapper = document.getElementById('heroSwiperWrapper');
            if (wrapper) {
                wrapper.innerHTML = `
                    <div class="swiper-slide">
                        <div class="slide-content">
                            <div class="slide-badge">SkyCelling Pro</div>
                            <div class="slide-title">Профессиональные натяжные потолки</div>
                        </div>
                    </div>
                    <div class="swiper-slide">
                        <div class="slide-content">
                            <div class="slide-badge">Установка за 1 день</div>
                            <div class="slide-title">Быстро, качественно, с гарантией</div>
                        </div>
                    </div>
                `;
                
                if (typeof Swiper !== 'undefined') {
                    window.heroSwiper = new Swiper('.hero-swiper', {
                        loop: true,
                        autoplay: {
                            delay: 5000,
                            disableOnInteraction: false,
                        },
                        speed: 800,
                        effect: 'fade',
                        fadeEffect: {
                            crossFade: true
                        },
                        navigation: {
                            nextEl: '.swiper-button-next',
                            prevEl: '.swiper-button-prev',
                        },
                        pagination: {
                            el: '.swiper-pagination',
                            clickable: true,
                        },
                    });
                }
            }
        }
    }
    
    // Загружаем hero-слайды
    if (document.getElementById('hero')) {
        initHeroSwiper();
    }
    
    // ===== ФИЛЬТРЫ ЦЕН =====
    function initPriceFilters() {
        const filterButtons = document.querySelectorAll('.price-filter-btn');
        const priceTables = document.querySelectorAll('.price-table');
        const tableRows = document.querySelectorAll('.price-table tbody tr');
        
        if (filterButtons.length === 0) return;
        
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                const filter = this.getAttribute('data-filter');
                
                priceTables.forEach(table => {
                    const tableCategory = table.getAttribute('data-category');
                    if (filter === 'all' || tableCategory.includes(filter)) {
                        table.style.display = 'block';
                        table.classList.add('fade-in');
                        setTimeout(() => table.classList.add('visible'), 10);
                    } else {
                        table.style.display = 'none';
                    }
                });
                
                tableRows.forEach(row => {
                    const rowCategory = row.getAttribute('data-category');
                    if (filter === 'all' || !rowCategory || rowCategory.includes(filter)) {
                        row.style.opacity = '1';
                        row.style.display = '';
                    } else {
                        row.style.opacity = '0.4';
                        row.style.display = 'none';
                    }
                });
            });
        });
    }
    
    initPriceFilters();
    
    // ===== ТЕМА ОФОРМЛЕНИЯ =====
    const themeToggle = document.querySelector('.theme-toggle');
    const html = document.documentElement;
    
    function setTheme(theme) {
        if (theme === 'dark') {
            html.classList.add('dark-mode');
            localStorage.setItem('theme', 'dark');
            updateThemeIcons('dark');
        } else {
            html.classList.remove('dark-mode');
            localStorage.setItem('theme', 'light');
            updateThemeIcons('light');
        }
    }
    
    function updateThemeIcons(theme) {
        const sunIcon = document.querySelector('.theme-icon.sun');
        const moonIcon = document.querySelector('.theme-icon.moon');
        
        if (sunIcon && moonIcon) {
            if (theme === 'dark') {
                sunIcon.style.display = 'none';
                moonIcon.style.display = 'block';
            } else {
                sunIcon.style.display = 'block';
                moonIcon.style.display = 'none';
            }
        }
    }
    
    // Проверка сохраненной темы
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        setTheme('dark');
    } else {
        setTheme('light');
    }
    
    // Переключение темы
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            if (html.classList.contains('dark-mode')) {
                setTheme('light');
            } else {
                setTheme('dark');
            }
        });
    }
    
    // ===== СВОРАЧИВАНИЕ ТАБЛИЦ ЦЕН =====
    function initPriceTables() {
        const priceTableHeaders = document.querySelectorAll('.price-table__header');
        
        priceTableHeaders.forEach(header => {
            const toggle = header.querySelector('.price-table__toggle');
            if (toggle) {
                header.addEventListener('click', function() {
                    const table = this.closest('.price-table');
                    const content = table.querySelector('.table-responsive');
                    const icon = toggle.querySelector('i');
                    
                    if (content.style.display === 'none') {
                        content.style.display = 'block';
                        icon.className = 'fas fa-chevron-down';
                    } else {
                        content.style.display = 'none';
                        icon.className = 'fas fa-chevron-up';
                    }
                });
            }
        });
    }
    
    // Инициализируем сворачивание таблиц
    initPriceTables();










    // ===== АНИМАЦИИ ПРИ ПРОКРУТКЕ =====
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
    
    // ===== ГЛАДКАЯ ПРОКРУТКА =====
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            if (href === '#' || href === '#!') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                
                // Закрытие мобильного меню
                if (nav.classList.contains('active')) {
                    burger.classList.remove('active');
                    nav.classList.remove('active');
                    phone.classList.remove('active');
                    document.body.style.overflow = 'auto';
                }
                
                window.scrollTo({
                    top: target.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // ===== ВСПЛЫВАЮЩИЕ ОКНА =====
    function showSuccessPopup(message) {
        const popup = document.createElement('div');
        popup.className = 'success-popup';
        popup.innerHTML = `
            <div class="success-popup-content">
                <div class="success-icon">✅</div>
                <h3>Успешно!</h3>
                <p>${message}</p>
                <button class="btn btn--primary close-popup">OK</button>
            </div>
        `;
        
        document.body.appendChild(popup);
        document.body.style.overflow = 'hidden';
        
        setTimeout(() => popup.classList.add('show'), 10);
        
        popup.querySelector('.close-popup').addEventListener('click', function() {
            popup.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(popup);
                document.body.style.overflow = 'auto';
            }, 300);
        });
    }
    
    function showErrorPopup(message) {
        const popup = document.createElement('div');
        popup.className = 'error-popup';
        popup.innerHTML = `
            <div class="error-popup-content">
                <div class="error-icon">❌</div>
                <h3>Ошибка</h3>
                <p>${message}</p>
                <button class="btn btn--primary close-popup">Понятно</button>
            </div>
        `;
        
        document.body.appendChild(popup);
        document.body.style.overflow = 'hidden';
        
        setTimeout(() => popup.classList.add('show'), 10);
        
        popup.querySelector('.close-popup').addEventListener('click', function() {
            popup.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(popup);
                document.body.style.overflow = 'auto';
            }, 300);
        });
    }
    
    // ===== COOKIE УВЕДОМЛЕНИЕ =====
    function checkCookies() {
        if (!localStorage.getItem('cookiesAccepted')) {
            const cookieNotice = document.createElement('div');
            cookieNotice.className = 'cookie-notice';
            cookieNotice.innerHTML = `
                <div class="cookie-content">
                    <p>🍪 Мы используем cookies для улучшения работы сайта. Продолжая использовать сайт, вы соглашаетесь с этим.</p>
                    <button class="btn btn--primary accept-cookies">Принять</button>
                </div>
            `;
            
            document.body.appendChild(cookieNotice);
            
            setTimeout(() => {
                cookieNotice.classList.add('show');
            }, 1000);
            
            cookieNotice.querySelector('.accept-cookies').addEventListener('click', function() {
                localStorage.setItem('cookiesAccepted', 'true');
                cookieNotice.classList.remove('show');
                setTimeout(() => {
                    document.body.removeChild(cookieNotice);
                }, 300);
            });
        }
    }
    
    setTimeout(checkCookies, 2000);
    
    // ===== ИНИЦИАЛИЗАЦИЯ КАРТЫ =====
    function initMap() {
        const mapElement = document.getElementById('map');
        if (!mapElement) return;
        
        mapElement.innerHTML = `
            <div class="map-placeholder">
                <div class="map-icon">
                    <i class="fas fa-map-marked-alt"></i>
                </div>
                <h3>Карта проезда</h3>
                <p>Москва, ул. Примерная, д. 1</p>
                <a href="https://yandex.ru/maps/?text=Москва, ул. Примерная, д. 1" target="_blank" class="btn btn--outline">
                    <i class="fas fa-directions"></i> Построить маршрут
                </a>
            </div>
        `;
    }
    
    initMap();
    
    console.log('✅ SkyCelling Pro: Все компоненты успешно загружены');
});