/* =================================
   TASKFLOW - JAVASCRIPT
================================= */

// 1. Capturando os elementos HTML

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCounter = document.getElementById("task-counter");

const taskDate = document.getElementById("task-date");
const searchInput = document.getElementById("search-input");
const liveRegion = document.getElementById("live-region");

// Armazenamento das tarefas
let tasks = [];

try {
  const storedTasks = JSON.parse(localStorage.getItem("taskflow-tasks"));

  if (Array.isArray(storedTasks)) {
    tasks = storedTasks;
  }
} catch (error) {
  console.warn("Não foi possível carregar as tarefas salvas.", error);
}

function saveTasks() {
  try {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
  } catch (error) {
    console.error("Erro ao salvar as tarefas:", error);
    showNotification("Não foi possível salvar as tarefas.", "deleted");
  }
}

// Sistema de notificações
function showNotification(message, type = "success") {
  const notification = document.createElement("div");

  notification.classList.add("notification", type);
  notification.textContent = message;
  if (liveRegion) {
    liveRegion.textContent = message;
  }

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// Filtro inicial
let currentFilter = "all";

// 2. Função para adicionar tarefas

taskForm.addEventListener("submit", function (event) {
  // Impede o recarregamento da página
  event.preventDefault();

  const taskText = taskInput.value.trim();

  // Verifica se o campo está vazio
  if (taskText === "") {
    alert("Ops! Você esqueceu de escrever sua tarefa.");
    return;
  }

  // Cria um objeto para representar a tarefa
  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false,
    createdAt: new Date().toLocaleDateString("pt-BR"),
    dueDate: taskDate.value,
  };

  // Adiciona a tarefa ao array
  tasks.push(newTask);
  saveTasks();

  // Limpa o campo
  taskInput.value = "";
  taskDate.value = "";

  // Atualiza a tela
  renderTasks();
  showNotification("Tarefa adicionada com sucesso!", "success");
});

// 3. Função para exibir tarefas

function renderTasks() {
  taskList.innerHTML = "";

  // Aplica o filtro selecionado
  let filteredTasks = tasks.filter((task) => {
    if (currentFilter === "pending") {
      return !task.completed;
    }

    if (currentFilter === "completed") {
      return task.completed;
    }

    return true;
  });

  // Aplica a pesquisa por texto
  const searchTerm = searchInput.value.trim().toLowerCase();

  filteredTasks = filteredTasks.filter((task) => {
    return task.text.toLowerCase().includes(searchTerm);
  });

  // Verifica se existem tarefas para exibir
  if (filteredTasks.length === 0) {
    const emptyMessage = document.createElement("p");

    emptyMessage.textContent = searchTerm
      ? "Nenhuma tarefa encontrada."
      : "Você ainda não tem tarefas por aqui.";

    emptyMessage.classList.add("empty-message");
    taskList.appendChild(emptyMessage);
  } else {
    // Percorre as tarefas
    filteredTasks.forEach((task) => {
      const li = document.createElement("li");

      const taskText = document.createElement("span");
      taskText.textContent = task.text;

      // Informações de data
      const taskInfo = document.createElement("small");
      taskInfo.textContent = `Criada em: ${task.createdAt || "Não informada"} | Prazo: ${
        task.dueDate
          ? new Date(task.dueDate + "T00:00:00").toLocaleDateString("pt-BR")
          : "Sem prazo"
      }`;

      // Botão de conclusão
      const completeButton = document.createElement("button");
      completeButton.textContent = task.completed ? "Desfazer" : "Concluir";
      completeButton.setAttribute(
        "aria-label",
        `${task.completed ? "Desfazer conclusão" : "Concluir"} tarefa: ${task.text}`,
      );

      completeButton.addEventListener("click", function () {
        toggleTask(task.id);
      });

      // Botão de exclusão
      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Excluir";
      deleteButton.setAttribute("aria-label", `Excluir tarefa: ${task.text}`);

      deleteButton.addEventListener("click", function () {
        deleteTask(task.id);
      });

      // Organiza os elementos
      li.appendChild(taskText);
      li.appendChild(taskInfo);
      li.appendChild(completeButton);
      li.appendChild(deleteButton);

      // Identifica tarefas concluídas
      if (task.completed) {
        li.classList.add("completed");
      }

      taskList.appendChild(li);
    });
  }

  updateCounter();
}

// 4. Função para concluir tarefas

function toggleTask(id) {
  tasks = tasks.map((task) => {
    if (task.id === id) {
      return {
        ...task,
        completed: !task.completed,
      };
    }

    return task;
  });

  saveTasks(); // Salva as alterações no navegador

  renderTasks();

  showNotification("Status da tarefa atualizado!", "completed");
}

// 5. Função para excluir tarefas

function deleteTask(id) {
  const confirmation = confirm(
    "Tem certeza de que deseja excluir esta tarefa?",
  );

  if (!confirmation) {
    return;
  }

  tasks = tasks.filter((task) => task.id !== id);

  saveTasks();

  renderTasks();

  showNotification("Tarefa excluída com sucesso!", "deleted");
}

// 6. Atualização do contador

function updateCounter() {
  const total = tasks.length;

  const completed = tasks.filter((task) => task.completed).length;

  const pending = total - completed;

  taskCounter.textContent = `Total: ${total} | Pendentes: ${pending} | Concluídas: ${completed}`;
}

// 7. Funcionamento dos filtros

const filterButtons = document.querySelectorAll("[data-filter]");

filterButtons.forEach((button) => {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;

    // Atualiza o estado acessível dos filtros
    filterButtons.forEach((filterButton) => {
      filterButton.setAttribute(
        "aria-pressed",
        filterButton === button ? "true" : "false",
      );
    });

    renderTasks();
  });
});

// 8. Funcionamento da pesquisa
searchInput.addEventListener("input", function () {
  renderTasks();
});

// Inicialização

renderTasks();
