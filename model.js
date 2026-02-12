// ===== Héritage : Task (base) + AdvancedTask (avec catégorie) =====
class Task {
    constructor(id, text) {
        this.id = id;
        this.text = text;
    }
}

class AdvancedTask extends Task {
    constructor(id, text, category) {
        super(id, text);
        this.category = category; // "travail" | "maison" | "divers"
    }
}

// ===== Singleton : un seul modèle dans toute l’app =====
class TaskModelSingleton {
    static #instance = null;

    constructor() {
        if (TaskModelSingleton.#instance) {
            return TaskModelSingleton.#instance;
        }
        this.tasks = []; // AdvancedTask[]
        this.nextId = 1;

        TaskModelSingleton.#instance = this;
    }

    static getInstance() {
        if (!TaskModelSingleton.#instance) {
            TaskModelSingleton.#instance = new TaskModelSingleton();
        }
        return TaskModelSingleton.#instance;
    }

    addTask(taskText, category) {
        const text = taskText.trim();
        if (!text) return;

        const cat = category || "divers";
        this.tasks.push(new AdvancedTask(this.nextId++, text, cat));
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
    }

    moveTask(fromIndex, toIndex) {
        if (fromIndex === toIndex) return;
        if (fromIndex < 0 || toIndex < 0) return;
        if (fromIndex >= this.tasks.length || toIndex >= this.tasks.length) return;

        const [moved] = this.tasks.splice(fromIndex, 1);
        this.tasks.splice(toIndex, 0, moved);
    }

    getTasks(categoryFilter = "all") {
        if (!categoryFilter || categoryFilter === "all") return this.tasks;
        return this.tasks.filter(t => t.category === categoryFilter);
    }
}
