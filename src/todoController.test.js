import fs from "fs";
import os from "os";
import path from "path";

const storageDirectory = fs.mkdtempSync(
  path.join(os.tmpdir(), "todo-controller-test-")
);
const storagePath = path.join(storageDirectory, "todos.json");
process.env.TODO_DATA_FILE = storagePath;

const {
  createTodo,
  getTodos,
  updateTodo,
} = require("../controllers/todoController");

const initialTasks = [{ id: 1, title: "Plan the week", completed: false }];

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

beforeEach(() => {
  fs.writeFileSync(storagePath, JSON.stringify(initialTasks), "utf8");
});

afterAll(() => {
  delete process.env.TODO_DATA_FILE;
  fs.rmSync(storageDirectory, { recursive: true, force: true });
});

test("trims and persists a valid task title", () => {
  const response = createResponse();

  createTodo({ body: { title: "  Prepare lunch  " } }, response);

  expect(response.status).toHaveBeenCalledWith(201);
  expect(response.json).toHaveBeenCalledWith(
    expect.objectContaining({ title: "Prepare lunch", completed: false })
  );
  expect(JSON.parse(fs.readFileSync(storagePath, "utf8"))).toHaveLength(2);
});

test.each(["", "   ", "x".repeat(121), 123])(
  "rejects invalid task titles: %p",
  (title) => {
    const response = createResponse();

    createTodo({ body: { title } }, response);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(JSON.parse(fs.readFileSync(storagePath, "utf8"))).toEqual(initialTasks);
  }
);

test("rejects a non-boolean completed update", () => {
  const response = createResponse();

  updateTodo({ params: { id: "1" }, body: { completed: "true" } }, response);

  expect(response.status).toHaveBeenCalledWith(400);
  expect(JSON.parse(fs.readFileSync(storagePath, "utf8"))).toEqual(initialTasks);
});

test("surfaces corrupted storage instead of returning an empty task list", () => {
  fs.writeFileSync(storagePath, "{", "utf8");

  expect(() => getTodos({}, createResponse())).toThrow(
    "Todo storage contains invalid JSON."
  );
});
