# Student Feedback System

A complete full-stack web application for collecting and analyzing student feedback on courses and instructors.

## Features

### Student Features
- Register/Login with email verification
- Submit feedback for enrolled courses
- View aggregated results and analytics
- Update profile and change password
- Responsive modern UI

### Admin Features
- Secure admin registration with secret key
- Create and manage courses
- Design custom feedback forms with multiple question types
- View detailed response analytics
- Manage user accounts
- Email notifications for new registrations

### Technical Features
- JWT-based authentication
- Role-based access control
- Email verification and password reset
- MySQL database persistence
- RESTful API architecture
- Responsive design
- Real-time form validation

## Tech Stack

### Backend
- Java 17
- Spring Boot 3.2
- Spring Security + JWT
- Spring Data JPA
- MySQL Database
- JavaMail Sender
- Lombok

### Frontend
- React 18
- React Router 6
- Axios for API calls
- Modern CSS with glassmorphism
- Responsive design

## Prerequisites

- Java 17 or higher
- MySQL 8.0 or higher
- Node.js 18+ and npm
- Maven 3.6+

## Database Setup

1. Install MySQL and create a database:
```sql
CREATE DATABASE student_feedback_db;
```

2. Update connection details in `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/student_feedback_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=Sivasai@123
```

## Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Run the application:
```bash
./mvnw spring-boot:run
```

The backend will start on `http://localhost:8080`

## Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

## Default Users

### Admin
- Email: admin@college.edu
- Password: admin123

### Students
- Email: 21CS001@college.edu / Password: student123
- Email: 21CS002@college.edu / Password: student123

## API Endpoints

### Authentication
- `POST /api/auth/register/student` - Student registration
- `POST /api/auth/register/admin` - Admin registration
- `POST /api/auth/login` - User login
- `GET /api/auth/verify-email` - Email verification

### Student APIs
- `GET /api/student/dashboard` - Dashboard data
- `GET /api/student/courses` - Available courses
- `GET /api/student/forms/{courseId}` - Feedback form for course
- `POST /api/student/feedback/submit` - Submit feedback
- `GET /api/student/results/{courseId}` - View results
- `GET /api/student/submissions` - User's submissions

### Admin APIs
- `GET /api/admin/dashboard` - Admin dashboard
- `GET /api/admin/courses` - Manage courses
- `POST /api/admin/courses` - Create course
- `PUT /api/admin/courses/{id}` - Update course
- `DELETE /api/admin/courses/{id}` - Delete course
- `GET /api/admin/responses` - View responses
- `GET /api/admin/analytics` - Analytics data

## Project Structure

```
fsdpro/
├── backend/
│   ├── src/main/java/com/example/studentfeedback/
│   │   ├── controller/     # REST controllers
│   │   ├── entity/         # JPA entities
│   │   ├── repository/     # Data repositories
│   │   ├── service/        # Business logic
│   │   ├── security/       # JWT security
│   │   ├── config/         # App configuration
│   │   └── dto/            # Data transfer objects
│   └── src/main/resources/application.properties
├── src/
│   ├── api/                # API service layers
│   ├── components/         # React components
│   ├── AuthProvider.jsx    # Authentication context
│   ├── App.jsx             # Main app component
│   └── styles.css          # Global styles
└── package.json
```

## Security Features

- Password hashing with BCrypt
- JWT token authentication
- Role-based access control
- CORS configuration
- Input validation
- SQL injection prevention

## Email Configuration

Update email settings in `application.properties`:
```properties
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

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
