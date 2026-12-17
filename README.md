# Daymark

[![CI](https://img.shields.io/github/actions/workflow/status/ChewBaccaYeti/todo_list_task/ci.yml?branch=main&label=CI)](https://github.com/ChewBaccaYeti/todo_list_task/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/ChewBaccaYeti/todo_list_task/codeql.yml?branch=main&label=CodeQL)](https://github.com/ChewBaccaYeti/todo_list_task/actions/workflows/codeql.yml)
[![Docker Pulls](https://img.shields.io/docker/pulls/chewbaccayeti/todo-list-task?label=Docker%20pulls)](https://hub.docker.com/r/chewbaccayeti/todo-list-task)

A simple, responsive todo app built with React, Express, and Tailwind CSS. Create, edit, complete, filter, and delete tasks.

## Run with Docker

Requires Docker with Compose.

```bash
docker compose up --build
```

Open [http://localhost:5000](http://localhost:5000). Tasks are stored in the Compose `todo-data` volume and survive container recreation. To remove the app and its saved tasks, run `docker compose down -v`.

## Publish to Docker Hub

The CI workflow publishes a multi-platform image (`linux/amd64` and `linux/arm64`) after checks pass on pushes to `main` and version tags. It tags images as both `latest` and the branch or version name.

1. Create a **public** Docker Hub repository named [`todo-list-task`](https://hub.docker.com/r/chewbaccayeti/todo-list-task).
2. Create a Docker Hub access token with read/write permissions.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions** and add:
   - `DOCKERHUB_USERNAME`: `chewbaccayeti` (must match your Docker Hub account).
   - `DOCKERHUB_TOKEN`: the access token.
4. Run the **CI** workflow manually on `main`, or push a version tag such as `v1.0.0`. After CI succeeds, the image will appear in Docker Hub.

Docker Hub stores the image but does not run the app. A Docker host or cloud VM is still needed for a public website URL.

## Run the published image

```bash
docker pull chewbaccayeti/todo-list-task:latest
docker volume create todo-data
docker run -d --name daymark --restart unless-stopped \
  -p 5000:5000 \
  -e TODO_DATA_FILE=/data/todos.json \
  -v todo-data:/data \
  chewbaccayeti/todo-list-task:latest
```

Open [http://localhost:5000](http://localhost:5000) on the Docker host. The named volume keeps tasks when the container is replaced; deleting the volume removes them.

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

CI runs lint, tests, the production build, and a Docker image build for pull requests and pushes to `main`; successful `main` or version-tag builds publish to Docker Hub. CodeQL analyzes JavaScript and TypeScript on pull requests, pushes, and a weekly schedule. Dependabot checks npm packages and GitHub Actions weekly. `.github/CODEOWNERS` assigns the repository owner as the default code owner.

To enforce review and CI on pull requests, configure a `main` branch ruleset with code-owner review and the `CI / validate` and `CodeQL / Analyze JavaScript and TypeScript` checks required.

## Acknowledgements

The initial scaffolding was based on [GeoffSelby's Tailwind CSS Create React App template](https://github.com/GeoffSelby/cra-template-tailwindcss) and the [Create React App TypeScript template](https://github.com/facebook/create-react-app/tree/master/packages/cra-template-typescript). The original template credits [Sung M. Kim](https://sung.codes).
