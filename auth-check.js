// Authentication check script for all protected pages
// Include this script in all pages except signin.html

// Check if user is authenticated
function checkAuth() {
    // Check localStorage for user session
    const currentUser = localStorage.getItem('current_user');
    
    // If no user found and not on signin page, redirect to signin
    if (!currentUser && !window.location.pathname.includes('signin.html')) {
        window.location.href = 'signin.html';
        return false;
    }
    
    // If user exists, update UI with user info
    if (currentUser) {
        const user = JSON.parse(currentUser);
        updateUserInterface(user);
        return true;
    }
    
    return false;
}

// Update user interface with user info
function updateUserInterface(user) {
    // Update user name in sidebar
    const userName = document.querySelector('.user-name');
    if (userName) {
        // Extract name from email or use display name
        const displayName = user.name || user.email.split('@')[0].replace('.', ' ')
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
        userName.textContent = displayName;
    }
    
    // Update user avatar with initials
    const userAvatar = document.querySelector('.user-avatar');
    if (userAvatar) {
        const name = user.name || user.email.split('@')[0];
        const initials = name.split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
        userAvatar.textContent = initials;
    }
    
    // Update user email
    const userEmail = document.querySelector('.user-email');
    if (userEmail) {
        userEmail.textContent = user.email;
    }
}

// Sign out function
function signOut() {
    if (confirm('Are you sure you want to sign out?')) {
        // Clear localStorage
        localStorage.removeItem('current_user');
        
        // If using Firebase, also sign out from Firebase
        if (typeof firebase !== 'undefined' && firebase.auth) {
            firebase.auth().signOut().then(() => {
                window.location.href = 'signin.html?logout=1';
            }).catch((error) => {
                console.error('Sign out error:', error);
                window.location.href = 'signin.html?logout=1';
            });
        } else {
            // Redirect to signin page
            window.location.href = 'signin.html?logout=1';
        }
    }
}

// Initialize auth check when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    checkAuth();
    
    // Add sign out event listener
    const signOutBtn = document.querySelector('.sign-out-btn');
    if (signOutBtn) {
        signOutBtn.addEventListener('click', signOut);
    }
});

// Export functions for use in other scripts
window.authUtils = {
    checkAuth,
    signOut,
    getCurrentUser: () => {
        const userStr = localStorage.getItem('current_user');
        return userStr ? JSON.parse(userStr) : null;
    },
    isAuthenticated: () => {
        return localStorage.getItem('current_user') !== null;
    }
};
