const API_URL = "https://6a4fb6d9f45d5352b611cbfc.mockapi.io/todos";

// GET
export const getTodos = async () => {
  const response = await fetch(API_URL);
  return await response.json();
};

// POST
export const addTodoAPI = async (todo) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(todo),
  });

  return await response.json();
};

// DELETE
export const deleteTodoAPI = async (id) => {
  await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });
};

// PUT
export const updateTodoAPI = async (id, updatedTodo) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updatedTodo),
  });

  return await response.json();
};