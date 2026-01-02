// Auth specific functionality
function togglePassword(fieldId) {
    const passwordField = document.getElementById(fieldId);
    const icon = passwordField.parentElement.querySelector('i');
    
    if (passwordField.type === 'password') {
        passwordField.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        passwordField.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

// Login Form Handler
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    // Login Form
   // Login Form
if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        try {
            // Show loading state
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Signing In...';
            submitBtn.disabled = true;
            
            const formData = {
                email: document.getElementById('email').value.trim(),
                password: document.getElementById('password').value
            };
            
            // Basic validation
            if (!formData.email || !formData.password) {
                throw new Error('Please fill in all fields');
            }

            console.log('Attempting login for:', formData.email);
            
            const response = await fetch(`${gymApp.API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            console.log('Response status:', response.status);
            
            const data = await response.json();
            console.log('Response data:', data);
            
            // ✅ FIXED: Handle both response formats for now
            if (response.ok) {
                // Check if response has the new format
                if (data.success) {
                    // New format: { success: true, token, user }
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    
                    gymApp.showAlert('Login successful! Redirecting...', 'success');
                    
                    // Redirect based on role
                    setTimeout(() => {
                        if (data.user.role === 'trainer') {
                            window.location.href = '../trainer/trainer-dashboard.html';
                        } else {
                            window.location.href = '../member/member-dashboard.html';
                        }
                    }, 1000);
                } else {
                    // Old format: { token, _id, name, email, role }
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify({
                        id: data._id,
                        name: data.name,
                        email: data.email,
                        role: data.role,
                        phone: data.phone || ''
                    }));
                    
                    gymApp.showAlert('Login successful! Redirecting...', 'success');
                    
                    // Redirect based on role
                    setTimeout(() => {
                        if (data.role === 'trainer') {
                            window.location.href = '../trainer/trainer-dashboard.html';
                        } else {
                            window.location.href = '../member/member-dashboard.html';
                        }
                    }, 1000);
                }
            } else {
                throw new Error(data.message || `Login failed with status: ${response.status}`);
            }
            
        } catch (error) {
            console.error('Login form error:', error);
            
            let errorMessage = error.message;
            if (error.message.includes('Failed to fetch')) {
                errorMessage = 'Cannot connect to server. Please make sure the backend is running on http://localhost:5000';
            }
            
            gymApp.showAlert(errorMessage, 'danger');
        } finally {
            // Reset button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
}
    // Register Form
    if (registerForm) {
        // Set max date for date of birth (16 years ago)
        const dobInput = document.getElementById('dateOfBirth');
        if (dobInput) {
            const maxDate = new Date();
            maxDate.setFullYear(maxDate.getFullYear() - 16);
            dobInput.max = maxDate.toISOString().split('T')[0];
        }

        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const submitBtn = registerForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            try {
                // Validate passwords match
                const password = document.getElementById('password').value;
                const confirmPassword = document.getElementById('confirmPassword').value;
                
                if (password !== confirmPassword) {
                    throw new Error('Passwords do not match!');
                }
                
                if (password.length < 6) {
                    throw new Error('Password must be at least 6 characters!');
                }

                // Basic form validation
                const requiredFields = ['name', 'email', 'phone', 'dateOfBirth', 'gender'];
                const formData = {};
                
                requiredFields.forEach(field => {
                    const value = document.getElementById(field).value.trim();
                    if (!value) {
                        throw new Error(`Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
                    }
                    formData[field] = value;
                });

                formData.password = password;
                formData.role = document.getElementById('role').value;
                
                // Optional address field
                const addressField = document.getElementById('address');
                if (addressField && addressField.value.trim()) {
                    formData.address = addressField.value.trim();
                }

                console.log('Registration data:', formData);

                // Show loading state
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating Account...';
                submitBtn.disabled = true;
                
                await gymApp.register(formData);
                
            } catch (error) {
                console.error('Registration form error:', error);
                
                let errorMessage = error.message;
                if (error.message.includes('Failed to fetch')) {
                    errorMessage = 'Cannot connect to server. Please make sure the backend is running on http://localhost:5000';
                } else if (error.message.includes('User already exists')) {
                    errorMessage = 'An account with this email already exists. Please use a different email or login.';
                }
                
                gymApp.showAlert(errorMessage, 'danger');
            } finally {
                // Reset button state
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});