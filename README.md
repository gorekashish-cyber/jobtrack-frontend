# JobTrack — Frontend

JobTrack is a full-stack job application tracking system designed to help users organise, monitor, and analyse their job applications through a centralised dashboard.

This repository contains the frontend application, built using React and Vite, which communicates with a Spring Boot REST API backend.

## Tech Stack

- React
- JavaScript
- Vite
- HTML5
- CSS3
- Fetch API

## Features

- Interactive dashboard with application statistics
- Add, edit, and delete job applications
- View all job applications
- Search by company name and job role
- Filter applications by status
- Sort applications
- Company-wise application grouping
- Individual company application history
- Insights and analytics dashboard
- Application status distribution
- Monthly application trends
- Form validation
- Success and error notifications
- Responsive user interface

## Backend Integration

The frontend communicates with the Spring Boot backend through REST APIs.

**Backend API:**

`http://localhost:8080/api/jobs`

The backend uses:
- Java 17
- Spring Boot 4.0.7
- Spring Data JPA
- MySQL
- Maven

## Project Setup

### 1. Clone the repository

```bash
git clone <your-frontend-repository-url>
cd jobtrack-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the backend

Make sure the Spring Boot backend is running and MySQL is configured.

### 4. Start the frontend

```bash
npm run dev
```

The frontend will be available at:

`http://localhost:5173`

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Build production application |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Project Structure

```text
jobtrack-frontend/
├── public/
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   ├── main.jsx
│   └── AddJobForm.jsx
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── .gitignore
```

## Future Improvements

- Production deployment
- User authentication and authorization
- Advanced analytics
- Improved accessibility