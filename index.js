// dom columns
const todoCol = document.querySelector('#todoCol');
const inprogressCol = document.querySelector('#inprogressCol');
const doneCol = document.querySelector('#doneCol');

todoCol.node

// current selected task
let selectedTask = null;
let editingTask = null;

// navbar elements
const addTaskBtn = document.querySelector('.addTaskBtn')

// new task add modal
const addTaskModalWrapper = document.querySelector('.addTaskModalWrapper')

const taskTitleInput = document.querySelector('.taskTitleInput')
const taskDescArea = document.querySelector('.taskDescArea')
const saveBtn = document.querySelector('.saveBtn')

addTaskBtn.addEventListener('click', onAddTask);
saveBtn.addEventListener('click', onSaveTask)
saveBtn.setAttribute('mode', null);

// column related logic
function onColumnInteration(column) {


    column.addEventListener('drag', (e) => {
        e.preventDefault();
    })

    // important event
    column.addEventListener('dragover', (e) => {
        e.preventDefault();
    })

    column.addEventListener('dragleave', (e) => {
        e.preventDefault();
        column.classList.remove('scaleCol')
    })

    column.addEventListener('dragenter', (e) => {
        e.preventDefault();
        column.classList.add('scaleCol')
    })

    column.addEventListener('drop', (e) => {
        e.preventDefault();

        const oldParent = selectedTask.parentElement;
        
        column.appendChild(selectedTask)
        
        // updating child count
        updateColumnTaskCount(oldParent)
        updateColumnTaskCount(column)
    })
}

function onSaveTask(e) {
    const mode = saveBtn.getAttribute('mode');

    if (mode === 'add') {
        const newTask = createTask(
            taskTitleInput.value,
            taskDescArea.value
        );

        taskTitleInput.value = '';
        taskDescArea.value = '';

        todoCol.append(newTask);

        // updating count
        updateColumnTaskCount(todoCol)

        saveBtn.setAttribute('mode', null);
    }
    else {
        const title = editingTask.querySelector('.taskTitle');
        const desc = editingTask.querySelector('.taskDesc');

        title.textContent = taskTitleInput.value;
        desc.textContent = taskDescArea.value;
    }
    addTaskModalWrapper.style.display = 'none'
}

function onAddTask(e) {
    saveBtn.setAttribute('mode', 'add');
    addTaskModalWrapper.style.display = 'flex'
}

function createTask(taskTitle, description) {
    // kanban task wrapper
    const task = document.createElement('div');
    const editBtn = document.createElement('span');
    const title = document.createElement('span');
    const desc = document.createElement('span');
    const deleteBtn = document.createElement('button');

    // setting attribute
    task.setAttribute('draggable', true);
    task.setAttribute('class', "taskContainer");
    title.setAttribute('class', "taskTitle");
    desc.setAttribute('class', "taskDesc");
    editBtn.setAttribute('class', 'editBtn')
    deleteBtn.setAttribute('class', "deleteBtn");

    editBtn.textContent = '✏️'
    deleteBtn.textContent = 'Delete'

    title.innerHTML = taskTitle;
    desc.innerHTML = description;

    task.append(editBtn, title, desc, deleteBtn)

    task.addEventListener('dragstart', () => {
        selectedTask = task;
    })

    deleteBtn.addEventListener('click', () => {
        // task.parentElement.remove(task)

        const taskParent = task.parentElement;

        // since each task already know its parent
        task.remove();

        // update count after task delete
        updateColumnTaskCount(taskParent);
    })

    editBtn.addEventListener('click', (e) => {
        onEditTask(task)
    })

    return task;
}


function onEditTask(task) {
    const title = task.querySelector('.taskTitle');
    taskTitleInput.value = title.textContent;

    const desc = task.querySelector('.taskDesc')
    taskDescArea.value = desc.textContent;

    editingTask = task;

    addTaskModalWrapper.style.display = 'flex'
}

function updateColumnTaskCount(column) {
    const taskCount = column.querySelector('.taskCount')
    const count = column.childElementCount;
    taskCount.textContent = parseInt(count) > 0 ? parseInt(count) - 1 : 0;
}

onColumnInteration(todoCol);
onColumnInteration(inprogressCol);
onColumnInteration(doneCol);
