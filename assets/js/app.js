const backendUrl = "https://script.google.com/macros/s/AKfycbxqojIdyBxYbFgjBI_JASoP_yEjQn3L61JC1vKYJKxsb0nLt2Nj6Pz5_llY4rPvkeQI/exec";

// DOM Elements
const loginForm = document.getElementById("login-form");
const loginInterface = document.getElementById("login-interface");
const sellerInterface = document.getElementById("seller-interface");
const adminInterface = document.getElementById("admin-interface");
const sellerForm = document.getElementById("seller-form");
const sellerTableBody = document.getElementById("seller-data-table-body");
const adminTableBody = document.getElementById("data-table-body");
const logoutButton = document.getElementById("logout-button");
const adminLogoutButton = document.getElementById("admin-logout-button");
const sellerUserId = document.getElementById("seller-user-id");
const adminUserId = document.getElementById("admin-user-id");
const editModal = document.getElementById("edit-modal");
const closeModal = document.getElementById("close-modal");
const editForm = document.getElementById("edit-form");
const themeToggle = document.getElementById("theme-toggle");
const themeStorageKey = "gf-theme";

// Hardcoded users (replace with your own authentication later)
const users = [
  { username: "seller1", password: "1234", role: "Seller", name: "Seller One" },
  { username: "admin1", password: "1234", role: "Admin", name: "Admin One" }
];

// Message function
function showMessage(msg, type = "success") {
  const messageBox = document.getElementById("message-box");
  messageBox.innerText = msg;
  messageBox.className = `fixed top-5 right-5 p-4 rounded-lg text-white z-50 ${type === "error" ? "bg-red-600" : "bg-green-600"}`;
  messageBox.classList.remove("hidden");
  setTimeout(() => messageBox.classList.add("hidden"), 3000);
}

// Fetch tickets from backend
async function fetchTickets() {
  try {
    const res = await fetch(backendUrl);
    const data = await res.json();
    return data;
  } catch (err) {
    showMessage("Failed to fetch tickets!", "error");
    return [];
  }
}

// Theme handling
const storedTheme = localStorage.getItem(themeStorageKey);
if (storedTheme === "light") document.body.classList.add("light");
function updateThemeToggleLabel() {
  if (!themeToggle) return;
  const isLight = document.body.classList.contains("light");
  const label = themeToggle.querySelector(".toggle-label");
  const icon = themeToggle.querySelector(".toggle-icon");
  if (label) label.textContent = isLight ? "Light mode" : "Dark mode";
  if (icon) icon.textContent = isLight ? "☀️" : "🌙";
}
updateThemeToggleLabel();
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isLight = document.body.classList.toggle("light");
    localStorage.setItem(themeStorageKey, isLight ? "light" : "dark");
    updateThemeToggleLabel();
  });
}

// Login
loginForm.addEventListener("submit", e => {
  e.preventDefault();
  const username = loginForm.username.value.trim();
  const password = loginForm.password.value.trim();
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return showMessage("Invalid username or password!", "error");

  loginInterface.classList.add("hidden");
  if (user.role === "Seller") {
    sellerInterface.classList.remove("hidden");
    sellerUserId.textContent = user.name;
    renderSellerTable(user.name);
  } else {
    adminInterface.classList.remove("hidden");
    adminUserId.textContent = user.name;
    renderAdminTable();
  }
  showMessage(`Welcome ${user.name}!`);
});

// Logout
logoutButton.addEventListener("click", () => {
  sellerInterface.classList.add("hidden");
  loginInterface.classList.remove("hidden");
  showMessage("Logged out successfully!");
});
adminLogoutButton.addEventListener("click", () => {
  adminInterface.classList.add("hidden");
  loginInterface.classList.remove("hidden");
  showMessage("Logged out successfully!");
});

// Render Seller Table
async function renderSellerTable(username) {
  const tickets = await fetchTickets();
  const myTickets = tickets.filter(t => t.seller === username);
  sellerTableBody.innerHTML = "";
  if (myTickets.length === 0) {
    sellerTableBody.innerHTML = `<tr><td colspan="9" class="text-center text-gray-500 py-2">No tickets yet</td></tr>`;
    return;
  }
  myTickets.forEach(t => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${t.ticketNumber}</td>
      <td>${t.studentName}</td>
      <td>${t.studentId}</td>
      <td>${t.email}</td>
      <td>${t.phoneNumber}</td>
      <td>${t.batch}</td>
      <td>${t.department}</td>
      <td>${t.transportRoute}</td>
      <td>${t.role}</td>
    `;
    sellerTableBody.appendChild(row);
  });
}

// Render Admin Table
async function renderAdminTable() {
  const tickets = await fetchTickets();
  adminTableBody.innerHTML = "";
  if (tickets.length === 0) {
    adminTableBody.innerHTML = `<tr><td colspan="10" class="text-center text-gray-500 py-2">No tickets yet</td></tr>`;
    return;
  }
  tickets.forEach((t, i) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${t.ticketNumber}</td>
      <td>${t.studentName}</td>
      <td>${t.studentId}</td>
      <td>${t.email}</td>
      <td>${t.phoneNumber}</td>
      <td>${t.batch}</td>
      <td>${t.department}</td>
      <td>${t.transportRoute}</td>
      <td>${t.role}</td>
      <td>
        <button class="edit-btn text-blue-600" data-index="${i}">Edit</button>
        <button class="delete-btn text-red-600 ml-2" data-index="${i}">Delete</button>
      </td>
    `;
    adminTableBody.appendChild(row);
  });
}

// Save Ticket
sellerForm.addEventListener("submit", async e => {
  e.preventDefault();
  const data = {
    ticketNumber: sellerForm.ticketNumber.value,
    studentName: sellerForm.studentName.value,
    studentId: sellerForm.studentId.value,
    phoneNumber: sellerForm.phoneNumber.value,
    email: sellerForm.email.value,
    batch: sellerForm.batch.value,
    department: sellerForm.department.value,
    transportRoute: sellerForm.transportRoute.value,
    role: sellerForm.role.value,
    seller: sellerUserId.textContent
  };

  try {
    const res = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Request failed");
    showMessage("Ticket saved!");
    sellerForm.reset();
    renderSellerTable(sellerUserId.textContent);
    renderAdminTable();
  } catch (err) {
    showMessage("Failed to save ticket!", "error");
  }
});

// Admin Edit/Delete
adminTableBody.addEventListener("click", async e => {
  const idx = e.target.dataset.index;
  const tickets = await fetchTickets();
  if (e.target.classList.contains("edit-btn")) {
    const t = tickets[idx];
    document.getElementById("edit-doc-id").value = idx;
    document.getElementById("edit-ticket-number").value = t.ticketNumber;
    document.getElementById("edit-student-name").value = t.studentName;
    document.getElementById("edit-student-id").value = t.studentId;
    document.getElementById("edit-phone-number").value = t.phoneNumber;
    document.getElementById("edit-email").value = t.email;
    document.getElementById("edit-batch").value = t.batch;
    document.getElementById("edit-department").value = t.department;
    document.getElementById("edit-transport-route").value = t.transportRoute;
    document.getElementById("edit-role").value = t.role;
    editModal.classList.remove("hidden");
  }
  if (e.target.classList.contains("delete-btn")) {
    if (confirm("Are you sure to delete this ticket?")) {
      const data = { action: "delete", index: idx };
      const res = await fetch(backendUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });
      if (!res.ok) return showMessage("Failed to delete ticket!", "error");
      showMessage("Ticket deleted");
      renderAdminTable();
      renderSellerTable(sellerUserId.textContent);
    }
  }
});

// Edit Modal Submit
editForm.addEventListener("submit", async e => {
  e.preventDefault();
  const idx = document.getElementById("edit-doc-id").value;
  const data = {
    action: "edit",
    index: idx,
    ticketNumber: document.getElementById("edit-ticket-number").value,
    studentName: document.getElementById("edit-student-name").value,
    studentId: document.getElementById("edit-student-id").value,
    phoneNumber: document.getElementById("edit-phone-number").value,
    email: document.getElementById("edit-email").value,
    batch: document.getElementById("edit-batch").value,
    department: document.getElementById("edit-department").value,
    transportRoute: document.getElementById("edit-transport-route").value,
    role: document.getElementById("edit-role").value
  };
  const res = await fetch(backendUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });
  if (!res.ok) return showMessage("Failed to update ticket!", "error");
  editModal.classList.add("hidden");
  showMessage("Ticket updated!");
  renderAdminTable();
  renderSellerTable(sellerUserId.textContent);
});

// Close Modal
closeModal.addEventListener("click", () => editModal.classList.add("hidden"));
