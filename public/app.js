async function loadNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (token && user) {
    nav.innerHTML = `<span>Привет, ${user.username} (${user.role})</span> <a href="#" onclick="logout()">Выйти</a>`;
  } else {
    nav.innerHTML = `<a href="login.html">Вход</a> <a href="register.html">Регистрация</a>`;
  }
}
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  location.href = 'index.html';
}
async function loadTopics() {
  const res = await fetch('/api/topics');
  const topics = await res.json();
  const list = document.getElementById('topics-list');
  if (!list) return;
  list.innerHTML = topics.map(t => `
    <div class="topic-card">
      <a href="topic.html?id=${t.id}">${t.title}</a>
      <p>${t.description || ''}</p>
      <small>Автор: ${t.User?.username || '?'} | Сообщений: ${t.messagesCount || 0} | ${new Date(t.createdAt).toLocaleString()}</small>
    </div>
  `).join('') || '<p>Тем пока нет. Будьте первым!</p>';
  if (localStorage.getItem('token')) document.getElementById('new-topic-btn').style.display = 'block';
}
document.getElementById('new-topic-btn')?.addEventListener('click', () => {
  const title = prompt('Название темы:');
  if (!title) return;
  const description = prompt('Описание (необязательно):') || '';
  fetch('/api/topics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + localStorage.getItem('token') },
    body: JSON.stringify({ title, description })
  }).then(r => r.ok ? loadTopics() : r.json().then(d => alert(d.error)));
});
loadNav();
if (document.getElementById('topics-list')) loadTopics();