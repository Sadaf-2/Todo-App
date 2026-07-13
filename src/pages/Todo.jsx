import { useState, useEffect } from "react";
import {
  getTodos,
  addTodoAPI,
  deleteTodoAPI,
  updateTodoAPI,
} from "../services/api";

function Todo() {
  // Task
  const [task, setTask] = useState("");

  // Todos
  const [todos, setTodos] = useState([]);

  // Edit
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");

  // Search
  const [search, setSearch] =useState("");

  // Filter
  const [filter, setFilter] = useState("all");

  // Extra Fields
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("Personal");
  const [dueDate, setDueDate] = useState("");

  // Loading
  const [loading, setLoading] = useState(false);

  // Error Handling
  const [error, setError] = useState("");

  // Toast
  const [toast, setToast] = useState("");

  // Dark Mode
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    loadTodos();
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // Toast Function
  const showToast = (msg) => {
    setToast(msg);

    setTimeout(() => {
      setToast("");
    }, 2500);
  };

  // Load Todos with Error Handling
  const loadTodos = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getTodos();

      const fixedTodos = data.map((todo) => ({
        ...todo,
        completed: Boolean(todo.completed),
        priority: todo.priority || "Medium",
        category: todo.category || "Personal",
        dueDate: todo.dueDate || "",
      }));

      setTodos(fixedTodos);
    } catch (err) {
      setError("❌ Failed to load todos. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };
    // Add Todo
  const addTodo = async () => {
    if (!task.trim()) {
      alert("Please enter task");
      return;
    }

    try {
      const newTodo = {
        title: task,
        completed: false,
        priority,
        category,
        dueDate,
      };

      const savedTodo = await addTodoAPI(newTodo);

      setTodos([...todos, savedTodo]);

      setTask("");
      setPriority("Medium");
      setCategory("Personal");
      setDueDate("");

      showToast("✅ Todo Added Successfully");
    } catch (err) {
      setError("❌ Failed to add todo.");
    }
  };

  // Delete Todo
  const deleteTodo = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this Todo?"
    );

    if (!confirmDelete) return;

    try {
      await deleteTodoAPI(id);

      setTodos(
        todos.filter((todo) => todo.id !== id)
      );

      showToast("🗑 Todo Deleted Successfully");
    } catch (err) {
      setError("❌ Failed to delete todo.");
    }
  };

  // Update Todo
  const updateTodo = async () => {
    if (!editText.trim()) {
      alert("Please enter task");
      return;
    }

    try {
      const currentTodo = todos.find(
        (todo) => todo.id === editId
      );

      const updated = await updateTodoAPI(editId, {
        ...currentTodo,
        title: editText,
      });

      setTodos(
        todos.map((todo) =>
          todo.id === editId ? updated : todo
        )
      );

      setEditId(null);
      setEditText("");

      showToast("✏️ Todo Updated Successfully");
    } catch (err) {
      setError("❌ Failed to update todo.");
    }
  };

  // Toggle Complete
  const toggleComplete = async (todo) => {
    const updatedTodo = {
      ...todo,
      completed: !Boolean(todo.completed),
    };

    try {
      await updateTodoAPI(todo.id, updatedTodo);

      setTodos(
        todos.map((item) =>
          item.id === todo.id
            ? updatedTodo
            : item
        )
      );

      showToast(
        updatedTodo.completed
          ? "✅ Todo Completed"
          : "📌 Todo Pending"
      );
    } catch (err) {
      setError("❌ Failed to update status.");
    }
  };

  // Dashboard Counts
  const completedTodos = todos.filter(
    (todo) => Boolean(todo.completed)
  ).length;

  const pendingTodos = todos.filter(
    (todo) => !Boolean(todo.completed)
  ).length;

  // Search + Filter
  const filteredTodos = todos.filter((todo) => {
    const searchMatch = todo.title
      .toLowerCase()
      .includes(search.toLowerCase());

    if (filter === "completed")
      return searchMatch && todo.completed;

    if (filter === "pending")
      return searchMatch && !todo.completed;

    return searchMatch;
  });
  return (
  <div
    className={`min-h-screen ${
      darkMode
        ? "bg-gray-900 text-white"
        : "bg-gray-100"
    }`}
  >

    {/* Toast */}

    {toast && (
      <div className="fixed top-5 right-5 bg-green-600 text-white px-6 py-3 rounded-lg shadow-xl z-50">
        {toast}
      </div>
    )}

    {/* Error Message */}

    {error && (
      <div className="max-w-6xl mx-auto pt-5">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    )}

    {/* Header */}

    <header className="bg-blue-600 text-white shadow-lg">

      <div className="max-w-6xl mx-auto flex justify-between items-center px-6 py-5">

        <h1 className="text-3xl font-bold">
          📝 Todo Dashboard
        </h1>

        <div className="flex gap-3">

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="bg-black/20 hover:bg-black/40 px-5 py-2 rounded-lg"
          >
            {darkMode ? "☀ Light" : "🌙 Dark"}
          </button>

          <button
            onClick={() => {
              localStorage.removeItem("user");
              window.location.href = "/";
            }}
            className="bg-red-500 hover:bg-red-600 px-5 py-2 rounded-lg font-semibold"
          >
            Logout
          </button>

        </div>

      </div>

    </header>

    <main className="max-w-6xl mx-auto px-6 py-8">

      {/* Dashboard */}

      <div className="grid md:grid-cols-3 gap-6 mb-8">

        <div className="bg-blue-600 text-white rounded-xl shadow-lg p-6">
          <h3>Total Todos</h3>

          <h1 className="text-4xl font-bold mt-2">
            {todos.length}
          </h1>
        </div>

        <div className="bg-green-600 text-white rounded-xl shadow-lg p-6">
          <h3>Completed</h3>

          <h1 className="text-4xl font-bold mt-2">
            {completedTodos}
          </h1>
        </div>

        <div className="bg-yellow-500 text-white rounded-xl shadow-lg p-6">
          <h3>Pending</h3>

          <h1 className="text-4xl font-bold mt-2">
            {pendingTodos}
          </h1>
        </div>

      </div>

      {/* Add Todo */}

      <div
        className={`rounded-2xl shadow-xl p-6 mb-8 ${
          darkMode
            ? "bg-gray-800"
            : "bg-white"
        }`}
      >

        <h2 className="text-2xl font-bold mb-5">
          ➕ Add New Todo
        </h2>

        <div className="grid md:grid-cols-2 gap-4">

          <input
            type="text"
            placeholder="Task Name"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            className="border-2 border-gray-300 rounded-xl px-4 py-3 text-black"
          />

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="border-2 border-gray-300 rounded-xl px-4 py-3 text-black"
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="border-2 border-gray-300 rounded-xl px-4 py-3 text-black"
          >
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border-2 border-gray-300 rounded-xl px-4 py-3 text-black"
          >
            <option>Study</option>
            <option>Work</option>
            <option>Personal</option>
            <option>Shopping</option>
          </select>

        </div>

        <button
          onClick={addTodo}
          className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold"
        >
          Add Todo
        </button>

      </div>

      {/* Search */}

      <div
        className={`rounded-xl shadow-lg p-6 mb-6 ${
          darkMode
            ? "bg-gray-800"
            : "bg-white"
        }`}
      >

        <input
          type="text"
          placeholder="🔍 Search Todo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border-2 border-gray-300 rounded-xl px-4 py-3 text-black"
        />

      </div>

      {/* Filter Buttons */}

      <div className="flex gap-3 mb-8 flex-wrap">

        <button
          onClick={() => setFilter("all")}
          className={`px-5 py-2 rounded-lg ${
            filter === "all"
              ? "bg-blue-600 text-white"
              : "bg-gray-300 text-black"
          }`}
        >
          All
        </button>

        <button
          onClick={() => setFilter("completed")}
          className={`px-5 py-2 rounded-lg ${
            filter === "completed"
              ? "bg-green-600 text-white"
              : "bg-gray-300 text-black"
          }`}
        >
          Completed
        </button>

        <button
          onClick={() => setFilter("pending")}
          className={`px-5 py-2 rounded-lg ${
            filter === "pending"
              ? "bg-yellow-500 text-white"
              : "bg-gray-300 text-black"
          }`}
        >
          Pending
        </button>

      </div>
            {/* Todo List */}

      {loading ? (

        <div className="text-center py-10 text-2xl font-semibold">
          Loading...
        </div>

      ) : filteredTodos.length === 0 ? (

        <div
          className={`rounded-xl shadow-lg p-10 text-center ${
            darkMode
              ? "bg-gray-800 text-gray-300"
              : "bg-white text-gray-500"
          }`}
        >
          📭 No Todos Found
        </div>

      ) : (

        filteredTodos.map((todo) => (

          <div
            key={todo.id}
            className={`rounded-2xl shadow-lg border p-5 mb-5 flex flex-col md:flex-row justify-between items-start md:items-center ${
              darkMode
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >

            {editId === todo.id ? (

              <div className="flex flex-col md:flex-row gap-3 w-full">

                <input
                  type="text"
                  value={editText}
                  onChange={(e) =>
                    setEditText(e.target.value)
                  }
                  className="flex-1 border rounded-lg px-4 py-2 text-black"
                />

                <button
                  onClick={updateTodo}
                  className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg"
                >
                  Save
                </button>

              </div>

            ) : (

              <>

                <div className="flex items-start gap-4">

                  <input
                    type="checkbox"
                    checked={Boolean(todo.completed)}
                    onChange={() => toggleComplete(todo)}
                    className="w-5 h-5 mt-1 cursor-pointer accent-green-600"
                  />

                  <div>

                    <h3
                      className={`text-xl font-semibold ${
                        todo.completed
                          ? "line-through text-gray-400"
                          : darkMode
                          ? "text-white"
                          : "text-gray-800"
                      }`}
                    >
                      {todo.title}
                    </h3>

                    <div className="flex flex-wrap gap-2 mt-3">

                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                        📁 {todo.category}
                      </span>

                      <span
                        className={`px-3 py-1 rounded-full text-sm text-white ${
                          todo.priority === "High"
                            ? "bg-red-500"
                            : todo.priority === "Medium"
                            ? "bg-yellow-500"
                            : "bg-green-500"
                        }`}
                      >
                        {todo.priority}
                      </span>

                      <span className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm">
                        📅 {todo.dueDate || "No Date"}
                      </span>

                    </div>

                  </div>

                </div>

                <div className="flex gap-3 mt-5 md:mt-0">

                  <button
                    onClick={() => {
                      setEditId(todo.id);
                      setEditText(todo.title);
                    }}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-5 py-2 rounded-lg"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg"
                  >
                    Delete
                  </button>

                </div>

              </>

            )}

          </div>

        ))

      )}

    </main>

  </div>

);

}

export default Todo;