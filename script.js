// Event data store (using localStorage for persistence)
class EventStore {
    constructor() {
        this.events = this.loadEvents();
    }

    loadEvents() {
        const stored = localStorage.getItem('depauw_events');
        if (stored) {
            return JSON.parse(stored);
        }
        
        // Default events
        return [
            {
                id: 1,
                title: 'Resume Writing Workshop',
                organization: 'Career Services',
                category: 'workshop',
                location: 'Prevo Career Center',
                latitude: 39.6407,
                longitude: -86.8617,
                startDate: '2024-01-20T14:00:00',
                endDate: '2024-01-20T15:30:00',
                maxAttendees: 30,
                description: 'Learn how to create an effective resume that stands out to employers.',
                status: 'published'
            },
            {
                id: 2,
                title: 'Environmental Club Meeting',
                organization: 'Environmental Action Club',
                category: 'club',
                location: 'Julian Science Center Room 140',
                latitude: 39.6398,
                longitude: -86.8603,
                startDate: '2024-01-21T19:00:00',
                endDate: '2024-01-21T20:00:00',
                description: 'Weekly meeting to discuss campus sustainability initiatives.',
                status: 'published'
            },
            {
                id: 3,
                title: 'Art Gallery Opening: Student Exhibitions',
                organization: 'Art Department',
                category: 'arts',
                location: 'Peeler Art Center',
                latitude: 39.6412,
                longitude: -86.8625,
                startDate: '2024-01-22T18:00:00',
                endDate: '2024-01-22T20:00:00',
                maxAttendees: 75,
                description: 'Celebrate the creative works of DePauw students with wine, cheese, and inspiring art.',
                status: 'published'
            },
            {
                id: 4,
                title: 'Basketball vs. Wabash College',
                organization: 'Athletics Department',
                category: 'sports',
                location: 'Neal Fieldhouse',
                latitude: 39.6385,
                longitude: -86.8595,
                startDate: '2024-01-23T19:00:00',
                endDate: '2024-01-23T21:00:00',
                description: 'Cheer on the Tigers in this exciting rivalry game!',
                status: 'published'
            },
            {
                id: 5,
                title: 'Philosophy Department Lecture: Ethics in AI',
                organization: 'Philosophy Department',
                category: 'academic',
                location: 'Asbury Hall Room 201',
                latitude: 39.6405,
                longitude: -86.8610,
                startDate: '2024-01-18T14:00:00',
                endDate: '2024-01-18T15:30:00',
                maxAttendees: 50,
                description: 'Dr. Sarah Johnson will discuss the ethical implications of artificial intelligence in modern society.',
                status: 'published'
            },
            {
                id: 6,
                title: 'Welcome Week Mixer',
                organization: 'Student Activities Board',
                category: 'social',
                location: 'Union Building Ballroom',
                latitude: 39.6395,
                longitude: -86.8615,
                startDate: '2024-01-15T19:00:00',
                endDate: '2024-01-15T21:00:00',
                maxAttendees: 200,
                description: 'Join us for an exciting welcome back mixer! Meet new friends, enjoy refreshments, and start the semester right.',
                status: 'published'
            }
        ];
    }

    saveEvents() {
        localStorage.setItem('depauw_events', JSON.stringify(this.events));
    }

    getEvents(filters = {}) {
        let filtered = [...this.events];
        
        if (filters.category) {
            filtered = filtered.filter(e => e.category === filters.category);
        }
        
        if (filters.time) {
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            const weekEnd = new Date(today);
            weekEnd.setDate(weekEnd.getDate() + 7);
            const monthEnd = new Date(today);
            monthEnd.setMonth(monthEnd.getMonth() + 1);
            
            filtered = filtered.filter(e => {
                const eventDate = new Date(e.startDate);
                switch(filters.time) {
                    case 'today':
                        return eventDate >= today && eventDate < tomorrow;
                    case 'tomorrow':
                        return eventDate >= tomorrow && eventDate < new Date(tomorrow.getTime() + 86400000);
                    case 'week':
                        return eventDate >= today && eventDate < weekEnd;
                    case 'month':
                        return eventDate >= today && eventDate < monthEnd;
                    default:
                        return true;
                }
            });
        }
        
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            filtered = filtered.filter(e => 
                e.title.toLowerCase().includes(searchLower) ||
                e.organization.toLowerCase().includes(searchLower) ||
                e.location.toLowerCase().includes(searchLower) ||
                e.description.toLowerCase().includes(searchLower)
            );
        }
        
        return filtered.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    }

    addEvent(event) {
        event.id = Date.now();
        event.status = 'draft';
        this.events.push(event);
        this.saveEvents();
        return event;
    }

    updateEvent(id, updates) {
        const index = this.events.findIndex(e => e.id === id);
        if (index !== -1) {
            this.events[index] = { ...this.events[index], ...updates };
            this.saveEvents();
            return this.events[index];
        }
        return null;
    }

    deleteEvent(id) {
        const index = this.events.findIndex(e => e.id === id);
        if (index !== -1) {
            this.events.splice(index, 1);
            this.saveEvents();
            return true;
        }
        return false;
    }
}

// Initialize app
const eventStore = new EventStore();
let map;
let markers = [];
let selectedEvent = null;

// Category colors
const categoryColors = {
    academic: '#3b82f6',
    arts: '#a855f7',
    sports: '#f97316',
    social: '#ec4899',
    workshop: '#ef4444',
    club: '#10b981'
};

// Initialize map
function initMap() {
    // DePauw University coordinates
    const depaulCoords = [39.6395, -86.8615];
    
    map = L.map('map').setView(depaulCoords, 16);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    // Add custom map styles if needed
    map.zoomControl.set}