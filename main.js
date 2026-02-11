// ==========================================
// 1. DOM Elements & State (定義)
// ==========================================
// HTML要素の取得
const taskInput = document.getElementById('new-task');
const addButton = document.getElementById('add-btn');
const taskList  = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');

// アプリのデータ（状態管理）
let tasks = [];


// ==========================================
// 2. Event Listeners (イベント登録)
// ==========================================
// 初期化処理: ページ読み込み完了時
window.addEventListener('DOMContentLoaded', () => {
    const storedTasks = localStorage.getItem('myTodoTasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
    renderTaskList();
});

// UI操作イベント
addButton.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});


// ==========================================
// 3. Core Logic (データ操作)
// ==========================================
// タスクを追加
function addTask() {
    const taskText = taskInput.value.trim();
    if (taskText === '') return;

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false
    };
    tasks.push(newTask);

    saveAndRender();
    
    // 入力欄のクリアはUI処理だが、利便性のためここに含めることが多い
    taskInput.value = '';
    taskInput.focus();
}

// タスクを削除
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveAndRender();
}

// 完了状態の切り替え
function toggleComplete(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        task.completed = !task.completed;
        saveAndRender();
    }
}

// データの保存と更新
function saveAndRender() {
    localStorage.setItem('myTodoTasks', JSON.stringify(tasks));
    renderTaskList();
}


// ==========================================
// 4. View / Render (画面描画)
// ==========================================
// データを画面に反映させるメイン関数
function renderTaskList() {
    taskList.innerHTML = '';

    // 空っぽ状態の表示
    if (tasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <span class="icon">🎉</span>
                <p>タスクはありません！<br>有意義な時間を過ごしましょう。</p>
            </div>
        `;
        taskCount.textContent = '未完了: 0';
        return;
    }

    // リストの生成
    tasks.forEach(task => {
        const listItem = document.createElement('li');
        
        if (task.completed) {
            listItem.classList.add('completed');
        }

        // チェックボックス
        const checkBox = document.createElement('input');
        checkBox.type = 'checkbox';
        checkBox.checked = task.completed;
        checkBox.onchange = () => toggleComplete(task.id);
        
        // テキスト
        const textSpan = document.createElement('span');
        textSpan.textContent = task.text;
        textSpan.addEventListener("dblclick", () => {
            enableEditMode(task.id, textSpan, listItem);
        });
        
        // 削除ボタン
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
        `;

        deleteBtn.onclick = () => {
            listItem.classList.add('fade-out');
            setTimeout(() => {
                deleteTask(task.id);
            }, 300);
        };

        listItem.appendChild(checkBox);
        listItem.appendChild(textSpan);
        listItem.appendChild(deleteBtn);

        taskList.appendChild(listItem);
    });

    const pendingCount = tasks.filter(t => !t.completed).length;
    taskCount.textContent = `未完了: ${pendingCount}`;
}


// ==========================================
// 5. Helper Functions (補助機能)
// ==========================================
// 編集モードへの切り替え処理
function enableEditMode(id, oldSpan, parentLi) {
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.value = oldSpan.textContent;
    editInput.style.flexGrow = "1"; 
    editInput.style.margin = "0 10px";

    parentLi.replaceChild(editInput, oldSpan);
    editInput.focus();

    const finishEdit = () => {
        const newText = editInput.value.trim();
        if (newText) {
            const task = tasks.find(t => t.id === id);
            if(task) {
                task.text = newText;
                saveAndRender();
            }
        } else {
            renderTaskList();
        }
    };

    editInput.addEventListener('blur', finishEdit); 
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') finishEdit();
    });
}