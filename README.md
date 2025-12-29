# Turbo Notes App

A modern notes-taking application built with **Django REST Framework** (backend) and **Next.js** (frontend).

## Features

- User Authentication (signup/login with email)
- Create, read, update, delete notes
- Auto-save notes as you type
- 3 preset categories (Random Thoughts, School, Personal)
- Filter notes by category
- Relative dates (Today, Yesterday, Month Day)
- Keyboard shortcuts (Enter/Esc to save & close)

## Tech Stack

**Backend**: Django 5.0, DRF, SimpleJWT, SQLite  
**Frontend**: Next.js 14, TypeScript, Tailwind CSS, Zustand

## Getting Started

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

API available at `http://localhost:8000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App available at `http://localhost:3000`

## Running Tests

### Backend (97 tests)
```bash
cd backend
source venv/bin/activate
python manage.py test
```

### Frontend (232 tests)
```bash
cd frontend
npm run test:coverage
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register/ | Register user |
| POST | /api/auth/login/ | Login |
| GET | /api/auth/me/ | Get current user |
| GET | /api/notes/ | List notes |
| POST | /api/notes/ | Create note |
| PATCH | /api/notes/{id}/ | Update note |
| DELETE | /api/notes/{id}/ | Delete note |
| GET | /api/notes/categories/ | List categories |

## AI Tools Used

Built with **Claude (Anthropic)** as AI pair programmer for architecture, implementation, and testing.

## License

MIT
