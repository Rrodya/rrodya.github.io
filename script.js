// Хранение успехов в localStorage
const STORAGE_KEY = 'imGreatSuccesses';

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Загрузка существующих успехов
    loadSuccesses();
    
    // Настройка формы
    setupForm();
    
    // Настройка выбора эмодзи
    setupEmojiSelector();
}

// Настройка формы
function setupForm() {
    const form = document.getElementById('successForm');
    form.addEventListener('submit', handleFormSubmit);
}

// Обработка отправки формы
function handleFormSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('successTitle').value.trim();
    const description = document.getElementById('successDescription').value.trim();
    const emoji = document.getElementById('selectedEmoji').value;
    
    if (!title) {
        return;
    }
    
    // Создание нового успеха
    const success = {
        id: Date.now(),
        title: title,
        description: description,
        emoji: emoji,
        date: new Date().toISOString()
    };
    
    // Сохранение в localStorage
    saveSuccess(success);
    
    // Добавление на страницу
    addSuccessCard(success);
    
    // Очистка формы
    form.reset();
    document.getElementById('selectedEmoji').value = '🎉';
    updateEmojiButtons();
    
    // Эффект конфетти
    createConfetti();
    
    // Обновление счетчика
    updateCount();
}

// Сохранение успеха в localStorage
function saveSuccess(success) {
    const successes = getSuccesses();
    successes.unshift(success); // Добавляем в начало
    localStorage.setItem(STORAGE_KEY, JSON.stringify(successes));
}

// Получение всех успехов из localStorage
function getSuccesses() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

// Загрузка всех успехов на страницу
function loadSuccesses() {
    const successes = getSuccesses();
    const list = document.getElementById('successesList');
    const emptyState = document.getElementById('emptyState');
    
    if (successes.length === 0) {
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    // Очистка списка (кроме empty state)
    const cards = list.querySelectorAll('.success-card');
    cards.forEach(card => card.remove());
    
    // Добавление всех успехов
    successes.forEach(success => {
        addSuccessCard(success);
    });
    
    updateCount();
}

// Добавление карточки успеха на страницу
function addSuccessCard(success) {
    const list = document.getElementById('successesList');
    const emptyState = document.getElementById('emptyState');
    
    // Скрываем empty state если он виден
    if (emptyState.style.display !== 'none') {
        emptyState.style.display = 'none';
    }
    
    // Создание карточки
    const card = document.createElement('div');
    card.className = 'success-card';
    card.dataset.id = success.id;
    
    const date = new Date(success.date);
    const formattedDate = formatDate(date);
    
    card.innerHTML = `
        <button class="delete-btn" onclick="deleteSuccess(${success.id})" title="Удалить">🗑️</button>
        <div class="success-card-header">
            <span class="success-emoji">${success.emoji}</span>
            <h3 class="success-title">${escapeHtml(success.title)}</h3>
        </div>
        ${success.description ? `<p class="success-description">${escapeHtml(success.description)}</p>` : ''}
        <div class="success-date">
            <span>📅</span>
            <span>${formattedDate}</span>
        </div>
    `;
    
    // Добавление в начало списка
    list.insertBefore(card, list.firstChild);
    
    // Анимация появления
    setTimeout(() => {
        card.style.animation = 'slideIn 0.5s ease-out';
    }, 10);
}

// Удаление успеха
function deleteSuccess(id) {
    if (!confirm('Удалить этот успех?')) {
        return;
    }
    
    const successes = getSuccesses();
    const filtered = successes.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    
    // Удаление карточки с анимацией
    const card = document.querySelector(`.success-card[data-id="${id}"]`);
    if (card) {
        card.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => {
            card.remove();
            loadSuccesses(); // Перезагрузка для проверки empty state
        }, 300);
    }
    
    updateCount();
}

// Настройка выбора эмодзи
function setupEmojiSelector() {
    const buttons = document.querySelectorAll('.emoji-btn');
    const hiddenInput = document.getElementById('selectedEmoji');
    
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const emoji = btn.dataset.emoji;
            hiddenInput.value = emoji;
            updateEmojiButtons();
        });
    });
    
    updateEmojiButtons();
}

// Обновление активного состояния кнопок эмодзи
function updateEmojiButtons() {
    const selectedEmoji = document.getElementById('selectedEmoji').value;
    const buttons = document.querySelectorAll('.emoji-btn');
    
    buttons.forEach(btn => {
        if (btn.dataset.emoji === selectedEmoji) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Обновление счетчика успехов
function updateCount() {
    const count = getSuccesses().length;
    const countBadge = document.getElementById('successCount');
    countBadge.textContent = count;
    
    // Анимация обновления
    countBadge.style.transform = 'scale(1.2)';
    setTimeout(() => {
        countBadge.style.transform = 'scale(1)';
    }, 200);
}

// Форматирование даты
function formatDate(date) {
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (seconds < 60) {
        return 'только что';
    } else if (minutes < 60) {
        return `${minutes} ${pluralize(minutes, 'минуту', 'минуты', 'минут')} назад`;
    } else if (hours < 24) {
        return `${hours} ${pluralize(hours, 'час', 'часа', 'часов')} назад`;
    } else if (days < 7) {
        return `${days} ${pluralize(days, 'день', 'дня', 'дней')} назад`;
    } else {
        return date.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// Склонение слов
function pluralize(number, one, few, many) {
    const mod10 = number % 10;
    const mod100 = number % 100;
    
    if (mod100 >= 11 && mod100 <= 19) {
        return many;
    }
    
    if (mod10 === 1) {
        return one;
    } else if (mod10 >= 2 && mod10 <= 4) {
        return few;
    } else {
        return many;
    }
}

// Экранирование HTML для безопасности
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Создание эффекта конфетти
function createConfetti() {
    const container = document.getElementById('confettiContainer');
    const colors = [
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    ];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        confetti.style.width = (Math.random() * 10 + 5) + 'px';
        confetti.style.height = (Math.random() * 10 + 5) + 'px';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        
        container.appendChild(confetti);
        
        setTimeout(() => {
            confetti.remove();
        }, 3000);
    }
}


