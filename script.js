// DOM要素の取得
const todoInput = document.getElementById('todoInput');
const assigneeInput = document.getElementById('assigneeInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const filterBtns = document.querySelectorAll('.filter-btn');
const totalCount = document.getElementById('totalCount');

// ローカルストレージのキー
const STORAGE_KEY = 'todos';

// 現在のフィルター状態
let currentFilter = 'all';

// TODOリストの初期化
let todos = loadTodos();

// アプリの初期化
init();

function init() {
    renderTodos();
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
    assigneeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });
}

// TODOを追加
function addTodo() {
    const text = todoInput.value.trim();
    const assignee = assigneeInput.value.trim();

    if (text === '') {
        alert('タスクを入力してください');
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        assignee: assignee,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todos.push(todo);
    saveTodos();
    renderTodos();
    todoInput.value = '';
    assigneeInput.value = '';
    todoInput.focus();
}

// TODOを削除
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
}

// TODOの完了状態を切り替え
function toggleTodo(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    saveTodos();
    renderTodos();
}

// TODOをレンダリング
function renderTodos() {
    // フィルター適用
    let filteredTodos = todos;

    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }

    // リストをクリア
    todoList.innerHTML = '';

    // TODOアイテムを作成
    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.completed;
        checkbox.addEventListener('change', () => toggleTodo(todo.id));

        const contentDiv = document.createElement('div');
        contentDiv.className = 'todo-content';

        const text = document.createElement('span');
        text.className = 'todo-text';
        text.textContent = todo.text;
        contentDiv.appendChild(text);

        if (todo.assignee) {
            const assigneeBadge = document.createElement('span');
            assigneeBadge.className = 'assignee-badge';
            assigneeBadge.textContent = `担当: ${todo.assignee}`;
            contentDiv.appendChild(assigneeBadge);
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '削除';
        deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

        li.appendChild(checkbox);
        li.appendChild(contentDiv);
        li.appendChild(deleteBtn);

        todoList.appendChild(li);
    });

    // 統計を更新
    updateStats();
}

// 統計情報を更新
function updateStats() {
    totalCount.textContent = todos.length;
}

// ローカルストレージに保存
function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// ローカルストレージから読み込み
function loadTodos() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}
