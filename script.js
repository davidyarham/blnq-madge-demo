// Sample incident data
let incidents = [
  {
    id: 'INC-001',
    title: 'Database connection timeout',
    status: 'in-progress',
    priority: 'critical',
    assignee: 'Sarah Smith',
    description: 'Users experiencing connection timeouts on the payment processing system',
    created: '2024-01-15',
    updated: '2024-01-16'
  },
  {
    id: 'INC-002',
    title: 'API rate limiting issue',
    status: 'open',
    priority: 'high',
    assignee: 'Mike Johnson',
    description: 'Third-party API returning rate limit errors unexpectedly',
    created: '2024-01-16',
    updated: '2024-01-16'
  },
  {
    id: 'INC-003',
    title: 'Email notification delay',
    status: 'resolved',
    priority: 'medium',
    assignee: 'Emily Chen',
    description: 'Customers not receiving incident notifications within expected timeframe',
    created: '2024-01-14',
    updated: '2024-01-16'
  },
  {
    id: 'INC-004',
    title: 'UI performance degradation',
    status: 'closed',
    priority: 'low',
    assignee: 'John Doe',
    description: 'Dashboard loading slowly during peak hours',
    created: '2024-01-10',
    updated: '2024-01-15'
  }
];

let editingIncidentId = null;
let filteredIncidents = [...incidents];

// DOM Elements
const createIncidentBtn = document.getElementById('create-incident-btn');
const incidentsTable = document.getElementById('incidents-tbody');
const incidentModal = document.getElementById('incident-modal');
const modalClose = document.getElementById('modal-close');
const modalCancel = document.getElementById('modal-cancel');
const incidentForm = document.getElementById('incident-form');
const incidentDrawer = document.getElementById('incident-drawer');
const searchInput = document.getElementById('search-input');
const statusFilter = document.getElementById('status-filter');
const priorityFilter = document.getElementById('priority-filter');
const navItems = document.querySelectorAll('.nav-item');

// Event Listeners
createIncidentBtn.addEventListener('click', openCreateModal);
modalClose.addEventListener('click', closeModal);
modalCancel.addEventListener('click', closeModal);
incidentForm.addEventListener('submit', handleFormSubmit);
incidentModal.addEventListener('click', closeModalOnOverlay);
incidentDrawer.addEventListener('click', closeDrawerOnOverlay);
searchInput.addEventListener('input', filterIncidents);
statusFilter.addEventListener('change', filterIncidents);
priorityFilter.addEventListener('change', filterIncidents);

// Navigation
navItems.forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    navItems.forEach(nav => nav.classList.remove('nav-item--active'));
    item.classList.add('nav-item--active');
    // In a real app, this would load different views
    const view = item.dataset.view;
    console.log('Navigating to:', view);
  });
});

// Render incidents table
function renderIncidents() {
  incidentsTable.innerHTML = '';
  
  if (filteredIncidents.length === 0) {
    incidentsTable.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px; color: #9ca3af;">No incidents found</td></tr>';
    return;
  }

  filteredIncidents.forEach(incident => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <span class="incident-id" data-id="${incident.id}">${incident.id}</span>
      </td>
      <td>${incident.title}</td>
      <td>
        <span class="badge badge--${incident.status}">${formatStatus(incident.status)}</span>
      </td>
      <td>
        <span class="badge badge--${incident.priority}">${formatPriority(incident.priority)}</span>
      </td>
      <td>${incident.assignee}</td>
      <td>${formatDate(incident.created)}</td>
      <td>
        <div class="actions">
          <button class="action-btn edit-btn" data-id="${incident.id}" title="Edit">
            <i data-lucide="edit-2"></i>
          </button>
          <button class="action-btn delete-btn" data-id="${incident.id}" title="Delete">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </td>
    `;
    incidentsTable.appendChild(row);
  });

  // Add event listeners to new buttons
  document.querySelectorAll('.incident-id').forEach(el => {
    el.addEventListener('click', e => openDrawer(e.dataset.id));
  });

  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      openEditModal(btn.dataset.id);
    });
  });

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (confirm('Are you sure you want to delete this incident?')) {
        deleteIncident(btn.dataset.id);
      }
    });
  });

  lucide.createIcons();
}

// Modal functions
function openCreateModal() {
  editingIncidentId = null;
  document.getElementById('modal-title').textContent = 'New Incident';
  incidentForm.reset();
  incidentModal.classList.add('active');
}

function openEditModal(id) {
  const incident = incidents.find(i => i.id === id);
  if (!incident) return;

  editingIncidentId = id;
  document.getElementById('modal-title').textContent = `Edit ${incident.id}`;
  document.getElementById('form-title').value = incident.title;
  document.getElementById('form-status').value = incident.status;
  document.getElementById('form-priority').value = incident.priority;
  document.getElementById('form-assignee').value = incident.assignee;
  document.getElementById('form-description').value = incident.description;
  
  incidentModal.classList.add('active');
  closeDrawer();
}

function closeModal() {
  incidentModal.classList.remove('active');
}

function closeModalOnOverlay(e) {
  if (e.target === incidentModal.querySelector('.modal__overlay')) {
    closeModal();
  }
}

function handleFormSubmit(e) {
  e.preventDefault();

  const formData = {
    title: document.getElementById('form-title').value,
    status: document.getElementById('form-status').value,
    priority: document.getElementById('form-priority').value,
    assignee: document.getElementById('form-assignee').value,
    description: document.getElementById('form-description').value
  };

  if (editingIncidentId) {
    // Update existing incident
    const incident = incidents.find(i => i.id === editingIncidentId);
    if (incident) {
      Object.assign(incident, formData);
      incident.updated = new Date().toISOString().split('T')[0];
    }
  } else {
    // Create new incident
    const newId = 'INC-' + String(parseInt(incidents[incidents.length - 1].id.split('-')[1]) + 1).padStart(3, '0');
    const newIncident = {
      id: newId,
      ...formData,
      created: new Date().toISOString().split('T')[0],
      updated: new Date().toISOString().split('T')[0]
    };
    incidents.push(newIncident);
  }

  closeModal();
  filterIncidents();
}

// Drawer functions
function openDrawer(id) {
  const incident = incidents.find(i => i.id === id);
  if (!incident) return;

  const drawerContent = document.getElementById('drawer-content');
  drawerContent.innerHTML = `
    <div class="drawer__header">
      <h3 class="drawer__title">${incident.id}</h3>
      <button class="drawer__close" onclick="closeDrawer()">
        <i data-lucide="x"></i>
      </button>
    </div>
    <div class="drawer__body">
      <div class="drawer__section">
        <h4 class="drawer__section-title">Details</h4>
        <div class="drawer__field">
          <span class="drawer__field-label">Title</span>
          <p class="drawer__field-value">${incident.title}</p>
        </div>
        <div class="drawer__field">
          <span class="drawer__field-label">Status</span>
          <p class="drawer__field-value"><span class="badge badge--${incident.status}">${formatStatus(incident.status)}</span></p>
        </div>
        <div class="drawer__field">
          <span class="drawer__field-label">Priority</span>
          <p class="drawer__field-value"><span class="badge badge--${incident.priority}">${formatPriority(incident.priority)}</span></p>
        </div>
      </div>
      <div class="drawer__section">
        <h4 class="drawer__section-title">Assignment</h4>
        <div class="drawer__field">
          <span class="drawer__field-label">Assignee</span>
          <p class="drawer__field-value">${incident.assignee}</p>
        </div>
      </div>
      <div class="drawer__section">
        <h4 class="drawer__section-title">Description</h4>
        <div class="drawer__field">
          <p class="drawer__field-value">${incident.description}</p>
        </div>
      </div>
      <div class="drawer__section">
        <h4 class="drawer__section-title">Timeline</h4>
        <div class="drawer__field">
          <span class="drawer__field-label">Created</span>
          <p class="drawer__field-value">${formatDate(incident.created)}</p>
        </div>
        <div class="drawer__field">
          <span class="drawer__field-label">Updated</span>
          <p class="drawer__field-value">${formatDate(incident.updated)}</p>
        </div>
      </div>
    </div>
    <div class="drawer__footer">
      <button class="btn btn--secondary" onclick="closeDrawer()">Close</button>
      <button class="btn btn--primary" onclick="openEditModal('${incident.id}')">Edit</button>
    </div>
  `;
  
  incidentDrawer.classList.add('active');
  lucide.createIcons();
}

function closeDrawer() {
  incidentDrawer.classList.remove('active');
}

function closeDrawerOnOverlay(e) {
  if (e.target === incidentDrawer.querySelector('.drawer__overlay')) {
    closeDrawer();
  }
}

// Filter and search
function filterIncidents() {
  const searchTerm = searchInput.value.toLowerCase();
  const statusValue = statusFilter.value;
  const priorityValue = priorityFilter.value;

  filteredIncidents = incidents.filter(incident => {
    const matchesSearch = 
      incident.id.toLowerCase().includes(searchTerm) ||
      incident.title.toLowerCase().includes(searchTerm) ||
      incident.assignee.toLowerCase().includes(searchTerm);
    
    const matchesStatus = !statusValue || incident.status === statusValue;
    const matchesPriority = !priorityValue || incident.priority === priorityValue;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  renderIncidents();
}

// Delete incident
function deleteIncident(id) {
  incidents = incidents.filter(i => i.id !== id);
  filterIncidents();
  closeDrawer();
}

// Helper functions
function formatStatus(status) {
  return status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function formatPriority(priority) {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Initial render
renderIncidents();
lucide.createIcons();