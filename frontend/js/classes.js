// Classes functionality
class ClassesManager {
    constructor() {
        this.currentClasses = [];
        this.selectedClass = null;
        this.filters = {
            category: '',
            difficulty: ''
        };
        this.init();
    }

    async init() {
        if (!gymApp.requireAuth('member')) return;
        
        this.attachEventListeners();
        await this.loadClasses();
    }

    attachEventListeners() {
        // Filter change events
        document.querySelectorAll('input[name="category"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.filters.category = e.target.value;
            });
        });

        document.querySelectorAll('input[name="difficulty"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.filters.difficulty = e.target.value;
            });
        });

        // Search input event
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchClasses();
            }
        });
    }

    async loadClasses() {
        try {
            this.showLoading(true);
            
            const queryParams = new URLSearchParams();
            if (this.filters.category) queryParams.append('category', this.filters.category);
            if (this.filters.difficulty) queryParams.append('difficulty', this.filters.difficulty);

            const response = await gymApp.apiCall(`/classes?${queryParams}`);
            
            if (response.success) {
                this.currentClasses = response.classes;
                this.renderClasses();
            }

        } catch (error) {
            console.error('Error loading classes:', error);
            gymApp.showAlert('Error loading classes', 'danger');
        } finally {
            this.showLoading(false);
        }
    }

    renderClasses() {
        const grid = document.getElementById('classesGrid');
        const noResults = document.getElementById('noResults');

        if (this.currentClasses.length === 0) {
            grid.innerHTML = '';
            noResults.classList.remove('d-none');
            return;
        }

        noResults.classList.add('d-none');

        grid.innerHTML = this.currentClasses.map(cls => `
            <div class="col-xl-4 col-lg-6 mb-4">
                <div class="card h-100 class-card">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <span class="badge bg-${this.getDifficultyBadgeClass(cls.difficulty)}">
                                ${cls.difficulty.charAt(0).toUpperCase() + cls.difficulty.slice(1)}
                            </span>
                            <span class="h5 text-primary mb-0">$${cls.price}</span>
                        </div>
                        
                        <h5 class="card-title">${cls.name}</h5>
                        <p class="card-text text-muted">${cls.description}</p>
                        
                        <div class="class-info mb-3">
                            <div class="row text-center">
                                <div class="col-4">
                                    <small class="text-muted">Duration</small>
                                    <div class="fw-bold">${cls.duration} min</div>
                                </div>
                                <div class="col-4">
                                    <small class="text-muted">Trainer</small>
                                    <div class="fw-bold">${cls.trainer.name}</div>
                                </div>
                                <div class="col-4">
                                    <small class="text-muted">Available Slots</small>
                                    <div class="fw-bold">${this.calculateAvailableSlots(cls)}</div>
                                </div>
                            </div>
                        </div>

                        <div class="schedule-preview">
                            <small class="text-muted d-block mb-2">Available Schedules:</small>
                            ${cls.schedule.slice(0, 2).map(slot => `
                                <span class="badge bg-light text-dark me-1 mb-1">
                                    ${this.formatDay(slot.day)} ${slot.startTime}
                                </span>
                            `).join('')}
                            ${cls.schedule.length > 2 ? `
                                <small class="text-muted">+${cls.schedule.length - 2} more</small>
                            ` : ''}
                        </div>
                    </div>
                    <div class="card-footer bg-transparent">
                        <button class="btn btn-primary w-100" onclick="classesManager.viewClassDetails('${cls._id}')">
                            <i class="fas fa-info-circle me-2"></i>View Details
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    async viewClassDetails(classId) {
        try {
            const response = await gymApp.apiCall(`/classes/${classId}`);
            
            if (response.success) {
                this.selectedClass = response.class;
                this.showClassDetailsModal();
            }

        } catch (error) {
            console.error('Error loading class details:', error);
            gymApp.showAlert('Error loading class details', 'danger');
        }
    }

    showClassDetailsModal() {
        const cls = this.selectedClass;
        
        document.getElementById('classModalTitle').textContent = cls.name;
        
        document.getElementById('classModalBody').innerHTML = `
            <div class="row">
                <div class="col-md-8">
                    <h6 class="text-muted">Description</h6>
                    <p>${cls.description}</p>
                    
                    <div class="row mb-3">
                        <div class="col-6">
                            <strong>Duration:</strong> ${cls.duration} minutes
                        </div>
                        <div class="col-6">
                            <strong>Price:</strong> $${cls.price}
                        </div>
                    </div>
                    
                    <div class="row mb-3">
                        <div class="col-6">
                            <strong>Difficulty:</strong> 
                            <span class="badge bg-${this.getDifficultyBadgeClass(cls.difficulty)}">
                                ${cls.difficulty}
                            </span>
                        </div>
                        <div class="col-6">
                            <strong>Category:</strong> 
                            <span class="text-capitalize">${cls.name}</span>
                        </div>
                    </div>

                    <h6 class="text-muted mt-4">Trainer Information</h6>
                    <div class="d-flex align-items-center mb-3">
                        <div class="flex-shrink-0">
                            <div class="bg-primary rounded-circle d-flex align-items-center justify-content-center" 
                                 style="width: 50px; height: 50px;">
                                <i class="fas fa-user text-white"></i>
                            </div>
                        </div>
                        <div class="flex-grow-1 ms-3">
                            <h6 class="mb-0">${cls.trainer.name}</h6>
                            <small class="text-muted">${cls.trainer.trainerInfo?.specialization?.join(', ') || 'Certified Trainer'}</small>
                        </div>
                    </div>
                </div>
                
                <div class="col-md-4">
                    <h6 class="text-muted">Available Schedules</h6>
                    <div class="schedule-list">
                        ${cls.schedule.map(slot => `
                            <div class="card mb-2 ${this.isSlotAvailable(slot) ? 'border-success' : 'border-danger'}">
                                <div class="card-body py-2">
                                    <div class="form-check">
                                        <input class="form-check-input schedule-radio" 
                                               type="radio" 
                                               name="scheduleSlot" 
                                               id="slot-${slot.day}-${slot.startTime}"
                                               value='${JSON.stringify({ day: slot.day, startTime: slot.startTime })}'
                                               ${!this.isSlotAvailable(slot) ? 'disabled' : ''}>
                                        <label class="form-check-label w-100" for="slot-${slot.day}-${slot.startTime}">
                                            <div class="d-flex justify-content-between">
                                                <span class="text-capitalize">${slot.day}</span>
                                                <span>${slot.startTime} - ${slot.endTime}</span>
                                            </div>
                                            <small class="text-muted">
                                                ${this.isSlotAvailable(slot) 
                                                    ? `${slot.maxParticipants - slot.currentParticipants} spots left` 
                                                    : 'Full'}
                                            </small>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        const modal = new bootstrap.Modal(document.getElementById('classDetailsModal'));
        modal.show();
    }

    async enrollInClass() {
        const selectedSchedule = document.querySelector('input[name="scheduleSlot"]:checked');
        
        if (!selectedSchedule) {
            gymApp.showAlert('Please select a schedule slot', 'warning');
            return;
        }

        try {
            const schedule = JSON.parse(selectedSchedule.value);
            
            const response = await gymApp.apiCall('/enrollments/enroll', {
                method: 'POST',
                body: JSON.stringify({
                    classId: this.selectedClass._id,
                    schedule: schedule
                })
            });

            if (response.success) {
                gymApp.showAlert('Successfully enrolled in class!', 'success');
                
                // Close modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('classDetailsModal'));
                modal.hide();
                
                // Reload classes to update available slots
                await this.loadClasses();
            }

        } catch (error) {
            console.error('Enrollment error:', error);
            // Error message is already shown by apiCall
        }
    }

    calculateAvailableSlots(cls) {
        return cls.schedule.reduce((total, slot) => total + (slot.maxParticipants - slot.currentParticipants), 0);
    }

    isSlotAvailable(slot) {
        return (slot.maxParticipants - slot.currentParticipants) > 0;
    }

    getDifficultyBadgeClass(difficulty) {
        switch (difficulty) {
            case 'beginner': return 'success';
            case 'intermediate': return 'warning';
            case 'advanced': return 'danger';
            default: return 'secondary';
        }
    }

    formatDay(day) {
        return day.charAt(0).toUpperCase() + day.slice(1);
    }

    showLoading(show) {
        const spinner = document.getElementById('loadingSpinner');
        if (show) {
            spinner.classList.remove('d-none');
        } else {
            spinner.classList.add('d-none');
        }
    }

    async searchClasses() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        
        if (searchTerm) {
            const filteredClasses = this.currentClasses.filter(cls => 
                cls.name.toLowerCase().includes(searchTerm) ||
                cls.description.toLowerCase().includes(searchTerm) ||
                cls.trainer.name.toLowerCase().includes(searchTerm)
            );
            
            this.renderFilteredClasses(filteredClasses);
        } else {
            this.renderClasses();
        }
    }

    renderFilteredClasses(classes) {
        const grid = document.getElementById('classesGrid');
        const noResults = document.getElementById('noResults');

        if (classes.length === 0) {
            grid.innerHTML = '';
            noResults.classList.remove('d-none');
            return;
        }

        noResults.classList.add('d-none');
        this.renderClasses(); // For now, just re-render all classes
    }

    async applyFilters() {
        await this.loadClasses();
    }
}

// Global functions for HTML onclick events
function applyFilters() {
    classesManager.applyFilters();
}

function searchClasses() {
    classesManager.searchClasses();
}

function enrollInClass() {
    classesManager.enrollInClass();
}

// Initialize classes manager when page loads
let classesManager;
document.addEventListener('DOMContentLoaded', function() {
    classesManager = new ClassesManager();
});