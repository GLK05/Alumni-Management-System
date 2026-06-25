**Alumni Connect - Alumni Management System**

A full-stack Alumni Management System built for managing alumni records, events, job opportunities, and student-alumni mentorship connections.
Project Type
Internship Assignment - Mini Project / Prototype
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

-Shared / Cross-cutting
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
**Features Not Completed / Out of Scope**

As per the assignment brief, the following advanced features were intentionally not implemented:
•	Donations module
•	Real-time chat between users
•	Light and Dark Mode theme toggle
•	Notifications Button
Additionally:
•	Real-time email notifications for job application "auto-send" are implemented as in-app visibility (the alumni/admin sees the applicant's details and resume link directly in the app) rather than an actual outbound email, to keep the project within reasonable setup complexity. Email sending is only used for the password-reset flow.

**Short Explanation of Features Implemented**

1.Authentication & Authorization
Implemented secure user authentication using JWT (JSON Web Tokens) and bcrypt.js. The system supports role-based access control with separate dashboards and permissions for Admin, Alumni, and Student users. Password reset functionality is provided through email-based reset links using Nodemailer.

2.Admin Management
The Admin dashboard provides an overview of the platform, including alumni statistics, pending approvals, announcements, and job posts. Admins can approve or reject alumni registrations, manage alumni records, create announcements/events, and monitor job opportunities shared on the platform.

3.Alumni Profile Management
Alumni users can create and maintain detailed professional profiles containing graduation year, department, company, designation, skills, location, LinkedIn profile, and professional summary. Profile completion tracking is also provided.

4.Alumni Directory
Students can browse a directory of verified alumni and search using filters such as department, graduation year, company, and skills. Detailed alumni profile pages allow students to view professional information and mentorship availability.

5.Mentorship System
Students can send mentorship requests to alumni directly from profile pages. Alumni can review incoming requests and either accept or reject them. Accepted mentorship relationships are displayed on both student and alumni dashboards.

6.Events & Announcements
Admins can create announcements and university events that are visible to all users. The announcements page updates dynamically and serves as a central communication hub for important institutional updates.

7.Job Opportunities Portal
Alumni can post job opportunities including company details, location, and job descriptions. Students can browse available jobs and submit applications using uploaded resumes or profile information. Alumni can view and manage applications received for their job postings.

8.Resume Management
Students can upload resumes in PDF format using Multer-based file upload functionality or provide a Google Drive resume link. Uploaded resumes are stored securely and linked to job applications.

9.Dashboard Analytics
Each user role is provided with a customized dashboard displaying relevant statistics, recent activities, announcements, mentorship status, and job-related information for an improved user experience.

10.Responsive User Interface
The frontend is built using HTML, Tailwind CSS, and Vanilla JavaScript, providing a clean, responsive, and user-friendly interface across different screen sizes and devices.

11.Database Integration
MongoDB Atlas is used as the cloud database with Mongoose ODM for schema management and data relationships. Collections are designed to efficiently manage users, alumni profiles, student profiles, job posts, applications, events, and mentorship requests.

