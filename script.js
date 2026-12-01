const themeToggle = document.getElementById("themeToggle");
const html = document.documentElement;

// Load saved theme
let savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    html.setAttribute("data-theme", "dark");
    themeToggle.textContent = "☀️";
}
else {
    html.removeAttribute("data-theme");
    themeToggle.textContent = "🌙";
}

// Toggle theme on click
themeToggle.addEventListener("click", function() {

    if (html.getAttribute("data-theme") === "dark") {

        html.removeAttribute("data-theme");
        localStorage.setItem("theme", "light");
        themeToggle.textContent = "🌙";

    }
    else {

        html.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");
        themeToggle.textContent = "☀️";

    }

});

const addTaskBtn = document.getElementById("addTaskBtn");
const taskFormContainer = document.getElementById("taskFormContainer");
const closeFormBtn = document.getElementById("closeFormBtn");
const cancelTaskBtn = document.getElementById("cancelTaskBtn");
const saveTaskBtn = document.getElementById("saveTaskBtn");
const taskForm = document.getElementById("taskForm");

const totalTasks = document.getElementById("totalTasks");
const activeTasks = document.getElementById("activeTasks");
const completedTasks = document.getElementById("completedTasks");
const progressPercentage = document.getElementById("progressPercentage");

const progressBar = document.getElementById("progressBar");

const search = document.getElementById("searchInput");

const filter = document.querySelectorAll("[data-filter]");

const categoryLinks = document.querySelectorAll(".all2, .work, .personal, .study");

const upcomingLink = document.getElementById("upcomingLink");

addTaskBtn.addEventListener("click",function(){
    editingTaskId = null;
    taskForm.reset();
    taskFormContainer.style.display = "flex";
});

closeFormBtn.addEventListener("click",function(){
    taskFormContainer.style.display = "none";
});

cancelTaskBtn.addEventListener("click",function(){
    taskFormContainer.style.display = "none";
});

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editingTaskId = null;


var taskList=document.getElementById("taskList");
displayTasks();
updateStatistics();

taskForm.addEventListener("submit",function(event){
    event.preventDefault();
    const title = document.getElementById("taskTitle").value;
    const category = document.getElementById("taskCategory").value;
    const dueDate = document.getElementById("taskDueDate").value;
    const priority = document.getElementById("taskPriority").value;

    if(editingTaskId === null){
        const task = {
            id:Date.now(),
            title,
            category,
            dueDate,
            priority,
            completed:false
        };
        tasks.push(task);
    }
    else{
        const selectedTask=tasks.find(function(task){
            return task.id === editingTaskId;
        });
        if(selectedTask){
            selectedTask.title = title;
            selectedTask.category = category;
            selectedTask.dueDate = dueDate;
            selectedTask.priority = priority;
        }
    }
    editingTaskId = null;
    localStorage.setItem("tasks", JSON.stringify(tasks));
    taskForm.reset();
    taskFormContainer.style.display = "none";
    displayTasks();
    updateStatistics();
});

function displayTasks(taskArray = tasks){
    taskList.innerHTML="";
    if (taskArray.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <h3>No tasks yet!</h3>
                <p>Add your first task to get started.</p>
            </div>
        `;
        return;
    }

    taskArray.forEach(function(task){
    const title=task.title;
    const category=task.category;
    const dueDate=task.dueDate;
    const priority=task.priority;

    taskList.innerHTML+=`
    <div class="task-card ${task.completed ? "completed" : ""}">
        <input type="checkbox" ${task.completed ? "checked" : ""} data-id="${task.id}">

        <div class="task-details">
            <h3>${title}</h3>
            <p>${category} · ${dueDate}</p>
        </div>

        <span class="priority ${priority.toLowerCase()}">${priority}</span>
        <div class="task-actions">
            <button class="edit-btn">✏️</button>
            <button class="delete-btn">🗑️</button>
        </div>
    </div>
    `;
});

}

search.addEventListener("input",function(){
    const searchInput = search.value.toLowerCase();
    const filterTasks = tasks.filter(function(task){
        return task.title.toLowerCase().includes(searchInput);
    });
    displayTasks(filterTasks);
});

taskList.addEventListener("click",function(event){
    if(event.target.matches('input[type="checkbox"]')){
        var taskId=Number(event.target.dataset.id);
        const selectedTask=tasks.find(function(task){
            return task.id === taskId;
        });
        if(selectedTask){
            selectedTask.completed=event.target.checked;
            displayTasks();
            updateStatistics();
        }
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }
    else if(event.target.classList.contains("delete-btn")){
        const taskCard = event.target.closest(".task-card");
        const taskId = Number(taskCard.querySelector("input[type='checkbox']").dataset.id);

        tasks=tasks.filter(function(task){
            return task.id !== taskId;
        });
        localStorage.setItem("tasks", JSON.stringify(tasks));
        displayTasks();
        updateStatistics();
    }

    else if(event.target.classList.contains("edit-btn")){
        const taskCard = event.target.closest(".task-card");
        const taskId = Number(taskCard.querySelector("input[type='checkbox']").dataset.id);

        const selectedTask=tasks.find(function(task){
            return task.id === taskId;
        });

        if(selectedTask){
            editingTaskId=selectedTask.id;
            document.getElementById("taskTitle").value = selectedTask.title;
            document.getElementById("taskCategory").value = selectedTask.category;
            document.getElementById("taskDueDate").value = selectedTask.dueDate;
            document.getElementById("taskPriority").value = selectedTask.priority;
            taskFormContainer.style.display="flex";
        }
    }
});

function updateStatistics(){
    const total = tasks.length;
    let progress = 0;
    const completed = tasks.filter(function(task){
        return task.completed === true;
    }).length;
    const active = total - completed;
    if(total != 0){
        progress = Math.round((completed / total) * 100);
    }
    totalTasks.textContent = total;
    activeTasks.textContent = active;
    completedTasks.textContent = completed;
    progressPercentage.textContent = progress + "  %";
    progressBar.style.width = progress + "%";
}

filter.forEach(function(button){
    button.addEventListener("click",function(){
        filter.forEach(function(button){
            button.classList.remove("active-filter");

        });
        const selectedFilter = button.dataset.filter;
        button.classList.add("active-filter");
        let filteredTasks = tasks;
        if(selectedFilter === "active"){
            filteredTasks = tasks.filter(function(task){
                return task.completed === false;
            });
        }
        else if(selectedFilter === "completed"){
            filteredTasks = tasks.filter(function(task){
                return task.completed === true;
            });
        }

        displayTasks(filteredTasks);
    });
});

categoryLinks.forEach(function(link){
    link.addEventListener("click",function(event){
        event.preventDefault();
        categoryLinks.forEach(function(link){
            link.classList.remove("active");

        });
        link.classList.add("active");
        const selectedCategory = event.target.textContent;

        let filteredLinks = tasks;
        if(selectedCategory != "All"){
            filteredLinks = tasks.filter(function(task){
                return task.category === selectedCategory;
            });
        }

        displayTasks(filteredLinks);
    });
});

upcomingLink.addEventListener("click",function(event){
    event.preventDefault();
    const today = new Date().toISOString().split("T")[0];
    const filteredTasks = tasks.filter(function(task){
        return task.dueDate >= today && task.completed === false ;
    });
    displayTasks(filteredTasks);
});

const menuLinks = document.querySelectorAll(".menu nav a");

menuLinks.forEach(function(link){
    link.addEventListener("click", function(){
        menuLinks.forEach(function(item){
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});

const dateElement = document.getElementById("currentDate");

const today = new Date();

dateElement.textContent = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});


const mobileMenuToggle = document.getElementById("mobileMenuToggle");
const sidebar = document.querySelector(".sidebar");

mobileMenuToggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("menu-open");

    mobileMenuToggle.textContent = isOpen ? "✕" : "☰";
    mobileMenuToggle.setAttribute("aria-expanded", isOpen);
    mobileMenuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );
});


function focusMyTasks() {
    const tasksSection = document.querySelector(".tasks");

    if (tasksSection) {
        tasksSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}
