const fs = require("fs");
const path = require("path");
const dataFilePath =
    process.env.TODO_DATA_FILE || path.join(__dirname, "../api/data.json");

const readData = () => {
    const data = fs.readFileSync(dataFilePath, "utf8");
    let todos;

    try {
        todos = JSON.parse(data);
    } catch (error) {
        throw new Error("Todo storage contains invalid JSON.", { cause: error });
    }

    if (!Array.isArray(todos)) {
        throw new Error("Todo storage must contain a JSON array.");
    }

    return todos;
};

const writeData = (data) => {
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), "utf8");
};

const getTodos = (req, res) => {
    const todos = readData();
    res.json(todos);
};

const getTodoId = (value) => {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const respondWithInvalidInput = (res, message) =>
    res.status(400).json({ message });

const isValidTitle = (title) =>
    typeof title === "string" && title.trim().length > 0 && title.trim().length <= 120;

const getTodoById = (req, res) => {
    const id = getTodoId(req.params.id);
    if (id === null) return respondWithInvalidInput(res, "Invalid todo id.");

    const todos = readData();
    const todo = todos.find((todo) => todo.id === id);

    if (!todo) {
        return res.status(404).json({ message: "Todo not found" });
    }
    res.json(todo);
};

const createTodo = (req, res) => {
    if (!req.body || !isValidTitle(req.body.title)) {
        return respondWithInvalidInput(
            res,
            "Title must be a non-empty string of at most 120 characters."
        );
    }

    const todos = readData();
    const newTodo = {
        id: Date.now(),
        title: req.body.title.trim(),
        completed: false,
    };

    todos.push(newTodo);
    writeData(todos);
    res.status(201).json(newTodo);
};

const updateTodo = (req, res) => {
    const id = getTodoId(req.params.id);
    if (id === null) return respondWithInvalidInput(res, "Invalid todo id.");

    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return respondWithInvalidInput(res, "Request body must be an object.");
    }

    const fields = Object.keys(body);
    if (
        fields.length === 0 ||
        fields.some((field) => field !== "title" && field !== "completed")
    ) {
        return respondWithInvalidInput(
            res,
            "Provide a title or completed value to update."
        );
    }

    const updates = {};
    if (Object.prototype.hasOwnProperty.call(body, "title")) {
        if (!isValidTitle(body.title)) {
            return respondWithInvalidInput(
                res,
                "Title must be a non-empty string of at most 120 characters."
            );
        }
        updates.title = body.title.trim();
    }

    if (Object.prototype.hasOwnProperty.call(body, "completed")) {
        if (typeof body.completed !== "boolean") {
            return respondWithInvalidInput(res, "Completed must be a boolean.");
        }
        updates.completed = body.completed;
    }

    const todos = readData();
    const todoIndex = todos.findIndex((todo) => todo.id === id);

    if (todoIndex === -1) {
        return res.status(404).json({ message: "Todo not found" });
    }

    todos[todoIndex] = { ...todos[todoIndex], ...updates };
    writeData(todos);
    res.json(todos[todoIndex]);
};

const deleteTodo = (req, res) => {
    const id = getTodoId(req.params.id);
    if (id === null) return respondWithInvalidInput(res, "Invalid todo id.");

    const todos = readData();

    const filteredTodos = todos.filter((todo) => todo.id !== id);

    if (filteredTodos.length === todos.length) {
        return res.status(404).json({ message: "Todo not found" });
    }

    writeData(filteredTodos);
    res.json({ message: "Todo deleted", id });
};


module.exports = {
    getTodos,
    getTodoById,
    createTodo,
    updateTodo,
    deleteTodo
};
