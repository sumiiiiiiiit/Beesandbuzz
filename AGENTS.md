<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Bees & Buzz Project Guidelines

Welcome to the **Bees & Buzz** (also known as **CUTTER Barbershop**) project repository. This guide provides an overview of the architecture, tech stack, and general development guidelines.

---

## Project Structure

The codebase is split into two main sections:

1. **[Frontend](file:///Users/sumitadhikari/Desktop/Bees&Buzz/frontend)**
   - **Framework:** Next.js (Version 16.x) with React 19.
   - **Routing:** App Router in `src/app/`.
   - **Styling:** TailwindCSS 4 (configured via PostCSS).
   - **Key Views:**
     - Home/Welcome (`/`)
     - Booking page (`/book`)
     - Gallery page (`/gallery`)
     - Admin dashboard (`/admin`)

2. **[Backend](file:///Users/sumitadhikari/Desktop/Bees&Buzz/backend)**
   - **Runtime & Server:** Node.js, Express.js.
   - **Database:** MongoDB via Mongoose.
   - **Structure:**
     - `config/db.js`: MongoDB Connection setup.
     - `models/`: Mongoose schemas/models (e.g. `Admin`, `Barber`, `Booking`, `Service`).
     - `routes/api.js`: Express API routes handler.
     - `server.js`: Server entrypoint with database seeding logic.
     - `uploads/`: Directory for uploaded files.

---

## Development Setup

### Backend Setup
1. Navigate to the `backend/` directory.
2. Ensure you have a local MongoDB instance running at `mongodb://127.0.0.1:27017/cutter` (or configure `MONGODB_URI` in your `.env` file).
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run in development mode (with nodemon):
   ```bash
   npm run dev
   ```
5. **Database Seeding:** On startup, the server automatically seeds the database if empty:
   - Services (Haircut, Perm, Color, Beard Trim)
   - Barbers (Marcus, Julian, Adrian, Silas)
   - Default Admin: `admin@beesbuzz.com` / `admin123`

### Frontend Setup
1. Navigate to the `frontend/` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Next.js development server:
   ```bash
   npm run dev
   ```

---

## Guidelines & Constraints

- **Next.js Conventions:** Note the breaking changes in this Next.js version as highlighted in the warning banner above. Always check `node_modules/next/dist/docs/` before implementing server/routing logic.
- **Port Mapping:** The backend server defaults to port `5001`.
- **File Uploads:** Uploaded files are stored in `backend/uploads/` and served statically via `/uploads`.
