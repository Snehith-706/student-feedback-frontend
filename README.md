## Student Feedback & Evaluation System (FSAD-PS33)

This is a single-page React web application that implements a **student feedback and evaluation system** based on your prototype and the FSAD-PS33 problem statement. All data is stored in **`localStorage`**, so you can run and demonstrate the project without any backend.

### Features

- **Role-based flows**
  - **Admin** (teacher/institution):
    - Create and manage courses (name, code, instructor).
    - Auto-generate a basic feedback form for each course.
    - Add / remove questions (rating 1–5 or free-text).
    - View per-course analytics: total responses, average ratings, and student comments.
  - **Student**:
    - Select a course and submit feedback via the configured form.
    - Optionally enter their name (stored alongside responses).
    - View **aggregated results** per course (average ratings, total responses).

- **Local storage**
  - All courses, feedback forms, and responses are persisted in the browser using `window.localStorage` under a single key: `sfes_data_v1`.
  - Refreshing the page does **not** clear data; clearing browser storage resets the app.

### Tech stack

- **React 18**
- **React Router** for routing between Home / Admin / Student / Results.
- **Vite** for fast development and bundling.
- Plain CSS for a modern dashboard-style UI.

### Project structure (key files)

- `index.html` – HTML entry point.
- `vite.config.mjs` – Vite configuration.
- `src/main.jsx` – React entry.
- `src/App.jsx` – Layout + routing + role landing page.
- `src/storage.js` – Local storage data model (courses, questions, feedback).
- `src/components/AdminDashboard.jsx` – Admin course management and analytics.
- `src/components/StudentDashboard.jsx` – Student feedback form.
- `src/components/StudentResults.jsx` – Aggregated results view.
- `src/styles.css` – Global styling and layout.

### How to run

1. Open a terminal in the project root:

   ```bash
   cd path/to/fsdpro
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the printed URL (usually `http://localhost:5173`) in your browser.

### How to use the app

1. **Admin flow**
   - Go to the **Admin** tab.
   - Add courses with name / code / instructor.
   - Click a course to:
     - See the default feedback form.
     - Add rating and text questions.
     - See analytics once students submit feedback.

2. **Student flow**
   - Go to the **Student** tab.
   - Select a course, fill in ratings and comments, then submit.
   - Responses are saved to `localStorage`.

3. **Aggregated results**
   - Go to **Student → View Results** or use the **Student Results** route.
   - Choose a course to see total responses and average ratings for each question.

You can customize the questions, styling, and copy to better match your Visily prototype if needed. The core logic—admin management, feedback capture, analytics, and `localStorage` persistence—is already implemented.***
