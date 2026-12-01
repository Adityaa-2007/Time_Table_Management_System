# College Timetable Management System

A web-based mini project designed to streamline creating, managing, and viewing weekly college class schedules. It features dedicated **Admin** and **Student** blocks with role-based access, conflict prevention, and print-ready timetables.

---

## Features

### Admin Block
* **Secure Login:** Restricted access for administrators to manage schedules.
* **Multi-Branch & Semester Support:** Switch between different branches and semesters (e.g., B.Tech CSE Sem 5, CSE Sem 3, ECE Sem 5).
* **Add & Delete Classes:** Schedule lectures with subject name, faculty name, and room number, or remove existing entries.
* **Slot Validation:** Prevents double-booking the same time slot and protects the designated lunch break.

### Student Block
* **Instant Access:** Students can select their branch and semester without needing a password.
* **Read-Only View:** Clean weekly grid (Monday–Saturday) without edit or delete controls.
* **Print Friendly:** Built-in print button that automatically hides navigation controls and formats the timetable cleanly for paper or PDF.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, JavaScript (Vanilla) |
| **Backend** | Python, Django |
| **Database** | SQL (SQLite / MySQL / PostgreSQL) |

---

## Screenshots

### 1. Login & Role Selection
![Login Screen](screenshots/login.png)
screenshots/login.png
### 2. Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### 3. Add New Class Modal
![Add Class Modal](screenshots/add-class.png)

### 4. Student Timetable View
![Student View](screenshots/student-view.png)

---

## Project Structure

```text
timetable-management-system/
├── screenshots/            # Project screenshots for README
│   ├── login.png
│   ├── admin-dashboard.png
│   ├── add-class.png
│   └── student-view.png
├── static/                 # CSS & JavaScript files
│   ├── style.css
│   └── script.js
├── templates/              # HTML templates
│   └── index.html
├── manage.py               # Django management script
├── requirements.txt        # Python dependencies
└── README.md
```

---

## Installation & Setup

### Prerequisites
* Python 3.x installed on your system
* Git

### Steps to Run Locally

1. **Clone the repository**
   ```bash
   git clone [https://github.com/your-username/timetable-management-system.git](https://github.com/your-username/timetable-management-system.git)
   cd timetable-management-system
   ```

2. **Create and activate a virtual environment**
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # macOS / Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install django
   ```

4. **Apply database migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

5. **Run the development server**
   ```bash
   python manage.py runserver
   ```

6. Open your browser and go to `http://127.0.0.1:8000/`.

*(Note: If you are running only the standalone frontend, simply open `index.html` directly in your browser.)*

---

## Demo Credentials (Admin)

* **Username:** `admin`
* **Password:** `admin123`

---

## Future Enhancements

* Faculty-wise timetable view to prevent faculty scheduling clashes across different branches.
* Export timetable directly to PDF or Excel format.
* Automated email or SMS notifications for schedule changes.

---

## Author

* **Your Name** — [GitHub Profile](https://github.com/your-username)
