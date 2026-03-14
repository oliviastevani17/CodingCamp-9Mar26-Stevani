const KEYS = {
    TODOS: 'todos',
    LINKS: 'links',
    THEME: 'theme',
    NAME: 'userName',
    DURATION: 'timerDuration'
};

let todos = [];
let links = [];
let timerInterval = null;
let timerDuration = 25;
let timeLeft = 25 * 60;

document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initTheme();
    initGreeting();
    renderTodos();
    renderLinks();
    updateTimerDisplay();
    bindEvents();
    updateClock();
    setInterval(updateClock, 1000);
});

function loadData() {
    todos = JSON.parse(localStorage.getItem(KEYS.TODOS)) || [];
    links = JSON.parse(localStorage.getItem(KEYS.LINKS)) || [];
    timerDuration = parseInt(localStorage.getItem(KEYS.DURATION)) || 25;
    timeLeft = timerDuration * 60;
    document.getElementById('timerDuration').value = timerDuration;
}

function initTheme() {
    if (localStorage.getItem(KEYS.THEME) === 'dark') {
        document.body.classList.add('dark-mode');
        document.getElementById('themeToggle').textContent = '☀️';
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem(KEYS.THEME, isDark ? 'dark' : 'light');
    document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
}

// --- Greeting & Clock ---
function initGreeting() {
    const saved = localStorage.getItem(KEYS.NAME);
    if (saved) document.getElementById('nameInput').value = saved;
    updateGreeting();
}

function updateClock() {
    const now = new Date();
    document.getElementById('time').textContent =
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    document.getElementById('date').textContent =
        now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    updateGreeting();
}

function updateGreeting() {
    const hour = new Date().getHours();
    const name = document.getElementById('nameInput').value.trim();
    const suffix = name ? `, ${name}!` : '!';
    let text = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    document.getElementById('greeting').textContent = text + suffix;
}

function updateTimerDisplay() {
    const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const s = (timeLeft % 60).toString().padStart(2, '0');
    document.getElementById('timerDisplay').textContent = `${m}:${s}`;
}

function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        if (timeLeft <= 0) {
            stopTimer();
            alert('Time is up! Great work!');
            resetTimer();
        }
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function resetTimer() {
    stopTimer();
    timeLeft = timerDuration * 60;
    updateTimerDisplay();
}

function changeDuration() {
    const val = parseInt(document.getElementById('timerDuration').value);
    if (val >= 1 && val <= 60) {
        timerDuration = val;
        localStorage.setItem(KEYS.DURATION, timerDuration);
        resetTimer();
    }
}

function renderTodos() {
    const list = document.getElementById('todoList');
    list.innerHTML = '';
    todos.forEach((todo, i) => {
        const li = document.createElement('li');
        li.className = `todo-item${todo.done ? ' done' : ''}`;

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'todo-checkbox';
        cb.checked = todo.done;
        cb.addEventListener('change', () => { todos[i].done = !todos[i].done; saveTodos(); renderTodos(); });

        const span = document.createElement('span');
        span.className = 'todo-text';
        span.textContent = todo.text;
        span.addEventListener('dblclick', () => {
            span.contentEditable = true;
            span.classList.add('editing');
            span.focus();
        });
        span.addEventListener('blur', () => {
            span.contentEditable = false;
            span.classList.remove('editing');
            const t = span.textContent.trim();
            if (t) { todos[i].text = t; saveTodos(); }
            renderTodos();
        });
        span.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); span.blur(); } });

        const del = document.createElement('button');
        del.className = 'todo-delete';
        del.textContent = 'Delete';
        del.addEventListener('click', () => { todos.splice(i, 1); saveTodos(); renderTodos(); });

        li.append(cb, span, del);
        list.appendChild(li);
    });
}

function addTodo() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();
    if (!text) return;
    todos.push({ text, done: false });
    saveTodos();
    renderTodos();
    input.value = '';
}

function saveTodos() {
    localStorage.setItem(KEYS.TODOS, JSON.stringify(todos));
}

function renderLinks() {
    const container = document.getElementById('linksList');
    container.innerHTML = '';
    links.forEach((link, i) => {
        const div = document.createElement('div');
        div.className = 'link-item';

        const a = document.createElement('a');
        a.href = link.url;
        a.target = '_blank';
        a.className = 'link-btn';
        a.textContent = link.name;

        const rm = document.createElement('button');
        rm.className = 'link-remove';
        rm.textContent = '×';
        rm.addEventListener('click', () => { links.splice(i, 1); saveLinks(); renderLinks(); });

        div.append(a, rm);
        container.appendChild(div);
    });
}

function addLink() {
    const name = document.getElementById('linkName').value.trim();
    const url = document.getElementById('linkUrl').value.trim();
    if (!name || !url) return;
    links.push({ name, url });
    saveLinks();
    renderLinks();
    document.getElementById('linkName').value = '';
    document.getElementById('linkUrl').value = '';
}

function saveLinks() {
    localStorage.setItem(KEYS.LINKS, JSON.stringify(links));
}

function bindEvents() {
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('nameInput').addEventListener('input', (e) => {
        localStorage.setItem(KEYS.NAME, e.target.value);
        updateGreeting();
    });
    document.getElementById('startBtn').addEventListener('click', startTimer);
    document.getElementById('stopBtn').addEventListener('click', stopTimer);
    document.getElementById('resetBtn').addEventListener('click', resetTimer);
    document.getElementById('timerDuration').addEventListener('change', changeDuration);
    document.getElementById('addTodoBtn').addEventListener('click', addTodo);
    document.getElementById('todoInput').addEventListener('keypress', (e) => { if (e.key === 'Enter') addTodo(); });
    document.getElementById('addLinkBtn').addEventListener('click', addLink);
}