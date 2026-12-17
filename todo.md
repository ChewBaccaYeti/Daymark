- repo init
- cloning
- CRA template npx
- libs install
- configuration
- component creation
- tailwind custom styles
- buttons and input logic
- styling
- manipulation with tasks
- server to launch
- backend logic: routes for endpoints, controllers for logic control
- error handling by React-toastify
- comments and documentation for launch instruction

## Future: publish the Docker image

- [ ] Create a public Docker Hub repository named `chewbaccayeti/todo-list-task`.
- [ ] Create a Docker Hub access token with read/write permissions.
- [ ] In GitHub, open **Settings → Secrets and variables → Actions** and add repository secrets:
  - `DOCKERHUB_USERNAME` = `chewbaccayeti` (must match the Docker Hub account).
  - `DOCKERHUB_TOKEN` = the access token. Never commit or share this token.
- [ ] Run **Actions → CI → Run workflow** on `main`, or push a version tag such as `v1.0.0`. The workflow runs validation first, then publishes `latest` and the branch/version tag for `linux/amd64` and `linux/arm64`.
- [ ] Confirm the image appears at <https://hub.docker.com/r/chewbaccayeti/todo-list-task>, then add the Docker Hub image link to the GitHub repository description if desired.
- [ ] To create a public website URL, choose a VPS/cloud Docker host; Docker Hub stores the image but does not run it. Pull and run the image on that host, preserve `/data` with a Docker volume, configure HTTPS/domain and firewall access, then add the live URL to the GitHub repository description.

Published image run command:

```bash
docker pull chewbaccayeti/todo-list-task:latest
docker volume create todo-data
docker run -d --name daymark --restart unless-stopped \
  -p 5000:5000 \
  -e TODO_DATA_FILE=/data/todos.json \
  -v todo-data:/data \
  chewbaccayeti/todo-list-task:latest
```

## Future: protect the `main` branch

- [ ] In the repository, open **Settings → Rules → Rulesets → New ruleset → New branch ruleset**.
- [ ] Name the ruleset (for example, `Protect main`), set enforcement to **Active**, and target `main`.
- [ ] Require pull requests before merging; require at least one approval if another reviewer is available.
- [ ] Enable **Require review from Code Owners** only if someone other than the PR author can review. Code owners cannot approve their own pull requests.
- [ ] Require these status checks after they have appeared in Actions at least once: `CI / validate` and `CodeQL / Analyze JavaScript and TypeScript`.
- [ ] Consider blocking force pushes and branch deletion, then save the ruleset.
