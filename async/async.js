const statusElement = document.getElementById('status-message');
const userContainerElement = document.getElementById('users-container');
const actionButtonsElement = document.getElementById('controls');
const deleteAllButtonElement = document.getElementById('btn-delete-all');
const getAllButtonElement = document.getElementById('btn-get-all');

const STORAGE_KEY = 'users_data';

// 1. Инициализация при загрузке страницы
function init() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (savedData) {
    const users = JSON.parse(savedData);
    actionButtonsElement.classList.remove('hidden');
    renderUsers(users);
    console.log('Данные взяты из LocalStorage:', users);
  } else {
    statusElement.textContent = 'Данные загружаются...';
    statusElement.classList.remove('error');
    statusElement.classList.remove('hidden');
    loadUsersFromServer();
    console.log('Данных в LocalStorage нет, нужен запрос');
  }
}

// 2. Отрисовка карточек
function renderUsers(users) {
  userContainerElement.innerHTML = '';

  users.forEach(user => {
    const card = document.createElement('div');
    card.classList.add('user-card');

    card.innerHTML = `
      <h3>${user.name} ${user.surname}</h3>
      <p><strong>Email:</strong> ${user.email}</p>
      <p><strong>Возраст:</strong> ${user.age}</p>
      <p><strong>Роль:</strong> ${user.role}</p>
      <button class="btn-delete-one" data-id="${user.id}">Удалить</button>
    `;

    const deleteBtn = card.querySelector('.btn-delete-one');
    deleteBtn.addEventListener('click', () => {
      deleteUserById(user.id);
    });

    userContainerElement.appendChild(card);
  });
}

// 3. Асинхронная загрузка с сервера
async function loadUsersFromServer() {
  try {
    await new Promise(resolve => setTimeout(resolve, 1500));

    const response = await fetch('users.json');

    if (!response.ok) {
      throw new Error('Ошибка сети: ' + response.status);
    }

    const users = await response.json();

    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));

    statusElement.classList.add('hidden');
    actionButtonsElement.classList.remove('hidden');

    renderUsers(users);
    console.log('Данные успешно загружены с сервера:', users);
  } catch (error) {
    console.error(error);
    statusElement.textContent = 'Ошибка при загрузке данных!';
    statusElement.classList.add('error');
    statusElement.classList.remove('hidden');
  }
}

// Функция для сброса интерфейса при пустом списке
function resetUI() {
  localStorage.removeItem(STORAGE_KEY);
  userContainerElement.innerHTML = '';

  statusElement.textContent = 'Все пользователи удалены';
  statusElement.classList.remove('error');
  statusElement.classList.remove('hidden');
}

// 4. Удаление одного пользователя (с проверкой на пустоту)
function deleteUserById(id) {
  const savedData = localStorage.getItem(STORAGE_KEY);
  if (!savedData) return;

  let users = JSON.parse(savedData);

  // Фильтруем (удаляем нужного)
  users = users.filter(user => user.id !== id);

  // Если массив стал пустым после удаления
  if (users.length === 0) {
    resetUI();
  } else {
    // Если еще есть пользователи
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    renderUsers(users);
  }
}

// 5. Кнопка "Удалить всех"
deleteAllButtonElement.addEventListener('click', () => {
  resetUI();
});

// 6. Кнопка "Получить всех"
getAllButtonElement.addEventListener('click', () => {
  
  userContainerElement.innerHTML = '';

  statusElement.textContent = 'Загрузка данных с сервера...';
  statusElement.remove('error');
  statusElement.remove('hidden');
  actionButtonsElement.classList.add('hidden');

  loadUsersFromServer();
});

// Запускаем приложение
init();