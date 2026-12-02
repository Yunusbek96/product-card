const statusEl = document.getElementById('status-message');
const container = document.getElementById('users-container');
const controls = document.getElementById('controls');
const btnDeleteAll = document.getElementById('btn-delete-all');
const btnGetAll = document.getElementById('btn-get-all');

const STORAGE_KEY = 'users_data';

// 1. Инициализация при загрузке страницы
function init() {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (savedData) {
    const users = JSON.parse(savedData);
    controls.classList.remove('hidden');
    renderUsers(users);
    console.log('Данные взяты из LocalStorage:', users);
  } else {
    statusEl.textContent = 'Данные загружаются...';
    statusEl.style.color = '#c9c2ec';
    statusEl.classList.remove('hidden');
    loadUsersFromServer();
    console.log('Данных в LocalStorage нет, нужен запрос');
  }
}

// 2. Отрисовка карточек
function renderUsers(users) {
  container.innerHTML = '';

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

    container.appendChild(card);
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

    statusEl.classList.add('hidden');
    controls.classList.remove('hidden');

    renderUsers(users);
    console.log('Данные успешно загружены с сервера:', users);
  } catch (error) {
    console.error(error);
    statusEl.textContent = 'Ошибка при загрузке данных!';
    statusEl.style.color = 'red';
    statusEl.classList.remove('hidden');
  }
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
    localStorage.removeItem(STORAGE_KEY); 
    container.innerHTML = '';             
    controls.classList.add('hidden');     
    statusEl.textContent = 'Все пользователи удалены'; 
    statusEl.style.color = '#c9c2ec';
    statusEl.classList.remove('hidden');
  } else {
    // Если еще есть пользователи
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    renderUsers(users);
  }
}

// 5. Кнопка "Удалить всех"
btnDeleteAll.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  container.innerHTML = '';
  controls.classList.add('hidden');
  
  statusEl.textContent = 'Все пользователи удалены';
  statusEl.style.color = '#c9c2ec';
  statusEl.classList.remove('hidden');
});

// 6. Кнопка "Получить всех"
btnGetAll.addEventListener('click', () => {
  const savedData = localStorage.getItem(STORAGE_KEY);

  if (!savedData) {
    statusEl.textContent = 'Нет данных для отображения';
    statusEl.style.color = '#c9c2ec';
    statusEl.classList.remove('hidden');
    return;
  }

  const users = JSON.parse(savedData);

  if (users.length === 0) {
    statusEl.textContent = 'Список пуст. Сначала загрузите данные.';
    statusEl.classList.remove('hidden');
    return;
  }

  if (container.children.length === users.length) {
    statusEl.textContent = 'Все пользователи уже отображены!';
    statusEl.classList.remove('hidden');

    setTimeout(() => {
      statusEl.classList.add('hidden');
    }, 2000);
  } else {
    renderUsers(users);
    statusEl.classList.add('hidden');
  }
});

// Запускаем приложение
init();