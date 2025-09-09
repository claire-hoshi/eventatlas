// Building coordinates for auto-location
const buildingCoordinates = {
    asbury: { lat: 39.6405, lng: -86.8610, name: 'Asbury Hall' },
    julian: { lat: 39.6398, lng: -86.8603, name: 'Julian Science Center' },
    peeler: { lat: 39.6412, lng: -86.8625, name: 'Peeler Art Center' },
    union: { lat: 39.6395, lng: -86.8615, name: 'Union Building' },
    neal: { lat: 39.6385, lng: -86.8595, name: 'Neal Fieldhouse' },
    prevo: { lat: 39.6407, lng: -86.8617, name: 'Prevo Career Center' }
};

// Initialize create event page
document.addEventListener('DOMContentLoaded', () => {
    initCreateEventForm();
    initFileInput();
    initBuildingSelect();
    initSignOut();
});

// Initialize form handling
function initCreateEventForm() {
    const form = document.getElementById('createEventForm');
    const saveDraftBtn = document.getElementById('saveDraftBtn');
    
    if (form) {
        form.addEventListener('submit', handleSubmit);
    }
    
    if (saveDraftBtn) {
        saveDraftBtn.addEventListener('click', () => handleSaveDraft());
    }
    
    // Set minimum date to today
    const startDateTime = document.getElementById('startDateTime');
    const endDateTime = document.getElementById('endDateTime');
    
    if (startDateTime) {
        const now = new Date();
        const dateStr = now.toISOString().slice(0, 16);
        startDateTime.min = dateStr;
        
        // Update end date when start date changes
        startDateTime.addEventListener('change', () => {
            if (endDateTime) {
                endDateTime.min = startDateTime.value;
                if (!endDateTime.value || endDateTime.value < startDateTime.value) {
                    // Set end time to 1 hour after start time by default
                    const startDate = new Date(startDateTime.value);
                    startDate.setHours(startDate.getHours() + 1);
                    endDateTime.value = startDate.toISOString().slice(0, 16);
                }
            }
        });
    }
}

// Handle form submission
async function handleSubmit(e) {
    e.preventDefault();
    
    const eventData = collectFormData();
    
    if (!validateEventData(eventData)) {
        return;
    }
    
    // Add status and timestamps
    eventData.status = 'published';
    eventData.createdAt = new Date().toISOString();
    eventData.createdBy = getCurrentUser();
    
    // Save event
    saveEvent(eventData);
    
    // Show success message
    showNotification('Event published successfully!', 'success');
    
    // Redirect to my events page after a short delay
    setTimeout(() => {
        window.location.href = 'my-events.html';
    }, 1500);
}

// Handle save as draft
function handleSaveDraft() {
    const eventData = collectFormData();
    
    // Basic validation for draft (only require title)
    if (!eventData.title) {
        showNotification('Please enter at least an event title', 'error');
        return;
    }
    
    // Add status and timestamps
    eventData.status = 'draft';
    eventData.createdAt = new Date().toISOString();
    eventData.createdBy = getCurrentUser();
    
    // Save event
    saveEvent(eventData);
    
    // Show success message
    showNotification('Event saved as draft!', 'success');
    
    // Clear form
    document.getElementById('createEventForm').reset();
}

// Collect form data
function collectFormData() {
    const building = document.getElementById('building').value;
    const coordinates = building && buildingCoordinates[building] 
        ? buildingCoordinates[building] 
        : null;
    
    return {
        title: document.getElementById('eventTitle').value,
        organization: document.getElementById('organization').value,
        category: document.getElementById('category').value,
        location: document.getElementById('locationName').value,
        building: building,
        roomNumber: document.getElementById('roomNumber').value,
        latitude: coordinates ? coordinates.lat : null,
        longitude: coordinates ? coordinates.lng : null,
        startDate: document.getElementById('startDateTime').value,
        endDate: document.getElementById('endDateTime').value,
        maxAttendees: document.getElementById('maxAttendees').value || null,
        description: document.getElementById('description').value,
        contactEmail: document.getElementById('contactEmail').value,
        eventType: document.getElementById('eventType').value,
        registrationRequired: document.getElementById('registrationRequired').value === 'yes',
        tags: document.getElementById('tags').value.split(',').map(tag => tag.trim()).filter(tag => tag),
        image: null // Would handle file upload in real implementation
    };
}

// Validate event data
function validateEventData(data) {
    const errors = [];
    
    if (!data.title) errors.push('Event title is required');
    if (!data.organization) errors.push('Organization is required');
    if (!data.category) errors.push('Category is required');
    if (!data.location) errors.push('Location is required');
    if (!data.startDate) errors.push('Start date and time is required');
    
    // Validate dates
    if (data.startDate && data.endDate) {
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        if (end <= start) {
            errors.push('End time must be after start time');
        }
    }
    
    // Validate max attendees
    if (data.maxAttendees && data.maxAttendees < 1) {
        errors.push('Max attendees must be at least 1');
    }
    
    if (errors.length > 0) {
        showNotification(errors.join('<br>'), 'error');
        return false;
    }
    
    return true;
}

// Save event to storage
function saveEvent(eventData) {
    // Get existing events
    const events = JSON.parse(localStorage.getItem('depauw_events') || '[]');
    
    // Add new event with ID
    eventData.id = Date.now();
    events.push(eventData);
    
    // Save back to storage
    localStorage.setItem('depauw_events', JSON.stringify(events));
}

// Get current user
function getCurrentUser() {
    return {
        name: 'Claire Hoshi',
        email: 'kureahoshi_2026@depauw.edu',
        role: 'Student Government'
    };
}

// Initialize file input
function initFileInput() {
    const fileInput = document.getElementById('eventImage');
    const fileName = document.getElementById('fileName');
    
    if (fileInput && fileName) {
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                fileName.textContent = file.name;
            } else {
                fileName.textContent = 'No file chosen';
            }
        });
    }
}

// Initialize building select
function initBuildingSelect() {
    const buildingSelect = document.getElementById('building');
    const locationInput = document.getElementById('locationName');
    const roomInput = document.getElementById('roomNumber');
    
    if (buildingSelect && locationInput) {
        buildingSelect.addEventListener('change', () => {
            const building = buildingSelect.value;
            if (building && buildingCoordinates[building]) {
                const buildingName = buildingCoordinates[building].name;
                const room = roomInput.value;
                locationInput.value = room ? `${buildingName} Room ${room}` : buildingName;
            }
        });
        
        if (roomInput) {
            roomInput.addEventListener('input', () => {
                const building = buildingSelect.value;
                if (building && buildingCoordinates[building]) {
                    const buildingName = buildingCoordinates[building].name;
                    const room = roomInput.value;
                    locationInput.value = room ? `${buildingName} Room ${room}` : buildingName;
                }
            });
        }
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

// Show notification
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }
    
    // Create notification element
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
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}