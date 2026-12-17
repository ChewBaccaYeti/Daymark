# Daymark

[![CI](https://img.shields.io/github/actions/workflow/status/ChewBaccaYeti/todo_list_task/ci.yml?branch=main&label=CI)](https://github.com/ChewBaccaYeti/todo_list_task/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/ChewBaccaYeti/todo_list_task/codeql.yml?branch=main&label=CodeQL)](https://github.com/ChewBaccaYeti/todo_list_task/actions/workflows/codeql.yml)

A simple, responsive todo app built with React, Express, and Tailwind CSS. Create, edit, complete, filter, and delete tasks.

## Run with Docker

Requires Docker with Compose.

```bash
docker compose up --build
```

Open [http://localhost:5000](http://localhost:5000). Tasks are stored in the Compose `todo-data` volume and survive container recreation. To remove the app and its saved tasks, run `docker compose down -v`.

## Run locally

Requires Node.js 22 and npm.

```bash
npm ci
npm run full
```

The React app is at [http://localhost:3000](http://localhost:3000), and the API listens on port 5000. The development server proxies API requests to Express. Stop the Docker app first if it is using port 5000.

## Checks

```bash
npm run lint
CI=true npm test -- --watchAll=false --runInBand
npm run build
```

Husky runs lint and tests before each commit.

## API

- `GET /todos` — list tasks
- `GET /todos/:id` — get a task
- `POST /todos` — create a task with `{"title":"Plan the week"}`
- `PUT /todos/:id` — update a task with `{"title":"..."}` or `{"completed":true}`
- `DELETE /todos/:id` — delete a task

Task titles must be non-empty and no longer than 120 characters.

## GitHub automation

CI runs lint, tests, the production build, and a Docker image build for pull requests and pushes to `main`. CodeQL analyzes JavaScript and TypeScript on pull requests, pushes, and a weekly schedule. Dependabot checks npm packages and GitHub Actions weekly. `.github/CODEOWNERS` assigns the repository owner as the default code owner.

To enforce review and CI on pull requests, configure a `main` branch ruleset with code-owner review and the `CI / validate` and `CodeQL / Analyze JavaScript and TypeScript` checks required.

## Acknowledgements

The initial scaffolding was based on [GeoffSelby's Tailwind CSS Create React App template](https://github.com/GeoffSelby/cra-template-tailwindcss) and the [Create React App TypeScript template](https://github.com/facebook/create-react-app/tree/master/packages/cra-template-typescript). The original template credits [Sung M. Kim](https://sung.codes).
