// Trainer Classes functionality
let classesData = [];
let currentEditingClass = null;

document.addEventListener('DOMContentLoaded', function() {
    console.log('Trainer Classes page loaded');
    
    const user = gymApp.getCurrentUser();
    if (user) {
        document.getElementById('userName').textContent = user.name;
    } else {
        window.location.href = '../auth/login.html';
        return;
    }

    loadTrainerClasses();
    setupEventListeners();
});

function setupEventListeners() {
    console.log('Setting up event listeners');
    
    // Form submission for create/edit class
    const classForm = document.getElementById('classForm');
    if (classForm) {
        classForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveClass();
        });
    }

    // Add click event to Create Class button if it exists
    const createClassBtn = document.querySelector('[onclick*="createClass"]');
    if (createClassBtn) {
        createClassBtn.setAttribute('onclick', 'openCreateClassModal()');
    }
}

async function loadTrainerClasses() {
    try {
        console.log('Loading trainer classes...');
        
        const loadingElement = document.getElementById('classesLoading');
        const containerElement = document.getElementById('classesContainer');
        
        if (loadingElement) loadingElement.classList.remove('d-none');
        if (containerElement) containerElement.classList.add('d-none');

        // Load from localStorage or use mock data
        setTimeout(() => {
            const savedClasses = localStorage.getItem('trainerClasses');
            if (savedClasses) {
                classesData = JSON.parse(savedClasses);
                console.log('Loaded classes from storage:', classesData.length);
            } else {
                // Initial mock data
                classesData = [
                    {
                        id: 1,
                        name: 'Morning Yoga',
                        description: 'A relaxing yoga class to start your day with stretching and breathing exercises',
                        type: 'yoga',
                        schedule: 'Mon, Wed, Fri - 06:00 AM',
                        duration: 1,
                        maxParticipants: 15,
                        currentParticipants: 8,
                        location: 'Yoga Studio',
                        price: 500,
                        status: 'active',
                        trainer: 'You'
                    },
                    {
                        id: 2,
                        name: 'Strength Training',
                        description: 'Build muscle and strength with weights and resistance training',
                        type: 'strength',
                        schedule: 'Tue, Thu - 05:00 PM',
                        duration: 1.5,
                        maxParticipants: 12,
                        currentParticipants: 12,
                        location: 'Main Hall',
                        price: 600,
                        status: 'active',
                        trainer: 'You'
                    },
                    {
                        id: 3,
                        name: 'Cardio Blast',
                        description: 'High-intensity cardio workout for fat burning and endurance',
                        type: 'cardio',
                        schedule: 'Sat - 09:00 AM',
                        duration: 1,
                        maxParticipants: 10,
                        currentParticipants: 6,
                        location: 'Cardio Zone',
                        price: 400,
                        status: 'inactive',
                        trainer: 'You'
                    }
                ];
                saveClassesToStorage();
                console.log('Created initial mock classes');
            }

            displayTrainerClasses();
            
            if (loadingElement) loadingElement.classList.add('d-none');
            if (containerElement) containerElement.classList.remove('d-none');
            
        }, 1000);

    } catch (error) {
        console.error('Error loading classes:', error);
        const loadingElement = document.getElementById('classesLoading');
        if (loadingElement) {
            loadingElement.innerHTML = `
                <div class="alert alert-danger">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Failed to load classes. Please try again.
                </div>
            `;
        }
    }
}

function saveClassesToStorage() {
    localStorage.setItem('trainerClasses', JSON.stringify(classesData));
    console.log('Classes saved to storage');
}

function displayTrainerClasses() {
    const container = document.getElementById('classesContainer');
    
    if (!container) {
        console.error('Classes container not found');
        return;
    }
    
    if (classesData.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-users fa-3x text-muted mb-3"></i>
                <h5>No Classes Found</h5>
                <p class="text-muted">You haven't created any classes yet.</p>
                <button class="btn btn-success" onclick="openCreateClassModal()">
                    <i class="fas fa-plus me-1"></i>Create Your First Class
                </button>
            </div>
        `;
        return;
    }

    let html = '<div class="row">';

    classesData.forEach(cls => {
        const statusClass = cls.status === 'active' ? 'success' : 'secondary';
        const typeClass = getTypeBadgeClass(cls.type);
        const progress = (cls.currentParticipants / cls.maxParticipants) * 100;
        const progressClass = progress >= 90 ? 'bg-warning' : 
                             progress >= 70 ? 'bg-info' : 'bg-success';
        
        html += `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card h-100 shadow-sm">
                    <div class="card-header d-flex justify-content-between align-items-center">
                        <h6 class="mb-0 text-truncate" title="${cls.name}">${cls.name}</h6>
                        <div>
                            <span class="badge bg-${statusClass} me-1">${cls.status}</span>
                            <span class="badge ${typeClass}">${cls.type}</span>
                        </div>
                    </div>
                    <div class="card-body">
                        <p class="card-text small text-muted">${cls.description}</p>
                        
                        <div class="mb-2">
                            <small class="text-muted">
                                <i class="fas fa-clock me-1"></i>${cls.schedule}
                            </small>
                        </div>
                        
                        <div class="mb-2">
                            <small class="text-muted">
                                <i class="fas fa-map-marker-alt me-1"></i>${cls.location}
                            </small>
                        </div>
                        
                        <div class="mb-3">
                            <div class="d-flex justify-content-between mb-1">
                                <small class="text-muted">Participants</small>
                                <small class="text-muted">${cls.currentParticipants}/${cls.maxParticipants}</small>
                            </div>
                            <div class="progress" style="height: 6px;">
                                <div class="progress-bar ${progressClass}" 
                                     role="progressbar" 
                                     style="width: ${progress}%"
                                     aria-valuenow="${progress}" 
                                     aria-valuemin="0" 
                                     aria-valuemax="100">
                                </div>
                            </div>
                        </div>
                        
                        <div class="d-flex justify-content-between align-items-center">
                            <strong class="text-primary">₹${cls.price}</strong>
                            <small class="text-muted">${cls.duration} hour${cls.duration > 1 ? 's' : ''}</small>
                        </div>
                    </div>
                    <div class="card-footer bg-transparent border-0 pt-0">
                        <div class="btn-group w-100" role="group">
                            <button class="btn btn-sm btn-outline-primary" onclick="viewClassDetails(${cls.id})" title="View Details">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-warning" onclick="editClass(${cls.id})" title="Edit Class">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="openDeleteModal(${cls.id})" title="Delete Class">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    html += '</div>';
    container.innerHTML = html;
    console.log('Displayed', classesData.length, 'classes');
}

function getTypeBadgeClass(type) {
    const typeClasses = {
        'yoga': 'bg-info',
        'strength': 'bg-success',
        'cardio': 'bg-warning',
        'dance': 'bg-danger',
        'boxing': 'bg-dark'
    };
    return typeClasses[type] || 'bg-secondary';
}

// Modal Functions
function openCreateClassModal() {
    console.log('Opening create class modal');
    
    const modalElement = document.getElementById('classModal');
    if (!modalElement) {
        console.error('Class modal element not found');
        gymApp.showAlert('Error: Could not open class form. Please refresh the page.', 'danger');
        return;
    }
    
    try {
        const modal = new bootstrap.Modal(modalElement);
        document.getElementById('classModalTitle').textContent = 'Create New Class';
        
        // Reset form
        const form = document.getElementById('classForm');
        if (form) {
            form.reset();
        }
        document.getElementById('classId').value = '';
        
        // Set default values
        document.getElementById('classStatus').value = 'active';
        document.getElementById('classDuration').value = '1';
        document.getElementById('classMaxParticipants').value = '15';
        document.getElementById('classPrice').value = '500';
        document.getElementById('classLocation').value = 'Main Hall';
        
        currentEditingClass = null;
        modal.show();
        console.log('Create class modal opened successfully');
    } catch (error) {
        console.error('Error opening create class modal:', error);
        gymApp.showAlert('Error opening class form. Please try again.', 'danger');
    }
}

function editClass(classId) {
    console.log('Editing class:', classId);
    const cls = classesData.find(c => c.id === classId);
    if (!cls) {
        console.error('Class not found:', classId);
        gymApp.showAlert('Class not found!', 'danger');
        return;
    }
    
    const modalElement = document.getElementById('classModal');
    if (!modalElement) {
        console.error('Class modal element not found');
        return;
    }
    
    try {
        const modal = new bootstrap.Modal(modalElement);
        document.getElementById('classModalTitle').textContent = 'Edit Class';
        
        // Fill form with existing data
        document.getElementById('classId').value = cls.id;
        document.getElementById('className').value = cls.name;
        document.getElementById('classDescription').value = cls.description;
        document.getElementById('classType').value = cls.type;
        document.getElementById('classSchedule').value = cls.schedule;
        document.getElementById('classDuration').value = cls.duration;
        document.getElementById('classMaxParticipants').value = cls.maxParticipants;
        document.getElementById('classLocation').value = cls.location;
        document.getElementById('classPrice').value = cls.price;
        document.getElementById('classStatus').value = cls.status;
        
        currentEditingClass = cls;
        modal.show();
        console.log('Edit class modal opened for:', cls.name);
    } catch (error) {
        console.error('Error opening edit class modal:', error);
        gymApp.showAlert('Error opening edit form. Please try again.', 'danger');
    }
}

function viewClassDetails(classId) {
    console.log('Viewing class details:', classId);
    const cls = classesData.find(c => c.id === classId);
    if (!cls) {
        gymApp.showAlert('Class not found!', 'danger');
        return;
    }
    
    const modalElement = document.getElementById('viewClassModal');
    if (!modalElement) {
        console.error('View class modal element not found');
        return;
    }
    
    try {
        const modal = new bootstrap.Modal(modalElement);
        
        // Fill view modal with class details
        document.getElementById('viewClassName').textContent = cls.name;
        document.getElementById('viewClassDescription').textContent = cls.description;
        document.getElementById('viewClassType').textContent = cls.type.charAt(0).toUpperCase() + cls.type.slice(1);
        document.getElementById('viewClassSchedule').textContent = cls.schedule;
        document.getElementById('viewClassDuration').textContent = cls.duration + ' hour' + (cls.duration > 1 ? 's' : '');
        document.getElementById('viewClassParticipants').textContent = cls.currentParticipants + '/' + cls.maxParticipants;
        document.getElementById('viewClassLocation').textContent = cls.location;
        document.getElementById('viewClassPrice').textContent = '₹' + cls.price;
        document.getElementById('viewClassStatus').textContent = cls.status.charAt(0).toUpperCase() + cls.status.slice(1);
        document.getElementById('viewClassTrainer').textContent = cls.trainer;
        
        // Progress bar
        const progress = (cls.currentParticipants / cls.maxParticipants) * 100;
        const progressBar = document.getElementById('viewClassProgress');
        if (progressBar) {
            progressBar.style.width = progress + '%';
            progressBar.textContent = Math.round(progress) + '%';
            progressBar.className = `progress-bar ${progress >= 90 ? 'bg-warning' : 'bg-success'}`;
        }
        
        modal.show();
    } catch (error) {
        console.error('Error opening view class modal:', error);
        gymApp.showAlert('Error viewing class details. Please try again.', 'danger');
    }
}

function openDeleteModal(classId) {
    console.log('Opening delete modal for class:', classId);
    const cls = classesData.find(c => c.id === classId);
    if (!cls) {
        gymApp.showAlert('Class not found!', 'danger');
        return;
    }
    
    const modalElement = document.getElementById('deleteClassModal');
    if (!modalElement) {
        console.error('Delete class modal element not found');
        return;
    }
    
    try {
        const modal = new bootstrap.Modal(modalElement);
        document.getElementById('deleteClassName').textContent = cls.name;
        modalElement.dataset.classId = classId;
        
        modal.show();
    } catch (error) {
        console.error('Error opening delete modal:', error);
        gymApp.showAlert('Error opening delete confirmation. Please try again.', 'danger');
    }
}

function confirmDeleteClass() {
    const modalElement = document.getElementById('deleteClassModal');
    if (!modalElement) {
        console.error('Delete modal element not found');
        return;
    }
    
    const classId = parseInt(modalElement.dataset.classId);
    console.log('Confirming delete for class:', classId);
    
    if (!classId) {
        gymApp.showAlert('Error: Could not identify class to delete.', 'danger');
        return;
    }
    
    deleteClass(classId);
    
    const modal = bootstrap.Modal.getInstance(modalElement);
    if (modal) {
        modal.hide();
    }
}

// CRUD Operations
function saveClass() {
    console.log('Saving class...');
    
    const classId = document.getElementById('classId').value;
    const name = document.getElementById('className').value.trim();
    const description = document.getElementById('classDescription').value.trim();
    const type = document.getElementById('classType').value;
    const schedule = document.getElementById('classSchedule').value.trim();
    const duration = parseFloat(document.getElementById('classDuration').value);
    const maxParticipants = parseInt(document.getElementById('classMaxParticipants').value);
    const location = document.getElementById('classLocation').value.trim();
    const price = parseInt(document.getElementById('classPrice').value);
    const status = document.getElementById('classStatus').value;
    
    console.log('Form data:', { classId, name, type, duration, maxParticipants, price, status });
    
    // Validation
    if (!name) {
        gymApp.showAlert('Please enter a class name', 'danger');
        return false;
    }
    
    if (!description) {
        gymApp.showAlert('Please enter a class description', 'danger');
        return false;
    }
    
    if (!schedule) {
        gymApp.showAlert('Please enter a schedule', 'danger');
        return false;
    }
    
    if (maxParticipants < 1) {
        gymApp.showAlert('Maximum participants must be at least 1', 'danger');
        return false;
    }
    
    if (price < 0) {
        gymApp.showAlert('Price cannot be negative', 'danger');
        return false;
    }
    
    try {
        if (classId) {
            // Update existing class
            const index = classesData.findIndex(c => c.id === parseInt(classId));
            if (index !== -1) {
                classesData[index] = {
                    ...classesData[index],
                    name,
                    description,
                    type,
                    schedule,
                    duration,
                    maxParticipants,
                    location,
                    price,
                    status
                };
                gymApp.showAlert('Class updated successfully!', 'success');
                console.log('Updated class:', classesData[index]);
            }
        } else {
            // Create new class
            const newClass = {
                id: Date.now(), // Simple ID generation
                name,
                description,
                type,
                schedule,
                duration,
                maxParticipants,
                currentParticipants: Math.floor(Math.random() * 5), // Mock initial participants
                location,
                price,
                status,
                trainer: 'You',
                createdAt: new Date().toISOString()
            };
            classesData.push(newClass);
            gymApp.showAlert('Class created successfully!', 'success');
            console.log('Created new class:', newClass);
        }
        
        saveClassesToStorage();
        
        const modalElement = document.getElementById('classModal');
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
            modal.hide();
        }
        
        // Reload the classes list
        loadTrainerClasses();
        
        return true;
    } catch (error) {
        console.error('Error saving class:', error);
        gymApp.showAlert('Error saving class. Please try again.', 'danger');
        return false;
    }
}

function deleteClass(classId) {
    console.log('Deleting class:', classId);
    
    const initialLength = classesData.length;
    classesData = classesData.filter(cls => cls.id !== classId);
    
    if (classesData.length === initialLength) {
        gymApp.showAlert('Class not found!', 'danger');
        return;
    }
    
    saveClassesToStorage();
    gymApp.showAlert('Class deleted successfully!', 'success');
    console.log('Class deleted, remaining classes:', classesData.length);
    
    loadTrainerClasses();
}

// Make functions available globally
window.openCreateClassModal = openCreateClassModal;
window.editClass = editClass;
window.viewClassDetails = viewClassDetails;
window.openDeleteModal = openDeleteModal;
window.confirmDeleteClass = confirmDeleteClass;
window.saveClass = saveClass;
window.deleteClass = deleteClass;

console.log('Trainer classes JS loaded successfully');