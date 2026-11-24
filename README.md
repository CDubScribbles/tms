# Task Management System (TMS)

Group project for WEB 450 (Bellevue University), built on the MEAN stack with a test-driven approach.

## Team

- Cliff
- Darwin
- Boyd

## Project structure

- `tms-client/` - Angular 18 front end (standalone components)
- `tms-server/` - Express back end (Jest and supertest for tests)

MongoDB is the planned database. It is not wired into the server yet.

## Running the project

Run the server and the client in separate terminals.

Server (http://localhost:3000):

```
cd tms-server
npm install
npm start
```

Client (http://localhost:4200):

```
cd tms-client
npm install
npm start
```

## Running the tests

```
cd tms-server
npm test
```

```
cd tms-client
npm test
```

## Starter code

The initial project files were provided by Professor Krasso for WEB 450.