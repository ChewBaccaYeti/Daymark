import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

const initialTasks = [
  { id: 1, title: "Plan the week", completed: false },
  { id: 2, title: "Review notes", completed: true },
];

const originalFetch = global.fetch;

beforeEach(() => {
  global.fetch = jest.fn((_url, options = {}) => {
    if (options.method === "POST") {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 3,
            title: JSON.parse(options.body).title,
            completed: false,
          }),
      });
    }

    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(initialTasks),
    });
  });
});

afterEach(() => {
  global.fetch = originalFetch;
});

test("shows tasks and filters the list", async () => {
  render(<App />);

  expect(
    await screen.findByRole("heading", { name: /make space for/i })
  ).toBeInTheDocument();
  expect(await screen.findByText("Plan the week")).toBeInTheDocument();
  expect(screen.getByText("Review notes")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /to do/i }));

  expect(screen.getByText("Plan the week")).toBeInTheDocument();
  expect(screen.queryByText("Review notes")).not.toBeInTheDocument();
});

test("adds a task from the task form", async () => {
  render(<App />);
  const taskInput = await screen.findByRole("textbox", { name: /add a task/i });

  fireEvent.change(taskInput, { target: { value: "Prepare lunch" } });
  fireEvent.click(screen.getByRole("button", { name: /add task/i }));

  expect(await screen.findByText("Prepare lunch")).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(
    "/todos",
    expect.objectContaining({ method: "POST" })
  );
});
