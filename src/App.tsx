import { useEffect, useState, type ChangeEvent, type KeyboardEvent } from "react";
import "./App.css";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

type FilterTask = "all" | "pending" | "completed";

const isTodo = (item: unknown): item is Todo => {
  if (typeof item !== "object" || item === null) {
    return false;
  }

  if (!("id" in item) || typeof item.id !== "number") return false;
  if (!("title" in item) || typeof item.title !== "string") return false;
  if (!("completed" in item) || typeof item.completed !== "boolean")
    return false;

  return true;
};

function App() {
  const [value, setValue] = useState<string>("");
  const [tasks, setTasks] = useState<Todo[]>(() => {
    try {
      const savedTasks = localStorage.getItem("tasks");

      if (savedTasks === null) {
        return [];
      }

      const parsedTasks: unknown = JSON.parse(savedTasks);

      if (Array.isArray(parsedTasks)) {
        return parsedTasks.filter(isTodo);
      }

      return [];
    } catch (error) {
      console.error("Error loading tasks:", error);
      return [];
    }
  });
  const [filter, setFilter] = useState<FilterTask>("all");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const jsonTasks = JSON.stringify(tasks);

    localStorage.setItem("tasks", jsonTasks);
  }, [tasks]);
  
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    setValue(newValue);
    setError("");
  };

  const handleAdd = (task: string) => {
    const trimmedTask = task.trim();

    if (trimmedTask !== "") {
      let newID: number = 1;

      if (tasks.length !== 0) {
        const maxID: number = Math.max(...tasks.map((task) => task.id));
        newID = maxID + 1;
      }

      const newTask = {
        id: newID,
        title: trimmedTask,
        completed: false,
      };

      setTasks([...tasks, newTask]);
      setValue("");
      setError("");
    } else {
      setError("The task cannot be empty.");
      return;
    }
  };

  const handleToggleTask = (id: number) => {
    const updatedTasks = tasks.map((task) => {
      if (id === task.id) {
        return { ...task, completed: !task.completed };
      } else {
        return task;
      }
    });

    setTasks(updatedTasks);
  };

  const handleFilterChange = (filter: FilterTask) => {
    setFilter(filter);
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "pending") {
      return !task.completed;
    } else if (filter === "completed") {
      return task.completed;
    } else {
      return true;
    }
  });

  const handleRemove = (taskID: number) => {
    const updatedTasks = tasks.filter((task) => task.id !== taskID);

    setTasks(updatedTasks);
  };

  const handleClearCompleted = () => {
    const remainingTasks = tasks.filter((task) => !task.completed);

    setTasks(remainingTasks);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const keyEnter = event.key === "Enter";

    if (keyEnter) handleAdd(value);
  };

  return (
    <main>
      <header className="app-header">
        <p className="eyebrow">YOUR DAILY WORKSPACE</p>
        <h1 className="main-title">To Do List</h1>
        <p className="app-description">A little progress each day adds up.</p>
      </header>

      <div className="input-task" role="group" aria-label="Add a task">
        <div className="input-field">
          <input
            type="text"
            placeholder="Type your task"
            aria-label="Type your task"
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
          />
          {error && <p className="error-message">{error}</p>}
        </div>

        <button className="btn btn-primary" onClick={() => handleAdd(value)}>
          Add
        </button>
      </div>

      <div className="filter-bar" role="group" aria-label="Filter tasks">
        <div className="filter-group">
          <button
            className={`btn btn-filter ${filter === "all" ? "active" : ""}`}
            onClick={() => handleFilterChange("all")}
          >
            All
          </button>
          <button
            className={`btn btn-filter ${filter === "pending" ? "active" : ""}`}
            onClick={() => handleFilterChange("pending")}
          >
            Pending
          </button>
          <button
            className={`btn btn-filter ${filter === "completed" ? "active" : ""}`}
            onClick={() => handleFilterChange("completed")}
          >
            Completed
          </button>
        </div>

        <button className="btn btn-danger" onClick={handleClearCompleted}>
          Clear completed
        </button>
      </div>

      {tasks.length === 0 ? (
        <p className="empty-state">Empty List</p>
      ) : filteredTasks.length === 0 ? (
        <p className="empty-state">No tasks for this filter.</p>
      ) : (
        <ul className="task-list">
          {filteredTasks.map((task) => (
            <li key={task.id} className="task-item">
              <div className="task-content">
                <input
                  id={`task-checkbox-${task.id}`}
                  type="checkbox"
                  onChange={() => handleToggleTask(task.id)}
                  checked={task.completed}
                />
                <label
                  htmlFor={`task-checkbox-${task.id}`}
                  className={task.completed ? "completed" : ""}
                >
                  {task.title}
                </label>
              </div>
              <button
                className="btn btn-remove"
                onClick={() => handleRemove(task.id)}
                aria-label={`Remove ${task.title}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default App;
