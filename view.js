// ===== Abstraction : classe abstraite =====
class TaskRenderer {
    render(task) {
        throw new Error("TaskRenderer.render() doit être implémentée");
    }
}

// ===== Renderers concrets (par catégorie) =====
class TravailTaskRenderer extends TaskRenderer {
    render(task) {
        return this.#renderBase(task, "task task-travail");
    }
    #renderBase(task, className) {
        const li = document.createElement("li");
        li.className = className;
        li.draggable = true;
        li.dataset.id = task.id;
        return li;
    }
}

class MaisonTaskRenderer extends TaskRenderer {
    render(task) {
        return this.#renderBase(task, "task task-maison");
    }
    #renderBase(task, className) {
        const li = document.createElement("li");
        li.className = className;
        li.draggable = true;
        li.dataset.id = task.id;
        return li;
    }
}

class DiversTaskRenderer extends TaskRenderer {
    render(task) {
        return this.#renderBase(task, "task task-divers");
    }
    #renderBase(task, className) {
        const li = document.createElement("li");
        li.className = className;
        li.draggable = true;
        li.dataset.id = task.id;
        return li;
    }
}

// ===== Vue =====
class TaskView {
    constructor() {
        this.taskList = document.getElementById("task-list");
        this.taskInput = document.getElementById("task-input");
        this.addButton = document.getElementById("add-btn");

        // NEW (TP2)
        this.categorySelect = document.getElementById("category-select");
        this.filterSelect = document.getElementById("category-filter");

        // drag state
        this.dragFromIndex = null;

        // renderer mapping
        this.renderers = {
            travail: new TravailTaskRenderer(),
            maison: new MaisonTaskRenderer(),
            divers: new DiversTaskRenderer(),
        };
    }

    render(tasks) {
        this.taskList.innerHTML = "";

        tasks.forEach((task, index) => {
            const renderer = this.renderers[task.category] || this.renderers.divers;
            const li = renderer.render(task);

            // important pour le reorder (index)
            li.dataset.index = index;

            // contenu
            const handle = document.createElement("span");
            handle.className = "drag-handle";
            handle.textContent = "⋮⋮";

            const textSpan = document.createElement("span");
            textSpan.className = "task-text";
            textSpan.textContent = task.text;

            const delBtn = document.createElement("button");
            delBtn.className = "btn-delete";
            delBtn.textContent = "🗑️";

            li.appendChild(handle);
            li.appendChild(textSpan);
            li.appendChild(delBtn);

            this.taskList.appendChild(li);
        });
    }

    getInputValue() {
        return this.taskInput.value;
    }

    getSelectedCategory() {
        return this.categorySelect.value; // travail/maison/divers
    }

    getSelectedFilter() {
        return this.filterSelect.value; // all/travail/maison/divers
    }

    clearInput() {
        this.taskInput.value = "";
    }

    bindAddTask(handler) {
        const run = () => handler(this.getInputValue(), this.getSelectedCategory());

        this.addButton.addEventListener("click", run);
        this.taskInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") run();
        });
    }

    bindDeleteTask(handler) {
        this.taskList.addEventListener("click", (e) => {
            if (!e.target.classList.contains("btn-delete")) return;
            const li = e.target.closest("li");
            if (!li) return;
            handler(Number(li.dataset.id));
        });
    }

    bindFilterChange(handler) {
        this.filterSelect.addEventListener("change", () => handler(this.getSelectedFilter()));
    }

    bindDragAndDrop(onReorder) {
        this.taskList.addEventListener("dragstart", (e) => {
            const li = e.target.closest("li");
            if (!li) return;

            this.dragFromIndex = Number(li.dataset.index);
            li.classList.add("dragging");

            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", li.dataset.index);
        });

        this.taskList.addEventListener("dragend", (e) => {
            const li = e.target.closest("li");
            if (li) li.classList.remove("dragging");
            this.dragFromIndex = null;
            this.taskList.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
        });

        this.taskList.addEventListener("dragover", (e) => {
            e.preventDefault();
            const li = e.target.closest("li");
            if (!li) return;

            this.taskList.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
            li.classList.add("drag-over");
        });

        this.taskList.addEventListener("drop", (e) => {
            e.preventDefault();
            const li = e.target.closest("li");
            if (!li) return;

            const toIndex = Number(li.dataset.index);
            const fromIndex = this.dragFromIndex ?? Number(e.dataTransfer.getData("text/plain"));

            this.taskList.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));

            if (Number.isInteger(fromIndex) && Number.isInteger(toIndex) && fromIndex !== toIndex) {
                onReorder(fromIndex, toIndex);
            }
        });
    }
}
