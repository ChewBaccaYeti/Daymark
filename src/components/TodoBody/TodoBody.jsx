import { useEffect, useMemo, useState } from "react";

const TodoBody = () => {
    const [taskTitle, setTaskTitle] = useState("");
    const [tasks, setTasks] = useState([]);
    const [filter, setFilter] = useState("all");
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editingTitle, setEditingTitle] = useState("");
    const [busyTaskIds, setBusyTaskIds] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [loadError, setLoadError] = useState("");
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let isCurrent = true;

        const fetchTasks = async () => {
            setIsLoading(true);
            setLoadError("");

            try {
                const response = await fetch("/todos");
                if (!response.ok) throw new Error("Could not load your tasks.");
                const data = await response.json();
                if (!Array.isArray(data)) throw new Error("The task list is unavailable.");
                if (isCurrent) setTasks(data);
            } catch (requestError) {
                if (isCurrent) {
                    setLoadError(
                        requestError instanceof Error
                            ? requestError.message
                            : "Could not load your tasks."
                    );
                }
            } finally {
                if (isCurrent) setIsLoading(false);
            }
        };

        fetchTasks();
        return () => {
            isCurrent = false;
        };
    }, [retryCount]);

    const completedCount = useMemo(
        () => tasks.filter((task) => task.completed).length,
        [tasks]
    );
    const activeCount = tasks.length - completedCount;
    const progress = tasks.length
        ? Math.round((completedCount / tasks.length) * 100)
        : 0;
    const visibleTasks = tasks.filter((task) => {
        if (filter === "active") return !task.completed;
        if (filter === "completed") return task.completed;
        return true;
    });

    const setTaskBusy = (id, isBusy) => {
        setBusyTaskIds((currentIds) =>
            isBusy
                ? [...currentIds, id]
                : currentIds.filter((currentId) => currentId !== id)
        );
    };

    const addTask = async (event) => {
        event.preventDefault();
        const title = taskTitle.trim();
        if (!title) return;

        setIsAdding(true);
        setError("");

        try {
            const response = await fetch("/todos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title }),
            });
            if (!response.ok) throw new Error("Could not add that task. Try again.");
            const createdTask = await response.json();
            setTasks((currentTasks) => [...currentTasks, createdTask]);
            setTaskTitle("");
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Could not add that task. Try again."
            );
        } finally {
            setIsAdding(false);
        }
    };

    const toggleTaskCompletion = async (task) => {
        setTaskBusy(task.id, true);
        setError("");

        try {
            const response = await fetch(`/todos/${task.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ completed: !task.completed }),
            });
            if (!response.ok) throw new Error("Could not update that task. Try again.");
            const updatedTask = await response.json();
            setTasks((currentTasks) =>
                currentTasks.map((currentTask) =>
                    currentTask.id === task.id ? updatedTask : currentTask
                )
            );
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Could not update that task. Try again."
            );
        } finally {
            setTaskBusy(task.id, false);
        }
    };

    const saveTaskTitle = async (event, task) => {
        event.preventDefault();
        const title = editingTitle.trim();
        if (!title) {
            setError("Task names cannot be empty.");
            return;
        }
        if (title === task.title) {
            setEditingTaskId(null);
            return;
        }

        setTaskBusy(task.id, true);
        setError("");

        try {
            const response = await fetch(`/todos/${task.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title }),
            });
            if (!response.ok) throw new Error("Could not rename that task. Try again.");
            const updatedTask = await response.json();
            setTasks((currentTasks) =>
                currentTasks.map((currentTask) =>
                    currentTask.id === task.id ? updatedTask : currentTask
                )
            );
            setEditingTaskId(null);
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Could not rename that task. Try again."
            );
        } finally {
            setTaskBusy(task.id, false);
        }
    };

    const deleteTask = async (task) => {
        setTaskBusy(task.id, true);
        setError("");

        try {
            const response = await fetch(`/todos/${task.id}`, { method: "DELETE" });
            if (!response.ok) throw new Error("Could not delete that task. Try again.");
            setTasks((currentTasks) =>
                currentTasks.filter((currentTask) => currentTask.id !== task.id)
            );
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Could not delete that task. Try again."
            );
        } finally {
            setTaskBusy(task.id, false);
        }
    };

    const filters = [
        { id: "all", label: "All tasks", count: tasks.length },
        { id: "active", label: "To do", count: activeCount },
        { id: "completed", label: "Done", count: completedCount },
    ];

    return (
        <section
            aria-labelledby="tasks-heading"
            className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xl shadow-slate-200/60 sm:p-8"
        >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="text-sm font-medium text-violet-600">Your daily list</p>
                    <h2
                        id="tasks-heading"
                        className="mt-1 text-2xl font-semibold tracking-tight text-slate-900"
                    >
                        Tasks
                    </h2>
                </div>
                <div className="min-w-40 sm:w-48">
                    <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
                        <span>Daily progress</span>
                        <span>{progress}%</span>
                    </div>
                    <div
                        aria-label={`${progress}% of tasks completed`}
                        className="h-2 overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div
                            className="h-full rounded-full bg-violet-500 transition-all duration-500"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <p className="mt-2 text-right text-xs text-slate-400">
                        {completedCount} of {tasks.length} complete
                    </p>
                </div>
            </div>

            <form className="mt-7 flex gap-2" onSubmit={addTask}>
                <label className="sr-only" htmlFor="new-task">
                    Add a task
                </label>
                <input
                    id="new-task"
                    autoComplete="off"
                    maxLength={120}
                    onChange={(event) => setTaskTitle(event.target.value)}
                    placeholder="What would you like to get done?"
                    value={taskTitle}
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
                <button
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 focus:outline-none focus:ring-4 focus:ring-violet-200 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
                    disabled={!taskTitle.trim() || isAdding}
                    type="submit"
                >
                    <svg
                        aria-hidden="true"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <path strokeLinecap="round" d="M12 5v14m-7-7h14" />
                    </svg>
                    <span>{isAdding ? "Adding" : "Add task"}</span>
                </button>
            </form>

            {error && (
                <p
                    className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                    role="alert"
                >
                    {error}
                </p>
            )}

            <div className="mt-7 flex gap-1 border-b border-slate-100">
                {filters.map((item) => {
                    const isSelected = filter === item.id;
                    return (
                        <button
                            key={item.id}
                            aria-pressed={isSelected}
                            className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 ${isSelected
                                ? "border-violet-600 text-violet-700"
                                : "border-transparent text-slate-500 hover:text-slate-800"
                                }`}
                            onClick={() => setFilter(item.id)}
                            type="button"
                        >
                            {item.label}
                            <span
                                className={`rounded-full px-2 py-0.5 text-xs ${isSelected
                                    ? "bg-violet-100 text-violet-700"
                                    : "bg-slate-100 text-slate-500"
                                    }`}
                            >
                                {item.count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {loadError ? (
                <div className="py-12 text-center">
                    <p className="text-sm font-medium text-slate-700">{loadError}</p>
                    <button
                        className="mt-3 text-sm font-semibold text-violet-700 underline decoration-violet-300 underline-offset-4 hover:text-violet-900"
                        onClick={() => setRetryCount((count) => count + 1)}
                        type="button"
                    >
                        Try again
                    </button>
                </div>
            ) : isLoading ? (
                <div className="space-y-3 py-6" role="status" aria-label="Loading tasks">
                    <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
                    <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
                    <span className="sr-only">Loading tasks</span>
                </div>
            ) : visibleTasks.length === 0 ? (
                <div className="py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                        <svg
                            aria-hidden="true"
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="1.8"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                            />
                        </svg>
                    </div>
                    <p className="mt-4 font-medium text-slate-800">
                        {tasks.length === 0
                            ? "A fresh start."
                            : filter === "active"
                                ? "You’re all caught up."
                                : "No completed tasks yet."}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        {tasks.length === 0
                            ? "Add a task above and take it one step at a time."
                            : filter === "active"
                                ? "Enjoy the breathing room, or add another task."
                                : "Finished tasks will show up here."}
                    </p>
                </div>
            ) : (
                <ul className="divide-y divide-slate-100" aria-label="Your tasks">
                    {visibleTasks.map((task) => {
                        const isBusy = busyTaskIds.includes(task.id);
                        const isEditing = editingTaskId === task.id;

                        return (
                            <li
                                className="flex items-center gap-3 py-4 first:pt-4 last:pb-1"
                                key={task.id}
                            >
                                <button
                                    aria-label={
                                        task.completed
                                            ? `Mark ${task.title} as not done`
                                            : `Mark ${task.title} as done`
                                    }
                                    aria-pressed={task.completed}
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition focus:outline-none focus:ring-4 focus:ring-violet-100 disabled:cursor-wait ${task.completed
                                        ? "border-violet-600 bg-violet-600 text-white"
                                        : "border-slate-300 text-transparent hover:border-violet-500"
                                        }`}
                                    disabled={isBusy || isEditing}
                                    onClick={() => toggleTaskCompletion(task)}
                                    type="button"
                                >
                                    {task.completed && (
                                        <svg
                                            aria-hidden="true"
                                            className="h-4 w-4"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth="3"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="m5 12 4 4L19 6"
                                            />
                                        </svg>
                                    )}
                                </button>

                                {isEditing ? (
                                    <form
                                        className="flex min-w-0 flex-1 gap-2"
                                        onSubmit={(event) => saveTaskTitle(event, task)}
                                    >
                                        <label className="sr-only" htmlFor={`edit-task-${task.id}`}>
                                            Edit task name
                                        </label>
                                        <input
                                            autoFocus
                                            id={`edit-task-${task.id}`}
                                            maxLength={120}
                                            onChange={(event) => setEditingTitle(event.target.value)}
                                            onKeyDown={(event) => {
                                                if (event.key === "Escape") setEditingTaskId(null);
                                            }}
                                            value={editingTitle}
                                            className="min-w-0 flex-1 rounded-lg border border-violet-300 px-3 py-2 text-sm outline-none ring-4 ring-violet-50"
                                        />
                                        <button
                                            className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
                                            disabled={!editingTitle.trim() || isBusy}
                                            type="submit"
                                        >
                                            Save
                                        </button>
                                        <button
                                            aria-label="Cancel editing"
                                            className="rounded-lg px-2 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                                            onClick={() => setEditingTaskId(null)}
                                            type="button"
                                        >
                                            Cancel
                                        </button>
                                    </form>
                                ) : (
                                    <>
                                        <span
                                            className={`min-w-0 flex-1 break-words text-sm ${task.completed
                                                ? "text-slate-400 line-through"
                                                : "text-slate-700"
                                                }`}
                                        >
                                            {task.title}
                                        </span>
                                        <div className="flex shrink-0 items-center gap-1">
                                            <button
                                                aria-label={`Edit ${task.title}`}
                                                className="rounded-lg p-2 text-slate-400 transition hover:bg-violet-50 hover:text-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-200 disabled:opacity-40"
                                                disabled={isBusy}
                                                onClick={() => {
                                                    setEditingTaskId(task.id);
                                                    setEditingTitle(task.title);
                                                    setError("");
                                                }}
                                                type="button"
                                            >
                                                <svg
                                                    aria-hidden="true"
                                                    className="h-4 w-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="m16.862 4.487 1.687-1.687a2.121 2.121 0 0 1 3 3l-9.814 9.814a4.5 4.5 0 0 1-1.897 1.13L6 17.5l.756-3.838a4.5 4.5 0 0 1 1.13-1.897l8.976-8.976Z"
                                                    />
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M19.5 7.5 16.5 4.5M13.5 21H3"
                                                    />
                                                </svg>
                                            </button>
                                            <button
                                                aria-label={`Delete ${task.title}`}
                                                className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:opacity-40"
                                                disabled={isBusy}
                                                onClick={() => deleteTask(task)}
                                                type="button"
                                            >
                                                <svg
                                                    aria-hidden="true"
                                                    className="h-4 w-4"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    strokeWidth="1.8"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M6 7h12m-10 0 .7 12h6.6L16 7m-6-3h4l1 3H9l1-3Zm.5 6v6m3-6v6"
                                                    />
                                                </svg>
                                            </button>
                                        </div>
                                    </>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
};

export default TodoBody;
