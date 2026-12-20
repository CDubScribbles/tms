# Task Management System (TMS)

Group project for WEB 450 (Bellevue University), built on the MEAN stack (MongoDB, Express, Angular, Node.js) with a test-driven approach.

## Team

- Cliff
- Darwin
- Boyd

## Project structure

- `tms-client/` - Angular 18 front end (standalone components)
- `tms-server/` - Express back end (Mongoose, Jest and supertest for tests)

## Before you start

You need Node.js and npm installed. The app also needs a MongoDB Atlas database. The server reads its connection string from a file named `.env`, which is **not** included in the repository or in the submitted ZIP (database credentials are never committed). Complete "Database setup" first; otherwise the server will report `MONGODB_URI is not set` and every page that loads tasks will show an error.

## Database setup

1. Open the `tms-server` folder.
2. Copy `.env.example` to a new file named `.env` in the same folder.
3. Open `.env` and replace the placeholder with the real MongoDB connection string:

```
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database-name>?retryWrites=true&w=majority
```

The connection string for grading is supplied separately by the author (Cliff) in the Blackboard submission comments or by email. If you are not given one, you can use your own MongoDB Atlas cluster; MongoDB creates the `Tasks` and `Projects` collections the first time a record is saved to each.

## Running the project

Run the server and the client in separate terminals. Start the server first.

Server (http://localhost:3000):

```
cd tms-server
npm install
npm start
```

When the database is connected, the terminal prints `Connected to MongoDB Atlas`.

Client (http://localhost:4200):

```
cd tms-client
npm install
npm start
```

Then open http://localhost:4200 in a browser.

## Using the app

Use the navigation bar at the top of every page.

| Page | URL | What it does |
|------|-----|--------------|
| Home | `/` | Overview, links to every feature, and the API status |
| All Tasks | `/tasks` | Lists every task. Each row shows the task ID and has an Edit link |
| Create Task | `/tasks/create` | Adds a new task (title, status, priority and project ID are required) |
| Read Task | `/tasks/read` | Looks up one task by ID |
| Search Tasks | `/tasks/search` | Finds tasks by title, status, priority or project ID (at least one value is required) |
| Update Task | `/tasks/update/:id` | Edits a task. Open it with the Edit link on the All Tasks page |
| Delete Task | `/tasks/delete` | Deletes a task by ID after a confirmation step |
| Projects | `/projects` | Lists every project with its ID, name, description, start date and end date |
| Create Project | `/projects/create` | Adds a new project (project ID, name and start date are required; the end date is optional but must be after the start date) |
| Read Project | `/projects/read` | Looks up one project by its project ID |
| Update Project | `/projects/update` | Finds a project by its project ID and updates its name, description and dates |
| Search Projects | `/projects/search` | Finds projects by name (partial match, not case-sensitive; a name is required) |
| Delete Project | `/projects/delete` | Deletes a project by its project ID, and all of its tasks, after a confirmation step |

Copy a task ID from the All Tasks page to use on the Read and Delete pages. Any other URL shows a Page Not Found screen with a link back to Home.

## API endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api` | Server status message |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | List all tasks |
| GET | `/api/tasks/search` | Search tasks (query string: `title`, `status`, `priority`, `projectId`) |
| GET | `/api/tasks/:id` | Read one task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/projects` | List all projects |
| GET | `/api/projects/search` | Search projects by name (query string: `name`) |
| GET | `/api/projects/:projectId` | Read one project by its numeric project ID |
| POST | `/api/projects` | Create a project |
| PUT | `/api/projects/:projectId` | Update a project |
| DELETE | `/api/projects/:projectId` | Delete a project and all of its tasks |

## Running the tests

```
cd tms-server
npm test
```

```
cd tms-client
npm test
```

The server tests mock the database, so they do not need a `.env` file. The client tests run in Karma with Firefox or Chrome. Press Ctrl+C when the client tests finish, because Karma stays in watch mode.

## Troubleshooting

- **`MONGODB_URI is not set` in the server terminal, or the pages show "Unable to load tasks."** The `.env` file is missing or empty. See "Database setup", then restart the server.
- **`MongoDB connection error` with a different message.** The connection string is wrong, or MongoDB Atlas is not allowing your IP address (Atlas > Network Access). Fix the string or add your IP address, then restart the server.
- **Pages load but show "Error loading server message" on Home.** The server is not running on port 3000. Start it with `npm start` in `tms-server`.
- **Port already in use.** Close the other program using port 3000 (server) or 4200 (client), or restart your terminal.

## Starter code

The initial project files were provided by Professor Krasso for WEB 450.
