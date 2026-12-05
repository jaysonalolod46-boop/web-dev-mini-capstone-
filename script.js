// Evacuees Registration Center - frontend demonstration only.
// Records are saved in this browser's localStorage. Use a secure backend for production.

const STORAGE_KEY = "erc_evacuee_records_v1";
const SESSION_KEY = "erc_admin_demo_session";
const SHELTER_STORAGE_KEY = "erc_shelters_v1";

// Demo credentials only. Never put production passwords in client-side JavaScript.
const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "admin123";

const $ = (id) => document.getElementById(id);

function readRecords() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error("Could not read saved records:", error);
    return [];
  }
}

function writeRecords(records) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch (error) {
    alert("Could not save this registration in the browser. Storage may be full or unavailable.");
    console.error(error);
    return false;
  }
}

function makeId() {
  return "ERC-" + Date.now().toString(36).toUpperCase() + "-" +
    Math.random().toString(36).slice(2, 6).toUpperCase();
}

function showModal(id) {
  $(id).classList.add("show");
  $(id).setAttribute("aria-hidden", "false");
}

function hideModal(id) {
  $(id).classList.remove("show");
  $(id).setAttribute("aria-hidden", "true");
}

// Public registration
$("registrationForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const record = {
    id: makeId(),
    fullName: $("fullName").value.trim(),
    age: Number($("age").value),
    gender: $("gender").value,
    contact: $("contact").value.trim(),
    occupation: $("occupation").value.trim(),
    familySize: Number($("familySize").value),
    address: $("address").value.trim(),
    emergencyContact: $("emergencyContact").value.trim(),
    dateRegistered: new Date().toISOString()
  };

  if (!record.fullName || !record.address || record.age < 0 ||
      record.age > 120 || record.familySize < 1 || record.familySize > 100) {
    $("registrationMessage").textContent = "Please check the information and try again.";
    return;
  }

  const records = readRecords();
  records.push(record);

  if (!writeRecords(records)) return;

  $("registrationNumber").textContent = "Registration ID: " + record.id;
  $("registrationMessage").textContent = "";
  form.reset();
  showModal("successModal");
});

$("closeSuccessBtn").addEventListener("click", () => hideModal("successModal"));

// Admin login
$("openLoginBtn").addEventListener("click", () => {
  $("loginError").textContent = "";
  showModal("loginModal");
  $("username").focus();
});

$("closeLoginBtn").addEventListener("click", () => hideModal("loginModal"));

$("loginModal").addEventListener("click", (event) => {
  if (event.target === $("loginModal")) hideModal("loginModal");
});

$("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const username = $("username").value.trim();
  const password = $("password").value;

  if (username === DEMO_USERNAME && password === DEMO_PASSWORD) {
    sessionStorage.setItem(SESSION_KEY, "true");
    $("loginForm").reset();
    $("loginError").textContent = "";
    hideModal("loginModal");
    openDashboard();
  } else {
    $("loginError").textContent = "Incorrect username or password.";
  }
});

function openDashboard() {
  if (sessionStorage.getItem(SESSION_KEY) !== "true") return;
  document.body.classList.add("admin-mode");
  $("dashboard").classList.add("active");
  refreshDashboard();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  $("dashboard").classList.remove("active");
  document.body.classList.remove("admin-mode");
  $("searchInput").value = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("logoutBtn").addEventListener("click", logout);

// Dashboard stats and records
function refreshDashboard() {
  const records = readRecords();
  $("totalRegistrations").textContent = records.length;
  $("totalIndividuals").textContent = records.reduce((sum, r) => sum + Number(r.familySize || 0), 0);
  $("maleCount").textContent = records.filter(r => r.gender === "Male").length;
  $("femaleCount").textContent = records.filter(r => r.gender === "Female").length;
  renderRecords(records);
  renderShelters();
  renderAssignments();
}

function addCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value == null ? "" : String(value);
  row.appendChild(cell);
}

function renderRecords(records) {
  const tbody = $("evacueeTable");
  tbody.replaceChildren();
  $("emptyState").style.display = records.length ? "none" : "block";

  records.forEach(record => {
    const row = document.createElement("tr");
    addCell(row, record.id);
    addCell(row, record.fullName);
    addCell(row, record.age);
    addCell(row, record.gender);
    addCell(row, record.contact);
    addCell(row, record.familySize);

    const actionCell = document.createElement("td");
    const group = document.createElement("div");
    group.className = "action-group";

    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "action-button edit-button";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => openEdit(record.id));

    const assign = document.createElement("button");
    assign.type = "button";
    assign.className = "action-button edit-button";
    assign.textContent = "Assign";
    assign.addEventListener("click", () => openAssignment(record.id));

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "action-button delete-button";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteRecord(record.id));

    group.append(edit, assign, remove);
    actionCell.appendChild(group);
    row.appendChild(actionCell);
    tbody.appendChild(row);
  });
}

$("searchInput").addEventListener("input", () => {
  const query = $("searchInput").value.trim().toLowerCase();
  const filtered = readRecords().filter(record =>
    String(record.id).toLowerCase().includes(query) ||
    String(record.fullName).toLowerCase().includes(query) ||
    String(record.contact).toLowerCase().includes(query)
  );
  renderRecords(filtered);
});

// SHELTER DATA AND OCCUPANCY
function readShelters() {
  try {
    const value = JSON.parse(localStorage.getItem(SHELTER_STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error("Could not read shelters:", error);
    return [];
  }
}

function writeShelters(shelters) {
  try {
    localStorage.setItem(SHELTER_STORAGE_KEY, JSON.stringify(shelters));
    return true;
  } catch (error) {
    alert("Could not save shelter information in this browser.");
    return false;
  }
}

function shelterOccupancy(shelterId, records = readRecords()) {
  return records
    .filter(record => record.shelterId === shelterId)
    .reduce((total, record) => total + Number(record.familySize || 0), 0);
}

function shelterStatus(occupied, capacity) {
  if (occupied >= capacity) return { label: "Full", className: "status-full" };
  if (occupied / capacity >= 0.8) return { label: "Nearly full", className: "status-near-full" };
  return { label: "Available", className: "status-available" };
}

function renderShelters() {
  const container = $("shelterCards");
  if (!container) return;
  container.replaceChildren();

  const shelters = readShelters();
  const records = readRecords();
  $("emptyShelters").style.display = shelters.length ? "none" : "block";

  shelters.forEach(shelter => {
    const occupied = shelterOccupancy(shelter.id, records);
    const capacity = Number(shelter.capacity);
    const remaining = Math.max(0, capacity - occupied);
    const percent = capacity > 0 ? Math.min(100, (occupied / capacity) * 100) : 0;
    const status = shelterStatus(occupied, capacity);

    const card = document.createElement("article");
    card.className = "shelter-card";

    const top = document.createElement("div");
    top.className = "shelter-card-top";
    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = shelter.name;
    const meta = document.createElement("p");
    meta.className = "shelter-meta";
    meta.textContent = `${shelter.type} · ${shelter.location}`;
    info.append(title, meta);

    const badge = document.createElement("span");
    badge.className = `shelter-status ${status.className}`;
    badge.textContent = status.label;
    top.append(info, badge);

    const numbers = document.createElement("div");
    numbers.className = "occupancy-numbers";
    const count = document.createElement("strong");
    count.textContent = occupied;
    const detail = document.createElement("span");
    detail.textContent = `/ ${capacity} people occupied`;
    numbers.append(count, detail);

    const track = document.createElement("div");
    track.className = "capacity-track";
    const fill = document.createElement("div");
    fill.className = "capacity-fill" + (status.className === "status-near-full" ? " warning" : "") + (status.className === "status-full" ? " full" : "");
    fill.style.width = `${percent}%`;
    track.appendChild(fill);

    const footer = document.createElement("div");
    footer.className = "shelter-card-footer";
    const remainingText = document.createElement("small");
    remainingText.textContent = `${remaining} spaces remaining`;
    const actions = document.createElement("div");
    actions.className = "shelter-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => editShelter(shelter.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "remove-shelter";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteShelter(shelter.id));

    actions.append(editBtn, deleteBtn);
    footer.append(remainingText, actions);
    card.append(top, numbers, track, footer);
    container.appendChild(card);
  });
}

function resetShelterForm() {
  $("shelterForm").reset();
  $("shelterEditId").value = "";
  $("shelterFormTitle").textContent = "Add evacuation shelter";
  $("saveShelterBtn").textContent = "Save shelter";
}

$("showShelterFormBtn").addEventListener("click", () => {
  resetShelterForm();
  $("shelterForm").hidden = false;
  $("shelterName").focus();
});

$("cancelShelterBtn").addEventListener("click", () => {
  $("shelterForm").hidden = true;
  resetShelterForm();
});

$("shelterForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;

  const id = $("shelterEditId").value;
  const name = $("shelterName").value.trim();
  const type = $("shelterType").value;
  const location = $("shelterLocation").value.trim();
  const capacity = Number($("shelterCapacity").value);
  const shelters = readShelters();
  const currentOccupancy = id ? shelterOccupancy(id) : 0;

  if (!name || !type || !location || !Number.isInteger(capacity) || capacity < 1) return;
  if (capacity < currentOccupancy) {
    alert(`This shelter currently has ${currentOccupancy} assigned people. Capacity cannot be lower than current occupancy.`);
    return;
  }

  if (id) {
    const index = shelters.findIndex(item => item.id === id);
    if (index < 0) return;
    shelters[index] = { ...shelters[index], name, type, location, capacity };
  } else {
    shelters.push({ id: makeId(), name, type, location, capacity });
  }

  if (writeShelters(shelters)) {
    $("shelterForm").hidden = true;
    resetShelterForm();
    renderShelters();
    renderAssignments();
  }
});

function editShelter(id) {
  const shelter = readShelters().find(item => item.id === id);
  if (!shelter) return;
  $("shelterEditId").value = shelter.id;
  $("shelterName").value = shelter.name;
  $("shelterType").value = shelter.type;
  $("shelterLocation").value = shelter.location;
  $("shelterCapacity").value = shelter.capacity;
  $("shelterFormTitle").textContent = "Edit evacuation shelter";
  $("saveShelterBtn").textContent = "Save changes";
  $("shelterForm").hidden = false;
  $("shelterForm").scrollIntoView({ behavior: "smooth", block: "center" });
}

function deleteShelter(id) {
  const assignedCount = shelterOccupancy(id);
  if (assignedCount > 0) {
    alert(`This shelter has ${assignedCount} assigned people. Transfer or unassign them before deleting the shelter.`);
    return;
  }
  const shelter = readShelters().find(item => item.id === id);
  if (!shelter || !confirm(`Delete shelter "${shelter.name}"?`)) return;
  if (writeShelters(readShelters().filter(item => item.id !== id))) {
    renderShelters();
    renderAssignments();
  }
}

// Assign or transfer a household to a designated shelter.
function openAssignment(recordId) {
  const record = readRecords().find(item => item.id === recordId);
  if (!record) return;
  const shelters = readShelters();
  if (!shelters.length) {
    alert("Add an evacuation shelter first, then assign this household.");
    $("shelterForm").hidden = false;
    $("shelterForm").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  $("assignmentRecordId").value = record.id;
  $("assignmentEvacueeName").textContent = `${record.fullName} · Household size: ${record.familySize} people`;
  $("assignmentError").textContent = "";

  const select = $("assignmentShelter");
  select.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select a shelter";
  select.appendChild(placeholder);

  shelters.forEach(shelter => {
    const occupied = shelterOccupancy(shelter.id);
    const alreadyInThisShelter = record.shelterId === shelter.id ? Number(record.familySize) : 0;
    const availableForThisHousehold = Number(shelter.capacity) - occupied + alreadyInThisShelter;
    const option = document.createElement("option");
    option.value = shelter.id;
    option.textContent = `${shelter.name} — ${Math.max(0, availableForThisHousehold)} spaces available`;
    option.disabled = availableForThisHousehold < Number(record.familySize);
    if (record.shelterId === shelter.id) option.selected = true;
    select.appendChild(option);
  });

  $("assignmentCapacityHelp").textContent =
    `This household has ${record.familySize} people. Shelters without enough free spaces are disabled.`;
  showModal("assignmentModal");
}

$("closeAssignmentBtn").addEventListener("click", () => hideModal("assignmentModal"));
$("assignmentModal").addEventListener("click", event => {
  if (event.target === $("assignmentModal")) hideModal("assignmentModal");
});

$("assignmentForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;

  const recordId = $("assignmentRecordId").value;
  const shelterId = $("assignmentShelter").value;
  const records = readRecords();
  const index = records.findIndex(record => record.id === recordId);
  const shelter = readShelters().find(item => item.id === shelterId);
  if (index < 0 || !shelter) return;

  const record = records[index];
  const occupiedByOthers = shelterOccupancy(shelterId, records.filter(item => item.id !== recordId));
  const neededSpaces = Number(record.familySize || 0);
  if (occupiedByOthers + neededSpaces > Number(shelter.capacity)) {
    $("assignmentError").textContent = "This shelter does not have enough available spaces for the whole household.";
    return;
  }

  records[index] = { ...record, shelterId, shelterAssignedAt: new Date().toISOString() };
  if (writeRecords(records)) {
    hideModal("assignmentModal");
    refreshDashboard();
  }
});

function renderAssignments() {
  const tbody = $("assignmentTable");
  if (!tbody) return;
  tbody.replaceChildren();

  const records = readRecords();
  const shelters = readShelters();
  const query = ($("assignmentSearch")?.value || "").trim().toLowerCase();
  const filtered = records.filter(record => {
    const shelter = shelters.find(item => item.id === record.shelterId);
    const shelterName = shelter ? shelter.name : "unassigned";
    return [record.id, record.fullName, shelterName, shelter?.location || ""]
      .some(value => String(value).toLowerCase().includes(query));
  });

  $("emptyAssignments").style.display = filtered.length ? "none" : "block";

  filtered.forEach(record => {
    const shelter = shelters.find(item => item.id === record.shelterId);
    const row = document.createElement("tr");
    addCell(row, record.id);
    addCell(row, record.fullName);
    addCell(row, `${record.familySize} people`);
    addCell(row, shelter ? shelter.name : "Not assigned");
    addCell(row, shelter ? shelter.location : "—");

    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = "assignment-label " + (shelter ? "assignment-assigned" : "assignment-unassigned");
    status.textContent = shelter ? "Assigned" : "Awaiting assignment";
    statusCell.appendChild(status);
    row.appendChild(statusCell);
    tbody.appendChild(row);
  });
}

$("assignmentSearch").addEventListener("input", renderAssignments);

// Edit record
function openEdit(id) {
  const record = readRecords().find(item => item.id === id);
  if (!record) return;

  $("editId").value = record.id;
  $("editName").value = record.fullName || "";
  $("editAge").value = record.age ?? "";
  $("editGender").value = record.gender || "Prefer not to say";
  $("editContact").value = record.contact || "";
  $("editFamilySize").value = record.familySize ?? 1;
  $("editAddress").value = record.address || "";
  $("editOccupation").value = record.occupation || "";
  $("editEmergencyContact").value = record.emergencyContact || "";
  showModal("editModal");
}

$("closeEditBtn").addEventListener("click", () => hideModal("editModal"));

$("editModal").addEventListener("click", (event) => {
  if (event.target === $("editModal")) hideModal("editModal");
});

$("editForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const id = $("editId").value;
  const records = readRecords();
  const index = records.findIndex(record => record.id === id);
  if (index < 0) return;

  const updatedFamilySize = Number($("editFamilySize").value);
  const assignedShelterId = records[index].shelterId;
  if (assignedShelterId) {
    const shelter = readShelters().find(item => item.id === assignedShelterId);
    const occupiedByOthers = shelterOccupancy(assignedShelterId, records.filter(item => item.id !== id));
    if (shelter && occupiedByOthers + updatedFamilySize > Number(shelter.capacity)) {
      alert("The updated household size would exceed the assigned shelter capacity. Transfer the household or increase shelter capacity first.");
      return;
    }
  }

  records[index] = {
    ...records[index],
    fullName: $("editName").value.trim(),
    age: Number($("editAge").value),
    gender: $("editGender").value,
    contact: $("editContact").value.trim(),
    familySize: updatedFamilySize,
    address: $("editAddress").value.trim(),
    occupation: $("editOccupation").value.trim(),
    emergencyContact: $("editEmergencyContact").value.trim()
  };

  if (writeRecords(records)) {
    hideModal("editModal");
    refreshDashboard();
  }
});

// Delete record
function deleteRecord(id) {
  const record = readRecords().find(item => item.id === id);
  if (!record) return;
  if (!confirm(`Delete the registration for ${record.fullName}? This cannot be undone.`)) return;

  const updated = readRecords().filter(item => item.id !== id);
  if (writeRecords(updated)) refreshDashboard();
}

// Close modals with Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    ["successModal", "loginModal", "editModal", "assignmentModal"].forEach(hideModal);
  }
});

// Restore the temporary demo session after refresh.
if (sessionStorage.getItem(SESSION_KEY) === "true") {
  openDashboard();
}
