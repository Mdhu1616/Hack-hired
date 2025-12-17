# JOB SEARCH PORTAL

## Introduction

### Purpose

The Job-Search Portal aims to simplify the hiring process by connecting job seekers and employers through a user-friendly platform. The project is designed to:

- Provide hands-on experience in building scalable web applications using the MERN stack.
- Bridge the gap between job seekers and employers with advanced features like search, filtering, and role-based access.
- Demonstrate seamless integration of frontend and backend technologies.

### Background

The job market increasingly relies on online platforms to connect candidates and recruiters. A interactive portal improves accessibility and efficiency, reducing time and effort in the hiring process. This project uses MERN stack technologies to create a comprehensive solution for modern hiring needs.

### Scope

The project includes:

- User authentication with role-based access (job seekers, employers).
- Features for job posting, updating, and deleting by employers.
- Advanced search and filtering options for job seekers.
- A responsive UI designed for different device sizes.
- An recruiter dashboard for managing users and job listings.

---

## Problem Statement

### Problem

Current job-search platforms often fail to provide a streamlined and interactive experience, leading to inefficiencies for both job seekers and employers.

### Importance

This portal addresses these shortcomings by introducing a well-structured, interactive application that enhances accessibility and usability, creating value for all stakeholders.

---

## Objectives

The project aims to:

- Build a modular application with separate roles for job seekers, employers, and administrators.
- Implement secure authentication and authorization mechanisms.
- Enable CRUD operations for job postings and user profiles.
- Design a user-friendly UI for searching, filtering, and applying to jobs.

---

## Methodology

### Data Collection

Identify key fields in job postings and candidate profiles, such as job title, description, location, salary, and skills.

### Tools/Technologies

- **Frontend**: React for a responsive UI.
- **Backend**: Node.js and Express for API development.
- **Database**: MongoDB for managing job and user data.
- **Additional Tools**: Postman (API testing), Git/GitHub (version control)

### Implementation Steps

- Set up the MERN stack and project structure.
- Create a MongoDB schema for users and job postings.
- Develop RESTful APIs for job and user management.
- Build a React frontend with interactive components.
- Test and debug to ensure functionality and performance.

---

## Project Plan

### Timeline

| Phase   | Tasks                                          |
| ------- | ---------------------------------------------- |
| Phase 1 | Setup, requirements gathering, database schema |
| Phase 2 | Backend development and API integration        |
| Phase 3 | Frontend development and UI design             |
| Phase 4 | Feature integration, testing, and debugging    |
| Phase 5 | Final integration, and documentation           |

### Milestones

- Completed backend APIs with role-based access.
- Functional React frontend with search and filtering.
- Completed application and ready to use.

---

## 🚀 How to Run

### Prerequisites
- **Node.js** (v14+)
- **MongoDB** (v4.4+)

### Quick Start (Windows)
1. Run `SETUP_MONGODB.bat` as Administrator (one time only)
2. Run `START_ALL.bat`
3. Wait 10 seconds for all services to start
4. Open: `http://localhost:5173`

### Manual Start (All OS)

**Terminal 1 - MongoDB:**
```bash
mongod --dbpath C:\data\db  # Windows
mongod --dbpath /data/db    # Linux/Mac
```

**Terminal 2 - Backend:**
```bash
cd backend
npm install
npm start
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Then open: `http://localhost:5173`

---

## Expected Deliverables

1. **Codebase**: Complete MERN stack project with clean, modular code.
2. **Database Design**: MongoDB schema with sample job and user data.
3. **Presentation**:
   - Live demo of job posting, search, and features for recruiters.
   - Overview of tech stack, challenges, and solutions.
4. **Documentation**: Detailed report covering architecture, challenges, and solutions.
