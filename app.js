"use strict";

/* B2B Lead Pipeline CRM
   A mini CRM for business development, built with vanilla JavaScript.
   Leads are stored in localStorage so the pipeline survives page reloads. */

const STAGES = [
  { id: "new", label: "New", color: "#2563eb" },
  { id: "contacted", label: "Contacted", color: "#0891b2" },
  { id: "qualified", label: "Qualified", color: "#7c3aed" },
  { id: "proposal", label: "Proposal", color: "#d97706" },
  { id: "negotiation", label: "Negotiation", color: "#db2777" },
  { id: "won", label: "Won", color: "#15803d" },
  { id: "lost", label: "Lost", color: "#64748b" },
];

const SOURCES = [
  "LinkedIn",
  "Referral",
  "Website",
  "Cold Outreach",
  "Trade Fair",
  "Partner",
  "Other",
];

const STORAGE_KEY = "b2b-lead-pipeline-crm-leads-v1";

const SAMPLE_LEADS = [
  {
    company: "Dhaka Retail Group",
    contact: "Ayesha Rahman",
    email: "ayesha.rahman@dhakaretail.example.com",
    value: 850000,
    source: "LinkedIn",
    stage: "qualified",
    notes: "Needs inventory software for 12 outlets. Demo went well, decision maker joins the next call.",
  },
  {
    company: "Chattogram Logistics Ltd",
    contact: "Tanvir Chowdhury",
    email: "tanvir@ctglogistics.example.com",
    value: 1200000,
    source: "Referral",
    stage: "proposal",
    notes: "Proposal sent for fleet tracking and invoicing. Follow up on pricing questions this week.",
  },
  {
    company: "Padma Fintech Solutions",
    contact: "Nusrat Jahan",
    email: "nusrat.jahan@padmafintech.example.com",
    value: 2400000,
    source: "Website",
    stage: "negotiation",
    notes: "Legal is reviewing the contract. Payment terms are the last open point.",
  },
  {
    company: "Sylhet Tea Estates",
    contact: "Imran Ahmed",
    email: "imran@sylhettea.example.com",
    value: 420000,
    source: "Trade Fair",
    stage: "new",
    notes: "Met at the trade fair. Interested in export documentation support.",
  },
  {
    company: "Khulna Shipyard Services",
    contact: "Farhana Islam",
    email: "farhana.islam@khulnashipyard.example.com",
    value: 1750000,
    source: "Cold Outreach",
    stage: "contacted",
    notes: "Replied to the second email. Asked for a capability deck and client references.",
  },
  {
    company: "Rajshahi Agro Processing",
    contact: "Mahmudul Hasan",
    email: "mahmudul@rajshahiagro.example.com",
    value: 630000,
    source: "Partner",
    stage: "new",
    notes: "Partner introduction. Wants a discovery call about supply chain reporting.",
  },
  {
    company: "Barisal Healthcare Network",
    contact: "Sharmin Akter",
    email: "sharmin@barisalhealth.example.com",
    value: 980000,
    source: "LinkedIn",
    stage: "qualified",
    notes: "Budget approved for patient management software. IT review scheduled.",
  },
  {
    company: "Gazipur Garments Alliance",
    contact: "Rafiqul Islam",
    email: "rafiqul@gazipurgarments.example.com",
    value: 3100000,
    source: "Referral",
    stage: "won",
    notes: "Signed a 12 month agreement. Kickoff meeting booked with the operations team.",
  },
  {
    company: "Cox's Bazar Hospitality Group",
    contact: "Priya Das",
    email: "priya.das@coxsbazarhospitality.example.com",
    value: 540000,
    source: "Website",
    stage: "contacted",
    notes: "Downloaded the pricing guide. Sent a short intro and two case studies.",
  },
  {
    company: "Narayanganj Textile Mills",
    contact: "Arif Hossain",
    email: "arif.hossain@narayanganjtextile.example.com",
    value: 1450000,
    source: "Cold Outreach",
    stage: "proposal",
    notes: "Proposal covers production tracking for three factories. Awaiting board review.",
  },
  {
    company: "Mymensingh Education Trust",
    contact: "Sabina Yeasmin",
    email: "sabina@mymensingheducation.example.com",
    value: 360000,
    source: "Other",
    stage: "lost",
    notes: "Chose an in-house solution this year. Revisit next budget cycle.",
  },
  {
    company: "Rangpur Cold Storage Co",
    contact: "Delwar Hossain",
    email: "delwar@rangpurcold.example.com",
    value: 720000,
    source: "Trade Fair",
    stage: "negotiation",
    notes: "Agreed on scope. Final discussion on onboarding timeline and training.",
  },
];

/* State */

let leads = loadLeads();
let searchTerm = "";
let sourceFilterValue = "all";
let stageFilterValue = "all";
let draggedLeadId = null;
let toastTimer = null;

/* DOM references */

const boardEl = document.getElementById("board");
const searchInput = document.getElementById("searchInput");
const sourceFilter = document.getElementById("sourceFilter");
const stageFilter = document.getElementById("stageFilter");
const resultCount = document.getElementById("resultCount");
const modalOverlay = document.getElementById("modalOverlay");
const modalTitle = document.getElementById("modalTitle");
const leadForm = document.getElementById("leadForm");
const formError = document.getElementById("formError");
const toastEl = document.getElementById("toast");

const fields = {
  id: document.getElementById("leadId"),
  company: document.getElementById("companyInput"),
  contact: document.getElementById("contactInput"),
  email: document.getElementById("emailInput"),
  value: document.getElementById("valueInput"),
  source: document.getElementById("sourceInput"),
  stage: document.getElementById("stageInput"),
  notes: document.getElementById("notesInput"),
};

/* Helpers */

function createId() {
  return "lead-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

function seedLeads() {
  return SAMPLE_LEADS.map(function (lead, index) {
    return Object.assign({ id: "sample-" + (index + 1) }, lead);
  });
}

function loadLeads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return seedLeads();
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return seedLeads();
    }
    return parsed.filter(isValidLead);
  } catch (error) {
    return seedLeads();
  }
}

function isValidLead(lead) {
  return (
    lead &&
    typeof lead.id === "string" &&
    typeof lead.company === "string" &&
    typeof lead.contact === "string" &&
    typeof lead.email === "string" &&
    typeof lead.value === "number" &&
    STAGES.some(function (stage) { return stage.id === lead.stage; })
  );
}

function saveLeads() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  } catch (error) {
    showToast("Could not save to localStorage. Your latest change may not persist.");
  }
}

function formatBDT(amount) {
  return "BDT " + Math.round(amount).toLocaleString("en-US");
}

function stageLabel(stageId) {
  const stage = STAGES.find(function (item) { return item.id === stageId; });
  return stage ? stage.label : stageId;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(function () {
    toastEl.hidden = true;
  }, 2600);
}

/* Filtering */

function getFilteredLeads() {
  const term = searchTerm.trim().toLowerCase();
  return leads.filter(function (lead) {
    if (sourceFilterValue !== "all" && lead.source !== sourceFilterValue) {
      return false;
    }
    if (stageFilterValue !== "all" && lead.stage !== stageFilterValue) {
      return false;
    }
    if (!term) {
      return true;
    }
    const haystack = [lead.company, lead.contact, lead.email, lead.notes, lead.source]
      .join(" ")
      .toLowerCase();
    return haystack.indexOf(term) !== -1;
  });
}

/* Rendering */

function renderStats() {
  const totalValue = leads
    .filter(function (lead) { return lead.stage !== "lost"; })
    .reduce(function (sum, lead) { return sum + lead.value; }, 0);
  const activeLeads = leads.filter(function (lead) {
    return lead.stage !== "won" && lead.stage !== "lost";
  }).length;
  const wonLeads = leads.filter(function (lead) { return lead.stage === "won"; });
  const lostCount = leads.filter(function (lead) { return lead.stage === "lost"; }).length;
  const wonValue = wonLeads.reduce(function (sum, lead) { return sum + lead.value; }, 0);
  const closedCount = wonLeads.length + lostCount;
  const winRate = closedCount === 0 ? 0 : Math.round((wonLeads.length / closedCount) * 100);

  document.getElementById("statTotalValue").textContent = formatBDT(totalValue);
  document.getElementById("statActiveLeads").textContent = String(activeLeads);
  document.getElementById("statWonValue").textContent = formatBDT(wonValue);
  document.getElementById("statWonCount").textContent =
    wonLeads.length + (wonLeads.length === 1 ? " deal won" : " deals won");
  document.getElementById("statWinRate").textContent = winRate + "%";
}

function renderBoard() {
  const visible = getFilteredLeads();
  boardEl.innerHTML = "";

  STAGES.forEach(function (stage, stageIndex) {
    const stageLeads = visible.filter(function (lead) { return lead.stage === stage.id; });
    const allStageLeads = leads.filter(function (lead) { return lead.stage === stage.id; });
    const stageTotal = allStageLeads.reduce(function (sum, lead) { return sum + lead.value; }, 0);

    const column = document.createElement("section");
    column.className = "column";
    column.dataset.stage = stage.id;
    column.style.setProperty("--stage-color", stage.color);
    column.setAttribute("aria-label", stage.label + " stage");

    const header = document.createElement("div");
    header.className = "column-header";
    header.innerHTML =
      '<div class="column-title-row">' +
        '<h2 class="column-title">' + escapeHtml(stage.label) + "</h2>" +
        '<span class="count-badge" title="Leads in this stage">' + allStageLeads.length + "</span>" +
      "</div>" +
      '<p class="column-total">' + formatBDT(stageTotal) + "</p>";
    column.appendChild(header);

    const list = document.createElement("div");
    list.className = "card-list";

    if (stageLeads.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = visible.length === leads.length
        ? "No leads here yet. Drag a card in or add a new lead."
        : "No leads match the current filters.";
      list.appendChild(empty);
    } else {
      stageLeads.forEach(function (lead) {
        list.appendChild(buildCard(lead, stageIndex));
      });
    }

    column.appendChild(list);
    attachDropHandlers(column, stage.id);
    boardEl.appendChild(column);
  });

  resultCount.textContent =
    "Showing " + visible.length + " of " + leads.length + (leads.length === 1 ? " lead" : " leads");
  renderStats();
}

function buildCard(lead, stageIndex) {
  const card = document.createElement("article");
  card.className = "lead-card";
  card.draggable = true;
  card.dataset.id = lead.id;

  const notesHtml = lead.notes
    ? '<p class="notes-line">' + escapeHtml(lead.notes) + "</p>"
    : "";

  card.innerHTML =
    '<div class="card-top">' +
      '<h3 class="company-name">' + escapeHtml(lead.company) + "</h3>" +
      '<span class="source-badge">' + escapeHtml(lead.source || "Other") + "</span>" +
    "</div>" +
    '<p class="contact-line">' + escapeHtml(lead.contact) + "</p>" +
    '<p class="email-line"><a href="mailto:' + escapeHtml(lead.email) + '">' + escapeHtml(lead.email) + "</a></p>" +
    '<p class="value-line">' + formatBDT(lead.value) + "</p>" +
    notesHtml +
    '<div class="card-actions">' +
      '<button type="button" class="small-btn" data-action="move-left" ' +
        (stageIndex === 0 ? "disabled" : "") +
        ' title="Move to previous stage" aria-label="Move ' + escapeHtml(lead.company) + ' to previous stage">&larr;</button>' +
      '<button type="button" class="small-btn" data-action="move-right" ' +
        (stageIndex === STAGES.length - 1 ? "disabled" : "") +
        ' title="Move to next stage" aria-label="Move ' + escapeHtml(lead.company) + ' to next stage">&rarr;</button>' +
      '<span class="spacer"></span>' +
      '<button type="button" class="small-btn" data-action="edit">Edit</button>' +
      '<button type="button" class="small-btn danger" data-action="delete">Delete</button>' +
    "</div>";

  card.addEventListener("dragstart", function (event) {
    draggedLeadId = lead.id;
    card.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", lead.id);
  });

  card.addEventListener("dragend", function () {
    draggedLeadId = null;
    card.classList.remove("dragging");
    document.querySelectorAll(".column.drag-over").forEach(function (column) {
      column.classList.remove("drag-over");
    });
  });

  card.querySelectorAll("[data-action]").forEach(function (button) {
    button.addEventListener("click", function () {
      const action = button.dataset.action;
      if (action === "edit") {
        openModal(lead);
      } else if (action === "delete") {
        deleteLead(lead);
      } else if (action === "move-left") {
        moveLead(lead.id, STAGES[stageIndex - 1].id);
      } else if (action === "move-right") {
        moveLead(lead.id, STAGES[stageIndex + 1].id);
      }
    });
  });

  return card;
}

function attachDropHandlers(column, stageId) {
  column.addEventListener("dragover", function (event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    column.classList.add("drag-over");
  });

  column.addEventListener("dragleave", function (event) {
    if (!column.contains(event.relatedTarget)) {
      column.classList.remove("drag-over");
    }
  });

  column.addEventListener("drop", function (event) {
    event.preventDefault();
    column.classList.remove("drag-over");
    const leadId = event.dataTransfer.getData("text/plain") || draggedLeadId;
    if (leadId) {
      moveLead(leadId, stageId);
    }
  });
}

/* Lead operations */

function moveLead(leadId, newStageId) {
  const lead = leads.find(function (item) { return item.id === leadId; });
  if (!lead || lead.stage === newStageId) {
    return;
  }
  lead.stage = newStageId;
  saveLeads();
  renderBoard();
  showToast(lead.company + " moved to " + stageLabel(newStageId) + ".");
}

function deleteLead(lead) {
  const confirmed = window.confirm(
    "Delete the lead for " + lead.company + "? This cannot be undone."
  );
  if (!confirmed) {
    return;
  }
  leads = leads.filter(function (item) { return item.id !== lead.id; });
  saveLeads();
  renderBoard();
  showToast("Lead deleted: " + lead.company + ".");
}

/* Modal form */

function openModal(lead) {
  formError.hidden = true;
  formError.textContent = "";

  if (lead) {
    modalTitle.textContent = "Edit Lead";
    fields.id.value = lead.id;
    fields.company.value = lead.company;
    fields.contact.value = lead.contact;
    fields.email.value = lead.email;
    fields.value.value = lead.value;
    fields.source.value = SOURCES.indexOf(lead.source) !== -1 ? lead.source : "Other";
    fields.stage.value = lead.stage;
    fields.notes.value = lead.notes || "";
  } else {
    modalTitle.textContent = "Add Lead";
    leadForm.reset();
    fields.id.value = "";
    fields.source.value = "LinkedIn";
    fields.stage.value = "new";
  }

  modalOverlay.hidden = false;
  fields.company.focus();
}

function closeModal() {
  modalOverlay.hidden = true;
  leadForm.reset();
  fields.id.value = "";
}

function handleFormSubmit(event) {
  event.preventDefault();

  const company = fields.company.value.trim();
  const contact = fields.contact.value.trim();
  const email = fields.email.value.trim();
  const value = Number(fields.value.value);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  let error = "";
  if (!company) {
    error = "Please enter the company name.";
  } else if (!contact) {
    error = "Please enter the contact person.";
  } else if (!emailPattern.test(email)) {
    error = "Please enter a valid email address.";
  } else if (!Number.isFinite(value) || value < 0 || fields.value.value === "") {
    error = "Please enter a deal value of 0 or more in BDT.";
  }

  if (error) {
    formError.textContent = error;
    formError.hidden = false;
    return;
  }

  const leadData = {
    company: company,
    contact: contact,
    email: email,
    value: value,
    source: fields.source.value,
    stage: fields.stage.value,
    notes: fields.notes.value.trim(),
  };

  if (fields.id.value) {
    const existing = leads.find(function (item) { return item.id === fields.id.value; });
    if (existing) {
      Object.assign(existing, leadData);
      showToast("Lead updated: " + company + ".");
    }
  } else {
    leads.unshift(Object.assign({ id: createId() }, leadData));
    showToast("Lead added: " + company + " (" + stageLabel(leadData.stage) + ").");
  }

  saveLeads();
  closeModal();
  renderBoard();
}

/* Setup */

function populateSelects() {
  SOURCES.forEach(function (source) {
    const filterOption = document.createElement("option");
    filterOption.value = source;
    filterOption.textContent = source;
    sourceFilter.appendChild(filterOption);

    const formOption = document.createElement("option");
    formOption.value = source;
    formOption.textContent = source;
    fields.source.appendChild(formOption);
  });

  STAGES.forEach(function (stage) {
    const filterOption = document.createElement("option");
    filterOption.value = stage.id;
    filterOption.textContent = stage.label;
    stageFilter.appendChild(filterOption);

    const formOption = document.createElement("option");
    formOption.value = stage.id;
    formOption.textContent = stage.label;
    fields.stage.appendChild(formOption);
  });
}

function init() {
  populateSelects();
  saveLeads();
  renderBoard();

  document.getElementById("addLeadBtn").addEventListener("click", function () {
    openModal(null);
  });
  document.getElementById("closeModalBtn").addEventListener("click", closeModal);
  document.getElementById("cancelBtn").addEventListener("click", closeModal);
  leadForm.addEventListener("submit", handleFormSubmit);

  modalOverlay.addEventListener("click", function (event) {
    if (event.target === modalOverlay) {
      closeModal();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modalOverlay.hidden) {
      closeModal();
    }
  });

  searchInput.addEventListener("input", function () {
    searchTerm = searchInput.value;
    renderBoard();
  });

  sourceFilter.addEventListener("change", function () {
    sourceFilterValue = sourceFilter.value;
    renderBoard();
  });

  stageFilter.addEventListener("change", function () {
    stageFilterValue = stageFilter.value;
    renderBoard();
  });

  document.getElementById("clearFiltersBtn").addEventListener("click", function () {
    searchTerm = "";
    sourceFilterValue = "all";
    stageFilterValue = "all";
    searchInput.value = "";
    sourceFilter.value = "all";
    stageFilter.value = "all";
    renderBoard();
  });

  document.getElementById("resetDataBtn").addEventListener("click", function () {
    const confirmed = window.confirm(
      "Reset the pipeline to the original sample leads? Your current leads will be replaced."
    );
    if (!confirmed) {
      return;
    }
    leads = seedLeads();
    saveLeads();
    renderBoard();
    showToast("Sample data restored.");
  });
}

init();
