document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addButton = document.getElementById('addButton');
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    const taskCount = document.getElementById('taskCount');
    const clearAllBtn = document.getElementById('clearAllBtn');

    // Load tasks from Local Storage
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // Initialize app
    renderTasks();

    // Event Listeners
    addButton.addEventListener('click', addTask);
    
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    clearAllBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all tasks?')) {
            tasks = [];
            saveAndRender();
        }
    });

    // Core Functions
    function addTask() {
        const text = taskInput.value.trim();
        
        if (text !== '') {
            const newTask = {
                id: Date.now(),
                text: text,
                completed: false
            };
            
            tasks.push(newTask);
            taskInput.value = '';
            saveAndRender();
            
            // Focus back on input
            taskInput.focus();
        }
    }

    function toggleTask(id) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveAndRender();
    }

    function deleteTask(id) {
        // Add a slide-out animation class before deleting
        const taskElement = document.querySelector(`[data-id="${id}"]`);
        if (taskElement) {
            taskElement.style.animation = 'slideIn 0.3s ease-in reverse forwards';
            
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveAndRender();
            }, 300); // Wait for animation to finish
        } else {
            tasks = tasks.filter(task => task.id !== id);
            saveAndRender();
        }
    }

    function saveAndRender() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }

    function renderTasks() {
        // Update empty state visibility
        if (tasks.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
        }

        // Update task count
        const activeTasks = tasks.filter(task => !task.completed).length;
        if (tasks.length === 0) {
            taskCount.textContent = '0 tasks';
        } else if (activeTasks === 0) {
            taskCount.textContent = 'All done!';
        } else {
            taskCount.textContent = `${activeTasks} task${activeTasks !== 1 ? 's' : ''} left`;
        }

        // Clear list 
        taskList.innerHTML = '';

        // Render each task
        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.setAttribute('data-id', task.id);

            // Replicate the SVG checkbox matching the completed state
            const checkboxSvg = task.completed 
                ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>` 
                : `<svg width="14" height="14" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

            li.innerHTML = `
                <div class="task-content" onclick="window.toggleTask(${task.id})">
                    <div class="custom-checkbox">
                        ${checkboxSvg}
                    </div>
                    <span class="task-text">${escapeHTML(task.text)}</span>
                </div>
                <button class="delete-btn" onclick="window.deleteTask(${task.id})" aria-label="Delete task">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;

            taskList.appendChild(li);
        });
    }

    // Expose methods to window for onclick handlers
    window.toggleTask = toggleTask;
    window.deleteTask = deleteTask;

    // Helper: Escaping HTML to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    }
});
