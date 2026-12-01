// ==========================================
// BSU SMARTNOTIFY
// JavaScript Functionality
// ==========================================

// ADMIN REGISTRATION CODE (DEMO ONLY)
const ADMIN_CODE = "BSU-ADMIN-2026";

// DEFAULT PROFILE IMAGE
const DEFAULT_IMAGE = "https://via.placeholder.com/150";

// DATABASE STORAGE (LOCAL STORAGE)
let users = JSON.parse(localStorage.getItem("bsuUsers")) || [];
let schedules = JSON.parse(localStorage.getItem("bsuSchedules")) || [];
let announcements = JSON.parse(localStorage.getItem("bsuAnnouncements")) || [];
let events = JSON.parse(localStorage.getItem("bsuEvents")) || [];
let notifications = JSON.parse(localStorage.getItem("bsuNotifications")) || [];
let currentUser = JSON.parse(sessionStorage.getItem("bsuCurrentUser")) || null;


// SAVE DATA
function saveData() {
    localStorage.setItem("bsuUsers", JSON.stringify(users));
    localStorage.setItem("bsuSchedules", JSON.stringify(schedules));
    localStorage.setItem("bsuAnnouncements", JSON.stringify(announcements));
    localStorage.setItem("bsuEvents", JSON.stringify(events));
    localStorage.setItem("bsuNotifications", JSON.stringify(notifications));
}


// ==========================================
// MESSAGES AND CONFIRMATION
// In-page, because some browsers block alert() and confirm().
// ==========================================

let messageTimer;

function showMessage(text) {
    const box = document.getElementById("messageBox");

    box.textContent = text;
    box.classList.add("show");

    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => box.classList.remove("show"), 4000);
}

function askConfirm(text, onConfirm) {
    const dialog = document.getElementById("confirmDialog");

    document.getElementById("confirmText").textContent = text;

    dialog.returnValue = "";
    dialog.onclose = function () {
        if (dialog.returnValue === "yes") onConfirm();
    };

    dialog.showModal();
}


// ==========================================
// LOGIN AND SIGNUP
// ==========================================

function showLogin() {
    document.getElementById("loginForm").classList.remove("hidden");
    document.getElementById("signupForm").classList.add("hidden");
}

function showSignup() {
    document.getElementById("signupForm").classList.remove("hidden");
    document.getElementById("loginForm").classList.add("hidden");
}


// SHOW ADMIN CODE FIELD
function updateAdminCodeField() {
    const adminCode = document.getElementById("adminCode");

    if (document.getElementById("signupRole").value === "admin") {
        adminCode.classList.remove("hidden");
        adminCode.required = true;
    } else {
        adminCode.classList.add("hidden");
        adminCode.required = false;
        adminCode.value = "";
    }
}

document.getElementById("signupRole").addEventListener("change", updateAdminCodeField);


// SIGNUP FUNCTION
document.getElementById("signupForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;
    const role = document.getElementById("signupRole").value;
    const code = document.getElementById("adminCode").value.trim();

    if (users.some(user => user.email === email)) {
        showMessage("This email is already registered!");
        return;
    }

    if (role === "admin" && code !== ADMIN_CODE) {
        showMessage("Invalid Admin Registration Code!");
        return;
    }

    // First admin is approved automatically.
    // Later admin registrations require approval.
    const firstAdmin = !users.some(user =>
        user.role === "admin" && user.status === "approved"
    );

    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: password,
        role: role,
        status: role === "student" || firstAdmin ? "approved" : "pending",
        profile: DEFAULT_IMAGE
    };

    users.push(newUser);
    saveData();

    if (role === "admin" && !firstAdmin) {
        showMessage("Admin registration submitted. Please wait for approval.");
    } else {
        showMessage("Account created successfully!");
    }

    this.reset();
    updateAdminCodeField();
    showLogin();
});


// LOGIN FUNCTION
document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const user = users.find(user =>
        user.email === email && user.password === password
    );

    if (!user) {
        showMessage("Incorrect email or password!");
        return;
    }

    if (user.status === "pending") {
        showMessage("Your admin account is waiting for approval.");
        return;
    }

    if (user.status === "rejected") {
        showMessage("Your admin registration was rejected.");
        return;
    }

    currentUser = user;
    sessionStorage.setItem("bsuCurrentUser", JSON.stringify(currentUser));

    this.reset();

    openDashboard();
});


// ==========================================
// DASHBOARD
// ==========================================

function openDashboard() {

    document.getElementById("messageBox").classList.remove("show");

    document.getElementById("authContainer").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");

    updateUserInformation();
    updateDashboard();
    showSection("home");

    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
}


// UPDATE USER INFORMATION
function updateUserInformation() {

    document.getElementById("sidebarName").textContent = currentUser.name;
    document.getElementById("sidebarRole").textContent = currentUser.role;

    document.getElementById("sidebarProfile").src =
        currentUser.profile || DEFAULT_IMAGE;

    document.getElementById("profilePicture").src =
        currentUser.profile || DEFAULT_IMAGE;

    document.getElementById("profileName").textContent = currentUser.name;
    document.getElementById("profileEmail").textContent = currentUser.email;
    document.getElementById("profileRole").textContent =
        currentUser.role.toUpperCase();

    const adminMenu = document.getElementById("adminMenu");

    if (currentUser.role === "admin") {
        adminMenu.classList.remove("hidden");
    } else {
        adminMenu.classList.add("hidden");
    }
}


// SHOW DASHBOARD SECTIONS
function showSection(sectionId) {

    if (sectionId === "admin" && currentUser.role !== "admin") {
        showMessage("Admin access only!");
        return;
    }

    document.querySelectorAll(".content-section").forEach(section => {
        section.classList.add("hidden");
    });

    const selectedSection = document.getElementById(sectionId);

    if (selectedSection) {
        selectedSection.classList.remove("hidden");
    }

    if (sectionId === "schedule") {
        displaySchedules();
    }

    if (sectionId === "announcements") {
        displayAnnouncements();
    }

    if (sectionId === "events") {
        displayEvents();
    }

    if (sectionId === "notifications") {
        displayNotifications();
    }

    if (sectionId === "admin") {
        displayAdminRequests();
    }
}


// UPDATE DASHBOARD COUNTS
function updateDashboard() {

    const userSchedules = schedules.filter(item =>
        item.userId === currentUser.id
    );

    document.getElementById("announcementCount").textContent =
        announcements.length;

    document.getElementById("scheduleCount").textContent =
        userSchedules.length;

    document.getElementById("eventCount").textContent =
        events.length;

    displayRecentAnnouncements();
}


// ==========================================
// MY SCHEDULE
// ==========================================

document.getElementById("scheduleForm").addEventListener("submit", function (e) {

    e.preventDefault();

    const subject = document.getElementById("subject").value.trim();
    const room = document.getElementById("scheduleRoom").value.trim();
    const day = document.getElementById("scheduleDay").value;
    const start = document.getElementById("startTime").value;
    const end = document.getElementById("endTime").value;

    if (start >= end) {
        showMessage("End time must be later than start time!");
        return;
    }

    const newSchedule = {
        id: Date.now(),
        userId: currentUser.id,
        subject: subject,
        room: room,
        day: day,
        start: start,
        end: end
    };

    schedules.push(newSchedule);

    saveData();

    this.reset();

    displaySchedules();
    updateDashboard();

    showMessage("Class schedule added successfully!");
});


// DISPLAY SCHEDULES
function displaySchedules() {

    const list = document.getElementById("scheduleList");

    const userSchedules = schedules.filter(item =>
        item.userId === currentUser.id
    );

    if (userSchedules.length === 0) {
        list.innerHTML = "<p>No class schedules added yet.</p>";
        return;
    }

    list.innerHTML = "";

    const days = [
        "Monday", "Tuesday", "Wednesday",
        "Thursday", "Friday", "Saturday"
    ];

    userSchedules.sort((a, b) => {
        return days.indexOf(a.day) - days.indexOf(b.day) ||
            a.start.localeCompare(b.start);
    });

    userSchedules.forEach(item => {

        list.innerHTML += `
            <div class="schedule-card">

                <div>
                    <h3>${escapeHTML(item.subject)}</h3>

                    <p><strong>Day:</strong> ${escapeHTML(item.day)}</p>

                    <p><strong>Room:</strong> ${escapeHTML(item.room)}</p>

                    <p><strong>Time:</strong>
                    ${escapeHTML(item.start)} - ${escapeHTML(item.end)}</p>
                </div>

                <button class="delete-btn"
                onclick="deleteSchedule(${item.id})">
                    Delete
                </button>

            </div>
        `;
    });
}


// DELETE SCHEDULE
function deleteSchedule(id) {

    askConfirm("Are you sure you want to delete this schedule?", function () {

        schedules = schedules.filter(item =>
            !(item.id === id && item.userId === currentUser.id)
        );

        saveData();

        displaySchedules();
        updateDashboard();
    });
}


// ==========================================
// ANNOUNCEMENTS
// ==========================================

document.getElementById("announcementForm").addEventListener("submit", function (e) {

    e.preventDefault();

    if (currentUser.role !== "admin") {
        showMessage("Admin access only!");
        return;
    }

    const title = document.getElementById("announcementTitle").value.trim();
    const message = document.getElementById("announcementMessage").value.trim();

    const newAnnouncement = {
        id: Date.now(),
        title: title,
        message: message,
        author: currentUser.name,
        date: new Date().toLocaleDateString()
    };

    announcements.unshift(newAnnouncement);

    notifications.unshift({
        id: Date.now() + 1,
        message: "New announcement: " + title,
        date: new Date().toLocaleDateString()
    });

    saveData();

    this.reset();

    displayAnnouncements();
    updateDashboard();

    showMessage("Announcement published successfully!");
});


// DISPLAY ANNOUNCEMENTS
function displayAnnouncements() {

    const list = document.getElementById("announcementList");

    if (announcements.length === 0) {
        list.innerHTML = "<p>No announcements available.</p>";
        return;
    }

    list.innerHTML = "";

    announcements.forEach(item => {

        list.innerHTML += `
            <div class="announcement-card">

                <h3>${escapeHTML(item.title)}</h3>

                <p>${escapeHTML(item.message)}</p>

                <small>Posted by: ${escapeHTML(item.author)}</small>
                <br>
                <small>Date: ${escapeHTML(item.date)}</small>

            </div>
        `;
    });
}


// RECENT ANNOUNCEMENTS
function displayRecentAnnouncements() {

    const list = document.getElementById("recentAnnouncements");

    if (announcements.length === 0) {
        list.innerHTML = "<p>No recent announcements.</p>";
        return;
    }

    list.innerHTML = "";

    announcements.slice(0, 3).forEach(item => {

        list.innerHTML += `
            <div class="announcement-card">
                <h3>${escapeHTML(item.title)}</h3>
                <p>${escapeHTML(item.message)}</p>
                <small>${escapeHTML(item.date)}</small>
            </div>
        `;
    });
}


// ==========================================
// CAMPUS EVENTS
// ==========================================

document.getElementById("eventForm").addEventListener("submit", function (e) {

    e.preventDefault();

    if (currentUser.role !== "admin") {
        showMessage("Admin access only!");
        return;
    }

    const title = document.getElementById("eventTitle").value.trim();
    const date = document.getElementById("eventDate").value;
    const description = document.getElementById("eventDescription").value.trim();

    const newEvent = {
        id: Date.now(),
        title: title,
        date: date,
        description: description
    };

    events.unshift(newEvent);

    notifications.unshift({
        id: Date.now() + 2,
        message: "New campus event: " + title,
        date: new Date().toLocaleDateString()
    });

    saveData();

    this.reset();

    displayEvents();
    updateDashboard();

    showMessage("Campus event published successfully!");
});


// DISPLAY EVENTS
function displayEvents() {

    const list = document.getElementById("eventList");

    if (events.length === 0) {
        list.innerHTML = "<p>No campus events available.</p>";
        return;
    }

    list.innerHTML = "";

    events.forEach(item => {

        list.innerHTML += `
            <div class="event-card">

                <h3>${escapeHTML(item.title)}</h3>

                <p><strong>Date:</strong> ${escapeHTML(item.date)}</p>

                <p>${escapeHTML(item.description)}</p>

            </div>
        `;
    });
}


// ==========================================
// NOTIFICATIONS
// ==========================================

function displayNotifications() {

    const list = document.getElementById("notificationList");

    if (notifications.length === 0) {
        list.innerHTML = "<p>No notifications available.</p>";
        return;
    }

    list.innerHTML = "";

    notifications.forEach(item => {

        list.innerHTML += `
            <div class="notification-card">

                <i class="fas fa-bell"></i>

                <p>${escapeHTML(item.message)}</p>

                <small>${escapeHTML(item.date)}</small>

            </div>
        `;
    });
}


// ==========================================
// PROFILE PICTURE
// ==========================================

document.getElementById("profileUpload").addEventListener("change", function (e) {

    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showMessage("Please select an image file.");
        this.value = "";
        return;
    }

    if (file.size > 1024 * 1024) {
        showMessage("Image must not exceed 1MB.");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {

        // currentUser is the same object stored in users.
        const previousProfile = currentUser.profile;

        currentUser.profile = event.target.result;

        try {
            saveData();

            sessionStorage.setItem(
                "bsuCurrentUser",
                JSON.stringify(currentUser)
            );
        } catch (error) {
            // Browser storage is full
            currentUser.profile = previousProfile;
            showMessage("Browser storage is full. Please choose a smaller image.");
            return;
        }

        updateUserInformation();

        showMessage("Profile picture updated successfully!");
    };

    reader.readAsDataURL(file);

    // Allow the same file to be selected again
    this.value = "";
});


// ==========================================
// ADMIN REGISTRATION APPROVAL
// ==========================================

function displayAdminRequests() {

    const list = document.getElementById("adminRequests");

    if (currentUser.role !== "admin") {
        list.innerHTML = "<p>Admin access only.</p>";
        return;
    }

    const pendingAdmins = users.filter(user =>
        user.role === "admin" && user.status === "pending"
    );

    if (pendingAdmins.length === 0) {
        list.innerHTML = "<p>No pending admin requests.</p>";
        return;
    }

    list.innerHTML = "";

    pendingAdmins.forEach(user => {

        list.innerHTML += `
            <div class="content-card">

                <h3>${escapeHTML(user.name)}</h3>

                <p>${escapeHTML(user.email)}</p>

                <button class="primary-btn"
                onclick="approveAdmin(${user.id})">
                    Approve
                </button>

                <button class="delete-btn"
                onclick="rejectAdmin(${user.id})">
                    Reject
                </button>

            </div>
        `;
    });
}


// APPROVE ADMIN
function approveAdmin(id) {

    const user = users.find(user => user.id === id);

    if (!user || user.role !== "admin" || user.status !== "pending") {
        return;
    }

    user.status = "approved";

    saveData();

    displayAdminRequests();

    showMessage("Admin account approved!");
}


// REJECT ADMIN
function rejectAdmin(id) {

    const user = users.find(user => user.id === id);

    if (!user || user.role !== "admin" || user.status !== "pending") {
        return;
    }

    user.status = "rejected";

    saveData();

    displayAdminRequests();

    showMessage("Admin registration rejected.");
}


// ==========================================
// LOGOUT
// ==========================================

function logout() {

    askConfirm("Are you sure you want to logout?", function () {

        currentUser = null;

        sessionStorage.removeItem("bsuCurrentUser");

        document.getElementById("dashboard").classList.add("hidden");
        document.getElementById("authContainer").classList.remove("hidden");

        showLogin();

        showMessage("You have successfully logged out!");
    });
}


// ==========================================
// BASIC HTML ESCAPING
// ==========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


// ==========================================
// SYNC WITH OTHER TABS
// ==========================================

// Without this, a tab would overwrite data saved by another tab.
window.addEventListener("storage", function (e) {

    if (e.storageArea !== localStorage) return;

    users = JSON.parse(localStorage.getItem("bsuUsers")) || [];
    schedules = JSON.parse(localStorage.getItem("bsuSchedules")) || [];
    announcements = JSON.parse(localStorage.getItem("bsuAnnouncements")) || [];
    events = JSON.parse(localStorage.getItem("bsuEvents")) || [];
    notifications = JSON.parse(localStorage.getItem("bsuNotifications")) || [];

    if (!currentUser) return;

    currentUser = users.find(user => user.id === currentUser.id) || currentUser;

    updateUserInformation();
    updateDashboard();
    displaySchedules();
    displayAnnouncements();
    displayEvents();
    displayNotifications();
    displayAdminRequests();
});


// ==========================================
// INITIALIZE SYSTEM
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    saveData();

    if (currentUser) {

        const savedUser = users.find(user =>
            user.id === currentUser.id &&
            user.status === "approved"
        );

        if (savedUser) {
            currentUser = savedUser;

            sessionStorage.setItem(
                "bsuCurrentUser",
                JSON.stringify(currentUser)
            );

            openDashboard();

        } else {

            currentUser = null;
            sessionStorage.removeItem("bsuCurrentUser");

            document.getElementById("authContainer").classList.remove("hidden");
            document.getElementById("dashboard").classList.add("hidden");
        }
    }
});
