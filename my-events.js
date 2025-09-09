// My Events Management JavaScript
let currentEditingEvent = null;
let currentTab = 'all';

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    loadMyEvents();
    initTabs();
    initEditForm();
    initSignOut();
});

// Load user's events
function loadMyEvents() {
    const events = getMyEvents();
    updateEventCounts(events);
    renderEvents(filterEventsByTab(events));
}

// Get events created by current user
function getMyEvents() {
    const allEvents = JSON.parse(localStorage.getItem('depauw_events') || '[]');
    // In a real app, filter by organizer's org/userId
    return allEvents;
}

// Get current user
function getCurrentUser() {
    try {
        const u = JSON.parse(localStorage.getItem('current_user') || '{}');
        return u && u.email ? u : { name: 'Guest', email: 'guest@local', role: 'attendee' };
    } catch {
        return { name: 'Guest', email: 'guest@local', role: 'attendee' };
    }
}

// Update event counts in tabs
function updateEventCounts(events) {
    const counts = {
        all: events.length,
        published: events.filter(e => e.status === 'published').length,
        draft: events.filter(e => e.status === 'draft').length
    };
    
    document.getElementById('allCount').textContent = counts.all;
    document.getElementById('publishedCount').textContent = counts.published;
    document.getElementById('draftCount').textContent = counts.draft;
}

// Filter events by current tab
function filterEventsByTab(events) {
    switch(currentTab) {
        case 'published':
            return events.filter(e => e.status === 'published');
        case 'draft':
            return events.filter(e => e.status === 'draft');
        default:
            return events;
    }
}

// Render events grid
function renderEvents(events) {
    const grid = document.getElementById('eventsGrid');
    
    if (events.length === 0) {
        grid.innerHTML = `
            <div class="no-events-message">
                <p>No events found in this category.</p>
                <button class="btn btn-primary" onclick="window.location.href='create-event.html'">
                    Create Your First Event
                </button>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = events.map(event => createEventCard(event)).join('');
}

// Create event card HTML
function createEventCard(event) {
    const categoryIcon = getCategoryIcon(event.category);
    const statusBadge = event.status === 'published' 
        ? '<span class="badge badge-status">✅ Published</span>'
        : '<span class="badge badge-draft">📝 Draft</span>';
    
    const rsvpCount = getEventRSVPs(event.id).length;
    
    return `
        <div class="event-card-full">
            <div class="event-card-header">
                <div class="event-badges">
                    <span class="badge badge-category">${categoryIcon} ${capitalizeFirst(event.category)}</span>
                    ${statusBadge}
                </div>
            </div>
            
            <h3 class="event-card-title">${event.title}</h3>
            <div class="event-card-details">${event.organization}</div>
            
            <div class="event-card-info">
                <div class="info-item">
                    📅 ${formatDate(event.startDate)}
                </div>
                <div class="info-item">
                    ⏰ ${formatTime(event.startDate)} - ${event.endDate ? formatTime(event.endDate) : 'TBD'}
                </div>
                <div class="info-item">
                    📍 ${event.location}
                </div>
                <div class="info-item">
                    👥 ${event.maxAttendees ? `Max ${event.maxAttendees} attendees` : 'No limit'}
                </div>
            </div>
            
            <div class="event-description">
                ${event.description || 'No description provided.'}
            </div>
            
            <div class="event-actions">
                <button class="action-btn" onclick="editEvent(${event.id})">
                    ✏️ Edit
                </button>
                <button class="action-btn" onclick="viewEvent(${event.id})">
                    👁️ View
                </button>
                <button class="action-btn" onclick="viewRSVPs(${event.id})">
                    📊 RSVPs (${rsvpCount})
                </button>
            </div>
        </div>
    `;
}

// Initialize tabs
function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Update current tab and reload events
            currentTab = tab.dataset.tab;
            loadMyEvents();
        });
    });
}

// Edit event
function editEvent(eventId) {
    const events = JSON.parse(localStorage.getItem('depauw_events') || '[]');
    const event = events.find(e => e.id === eventId);
    
    if (!event) return;
    
    currentEditingEvent = event;
    
    // Populate form
    document.getElementById('editTitle').value = event.title || '';
    document.getElementById('editOrganization').value = event.organization || '';
    document.getElementById('editCategory').value = event.category || '';
    document.getElementById('editLocation').value = event.location || '';
    document.getElementById('editStartDate').value = event.startDate || '';
    document.getElementById('editEndDate').value = event.endDate || '';
    document.getElementById('editMaxAttendees').value = event.maxAttendees || '';
    document.getElementById('editStatus').value = event.status || 'draft';
    document.getElementById('editDescription').value = event.description || '';
    
    // Show modal
    document.getElementById('editModal').style.display = 'flex';
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditingEvent = null;
}

// Initialize edit form
function initEditForm() {
    const form = document.getElementById('editEventForm');
    if (form) {
        form.addEventListener('submit', handleEditSubmit);
    }
}

// Handle edit form submission
function handleEditSubmit(e) {
    e.preventDefault();
    
    if (!currentEditingEvent) return;
    
    const updatedEvent = {
        ...currentEditingEvent,
        title: document.getElementById('editTitle').value,
        organization: document.getElementById('editOrganization').value,
        category: document.getElementById('editCategory').value,
        location: document.getElementById('editLocation').value,
        startDate: document.getElementById('editStartDate').value,
        endDate: document.getElementById('editEndDate').value,
        maxAttendees: document.getElementById('editMaxAttendees').value || null,
        status: document.getElementById('editStatus').value,
        description: document.getElementById('editDescription').value,
        updatedAt: new Date().toISOString()
    };
    
    // Update event in storage
    const events = JSON.parse(localStorage.getItem('depauw_events') || '[]');
    const index = events.findIndex(e => e.id === currentEditingEvent.id);
    
    if (index !== -1) {
        events[index] = updatedEvent;
        localStorage.setItem('depauw_events', JSON.stringify(events));
        
        // Check if time or location changed for notifications
        if (currentEditingEvent.status === 'published' && 
            (currentEditingEvent.startDate !== updatedEvent.startDate || 
             currentEditingEvent.location !== updatedEvent.location)) {
            notifyAttendees(updatedEvent);
        }
        
        showNotification('Event updated successfully!', 'success');
        closeEditModal();
        loadMyEvents();
    }
}

// View event (redirect to map with event selected)
function viewEvent(eventId) {
    // Store selected event ID and redirect to map
    sessionStorage.setItem('selectedEventId', eventId);
    window.location.href = 'index.html';
}

// View RSVPs
function viewRSVPs(eventId) {
    const events = JSON.parse(localStorage.getItem('depauw_events') || '[]');
    const event = events.find(e => e.id === eventId);
    
    if (!event) return;
    
    const rsvps = getEventRSVPs(eventId);
    
    // Update stats
    document.getElementById('totalRSVPs').textContent = rsvps.length;
    document.getElementById('maxCapacity').textContent = event.maxAttendees || 'Unlimited';
    
    if (event.maxAttendees) {
        const spotsLeft = event.maxAttendees - rsvps.length;
        document.getElementById('spotsLeft').textContent = Math.max(0, spotsLeft);
    } else {
        document.getElementById('spotsLeft').textContent = 'Unlimited';
    }
    
    // Render attendees list
    const attendeesList = document.getElementById('attendeesList');
    if (rsvps.length === 0) {
        attendeesList.innerHTML = '<div class="no-attendees">No RSVPs yet</div>';
    } else {
        attendeesList.innerHTML = rsvps.map(rsvp => `
            <div class="attendee-item">
                <div class="attendee-avatar">${getInitials(rsvp.name)}</div>
                <div class="attendee-info">
                    <div class="attendee-name">${rsvp.name}</div>
                    <div class="attendee-email">${rsvp.email}</div>
                </div>
            </div>
        `).join('');
    }
    
    // Store current event for export
    window.currentRSVPEvent = event;
    
    // Show modal
    document.getElementById('rsvpModal').style.display = 'flex';
}

// Close RSVP modal
function closeRSVPModal() {
    document.getElementById('rsvpModal').style.display = 'none';
    window.currentRSVPEvent = null;
}

// Get event RSVPs (mock data for demo)
function getEventRSVPs(eventId) {
    // Aggregate from shared registry built by attendee actions
    const reg = JSON.parse(localStorage.getItem('rsvp_registry_v1') || '{}');
    const list = reg[eventId] || [];
    return list;
}

// Export RSVPs to CSV
function exportRSVPs() {
    if (!window.currentRSVPEvent) return;
    
    const event = window.currentRSVPEvent;
    const rsvps = getEventRSVPs(event.id);
    
    // Create CSV content
    let csv = 'Name,Email,Event,Date\n';
    rsvps.forEach(rsvp => {
        csv += `"${rsvp.name}","${rsvp.email}","${event.title}","${formatDate(event.startDate)}"\n`;
    });
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.title.replace(/\s+/g, '_')}_RSVPs.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showNotification('RSVP list exported successfully!', 'success');
}

// Notify attendees of changes (mock implementation)
function notifyAttendees(event) {
    // In production, this would trigger Firebase Cloud Messaging
    console.log(`Notifying attendees of changes to: ${event.title}`);
    
    // Mock notification
    const rsvps = getEventRSVPs(event.id);
    if (rsvps.length > 0) {
        showNotification(`${rsvps.length} attendees notified of event changes`, 'info');
    }
}

// Initialize sign out
function initSignOut() {
    const signOutBtn = document.querySelector('.sign-out-btn');
    if (signOutBtn) {
        signOutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to sign out?')) {
                localStorage.removeItem('current_user');
                showNotification('Signed out successfully!', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            }
        });
    }
}

// Utility functions
function getCategoryIcon(category) {
    const icons = {
        academic: '📚',
        arts: '🎨',
        sports: '🏀',
        social: '🎉',
        workshop: '📝',
        club: '👥'
    };
    return icons[category] || '📍';
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatDate(dateString) {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
    });
}

function formatTime(dateString) {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
    });
}

function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

// Show notification
function showNotification(message, type = 'info') {
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = message;
    
    // Add styles if not already present
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                border-radius: 0.5rem;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                z-index: 10000;
                animation: slideIn 0.3s ease;
                max-width: 400px;
            }
            
            .notification-success {
                background: #10b981;
                color: white;
            }
            
            .notification-error {
                background: #ef4444;
                color: white;
            }
            
            .notification-info {
                background: #3b82f6;
                color: white;
            }
            
            .no-events-message {
                grid-column: 1 / -1;
                text-align: center;
                padding: 3rem;
                color: #64748b;
            }
            
            .no-events-message p {
                margin-bottom: 1.5rem;
                font-size: 1.1rem;
            }
            
            .badge-draft {
                background: #fef3c7;
                color: #92400e;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Make functions available globally
window.editEvent = editEvent;
window.viewEvent = viewEvent;
window.viewRSVPs = viewRSVPs;
window.closeEditModal = closeEditModal;
window.closeRSVPModal = closeRSVPModal;
window.exportRSVPs = exportRSVPs;
