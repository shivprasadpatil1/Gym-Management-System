// Main Gym Application functionality
const gymApp = {
    API_BASE_URL: 'http://localhost:5000/api',
    
    // Get current user from localStorage
    getCurrentUser: function() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    // Set current user in localStorage
    setCurrentUser: function(user) {
        localStorage.setItem('user', JSON.stringify(user));
    },

    // Login function
    login: async function(email, password) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }
            
            console.log('Login response:', data);
            
            // Handle both response formats
            let userData, userRole;
            
            if (data.success) {
                // New format: { success: true, token, user }
                userData = data.user;
                userRole = data.user.role;
            } else {
                // Old format: { token, _id, name, email, role }
                userData = {
                    id: data._id,
                    name: data.name,
                    email: data.email,
                    role: data.role,
                    phone: data.phone || ''
                };
                userRole = data.role;
            }
            
            // Save token and user data
            localStorage.setItem('token', data.token);
            this.setCurrentUser(userData);
            
            this.showAlert('Login successful! Redirecting...', 'success');
            
            console.log('User role detected:', userRole);
            
            // Redirect based on role
            setTimeout(() => {
                this.redirectBasedOnRole(userRole);
            }, 1500);
            
            return data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    },

    // Register function
    register: async function(userData) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }
            
            console.log('Registration response:', data);
            
            // Handle both response formats
            let userDataResponse, userRole;
            
            if (data.success) {
                // New format: { success: true, token, user }
                userDataResponse = data.user;
                userRole = data.user.role;
            } else {
                // Old format: { token, _id, name, email, role }
                userDataResponse = {
                    id: data._id,
                    name: data.name,
                    email: data.email,
                    role: data.role,
                    phone: data.phone || ''
                };
                userRole = data.role;
            }
            
            // Save token and user data
            localStorage.setItem('token', data.token);
            this.setCurrentUser(userDataResponse);
            
            this.showAlert('Registration successful! Redirecting...', 'success');
            
            console.log('New user role:', userRole);
            
            // Redirect based on role
            setTimeout(() => {
                this.redirectBasedOnRole(userRole);
            }, 1500);
            
            return data;
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    },

    // Role-based redirection
    redirectBasedOnRole: function(userRole) {
        console.log('Redirecting based on role:', userRole);
        
        const role = (userRole || 'member').toString().toLowerCase().trim();
        
        console.log('Normalized role:', role);
        
        switch(role) {
            case 'trainer':
                console.log('Redirecting to trainer dashboard');
                window.location.href = '../trainer/trainer-dashboard.html';
                break;
            case 'member':
                console.log('Redirecting to member dashboard');
                window.location.href = '../member/member-dashboard.html';
                break;
            case 'admin':
                console.log('Redirecting to admin dashboard');
                window.location.href = '../admin/admin-dashboard.html';
                break;
            default:
                console.log('Unknown role, defaulting to member dashboard');
                window.location.href = '../member/member-dashboard.html';
                break;
        }
    },

    // Check if user is logged in
    isLoggedIn: function() {
        return localStorage.getItem('token') !== null && this.getCurrentUser() !== null;
    },

    // Logout function
    logout: function() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '../auth/login.html';
    },

    // Get auth headers for API calls
    getAuthHeaders: function() {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        };
    },

    // Show alert/notification
    showAlert: function(message, type = 'info', duration = 3000) {
        // Remove existing alerts
        const existingAlert = document.querySelector('.custom-alert');
        if (existingAlert) {
            existingAlert.remove();
        }

        // Create alert element
        const alert = document.createElement('div');
        alert.className = `custom-alert alert alert-${type} alert-dismissible fade show`;
        alert.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            min-width: 300px;
        `;
        
        alert.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.body.appendChild(alert);

        // Auto remove after duration
        if (duration > 0) {
            setTimeout(() => {
                if (alert.parentNode) {
                    alert.remove();
                }
            }, duration);
        }
    },

    // Format date
    formatDate: function(dateString) {
        const options = { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateString).toLocaleDateString('en-US', options);
    },

    // Format currency
    formatCurrency: function(amount) {
        return '₹' + amount.toLocaleString('en-IN');
    },

    // Generate unique ID
    generateId: function() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Make API request with authentication
    apiRequest: async function(endpoint, options = {}) {
        try {
            const url = `${this.API_BASE_URL}${endpoint}`;
            const config = {
                headers: this.getAuthHeaders(),
                ...options
            };

            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `API request failed: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API request error:', error);
            throw error;
        }
    },

    // Get member data
    getMemberData: async function() {
        const user = this.getCurrentUser();
        if (!user) throw new Error('No user logged in');
        
        return await this.apiRequest(`/members/${user.id}`);
    },

    // Update member profile
    updateMemberProfile: async function(profileData) {
        const user = this.getCurrentUser();
        if (!user) throw new Error('No user logged in');
        
        return await this.apiRequest(`/members/${user.id}`, {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication on protected pages
    const protectedPaths = ['/member/', '/trainer/', '/admin/'];
    const currentPath = window.location.pathname;
    
    const isProtectedPage = protectedPaths.some(path => currentPath.includes(path));
    
    if (isProtectedPage) {
        const user = gymApp.getCurrentUser();
        const token = localStorage.getItem('token');
        
        if (!user || !token) {
            gymApp.showAlert('Please log in to access this page', 'warning');
            setTimeout(() => {
                window.location.href = '../auth/login.html';
            }, 2000);
            return;
        }
        
        // Update user name in navigation
        const userNameElement = document.getElementById('userName');
        if (userNameElement) {
            userNameElement.textContent = user.name || user.email || 'User';
        }

        // Update user role specific elements
        const userRoleElement = document.getElementById('userRole');
        if (userRoleElement) {
            userRoleElement.textContent = user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Member';
        }
    }

    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    const tooltipList = tooltipTriggerList.map(function(tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Initialize popovers
    const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    const popoverList = popoverTriggerList.map(function(popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });
});

// Make gymApp available globally
window.gymApp = gymApp;