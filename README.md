# Messenger

A messaging application that enables users to exchange text messages and files, interact with bots, and browse channels.

## Getting Started

### Prerequisites

- Git
- Docker
- Make

### Installation

Initialize the application:

```sh
make init
```

Start the application:

```sh
make up
```

### Service Endpoints

| Service  | URL                     |
|----------|-------------------------|
| Frontend | <http://localhost:8080> |
| API      | <http://localhost:8090> |

## Testing

Run the test suite:

```sh
make test
```

## AI-assisted development

The frontend was primarily implemented using AI coding agent. My main focus was on backend, domain modeling, and infrastructure.

## Tech Stack

### Backend

- Go
- PostgreSQL
- Redis
- RabbitMQ

### Frontend

- TypeScript
- React
- TanStack Query
- Zustand
- Tailwind CSS
- shadcn/ui

## Architecture

The backend is organized as a modular monolith following DDD principles.

The frontend is organized following FSD principles.

## Development

All development tools are available through docker.

| Command       | Description                      |
|---------------|----------------------------------|
| make init     | Initialize the environment       |
| make up       | Start the application            |
| make down     | Stop the application             |
| make debug    | Start in debug mode              |
| make codegen  | Generate source code             |
| make migrate  | Apply database migrations        |
| make test     | Run automated tests              |

## Project Status

Under active development.
