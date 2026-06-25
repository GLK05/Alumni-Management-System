**Alumni Connect - Alumni Management System**
A full-stack Alumni Management System built for managing alumni records, events, job opportunities, and student-alumni mentorship connections.
Project Type
Internship Assignment - Mini Project/Prototype

________________________________________
**Technologies Used**
Frontend: HTML, Tailwind CSS, Vanilla JavaScript (fetch API)
Backend: Node.js, Express.js
Database: MongoDB (via MongoDB Atlas), Mongoose ODM
Authentication: JWT (JSON Web Tokens), bcrypt.js for password hashing
File Uploads: Multer (for resume PDF uploads)
Email: Nodemailer (Gmail SMTP) - for password reset emails

________________________________________
**Project Structure**
Alumni_Management_System/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── AlumniProfile.js
│   │   ├── StudentProfile.js
│   │   ├── JobPost.js
│   │   ├── JobApplication.js
│   │   ├── Event.js
│   │   └── MentorshipRequest.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── alumni.js
│   │   ├── students.js
│   │   ├── jobs.js
│   │   ├── events.js
│   │   └── mentorship.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── utils/
│   │   └── sendEmail.js
│   ├── uploads/resumes/      (auto-created, stores uploaded resume PDFs)
│   ├── .env                  (not committed - see .env.example)
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── index.html              (Login)
    ├── register.html           (Registration)
    ├── admin.html               (Admin Dashboard)
    ├── alumni.html              (Alumni Dashboard)
    ├── student.html             (Student Dashboard)
    ├── AlumniManagement.html    (Admin: manage all alumni records)
    ├── alumni-profile.html      (View a single alumni's full profile)
    ├── Profile.html             (Edit own profile - alumni/student)
    ├── JobPosts.html            (Shared job listings page)
    ├── Announcements.html       (Shared announcements/events page)
    ├── forgot-password.html
    └── reset-password.html
________________________________________
**How to Run the Backend**
1.	Open a terminal in the backend folder:
bash
   cd backend
2.	Install dependencies:
bash
   npm install
3.	Create a .env file in backend/ (use .env.example as a template) with your own values:
env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   EMAIL_USER=your_gmail_address
   EMAIL_PASS=your_gmail_app_password
   FRONTEND_URL=http://127.0.0.1:5500
4.	Start the server:
bash
   npm run dev
You should see:
   MongoDB connected successfully
   Server running on http://localhost:5000
  	
________________________________________
**How to Run the Frontend**
1.	Open the frontend folder in VS Code.
2.	Install the Live Server extension (by Ritwick Dey) if not already installed.
3.	Right-click index.html → Open with Live Server.
4.	The login page will open at http://127.0.0.1:5500/index.html.
The backend must be running (Step above) for login, registration, and all data features to work.

________________________________________
**Database Setup Steps**
1.	Create a free MongoDB Atlas account at mongodb.com/cloud/atlas.
2.	Create a free (M0) cluster.
3.	Under Database Access, create a database user with a username and password.
4.	Under Network Access, click Add IP Address → Allow Access from Anywhere (for development/testing).
5.	Click Connect on your cluster → Drivers → copy the connection string.
6.	Paste it into your .env file as MONGO_URI, replacing <db_password> with your actual password and adding a database name, e.g.:
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/alumni_management?retryWrites=true&w=majority
7.	The database and its collections (users, alumniprofiles, studentprofiles, jobposts, jobapplications, events, mentorshiprequests) are created automatically the first time the backend connects and data is written.
   
________________________________________
**Admin Login Credentials for Testing**
Since admins cannot self-register (by design), create the first admin account manually using a tool like Postman or Thunder Client:
POST http://localhost:5000/api/auth/register
json
{
  "name": "Admin User",
  "email": "admin@alumniconnect.edu",
  "password": "Admin@123",
  "role": "admin"
}
Then log in through index.html using:
•	Email: admin@alumniconnect.edu
•	Password: Admin@123
•	Role tab: Admin

________________________________________
**Features Completed**
-Authentication
•	Role-based registration and login (Admin, Alumni, Student)
•	Passwords securely hashed with bcrypt
•	JWT-based session authentication
•	Forgot Password / Reset Password via emailed reset link

-Admin
•	Login and view dashboard with live statistics
•	View all registered alumni (Alumni Management page)
•	Approve or reject pending alumni registrations
•	Add new alumni records manually
•	Edit existing alumni records
•	Delete/Revoke alumni membership
•	Create announcements and events
•	View all job posts shared by alumni

-Alumni
•	Register and login (requires admin approval before first login)
•	Create and update profile: phone, department, graduation year, current company, designation, location, skills, LinkedIn, professional summary
•	View announcements and events
•	Post job opportunities
•	View applicants for their own job posts (with resume/LinkedIn links)
•	View and respond to (accept/reject) mentorship requests from students
•	View list of mentees they are currently mentoring, including each mentee's full profile

-Student
•	Register and login
•	View directory of verified (approved) alumni only
•	Search/filter alumni by department, graduation year, company, and skills
•	View detailed alumni profile pages
•	Apply for mentorship from any alumni (one active request per alumni; blocked from re-applying until rejected)
•	View job opportunities and apply (requires resume on file)
•	View announcements and events
•	Update own profile, including resume upload as a PDF file or a Google Drive link
Shared / Cross-cutting
•	Live-updating Job Posts and Announcements pages (auto-refresh every 10 seconds), accessible to all roles
•	Dedicated alumni profile detail page with mentorship CTA, job posts shared, and a "Share Profile" link-copy feature

________________________________________
**Database Collections**
Collection	Purpose
users	All accounts (admin, alumni, student) with role and approval status
alumniprofiles	Extended alumni profile data
studentprofiles	Extended student profile data, including resume
jobposts	Job opportunities posted by alumni/admin
jobapplications	Records of students applying to job posts
events	Announcements and events created by admin/alumni
mentorshiprequests	Mentorship requests between students and alumni, with status

________________________________________
**Features Not Completed**
As per the assignment brief, the following advanced features were intentionally not implemented:
•	Donations module
•	Real-time chat between users
•	Light and Dark Mode theme toggle
•	Notifications Button
Additionally:
•	Real-time email notifications for job application "auto-send" are implemented as in-app visibility (the alumni/admin sees the applicant's details and resume link directly in the app) rather than an actual outbound email, to keep the project within reasonable setup complexity. Email sending is only used for the password-reset flow.

