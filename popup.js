let items = JSON.parse(localStorage.getItem('items') || JSON.stringify([
  {
    id: 1704739200000,
    name: "Weekly Engineering Standup",
    attendees: [
      { name: "Sarah Chen", role: "Engineering Manager", rate: 85 },
      { name: "Mike Ross", role: "Senior Developer", rate: 75 },
      { name: "Emma Wilson", role: "Frontend Developer", rate: 65 },
      { name: "James Park", role: "DevOps Engineer", rate: 70 },
      { name: "Lisa Zhang", role: "Junior Developer", rate: 45 }
    ],
    dateCreated: "2024-01-08T09:00:00Z",
    isActive: false,
    totalCost: 0,
    startTime: null
  },
  {
    id: 1704825600000,
    name: "Q4 Strategy Planning",
    attendees: [
      { name: "David Miller", role: "VP of Product", rate: 150 },
      { name: "Rachel Green", role: "Product Manager", rate: 90 },
      { name: "Tom Anderson", role: "Strategy Consultant", rate: 120 },
      { name: "Nina Patel", role: "Data Analyst", rate: 65 },
      { name: "Chris Brown", role: "Marketing Director", rate: 95 },
      { name: "Sophie Turner", role: "Finance Lead", rate: 85 },
      { name: "Alex Kumar", role: "Operations Manager", rate: 75 }
    ],
    dateCreated: "2024-01-09T14:00:00Z",
    isActive: false,
    totalCost: 0,
    startTime: null
  },
  {
    id: 1704912000000,
    name: "Client Discovery Call",
    attendees: [
      { name: "Marcus Johnson", role: "Account Executive", rate: 80 },
      { name: "Priya Sharma", role: "Solutions Architect", rate: 110 },
      { name: "Client Representative", role: "External Stakeholder", rate: 0 }
    ],
    dateCreated: "2024-01-10T11:00:00Z",
    isActive: false,
    totalCost: 0,
    startTime: null
  },
  {
    id: 1704998400000,
    name: "Product Roadmap Review",
    attendees: [
      { name: "David Miller", role: "VP of Product", rate: 150 },
      { name: "Rachel Green", role: "Product Manager", rate: 90 },
      { name: "Sarah Chen", role: "Engineering Manager", rate: 85 },
      { name: "Chris Brown", role: "Marketing Director", rate: 95 },
      { name: "Nina Patel", role: "Data Analyst", rate: 65 },
      { name: "Tom Anderson", role: "UX Researcher", rate: 70 }
    ],
    dateCreated: "2024-01-11T15:30:00Z",
    isActive: false,
    totalCost: 0,
    startTime: null
  },
  {
    id: 1705084800000,
    name: "Design Sprint Retrospective",
    attendees: [
      { name: "Emma Wilson", role: "Frontend Developer", rate: 65 },
      { name: "Lisa Zhang", role: "UI Designer", rate: 60 },
      { name: "James Park", role: "UX Designer", rate: 70 },
      { name: "Mike Ross", role: "Senior Developer", rate: 75 }
    ],
    dateCreated: "2024-01-12T16:00:00Z",
    isActive: false,
    totalCost: 0,
    startTime: null
  },
  {
    id: 1705171200000,
    name: "Executive Board Meeting",
    attendees: [
      { name: "Jennifer Walsh", role: "CEO", rate: 300 },
      { name: "Robert Chen", role: "CTO", rate: 250 },
      { name: "Amanda Foster", role: "CFO", rate: 250 },
      { name: "Michael Torres", role: "COO", rate: 250 },
      { name: "Sarah Johnson", role: "General Counsel", rate: 220 },
      { name: "David Kim", role: "VP of Sales", rate: 180 },
      { name: "Lisa Anderson", role: "VP of Engineering", rate: 200 }
    ],
    dateCreated: "2024-01-13T09:00:00Z",
    isActive: false,
    totalCost: 0,
    startTime: null
  }
]));

let activeInterval = null;
let currentActiveId = null;

const meetingList = document.getElementById('meetingList');
const emptyState = document.getElementById('emptyState');
const templateForm = document.getElementById('templateForm');
const addAttendeeBtn = document.getElementById('addAttendeeBtn');
const settingsBtn = document.getElementById('settingsBtn');
const toast = document.getElementById('toast');
const activeBanner = document.getElementById('activeBanner');
const liveCost = document.getElementById('liveCost');
const liveTimer = document.getElementById('liveTimer');
const stopMeetingBtn = document.getElementById('stopMeetingBtn');
const emptyStateBtn = document.getElementById('emptyStateBtn');

document.addEventListener('DOMContentLoaded', () => {
  renderItems();
  checkActiveMeeting();
});

settingsBtn.addEventListener('click', () => {
  showToast('Settings panel coming in v2.0');
});

addAttendeeBtn.addEventListener('click', () => {
  const container = document.getElementById('attendeesContainer');
  const row = document.createElement('div');
  row.className = 'attendee-row';
  row.innerHTML = `
    <input type="text" placeholder="Full name" class="attendee-name" required>
    <input type="text" placeholder="Role" class="attendee-role" required>
    <input type="number" placeholder="$/hr" class="attendee-rate" min="0" step="5" required>
  `;
  container.appendChild(row);
  row.scrollIntoView({ behavior: 'smooth' });
});

stopMeetingBtn.addEventListener('click', () => {
  if (currentActiveId) {
    toggleMeeting(currentActiveId);
  }
});

emptyStateBtn.addEventListener('click', () => {
  document.getElementById('meetingName').focus();
});

templateForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addTemplate();
});

meetingList.addEventListener('click', (e) => {
  const card = e.target.closest('.meeting-card');
  if (!card) return;
  
  const id = parseInt(card.dataset.id);
  
  if (e.target.classList.contains('btn-delete') || e.target.closest('.btn-delete')) {
    deleteTemplate(id, card);
  } else if (e.target.classList.contains('btn-start') || e.target.closest('.btn-start')) {
    toggleMeeting(id);
  }
});

function renderItems() {
  meetingList.innerHTML = '';
  
  if (items.length === 0) {
    emptyState.classList.add('visible');
    return;
  }
  
  emptyState.classList.remove('visible');
  
  items.forEach(item => {
    const card = document.createElement('div');
    card.className = `meeting-card ${item.isActive ? 'active' : ''}`;
    card.dataset.id = item.id;
    
    const totalRate = item.attendees.reduce((sum, a) => sum + (parseFloat(a.rate) || 0), 0);
    const attendeeCount = item.attendees.length;
    
    card.innerHTML = `
      <div class="meeting-header">
        <h3 class="meeting-title">${escapeHtml(item.name)}</h3>
      </div>
      <div class="meeting-meta">
        ${attendeeCount} attendees • $${totalRate}/hr • ${formatDate(item.dateCreated)}
      </div>
      <div class="attendee-tags">
        ${item.attendees.slice(0, 3).map(a => `<span class="tag">${escapeHtml(a.name)}</span>`).join('')}
        ${attendeeCount > 3 ? `<span class="tag">+${attendeeCount - 3} more</span>` : ''}
      </div>
      <div class="meeting-actions">
        <button class="btn-start ${item.isActive ? 'pulsing' : ''}">
          ${item.isActive ? '⏸ Pause' : '▶ Start Meeting'}
        </button>
        <button class="btn-delete" aria-label="Delete template">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    `;
    
    meetingList.appendChild(card);
  });
}

function addTemplate() {
  const nameInput = document.getElementById('meetingName');
  const name = nameInput.value.trim();
  
  if (!name) {
    showToast('Please enter a meeting name', 'error');
    return;
  }
  
  const attendeeRows = document.querySelectorAll('.attendee-row');
  const attendees = [];
  
  attendeeRows.forEach(row => {
    const name = row.querySelector('.attendee-name').value.trim();
    const role = row.querySelector('.attendee-role').value.trim();
    const rate = parseFloat(row.querySelector('.attendee-rate').value) || 0;
    
    if (name && role) {
      attendees.push({ name, role, rate });
    }
  });
  
  if (attendees.length === 0) {
    showToast('Please add at least one attendee', 'error');
    return;
  }
  
  const newTemplate = {
    id: Date.now(),
    name: name,
    attendees: attendees,
    dateCreated: new Date().toISOString(),
    isActive: false,
    totalCost: 0,
    startTime: null
  };
  
  items.push(newTemplate);
  localStorage.setItem('items', JSON.stringify(items));
  
  templateForm.reset();
  document.getElementById('attendeesContainer').innerHTML = `
    <div class="attendee-row">
      <input type="text" placeholder="Full name" class="attendee-name" required>
      <input type="text" placeholder="Role" class="attendee-role" required>
      <input type="number" placeholder="$/hr" class="attendee-rate" min="0" step="5" required>
    </div>
  `;
  
  renderItems();
  showToast('Template saved successfully!');
}

function deleteTemplate(id, cardElement) {
  cardElement.classList.add('fading-out');
  
  setTimeout(() => {
    items = items.filter(item => item.id !== id);
    localStorage.setItem('items', JSON.stringify(items));
    
    if (currentActiveId === id) {
      clearInterval(activeInterval);
      currentActiveId = null;
      activeBanner.style.display = 'none';
    }
    
    renderItems();
    showToast('Template deleted');
  }, 300);
}

function toggleMeeting(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;
  
  if (currentActiveId && currentActiveId !== id) {
    const currentItem = items.find(i => i.id === currentActiveId);
    if (currentItem) {
      currentItem.isActive = false;
      currentItem.startTime = null;
    }
    clearInterval(activeInterval);
  }
  
  if (item.isActive) {
    item.isActive = false;
    item.startTime = null;
    clearInterval(activeInterval);
    currentActiveId = null;
    activeBanner.style.display = 'none';
    showToast(`Meeting ended. Total cost: $${item.totalCost.toFixed(2)}`);
  } else {
    item.isActive = true;
    item.startTime = Date.now();
    currentActiveId = id;
    activeBanner.style.display = 'block';
    startLiveTracking(item);
    showToast('Meeting started - tracking live costs');
  }
  
  localStorage.setItem('items', JSON.stringify(items));
  renderItems();
}

function startLiveTracking(item) {
  const totalHourlyRate = item.attendees.reduce((sum, a) => sum + (parseFloat(a.rate) || 0), 0);
  const perSecondRate = totalHourlyRate / 3600;
  
  updateLiveDisplay(item, perSecondRate);
  
  activeInterval = setInterval(() => {
    item.totalCost += perSecondRate;
    updateLiveDisplay(item, perSecondRate);
    localStorage.setItem('items', JSON.stringify(items));
  }, 1000);
}

function updateLiveDisplay(item, perSecondRate) {
  liveCost.textContent = `$${item.totalCost.toFixed(2)}`;
  
  const elapsed = Math.floor((Date.now() - item.startTime) / 1000);
  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;
  
  liveTimer.textContent = 
    `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function checkActiveMeeting() {
  const activeItem = items.find(i => i.isActive);
  if (activeItem) {
    currentActiveId = activeItem.id;
    activeBanner.style.display = 'block';
    const totalHourlyRate = activeItem.attendees.reduce((sum, a) => sum + (parseFloat(a.rate) || 0), 0);
    const perSecondRate = totalHourlyRate / 3600;
    startLiveTracking(activeItem);
  }
}

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.classList.remove('hidden');
  
  if (type === 'error') {
    toast.style.background = '#dc2626';
  } else {
    toast.style.background = '#000000';
  }
  
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 3000);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}