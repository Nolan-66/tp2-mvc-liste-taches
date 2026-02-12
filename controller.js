class TaskController {
    constructor(modelSingleton, view) {
        this.model = modelSingleton; // singleton instance
        this.view = view;
        this.currentFilter = "all";

        this.view.bindAddTask(this.handleAddTask.bind(this));
        this.view.bindDeleteTask(this.handleDeleteTask.bind(this));
        this.view.bindDragAndDrop(this.handleReorder.bind(this));
        this.view.bindFilterChange(this.handleFilterChange.bind(this));

        this.updateView();
    }

    handleAddTask(taskText, category) {
        this.model.addTask(taskText, category);
        this.view.clearInput();
        this.updateView();
    }

    handleDeleteTask(taskId) {
        this.model.deleteTask(taskId);
        this.updateView();
    }

    handleReorder(fromIndex, toIndex) {
        // ⚠️ reorder sur la liste filtrée -> pour un TP, on fait simple :
        // on applique le reorder uniquement sur la liste complète si filtre = all
        if (this.currentFilter !== "all") return;

        this.model.moveTask(fromIndex, toIndex);
        this.updateView();
    }

    handleFilterChange(filter) {
        this.currentFilter = filter;
        this.updateView();
    }

    updateView() {
        const tasks = this.model.getTasks(this.currentFilter);
        this.view.render(tasks);
    }
}
