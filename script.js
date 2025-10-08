document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('task-input');
    const addButton = document.getElementById('add-button');
    const taskList = document.getElementById('task-list');
    const prioritySelect = document.getElementById('priority-select');
    const clearAllButton = document.getElementById('clear-all-button');
    const streakCountDisplay = document.getElementById('streak-count');
    const levelDisplay = document.getElementById('level-display');

    let totalCompletedTasks = 0; 
    const LEVEL_THRESHOLDS = {
        'Apprentice': 0,
        'Journeyman': 10,
        'Master': 50,
        'Legend': 100 
    };

    // --- Initialization ---
    loadData();
    updateLevelDisplay();
    // ----------------------

    // --- Event Listeners ---
    addButton.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    // Use event delegation for clicking the checkbox or delete button
    taskList.addEventListener('click', handleTaskActions);
    clearAllButton.addEventListener('click', clearAllTasks);
    // ----------------------

    // --- Core Task Functions ---
    function addTask() {
        const text = taskInput.value.trim();
        const priority = prioritySelect.value;

       

        const taskData = { text, priority, completed: false };
        const taskItem = createTaskElement(taskData);
        
        taskList.appendChild(taskItem);

        saveData();
        taskInput.value = '';
    }

    // THIS FUNCTION IS CRUCIAL: IT CREATES THE CHECKBOX
    function createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item priority-${task.priority}`;
        if (task.completed) {
            li.classList.add('completed');
        }

        // 1. Create the DONE CHECKBOX
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox'; // Used for CSS styling
        checkbox.checked = task.completed; 
        
        // 2. Create the task text span
        const taskSpan = document.createElement('span');
        taskSpan.textContent = task.text;
        taskSpan.className = 'task-text-span';
        
        // 3. Create the delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '✖';
        deleteBtn.className = 'delete-btn';

        // 4. Assemble the structure
        li.appendChild(checkbox);         
        li.appendChild(taskSpan);
        li.appendChild(deleteBtn);
        
        return li;
    }

    // THIS FUNCTION HANDLES CHECKBOX CLICKS
    function handleTaskActions(e) {
        const target = e.target;
        const listItem = target.closest('.task-item');
        if (!listItem) return;

        if (target.classList.contains('delete-btn')) {
            // Delete task
            listItem.remove();
            saveData();

        } else if (target.classList.contains('task-checkbox')) {
            // Handle CHECKBOX CHANGE (Task Completion)
            const isCompleted = target.checked;
            
            // Toggle the visual 'completed' class
            if (isCompleted) {
                listItem.classList.add('completed');
            } else {
                listItem.classList.remove('completed');
            }

            // Streak/Level Logic Update
            if (isCompleted) {
                totalCompletedTasks++;
            } else {
                // Prevent totalCompletedTasks from going below 0
                totalCompletedTasks = Math.max(0, totalCompletedTasks - 1);
            }
            
            updateLevelDisplay();
            checkStreak();
            saveData();
        } 
    }

    function clearAllTasks() {
        if (confirm("Are you sure you want to close all case files?")) {
            taskList.innerHTML = '';
            // Reset stats
            localStorage.removeItem('lastStreakCheckDate');
            localStorage.setItem('currentStreak', 0);
            totalCompletedTasks = 0;
            updateLevelDisplay();
            saveData();
        }
    }
    
    // --- Gamification Functions ---
    function updateLevelDisplay() {
        let currentLevel = 'Apprentice';
        for (const [level, threshold] of Object.entries(LEVEL_THRESHOLDS)) {
            if (totalCompletedTasks >= threshold) {
                currentLevel = level;
            }
        }
        levelDisplay.textContent = currentLevel;
    }

    function checkStreak() {
        const today = new Date().toDateString();
        const lastCheckDate = localStorage.getItem('lastStreakCheckDate');
        let currentStreak = parseInt(localStorage.getItem('currentStreak') || 0);

        // Find all 'Do Now' tasks
        const doNowTasks = Array.from(taskList.querySelectorAll('.task-item.priority-now'));
        const allDoNowCompleted = doNowTasks.length > 0 && doNowTasks.every(t => t.classList.contains('completed'));

        if (allDoNowCompleted) {
            // If the streak wasn't checked today (meaning it's a new day)
            if (lastCheckDate !== today) {
                currentStreak++;
                localStorage.setItem('currentStreak', currentStreak);
                localStorage.setItem('lastStreakCheckDate', today);
            }
        } 
        // Note: Reset logic is complex and often left out of simple apps, but streak display updates.

        streakCountDisplay.textContent = currentStreak;
    }

    // --- Local Storage Functions ---
    function saveData() {
        const tasks = [];
        taskList.querySelectorAll('.task-item').forEach(li => {
            const priorityClass = Array.from(li.classList).find(c => c.startsWith('priority-'));
            const priority = priorityClass ? priorityClass.replace('priority-', '') : 'later';
            
            // Check the state of the checkbox to save its completed status
            const isCompleted = li.querySelector('.task-checkbox').checked;

            tasks.push({
                text: li.querySelector('.task-text-span').textContent,
                priority: priority,
                completed: isCompleted
            });
        });
        localStorage.setItem('todoTasks', JSON.stringify(tasks));
        localStorage.setItem('totalCompletedTasks', totalCompletedTasks);
        checkStreak(); 
    }

    function loadData() {
        const savedTasks = localStorage.getItem('todoTasks');
        if (savedTasks) {
            const tasks = JSON.parse(savedTasks);
            tasks.forEach(task => {
                const taskItem = createTaskElement(task);
                taskList.appendChild(taskItem);
            });
        }
        
        // Load gamification stats
        totalCompletedTasks = parseInt(localStorage.getItem('totalCompletedTasks') || 0);
        streakCountDisplay.textContent = localStorage.getItem('currentStreak') || 0;
    }
});