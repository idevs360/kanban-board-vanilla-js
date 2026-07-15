const STORAGE_KEY = 'kanban';
const TASK_MODES = {
    ADD: 'add',
    EDIT: 'edit'
}

// grab columns
const todoCol = document.querySelector('#todoCol');
const inprogressCol = document.querySelector('#inprogressCol');
const doneCol = document.querySelector('#doneCol');

// add task btn
const createNewTaskBtn = document.querySelector('.createNewTaskBtn')

// new task model
const newTaskModal = document.querySelector('.addTaskModalWrapper');
const taskTitle = document.querySelector('.taskTitleInput');
const taskDesc = document.querySelector('.taskDescArea');
const saveBtn = document.querySelector('.saveBtn');

let selectedTask = null;

(async function fetchStatus() {
    const kanbanData = localStorage.getItem('kanban');

    if (!kanbanData) {
        localStorage.setItem('kanban', JSON.stringify([]));
    }

    renderColumns();
})();

createNewTaskBtn.addEventListener('click', (event) => {
    newTaskModal.style.display = 'flex';
    saveBtn.setAttribute('mode', TASK_MODES?.ADD);
})

saveBtn.addEventListener('click', (event) => {
    const btnMode = saveBtn.getAttribute('mode');

    const title = taskTitle.value;
    const desc = taskDesc.value;

    if (btnMode === TASK_MODES?.ADD) {
        const taskId = new Date().getUTCMilliseconds();
        const taskStatus = 'todo';

        newTaskModal.style.display = 'none';
        const newTask = {
            id: taskId,
            status: taskStatus,
            title: title,
            description: desc
        }

        setKanbanData(newTask);
        clearColumnData(todoCol);
    }
    else {
        editTaskDetails(taskTitle.value, taskDesc.value);
        newTaskModal.style.display = 'none';
    }
    renderColumns();
})

function clearColumnData(column) {
    const tasks = column.querySelectorAll('.taskContainer');
    tasks.forEach((task) => task.remove());
}

function setKanbanData(newTask) {
    const kanbanData = localStorage.getItem('kanban');
    const data = JSON.parse(kanbanData);

    data.push(newTask);

    localStorage.setItem('kanban', JSON.stringify(data));
}

function getKanbanData() {
    const kanbanData = localStorage.getItem('kanban');
    const data = JSON.parse(kanbanData);
    return data;
}

function groupDataStatusWise(data) {
    const gpData = {};

    data.forEach((el) => {
        if (!gpData[el.status]) {
            gpData[el.status] = [];
        }

        gpData[el.status].push(el)
    })

    return gpData;
}

function renderColumns() {
    const data = getKanbanData()
    const groupData = groupDataStatusWise(data)
    const keys = Object.keys(groupData);

    keys.forEach((key) => {
        const column = key === 'todo' ?
            todoCol : key === 'inprogress' ?
                inprogressCol : doneCol;

        groupData[key].forEach(el => {
            const task = newTask(el.id, el.title, el.description);
            column.append(task);
            updateColumnTaskCount(column);
        });
    })
}

function getTaskCountInColumn(data) {
    return data.length
}

function getCountElementInColumn(column) {
    return column.querySelector('.taskCount');
}

function updateColumnTaskCount(column) {
    const count = column.childElementCount;
    const el = getCountElementInColumn(column);
    el.textContent = count - 1;
}

function newTask(taskId, tsktitle, description) {
    // kanban task wrapper
    const task = document.createElement('div');
    const editBtn = document.createElement('span');
    const title = document.createElement('span');
    const desc = document.createElement('span');
    const deleteBtn = document.createElement('button');

    // setting attribute
    task.setAttribute('id', taskId);
    task.setAttribute('draggable', true);
    task.setAttribute('class', "taskContainer");
    title.setAttribute('class', "taskTitle");
    desc.setAttribute('class', "taskDesc");
    editBtn.setAttribute('class', 'editBtn')
    deleteBtn.setAttribute('class', "deleteBtn");

    editBtn.textContent = '✏️'
    deleteBtn.textContent = 'Delete'

    title.textContent = tsktitle;
    desc.textContent = description;

    task.append(editBtn, title, desc, deleteBtn)

    task.addEventListener('dragstart', (event) => {
        selectedTask = event.target;
    })

    editBtn.addEventListener('click', (event) => {
        newTaskModal.style.display = 'flex';
        saveBtn.setAttribute('mode', TASK_MODES.EDIT);
        selectedTask = task;

        const input = newTaskModal.querySelector('.taskTitleInput')
        const desc = newTaskModal.querySelector('.taskDescArea')

        input.value = tsktitle;
        desc.value = description;

    })

    deleteBtn.addEventListener('click', (event) => {
        deleteTask(task);
    })

    return task;
}

function deleteTask(task) {
    const taskParent = task.parentElement;
    const taskId = task.getAttribute('id');

    const id = Number(taskId);
    const data = getKanbanData();
    const updatedData = data.filter((el) => el.id !== id);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    clearColumnData(taskParent);
    updateColumnTaskCount(taskParent);
    renderColumns();
}

function editTaskDetails(title, description) {
    const taskParent = selectedTask.parentElement;
    const taskId = selectedTask.getAttribute('id');

    const id = Number(taskId);
    const data = getKanbanData();
    const taskDetails = data.find((el) => el.id === id);

    taskDetails.title = title;
    taskDetails.description = description;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    clearColumnData(taskParent);
}

function updateTaskStatusOnColumnChange(taskId, newStatus) {
    const data = getKanbanData();
    const task = data.find((el) => el.id === parseInt(taskId));
    task.status = newStatus;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function columnIntraction(column) {
    column.addEventListener('drag', (event) => {

    })

    column.addEventListener('dragover', (event) => {
        event.preventDefault();
    })

    column.addEventListener('drop', (event) => {
        const oldparent = selectedTask.parentElement;
        column.append(selectedTask);

        updateColumnTaskCount(oldparent);
        updateColumnTaskCount(column);

        const id = selectedTask.getAttribute('id');
        const newStatus = column.getAttribute('name');

        updateTaskStatusOnColumnChange(id, newStatus);
        clearColumnData(oldparent);
        clearColumnData(column);
        renderColumns();
    })
}

columnIntraction(todoCol);
columnIntraction(inprogressCol);
columnIntraction(doneCol);





