const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday","saturday"];
const timeSlots = [
    "10:30 - 11:15",
    "11:15 - 12:00",
    "12:00 - 12:45",
    "12:45 - 01:25",
    "01:25 - 02:10",
    "02:10 - 02:50",
    "02:50 - 03:30",
    "03:30 - 04:15",
    "04:15 - 05:00",
];

const classLabels = {
    "CSE-AIML-3":"B.Tech CSE-AIML — Semester 3",
    "CSE-AIDS-3":"B.Tech CSE-AIDS — Semester 3",
    "CSE-AIML-5":"B.Tech CSE-AIML — Semester 5",
    "CSE-AIDS-5":"B.Tech CSE-AIDS — Semester 5",
    "CSE-AIML-7":"B.Tech CSE-AIML — Semester 7",
    "CSE-AIDS-7":"B.Tech CSE-AIDS — Semester 7",
};

// State
let currentRole = null; // 'admin' or 'student'
let currentClass = "CSE-AIML-3";

// Sample database (Replace with Django API fetch() calls later)
let scheduleData = [
    { id: 1, classCode: "CSE-5", day: "Monday", timeSlot: "09:00 - 10:00", subject: "Data Structures", faculty: "Prof. Sharma", room: "LH-101" },
    { id: 2, classCode: "CSE-5", day: "Monday", timeSlot: "11:00 - 12:00", subject: "DBMS", faculty: "Dr. Verma", room: "LH-204" },
    { id: 3, classCode: "CSE-5", day: "Wednesday", timeSlot: "10:00 - 11:00", subject: "Operating Systems", faculty: "Prof. Iyer", room: "Lab-2" },
    { id: 4, classCode: "CSE-3", day: "Tuesday", timeSlot: "09:00 - 10:00", subject: "Discrete Maths", faculty: "Prof. Nair", room: "LH-105" },
    { id: 5, classCode: "ECE-5", day: "Monday", timeSlot: "10:00 - 11:00", subject: "Digital Signal Processing", faculty: "Dr. Rao", room: "ECE-201" }
];

// DOM Elements
const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");
const studentTab = document.getElementById("studentTab");
const adminTab = document.getElementById("adminTab");
const studentForm = document.getElementById("studentForm");
const adminForm = document.getElementById("adminForm");
const loginError = document.getElementById("loginError");

const roleBadge = document.getElementById("roleBadge");
const classSubtitle = document.getElementById("classSubtitle");
const adminClassSwitcher = document.getElementById("adminClassSwitcher");
const addClassBtn = document.getElementById("addClassBtn");
const logoutBtn = document.getElementById("logoutBtn");
const tbody = document.getElementById("timetableBody");

const modal = document.getElementById("classModal");
const closeModal = document.getElementById("closeModal");
const classForm = document.getElementById("classForm");

// ================= AUTH LOGIC =================
function switchAuthTab(tab) {
    loginError.classList.add("hidden");
    if (tab === "student") {
        studentTab.classList.add("active");
        adminTab.classList.remove("active");
        studentForm.classList.remove("hidden");
        adminForm.classList.add("hidden");
    } else {
        adminTab.classList.add("active");
        studentTab.classList.remove("active");
        adminForm.classList.remove("hidden");
        studentForm.classList.add("hidden");
    }
}

// Student Login (No password needed)
studentForm.addEventListener("submit", function (e) {
    e.preventDefault();
    currentRole = "student";
    currentClass = document.getElementById("studentClass").value;
    openDashboard();
});

// Admin Login (Replace with Django authentication endpoint later)
adminForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = document.getElementById("adminUser").value.trim();
    const pass = document.getElementById("adminPass").value.trim();

    if (user === "admin" && pass === "admin123") {
        currentRole = "admin";
        currentClass = adminClassSwitcher.value;
        loginError.classList.add("hidden");
        adminForm.reset();
        openDashboard();
    } else {
        loginError.classList.remove("hidden");
    }
});

function openDashboard() {
    authSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");

    classSubtitle.textContent = classLabels[currentClass];

    if (currentRole === "admin") {
        roleBadge.textContent = "Admin";
        roleBadge.classList.add("admin");
        addClassBtn.classList.remove("hidden");
        adminClassSwitcher.classList.remove("hidden");
    } else {
        roleBadge.textContent = "Student";
        roleBadge.classList.remove("admin");
        addClassBtn.classList.add("hidden");
        adminClassSwitcher.classList.add("hidden");
    }

    renderTimetable();
}

logoutBtn.addEventListener("click", function () {
    currentRole = null;
    dashboardSection.classList.add("hidden");
    authSection.classList.remove("hidden");
});

// Admin switches between branches/semesters
adminClassSwitcher.addEventListener("change", function () {
    currentClass = this.value;
    classSubtitle.textContent = classLabels[currentClass];
    renderTimetable();
});

// ================= TIMETABLE RENDERING =================
function renderTimetable() {
    tbody.innerHTML = "";
    const filteredData = scheduleData.filter(item => item.classCode === currentClass);

    days.forEach(day => {
        const row = document.createElement("tr");

        const dayCell = document.createElement("td");
        dayCell.textContent = day;
        row.appendChild(dayCell);

        timeSlots.forEach(slot => {
            const cell = document.createElement("td");

            if (slot === "01:25 - 02:10") {
                cell.className = "lunch-break";
                cell.textContent = "LUNCH";
                row.appendChild(cell);
                return;
            }

            const classEntry = filteredData.find(item => item.day === day && item.timeSlot === slot);

            if (classEntry) {
                // Only show the delete button if logged in as Admin
                const deleteButtonHTML = currentRole === "admin"
                    ? `<button class="delete-btn" onclick="deleteClass(${classEntry.id})" title="Remove">&times;</button>`
                    : "";

                cell.innerHTML = `
                    <div class="class-card">
                        ${deleteButtonHTML}
                        <div class="subject">${classEntry.subject}</div>
                        <div class="details">${classEntry.faculty} • ${classEntry.room}</div>
                    </div>
                `;
            } else {
                cell.textContent = "—";
            }

            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });
}

// ================= ADMIN CRUD ACTIONS =================
classForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (currentRole !== "admin") return;

    const newClass = {
        id: Date.now(),
        classCode: currentClass,
        day: document.getElementById("day").value,
        timeSlot: document.getElementById("timeSlot").value,
        subject: document.getElementById("subject").value.trim(),
        faculty: document.getElementById("faculty").value.trim(),
        room: document.getElementById("room").value.trim()
    };

    if (newClass.timeSlot === "01:25 - 02:10") {
        alert("Cannot schedule a class during the lunch break.");
        return;
    }

    const exists = scheduleData.some(
        item => item.classCode === currentClass && item.day === newClass.day && item.timeSlot === newClass.timeSlot
    );
    if (exists) {
        alert("A class is already scheduled in this slot. Delete it first to replace.");
        return;
    }

    scheduleData.push(newClass);
    renderTimetable();
    classForm.reset();
    modal.style.display = "none";
});

function deleteClass(id) {
    if (currentRole !== "admin") return;
    scheduleData = scheduleData.filter(item => item.id !== id);
    renderTimetable();
}

// Modal controls
addClassBtn.onclick = () => (modal.style.display = "flex");
closeModal.onclick = () => (modal.style.display = "none");
window.onclick = (e) => {
    if (e.target === modal) modal.style.display = "none";
};
