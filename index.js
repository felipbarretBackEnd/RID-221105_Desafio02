//===LEITURA DO LOCAL_STORAGE
const getTasksFromLocalStorage = () => {
    const localTasks = JSON.parse(localStorage.getItem('tasks'));
    return localTasks? localTasks : [];
};

//===GRAVA NO LOCAL_STORAGE
const setTasksInLocalStorage = (tasks) => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

//===GERA NOVO ID
const getNewTaskId = () => {
    const tasks = getTasksFromLocalStorage();
    const lastId = tasks[tasks.length -1]?.id;
    return lastId ? lastId + 1 : 1;
}

//===LÊ O INPUT
const getNewTaskData = (event) => {
    const description = event.target.elements.description.value.trim();
    const label = event.target.elements.label.value.trim();
    const id = getNewTaskId();
    return { 
        id,
        description, 
        label,
        checked: false,
        createdAt: new Date().toISOString() 
    };
}

//===CRIA A TAREFA PROCESSANDO OS MEUS INPUTS
const createTask = (event) => {
    event.preventDefault();

    const newTask = getNewTaskData(event);
    if(!newTask.description) return;                //vai ignorar campo vazio.

    //RENDERIZA NO BOARD
    const row = buildTaskRow(newTask);
    document.getElementById('todo-list').appendChild(row);

    //PERSISTE
        const tasks = getTasksFromLocalStorage();
        const update = [...tasks, newTask];
        setTasksInLocalStorage(update);

    //LIMPA OS INPUTS
        event.target.reset();
    
    //ATUALIZA O CONTADOR
    renderTaskProgressData(update);
}

//===INSERE UM NOVO UL
const buildTaskRow = (task) => {
    const li=document.createElement('li');
    li.id=task.id;

    //NOME DA TAREFA
    const title=document.createElement('span');
    title.textContent=task.description;
    title.className = task.checked ? 'task-title done' : 'task-title';

    //ETIQUETA + DATA
    const meta=document.createElement('small');
    const date=new Date(task.createdAt || Date.now());
    meta.textContent=`${task.label ? task.label + '•' : ''}Criado em: ${date.toLocaleDateString('pt-BR')}`;

    //BTN CONCLUIR E CHECK
    const actionContainer = document.createElement('div');
    actionContainer.className = 'task-actions';

    if(task.checked) {
        const check = document.createElement('span');
        check.className = 'check-icon';
        check.textContent = '✓';
        actionContainer.appendChild(check);
    } else {
        const btn = document.createElement('button');
        btn.className = 'finish-btn';
        btn.textContent = 'Concluir';
        btn.addEventListener('click', () => finishTask(task.id, li, title, actionContainer));
        actionContainer.appendChild(btn);
    }


    // LAYOUT
    const labelTag = document.createElement('span');
    labelTag.className = 'task-label';
    labelTag.textContent = task.label;

    meta.textContent = `Criado em: ${date.toLocaleDateString('pt-BR')}`;

    // Agrupando as infos à esquerda verticalmente
    const content = document.createElement('div');
    content.className = 'task-content';
    content.appendChild(title);
    if (task.label) content.appendChild(labelTag);
    content.appendChild(meta);

    li.appendChild(content);
    li.appendChild(actionContainer);


    return li
}

//===CONCLUIR TAREFA
const finishTask=(taskId, li, titleEl, actionEl) => {
    const tasks=getTasksFromLocalStorage();
    const updated=tasks.map(t =>
        parseInt(t.id) === parseInt(taskId) ? { ...t, checked: true } : t
    );
    setTasksInLocalStorage(updated);

    //TROCA O BOTÃO
    titleEl.classList.add('done');
    actionEl.innerHTML='';
    const check=document.createElement('span');
    check.className='check-icon';
    check.textContent='✓';
    actionEl.appendChild(check);

    renderTaskProgressData(updated);
}

//===CONTADOR
const renderTaskProgressData=(tasks) => {
    let el=document.getElementById('tasks-progress');
    if(!el){
        el=document.createElement('div');
        el.id='tasks-progress';
        document.getElementById('todo-footer').appendChild(el);
    }

    const done=tasks.filter(({checked})=> checked).length;
    const total= tasks.length;
    el.textContent=`${done}/${total} tarefa concluída`;
};

//===CARREGA PAGINA, ATUALIZA LOCAL_STORAGE
window.onload = () => {
    const form = document.getElementById('create-todo-form')
    form.addEventListener('submit', createTask);

    const tasks = getTasksFromLocalStorage();
    tasks.forEach((tasks) => {
        const row = buildTaskRow(tasks);
        document.getElementById('todo-list').appendChild(row);
    });

    renderTaskProgressData(tasks);
};