
// SIGN UP
const signupForm = document.getElementById("signup-form");

if (signupForm) {
    signupForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("fullname").value.trim();
        const community = document.getElementById("community").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm-password").value;
        const message = document.getElementById("message");

        if (password !== confirmPassword) {
            message.style.color = "red";
            message.textContent = "Passwords do not match!";
            return;
        }

        const user = {
            name: name,
            community: community,
            email: email,
            password: password
        };

        localStorage.setItem("fixflowUser", JSON.stringify(user));

        window.location.href = "home.html";
    });
}


// LOG IN
const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const message = document.getElementById("message");

        const savedUser = JSON.parse(localStorage.getItem("fixflowUser"));

        if (savedUser && savedUser.email === email && savedUser.password === password) {
            window.location.href = "home.html";
        } else {
            message.style.color = "red";
            message.textContent = "Incorrect email or password!";
        }
    });
}


// DISPLAY RESIDENT NAME ON HOME PAGE
const greeting = document.getElementById("resident-name");

if (greeting) {
    const savedUser = JSON.parse(localStorage.getItem("fixflowUser"));

    if (savedUser) {
        greeting.textContent = savedUser.name;
    } else {
        greeting.textContent = "there";
    }
}


// REPORT A MAINTENANCE ISSUE

const reportForm = document.getElementById("report-form");

if (reportForm) {
    reportForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const issueType = document.getElementById("issue-type").value;
        const description = document.getElementById("description").value;
        const location = document.getElementById("location").value;
        const photo = document.getElementById("photo").files[0];

        const user = JSON.parse(localStorage.getItem("fixflowUser")) || {};
        
        const request = {
            id: Date.now(),
            community: user.community || "Community not provided",
            type: issueType,
            description: description,
            location: location,
            photoName: photo ? photo.name : "",
            status: "Reported",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        let requests = JSON.parse(localStorage.getItem("fixflowRequests")) || [];

        requests.push(request);

        localStorage.setItem("fixflowRequests", JSON.stringify(requests));

        // Create a notification for the submitted request
const notifications = getFixFlowNotifications();

notifications.push({
    id: Date.now(),
    title: "Request submitted!",
    message: `Your ${request.type} maintenance request has been submitted successfully.`,
    createdAt: new Date().toISOString(),
    read: false
});

localStorage.setItem("fixflowNotifications", JSON.stringify(notifications));

        document.getElementById("report-message").style.color = "green";
        document.getElementById("report-message").textContent =
            "Your maintenance request has been submitted!";

        reportForm.reset();
    });
}


// TRACK REQUESTS PAGE

const requestsContainer = document.getElementById("requests-container");

if (requestsContainer) {

    const requests = JSON.parse(
        localStorage.getItem("fixflowRequests")
    ) || [];

    if (requests.length === 0) {

        requestsContainer.innerHTML = `
            <div class="empty-requests">
                <h2>No requests yet!</h2>
                <p>Your maintenance requests will appear here once submitted.</p>
                <a href="report.html">Report an issue</a>
            </div>
        `;

    } else {

        requestsContainer.innerHTML = "";

        requests.slice().reverse().forEach(function(request) {

            const stages = ["Reported", "Assigned", "In progress", "Resolved"];

            let status = request.status || "Reported";

            if (status === "Completed") {
                status = "Resolved";
            }

            let currentStage = stages.indexOf(status);

            if (currentStage < 0) {
                currentStage = 0;
            }

            const updatedDate = new Date(request.updatedAt || request.createdAt);
            const reportedDate = new Date(request.createdAt);

            const formatDate = function(date) {
                return date.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                });
            };

            const formatTime = function(date) {
                return date.toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit"
                });
            };

            const card = document.createElement("div");
            card.className = "tracking-card";

            const escapeHTML = function(value) {
                return String(value || "").replace(/[&<>"']/g, function(char) {
                    return {
                        "&": "&amp;",
                        "<": "&lt;",
                        ">": "&gt;",
                        '"': "&quot;",
                        "'": "&#39;"
                    }[char];
                });
            };

            const progressHTML = stages.map(function(stage, index) {
                let circleClass = "";

                if (index < currentStage) {
                    circleClass = "done";
                } else if (index === currentStage) {
                    circleClass = "current";
                }

                const symbol = index < currentStage ? "✓" : "";

                return `
                    <div class="progress-step">
                        <div class="progress-circle ${circleClass}">${symbol}</div>
                        <span class="progress-label">${stage}</span>
                    </div>
                    ${index < stages.length - 1 ? '<div class="progress-line"></div>' : ''}
                `;
            }).join("");

            card.innerHTML = `
                <h2>${escapeHTML(request.type)}</h2>

                <p class="tracking-number">Request #${escapeHTML(request.id)}</p>

                <p>Reported ${formatDate(reportedDate)}</p>

                <div class="progress-track">
                    ${progressHTML}
                </div>

                <div class="tracking-details">
                    <p><strong>Description:</strong> ${escapeHTML(request.description)}</p>
                    <p><strong>Location:</strong> ${escapeHTML(request.location)}</p>

                    <p><strong>Latest update:</strong><br>
                    ${formatDate(updatedDate)}, ${formatTime(updatedDate)}</p>

                    <p>${currentStage === 0
                        ? "Your request has been received and is awaiting assignment."
                        : currentStage === 1
                        ? "Your request has been assigned to the maintenance team."
                        : currentStage === 2
                        ? "Your maintenance request is currently in progress."
                        : "Your maintenance request has been resolved."
                    }</p>

                    <p><strong>Scheduled date:</strong><br>
${request.scheduledDate
    ? formatDate(new Date(request.scheduledDate))
    : "Not scheduled yet"}</p>

<p><strong>Scheduled time:</strong><br>
${request.scheduledTime
    ? new Date("2000-01-01T" + request.scheduledTime).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit"
    })
    : "Not scheduled yet"}</p>

<p><strong>Assigned worker:</strong><br>
${request.assignedWorker
    ? escapeHTML(request.assignedWorker)
    : "Not assigned yet"}</p>

                </div>

                <button type="button" class="contact-button">
                    Contact maintenance
                </button>
            `;

            card.querySelector(".contact-button").addEventListener("click", function() {
                alert("Please contact your apartment maintenance office for assistance.");
            });

            requestsContainer.appendChild(card);

        });

    }
}


/* NOTIFICATIONS PAGE */

function getFixFlowNotifications() {
    return JSON.parse(localStorage.getItem("fixflowNotifications")) || [];
}

function displayNotifications() {
    const container = document.getElementById("notifications-container");

    if (!container) return;

    const notifications = getFixFlowNotifications();

    if (notifications.length === 0) {
        container.innerHTML = `
            <div class="empty-notifications">
                <div style="font-size: 35px;">🔔</div>
                <h3>You're all caught up!</h3>
                <p>New updates about your maintenance requests will appear here.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = notifications.slice().reverse().map(notification => `
        <div class="notification-card ${notification.read ? "" : "unread"}">
            <div class="notification-icon">🔧</div>
            <div class="notification-content">
                <h3>${notification.title}</h3>
                <p>${notification.message}</p>
                <div class="notification-time">
                    ${new Date(notification.createdAt).toLocaleString()}
                </div>
                ${notification.read ? "" : `
                    <button class="mark-read-button"
                        onclick="markNotificationRead(${notification.id})">
                        Mark as read
                    </button>
                `}
            </div>
        </div>
    `).join("");
}

function markNotificationRead(id) {
    const notifications = getFixFlowNotifications();

    const updatedNotifications = notifications.map(notification => {
        if (notification.id === id) {
            notification.read = true;
        }
        return notification;
    });

    localStorage.setItem("fixflowNotifications", JSON.stringify(updatedNotifications));
    displayNotifications();
}

displayNotifications();


/* PROFILE PAGE */

const profileName = document.getElementById("profile-name");

if (profileName) {
    const savedUser = JSON.parse(localStorage.getItem("fixflowUser"));

    if (savedUser) {
        profileName.textContent = savedUser.name;
        document.getElementById("profile-fullname").textContent = savedUser.name;
        document.getElementById("profile-community").textContent = savedUser.community;
        document.getElementById("profile-email").textContent = savedUser.email;
    } else {
        profileName.textContent = "Guest";
        document.getElementById("profile-fullname").textContent = "Not available";
        document.getElementById("profile-community").textContent = "Not available";
        document.getElementById("profile-email").textContent = "Not available";
    }
}


/* STAFF LOGIN */

const staffLoginForm = document.getElementById("staff-login-form");

if (staffLoginForm) {
    staffLoginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const staffId = document.getElementById("staff-id").value.trim();
        const password = document.getElementById("staff-password").value;
        const message = document.getElementById("staff-login-message");

        if (staffId === "staff01" && password === "fixflow123") {
            window.location.href = "staff-dashboard.html";
        } else {
            message.style.color = "red";
            message.textContent = "Incorrect Staff ID or password!";
        }
    });
}


/* STAFF DASHBOARD */

const staffRequestsContainer = document.getElementById("staff-requests-container");


if (staffRequestsContainer) {

    function displayStaffRequests() {

        const requests = JSON.parse(
            localStorage.getItem("fixflowRequests")
        ) || [];

        document.getElementById("total-requests").textContent = requests.length;

        if (requests.length === 0) {
            staffRequestsContainer.innerHTML = `
                <div class="staff-empty-message">
                    <h2>No requests yet!</h2>
                    <p>Resident maintenance requests will appear here.</p>
                </div>
            `;
            return;
        }

        function escapeStaffHTML(value) {
            return String(value || "").replace(/[&<>"']/g, function(char) {
                return {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                }[char];
            });
        }

        staffRequestsContainer.innerHTML = requests.slice().reverse().map(request => {

            const status = request.status || "Reported";

            return `
                <div class="staff-request-card">

                    <h2>${escapeStaffHTML(request.type)}</h2>

                    <p><strong>Community:</strong> ${escapeStaffHTML(request.community || "Community not provided")}</p>

                    <p><strong>Request ID:</strong> ${escapeStaffHTML(request.id)}</p>

                    <p><strong>Description:</strong><br>
                    ${escapeStaffHTML(request.description)}</p>

                    <p><strong>Location:</strong><br>
                    ${escapeStaffHTML(request.location)}</p>

                    <p><strong>Current status:</strong> ${escapeStaffHTML(status)}</p>

                    <label for="status-${request.id}">Update request status:</label>

                    <select class="staff-status-select" id="status-${request.id}">
                        <option value="Reported" ${status === "Reported" ? "selected" : ""}>Reported</option>
                        <option value="Assigned" ${status === "Assigned" ? "selected" : ""}>Assigned</option>
                        <option value="In progress" ${status === "In progress" ? "selected" : ""}>In Progress</option>
                        <option value="Resolved" ${status === "Resolved" || status === "Completed" ? "selected" : ""}>Resolved</option>
                    </select>

                    <label for="worker-${request.id}">Assigned worker:</label>
                    <input
                        type="text"
                        class="staff-status-select"
                        id="worker-${request.id}"
                        value="${escapeStaffHTML(request.assignedWorker)}"
                        placeholder="Enter worker's name"
                    >

                    <label for="date-${request.id}">Scheduled date:</label>
                    <input
                        type="date"
                        class="staff-status-select"
                        id="date-${request.id}"
                        value="${escapeStaffHTML(request.scheduledDate)}"
                    >

                    <label for="time-${request.id}">Scheduled time:</label>
                    <input
                        type="time"
                        class="staff-status-select"
                        id="time-${request.id}"
                        value="${escapeStaffHTML(request.scheduledTime)}"
                    >

                    <button class="staff-update-button" data-id="${request.id}">
                        Save Updates
                    </button>

                    <p class="staff-update-message" id="message-${request.id}"></p>

                </div>
            `;
        }).join("");

        staffRequestsContainer.querySelectorAll(".staff-update-button").forEach(button => {

            button.addEventListener("click", function() {

                const requestId = Number(this.dataset.id);

                const selectedStatus = document.getElementById(`status-${requestId}`).value;
                const assignedWorker = document.getElementById(`worker-${requestId}`).value.trim();
                const scheduledDate = document.getElementById(`date-${requestId}`).value;
                const scheduledTime = document.getElementById(`time-${requestId}`).value;

                const savedRequests = JSON.parse(
                    localStorage.getItem("fixflowRequests")
                ) || [];

                const request = savedRequests.find(item => item.id === requestId);

                if (!request) return;

                const oldStatus = request.status || "Reported";

                const changed =
                    oldStatus !== selectedStatus ||
                    (request.assignedWorker || "") !== assignedWorker ||
                    (request.scheduledDate || "") !== scheduledDate ||
                    (request.scheduledTime || "") !== scheduledTime;

                if (!changed) {
                    document.getElementById(`message-${requestId}`).textContent =
                        "No changes were made.";
                    return;
                }

                request.status = selectedStatus;
                request.assignedWorker = assignedWorker;
                request.scheduledDate = scheduledDate;
                request.scheduledTime = scheduledTime;
                request.updatedAt = new Date().toISOString();

                localStorage.setItem(
                    "fixflowRequests",
                    JSON.stringify(savedRequests)
                );

                const notifications = JSON.parse(
                    localStorage.getItem("fixflowNotifications")
                ) || [];

                notifications.push({
                    id: Date.now(),
                    title: "Maintenance request updated!",
                    message: `Your ${request.type} request has been updated. Current status: ${selectedStatus}.`,
                    createdAt: new Date().toISOString(),
                    read: false
                });

                localStorage.setItem(
                    "fixflowNotifications",
                    JSON.stringify(notifications)
                );

                displayStaffRequests();
            });
        });
    }

    displayStaffRequests();
}


// RESIDENT HOMEPAGE - LATEST REQUESTS AND UPDATES

const homeRequestsContainer = document.getElementById("home-requests-container");
const homeUpdatesContainer = document.getElementById("home-updates-container");

function timeAgo(dateValue) {
    if (!dateValue) return "Time unavailable";

    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return "Time unavailable";

    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

    if (seconds < 60) return "Just now";
    if (seconds < 3600) return Math.floor(seconds / 60) + " minutes ago";
    if (seconds < 86400) return Math.floor(seconds / 3600) + " hours ago";
    if (seconds < 604800) return Math.floor(seconds / 86400) + " days ago";

    return date.toLocaleDateString("en-GB");
}

function displayHomeRequests() {
    if (!homeRequestsContainer) return;

    const requests = JSON.parse(
        localStorage.getItem("fixflowRequests")
    ) || [];

    if (requests.length === 0) {
        homeRequestsContainer.innerHTML = `
            <div class="request-item">
                <p>No maintenance requests yet!</p>
                <a href="report.html">Report an issue</a>
            </div>
        `;
        return;
    }

    homeRequestsContainer.innerHTML = requests
        .slice()
        .reverse()
        .slice(0, 3)
        .map(request => {

            const status = request.status || "Reported";

            let statusClass = "orange";
            let statusText = status;

            if (status === "Reported") {
                statusClass = "red";
            } else if (status === "Resolved" || status === "Completed") {
                statusClass = "green";
                statusText = "Completed!";
            } else if (status === "Assigned") {
                statusClass = "orange";
            } else if (status === "In progress") {
                statusClass = "orange";
            }

            return `
                <div class="request-item">
                    <strong>${escapeHomeHTML(request.type)}</strong>
                    <p>
                        <span class="status-square ${statusClass}"></span>
                        ${escapeHomeHTML(statusText)}
                    </p>
                    <small>Updated ${timeAgo(request.updatedAt || request.createdAt)}</small>
                    <a href="requests.html">View request</a>
                </div>
            `;
        }).join("");
}

function displayHomeUpdates() {
    if (!homeUpdatesContainer) return;

    const notifications = JSON.parse(
        localStorage.getItem("fixflowNotifications")
    ) || [];

    if (notifications.length === 0) {
        homeUpdatesContainer.innerHTML = `
            <div class="update-item">
                <p>No recent updates yet!</p>
            </div>
        `;
        return;
    }

    homeUpdatesContainer.innerHTML = notifications
        .slice()
        .reverse()
        .slice(0, 2)
        .map(notification => `
            <div class="update-item">
                <p>${escapeHomeHTML(notification.message)}</p>
                <small>${timeAgo(notification.createdAt)}</small>
                <a href="requests.html">View request</a>
            </div>
        `).join("");
}

function escapeHomeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

displayHomeRequests();
displayHomeUpdates();
