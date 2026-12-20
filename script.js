const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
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
    "CSE-AIML-3": "B.Tech CSE-AIML — Semester 3",
    "CSE-AIDS-3": "B.Tech CSE-AIDS — Semester 3",
    "CSE-AIML-5": "B.Tech CSE-AIML — Semester 5",
    "CSE-AIDS-5": "B.Tech CSE-AIDS — Semester 5",
    "CSE-AIML-7": "B.Tech CSE-AIML — Semester 7",
    "CSE-AIDS-7": "B.Tech CSE-AIDS — Semester 7",
};

// State
let currentRole = null; // 'admin' or 'student'
let currentClass = "CSE-AIML-3";
let scheduleData = [];
let editingId = null; // Tracks whether modal is editing an existing class

// DOM Elements
const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");
const studentTab = document.getElementById("studentTab");
const adminTab = document.getElementById("adminTab");
const studentForm = document.getElementById("studentForm");
const adminForm = document.getElementById("adminForm");
const loginError = document.getElementById("loginError");
const loginSuccess = document.getElementById("loginSuccess");
const adminRegisterForm = document.getElementById("adminRegisterForm");
const registerError = document.getElementById("registerError");


const roleBadge = document.getElementById("roleBadge");
const classSubtitle = document.getElementById("classSubtitle");
const adminClassSwitcher = document.getElementById("adminClassSwitcher");
const addClassBtn = document.getElementById("addClassBtn");
const logoutBtn = document.getElementById("logoutBtn");
const tbody = document.getElementById("timetableBody");

const modal = document.getElementById("classModal");
const modalTitle = modal.querySelector("h2");
const closeModal = document.getElementById("closeModal");
const classForm = document.getElementById("classForm");
const submitClassBtn = classForm.querySelector("button[type='submit']");

// ================= AUTH LOGIC =================
function switchAuthTab(tab) {
    loginError.classList.add("hidden");
    loginSuccess.classList.add("hidden");
    registerError.classList.add("hidden");
    adminRegisterForm.classList.add("hidden");

    if (tab.toLowerCase() === "student") {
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

function toggleAdminAuth(mode) {
    loginError.classList.add("hidden");
    loginSuccess.classList.add("hidden");
    registerError.classList.add("hidden");

    if (mode === "register") {
        adminForm.classList.add("hidden");
        adminRegisterForm.classList.remove("hidden");
    } else {
        adminRegisterForm.classList.add("hidden");
        adminForm.classList.remove("hidden");
    }
}

// Admin Sign Up (Creates new admin in phpMyAdmin)
adminRegisterForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const username = document.getElementById("regUser").value.trim();
    const password = document.getElementById("regPass").value.trim();
    const confirmPass = document.getElementById("regConfirmPass").value.trim();

    if (password !== confirmPass) {
        registerError.textContent = "Passwords do not match.";
        registerError.classList.remove("hidden");
        return;
    }

    try {
        const res = await fetch("api/register.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (data.success) {
            adminRegisterForm.reset();
            toggleAdminAuth("login");
            loginSuccess.textContent = data.message;
            loginSuccess.classList.remove("hidden");
        } else {
            registerError.textContent = data.message || "Registration failed.";
            registerError.classList.remove("hidden");
        }
    } catch (err) {
        registerError.textContent = "Server error. Make sure XAMPP is running.";
        registerError.classList.remove("hidden");
    }
});


studentForm.addEventListener("submit", function (e) {
    e.preventDefault();
    currentRole = "student";
    currentClass = document.getElementById("studentClass").value;
    openDashboard();
});

adminForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const username = document.getElementById("adminUser").value.trim();
    const password = document.getElementById("adminPass").value.trim();

    try {
        const res = await fetch("api/login.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (data.success) {
            currentRole = "admin";
            currentClass = adminClassSwitcher.value;
            loginError.classList.add("hidden");
            adminForm.reset();
            openDashboard();
        } else {
            loginError.textContent = data.message || "Invalid username or password.";
            loginError.classList.remove("hidden");
        }
    } catch (err) {
        loginError.textContent = "Server error. Make sure XAMPP Apache & MySQL are running.";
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

    fetchAndRenderTimetable();
}

logoutBtn.addEventListener("click", async function () {
    if (currentRole === "admin") {
        await fetch("api/logout.php");
    }
    currentRole = null;
    dashboardSection.classList.add("hidden");
    authSection.classList.remove("hidden");
});

adminClassSwitcher.addEventListener("change", function () {
    currentClass = this.value;
    classSubtitle.textContent = classLabels[currentClass];
    fetchAndRenderTimetable();
});

// ================= TIMETABLE FETCH & RENDER =================
async function fetchAndRenderTimetable() {
    try {
        const res = await fetch(`api/timetable.php?class_code=${encodeURIComponent(currentClass)}`);
        scheduleData = await res.json();
        renderTimetable();
    } catch (err) {
        console.error("Failed to load timetable:", err);
    }
}

function renderTimetable() {
    tbody.innerHTML = "";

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

            const classEntry = scheduleData.find(item => item.day === day && item.timeSlot === slot);

            if (classEntry) {
                const isAdmin = currentRole === "admin";
                const deleteButtonHTML = isAdmin
                    ? `<button class="delete-btn" onclick="event.stopPropagation(); deleteClass(${classEntry.id})" title="Remove">&times;</button>`
                    : "";

                cell.innerHTML = `
                    <div class="class-card" ${isAdmin ? `style="cursor:pointer;" title="Click to edit" onclick="openEditModal(${classEntry.id})"` : ""}>
                        ${deleteButtonHTML}
                        <div class="subject">${classEntry.subject}</div>
                        <div class="details">${classEntry.faculty} • ${classEntry.room}</div>
                    </div>
                `;
            } else {
                cell.textContent = "—";
                if (currentRole === "admin") {
                    cell.style.cursor = "pointer";
                    cell.title = "Click to add class";
                    cell.onclick = () => openAddModal(day, slot);
                }
            }

            row.appendChild(cell);
        });

        tbody.appendChild(row);
    });
}

// ================= ADMIN MODAL HELPERS =================
function openAddModal(day = "Monday", slot = "10:30 - 11:15") {
    editingId = null;
    classForm.reset();
    document.getElementById("day").value = day;
    document.getElementById("timeSlot").value = slot;
    modalTitle.textContent = "ADD NEW CLASS";
    submitClassBtn.textContent = "Save Class";
    modal.style.display = "flex";
}

function openEditModal(id) {
    const entry = scheduleData.find(item => item.id == id);
    if (!entry) return;

    editingId = entry.id;
    document.getElementById("day").value = entry.day;
    document.getElementById("timeSlot").value = entry.timeSlot;
    document.getElementById("subject").value = entry.subject;
    document.getElementById("faculty").value = entry.faculty;
    document.getElementById("room").value = entry.room;

    modalTitle.textContent = "EDIT CLASS";
    submitClassBtn.textContent = "Update Class";
    modal.style.display = "flex";
}

// ================= ADMIN CRUD ACTIONS =================
classForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (currentRole !== "admin") return;

    const payload = {
        id: editingId,
        classCode: currentClass,
        day: document.getElementById("day").value,
        timeSlot: document.getElementById("timeSlot").value,
        subject: document.getElementById("subject").value.trim(),
        faculty: document.getElementById("faculty").value.trim(),
        room: document.getElementById("room").value.trim()
    };

    if (payload.timeSlot === "01:25 - 02:10") {
        alert("Cannot schedule a class during the lunch break.");
        return;
    }

    try {
        const res = await fetch("api/timetable.php", {
            method: editingId ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (data.success) {
            editingId = null;
            classForm.reset();
            modal.style.display = "none";
            fetchAndRenderTimetable();
        } else {
            alert(data.message || "Could not save class.");
        }
    } catch (err) {
        alert("Error connecting to server.");
    }
});

async function deleteClass(id) {
    if (currentRole !== "admin") return;

    try {
        const res = await fetch(`api/timetable.php?id=${id}`, { method: "DELETE" });
        const data = await res.json();
        if (data.success) {
            fetchAndRenderTimetable();
        } else {
            alert(data.message || "Failed to delete class.");
        }
    } catch (err) {
        alert("Error connecting to server.");
    }
}

// Modal controls
addClassBtn.onclick = () => openAddModal();
closeModal.onclick = () => {
    editingId = null;
    modal.style.display = "none";
};
window.onclick = (e) => {
    if (e.target === modal) {
        editingId = null;
        modal.style.display = "none";
    }
};
