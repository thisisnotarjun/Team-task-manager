# Team Task Manager (Full-Stack)

A full-stack web application built with React (Vite), Node.js, Express, and MongoDB.

## Features
- User Authentication (Signup / Login)
- Role-based Access Control (Admin and Member)
- Project & Team Management
- Task Assignment & Status Tracking
- Dashboard with statistics

## Prerequisites
- Node.js (v16+)
- MongoDB connection string (e.g., from MongoDB Atlas)

## Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` directory.
2. Run `npm install` to install dependencies.
3. Copy `.env.example` to a new file named `.env`:
   ```bash
   cp .env.example .env
   ```
4. Update the `MONGODB_URI` in the `.env` file with your actual MongoDB connection string.
5. Start the backend server:
   ```bash
   npm run dev
   ```
   The backend should run on `http://localhost:5000`.

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory.
2. Run `npm install` to install dependencies.
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
4. The application should open in your browser (typically `http://localhost:5173`).

## Usage
1. First, **Sign Up** as a new user. You can choose the **Admin** role during signup to test creating projects.
2. Once logged in as an Admin, navigate to **Projects** and create a new project.
3. You can click on **View Tasks** to manage tasks inside a project.
4. Admins can create tasks and assign them to existing users.
5. Create another account with the **Member** role to test task status updates. Members can only update the status of tasks assigned to them.

## Railway Deployment
This application is ready to be deployed to Railway.
1. Create a new project on Railway.
2. Provision a MongoDB database on Railway and copy its connection string.
3. Link your GitHub repository containing this code to Railway.
4. Railway will automatically detect the Node.js backend. Provide the `MONGODB_URI` as an environment variable in the Railway dashboard.
5. For the frontend, you can host it as a separate service on Railway using a static build, or use platforms like Vercel/Netlify for easy Vite deployment.
