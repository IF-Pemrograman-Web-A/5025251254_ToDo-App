let tasks = [];
let selectedTaskId = null; 
let isCreating = false; 


function nextId() {
    return tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
}

const urgencyLabel = {
    urgent: 'Urgent',
    important: 'Important',
    normal: 'Normal'
};

const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];


function formatDate(isoDate) {
    if (!isoDate) return '-';
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return '-';
    return `${d} ${MONTHS_ID[m - 1]} ${y}`;
}

// task list

function createTaskElement(task) {
    const row = document.createElement('div');
    row.className = 'todo-list';
    if (task.done) row.classList.add('done');
    if (task.id === selectedTaskId) row.classList.add('active');
    row.dataset.id = task.id;

    const listTask = document.createElement('div');
    listTask.className = 'list-task';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', () => toggleDone(task.id));

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;

    const arrow = document.createElement('span');
    arrow.className = 'arrow';
    arrow.textContent = '\u203A';

    listTask.append(checkbox, title, arrow);

    const meta = document.createElement('div');
    meta.className = 'todo-meta';

    const due = document.createElement('span');
    due.className = 'meta-due';
    due.textContent = `Due : ${formatDate(task.due)}`;

    const urgency = document.createElement('span');
    urgency.className = `meta-urgency ${task.urgency}`;
    urgency.textContent = urgencyLabel[task.urgency] || task.urgency;

    meta.append(due, urgency);
    row.append(listTask, meta);

    row.addEventListener('click', (e) => {
        if (e.target === checkbox) return;
        openDetail(task.id);
    });

    return row;
}

function renderTaskList() {
    const container = document.getElementById('todo-container');
    const countBadge = document.getElementById('task-count');

    countBadge.textContent = tasks.length;
    container.textContent = '';

    if (tasks.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'empty-list';
        empty.textContent = 'No tasks yet. Add one below!';
        container.appendChild(empty);
        return;
    }

    tasks.forEach(task => container.appendChild(createTaskElement(task)));
}


function fillEditorFields(task) {
    document.getElementById('editor-name').value = task ? task.title : '';
    document.getElementById('editor-description').value = task ? task.description : '';
    document.getElementById('due-date').value = task ? task.due : '';
    document.getElementById('urgency').value = task ? task.urgency : 'normal';
}

function showEditorPanel() {
    document.getElementById('empty-state').style.display = 'none';
    document.getElementById('editor-content').style.display = 'block';
}


function openDetail(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    selectedTaskId = id;
    isCreating = false;

    document.getElementById('editor-header-title').textContent = 'Task Details';
    document.getElementById('btn-delete').style.display = 'inline-block';
    fillEditorFields(task);
    showEditorPanel();
    renderTaskList(); 
}

function openNewTaskForm() {
    selectedTaskId = null;
    isCreating = true;

    document.getElementById('editor-header-title').textContent = 'Add New Task';
    document.getElementById('btn-delete').style.display = 'none';
    fillEditorFields(null);
    showEditorPanel();
    renderTaskList();
}

function closeDetail() {
    selectedTaskId = null;
    isCreating = false;
    document.getElementById('editor-content').style.display = 'none';
    document.getElementById('empty-state').style.display = 'block';
    renderTaskList();
}

function toggleDone(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    task.done = !task.done;
    renderTaskList();
}

function deleteSelectedTask() {
    tasks = tasks.filter(t => t.id !== selectedTaskId);
    closeDetail();
}

function handleEditorSubmit() {
    const title = document.getElementById('editor-name').value.trim();
    const description = document.getElementById('editor-description').value.trim();
    const due = document.getElementById('due-date').value;
    const urgency = document.getElementById('urgency').value;

    if (!title || !due) return;

    if (isCreating) {
        const newTask = {
            id: nextId(),
            title,
            description,
            due,
            urgency,
            done: false
        };
        tasks.push(newTask);
        renderTaskList();
        fillEditorFields(null);
    } else if (selectedTaskId !== null) {
        const task = tasks.find(t => t.id === selectedTaskId);
        if (!task) return;
        task.title = title;
        task.description = description;
        task.due = due;
        task.urgency = urgency;
        renderTaskList();
    }
}

function initEventListeners() {
    document.getElementById('btn-add-task').addEventListener('click', () => {
        openNewTaskForm();
    });

    document.getElementById('editor-form').addEventListener('submit', (e) => {
        e.preventDefault();
        handleEditorSubmit();
    });

    document.getElementById('btn-delete').addEventListener('click', () => {
        if (selectedTaskId !== null) deleteSelectedTask();
    });

    document.getElementById('btn-close').addEventListener('click', (e) => {
        e.preventDefault();
        closeDetail();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderTaskList();
    initEventListeners();
});