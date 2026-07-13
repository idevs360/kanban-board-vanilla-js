// grab columns
const todoCol = document.querySelector('#todoCol');
const inprogressCol = document.querySelector('#inprogressCol');
const doneCol = document.querySelector('#doneCol');

let selectedTask = null;

(async function fetchStatus() {
    const response = await fetch('./data.json');
    const statusData = await response.json();

    const gpData = groupData(statusData);
    renderColumns(gpData);


})();

function groupData(data) {

    const finalData = {}

    data.forEach(el => {
        if (!finalData[el.status]) {
            finalData[el.status] = []
        }

        finalData[el.status].push(el);
    });

    return finalData;
}

function renderColumns(data) {
    const { todo, inprogress, done } = data;

    todo.forEach(el => {
        const task = createTask(el.id, el.title, el.description);
        todoCol.append(task);
        getCountElementInColumn(todoCol).textContent = getTaskCountInColumn(todo);
    });

    inprogress.forEach((el) => {
        const task = createTask(el.id, el.title, el.description);
        inprogressCol.append(task)
        getCountElementInColumn(inprogressCol).textContent = getTaskCountInColumn(inprogress);
    })

    done.forEach((el) => {
        const task = createTask(el.id, el.title, el.description);
        doneCol.append(task)
        getCountElementInColumn(doneCol).textContent = getTaskCountInColumn(done);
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

function createTask(id, taskTitle, description) {
    // kanban task wrapper
    const task = document.createElement('div');
    const editBtn = document.createElement('span');
    const title = document.createElement('span');
    const desc = document.createElement('span');
    const deleteBtn = document.createElement('button');

    // setting attribute
    task.setAttribute('id', id);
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

    task.addEventListener('dragstart', (event) => {
        selectedTask = event.target;
    })

    deleteBtn.addEventListener('click', (event)=>{
        deleteTask(task);
    })

    return task;
}

function deleteTask(task) {
    task.remove();
}

function columnInteraction(column) {

    column.addEventListener('dragover', (event) => {
        event.preventDefault()
    })

    column.addEventListener('drop', (event) => {
        const oldParent = selectedTask.parentElement;
        column.append(selectedTask);
        updateColumnTaskCount(column)
        updateColumnTaskCount(oldParent)
    })
}

columnInteraction(todoCol)
columnInteraction(inprogressCol)
columnInteraction(doneCol)



