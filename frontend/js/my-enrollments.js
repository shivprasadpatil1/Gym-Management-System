// My Enrollments functionality
let enrollmentsData = [];
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', function() {
    const user = gymApp.getCurrentUser();
    if (!user) {
        window.location.href = '../auth/login.html';
        return;
    }

    loadEnrollments();
    setupEventListeners();
});

function setupEventListeners() {
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'r') {
            e.preventDefault();
            loadEnrollments();
        }
    });
}

function loadEnrollments() {
    try {
        document.getElementById('enrollmentsLoading').classList.remove('d-none');
        document.getElementById('enrollmentsContainer').classList.add('d-none');
        document.getElementById('emptyEnrollments').classList.add('d-none');

        setTimeout(() => {
            const savedEnrollments = localStorage.getItem('memberEnrollments');
            if (savedEnrollments) {
                enrollmentsData = JSON.parse(savedEnrollments);
            } else {
                // Initialize with sample data
                enrollmentsData = getSampleEnrollments();
                saveEnrollmentsToStorage();
            }

            updateEnrollmentStats();
            displayEnrollments();
            loadUpcomingSchedule();
            
            document.getElementById('enrollmentsLoading').classList.add('d-none');
            
            if (enrollmentsData.length === 0) {
                document.getElementById('emptyEnrollments').classList.remove('d-none');
            } else {
                document.getElementById('enrollmentsContainer').classList.remove('d-none');
            }
            
        }, 1000);

    } catch (error) {
        console.error('Error loading enrollments:', error);
        document.getElementById('enrollmentsLoading').innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                Failed to load enrollments. Please try again.
            </div>
        `;
    }
}

function getSampleEnrollments() {
    return [
        {
            id: 1,
            classId: 101,
            className: 'Morning Yoga',
            description: 'A relaxing yoga class to start your day with stretching and breathing exercises',
            instructor: { name: 'Sarah Johnson', avatar: 'SJ' },
            type: 'yoga',
            schedule: 'Mon, Wed, Fri - 06:00 AM',
            duration: '1 hour',
            difficulty: 'Beginner',
            location: 'Yoga Studio',
            status: 'active',
            progress: 75,
            nextSession: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
            totalSessions: 12,
            attendedSessions: 9,
            enrollmentDate: '2024-01-10',
            price: 1500,
            image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            hasVideo: true,
            videoUrl: '#',
            videoTitle: 'Yoga Beginners Training Video'
        },
        {
            id: 2,
            classId: 102,
            className: 'Strength Training',
            description: 'Build muscle and strength with weights and resistance training',
            instructor: { name: 'Mike Chen', avatar: 'MC' },
            type: 'strength',
            schedule: 'Tue, Thu - 05:00 PM',
            duration: '1.5 hours',
            difficulty: 'Intermediate',
            location: 'Main Hall',
            status: 'upcoming',
            progress: 0,
            nextSession: new Date(Date.now() + 172800000).toISOString(), // Day after tomorrow
            totalSessions: 8,
            attendedSessions: 0,
            enrollmentDate: '2024-02-10',
            price: 2000,
            image: 'https://images.unsplash.com/photo-1534367507877-0edd93bd013b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            hasVideo: true,
            videoUrl: '#',
            videoTitle: 'Strength Training Fundamentals Video'
        }
    ];
}

function saveEnrollmentsToStorage() {
    localStorage.setItem('memberEnrollments', JSON.stringify(enrollmentsData));
}

function updateEnrollmentStats() {
    const totalEnrollments = enrollmentsData.length;
    const activeEnrollments = enrollmentsData.filter(e => e.status === 'active').length;
    const completedEnrollments = enrollmentsData.filter(e => e.status === 'completed').length;
    
    const totalSessions = enrollmentsData.reduce((sum, enrollment) => sum + enrollment.totalSessions, 0);
    const attendedSessions = enrollmentsData.reduce((sum, enrollment) => sum + enrollment.attendedSessions, 0);
    const attendanceRate = totalSessions > 0 ? Math.round((attendedSessions / totalSessions) * 100) : 0;
    
    document.getElementById('totalEnrollments').textContent = totalEnrollments;
    document.getElementById('activeEnrollments').textContent = activeEnrollments;
    document.getElementById('completedEnrollments').textContent = completedEnrollments;
    document.getElementById('attendanceRate').textContent = attendanceRate + '%';
    document.getElementById('attendanceProgress').style.width = attendanceRate + '%';
}

function displayEnrollments() {
    const container = document.getElementById('enrollmentsContainer');
    
    let filteredEnrollments = enrollmentsData;
    if (currentFilter !== 'all') {
        filteredEnrollments = enrollmentsData.filter(enrollment => enrollment.status === currentFilter);
    }
    
    if (filteredEnrollments.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <i class="fas fa-search fa-3x text-muted mb-3"></i>
                    <h5>No ${currentFilter} enrollments found</h5>
                    <p class="text-muted">Try changing your filter or enroll in new classes.</p>
                </div>
            </div>
        `;
        return;
    }
    
    let html = '';
    filteredEnrollments.forEach(enrollment => {
        const statusClass = getStatusClass(enrollment.status);
        const typeClass = getTypeBadgeClass(enrollment.type);
        const progress = enrollment.progress;
        const nextSession = enrollment.nextSession ? new Date(enrollment.nextSession) : null;
        
        html += `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="enrollment-card card h-100">
                    <img src="${enrollment.image}" class="class-image" alt="${enrollment.className}">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="card-title mb-0">${enrollment.className}</h6>
                            <span class="status-badge ${statusClass}">${enrollment.status}</span>
                        </div>
                        
                        <div class="d-flex align-items-center mb-2">
                            <div class="instructor-avatar bg-primary text-white d-flex align-items-center justify-content-center me-2">
                                ${enrollment.instructor.avatar}
                            </div>
                            <small class="text-muted">${enrollment.instructor.name}</small>
                        </div>
                        
                        <p class="card-text small text-muted mb-3">${enrollment.description}</p>
                        
                        <div class="mb-3">
                            <div class="d-flex justify-content-between mb-1">
                                <small class="text-muted">Progress</small>
                                <small class="text-muted">${progress}%</small>
                            </div>
                            <div class="progress">
                                <div class="progress-bar ${getProgressBarClass(progress)}" 
                                     style="width: ${progress}%">
                                </div>
                            </div>
                        </div>
                        
                        <div class="row text-center mb-3">
                            <div class="col-6">
                                <small class="text-muted">Sessions</small>
                                <div class="fw-bold">${enrollment.attendedSessions}/${enrollment.totalSessions}</div>
                            </div>
                            <div class="col-6">
                                <small class="text-muted">Duration</small>
                                <div class="fw-bold">${enrollment.duration}</div>
                            </div>
                        </div>
                        
                        ${nextSession ? `
                            <div class="alert alert-info p-2 mb-3">
                                <small>
                                    <i class="fas fa-clock me-1"></i>
                                    Next: ${nextSession.toLocaleDateString()} at ${nextSession.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </small>
                            </div>
                        ` : ''}
                    </div>
                    <div class="card-footer bg-transparent">
                        <div class="btn-group w-100" role="group">
                            <button class="btn btn-sm btn-outline-primary" onclick="viewClassDetails(${enrollment.id})">
                                <i class="fas fa-eye"></i>
                            </button>
                            ${enrollment.status === 'active' || enrollment.status === 'upcoming' ? `
                                <button class="btn btn-sm btn-outline-warning" onclick="rescheduleEnrollment(${enrollment.id})">
                                    <i class="fas fa-calendar-alt"></i>
                                </button>
                                <button class="btn btn-sm btn-outline-danger" onclick="openCancelModal(${enrollment.id})">
                                    <i class="fas fa-times"></i>
                                </button>
                            ` : ''}
                            ${enrollment.hasVideo ? `
                                <button class="btn btn-sm btn-outline-info" onclick="downloadTrainingVideo(${enrollment.id})">
                                    <i class="fas fa-download"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function loadUpcomingSchedule() {
    const upcomingSchedule = enrollmentsData
        .filter(enrollment => enrollment.status === 'active' || enrollment.status === 'upcoming')
        .filter(enrollment => enrollment.nextSession)
        .sort((a, b) => new Date(a.nextSession) - new Date(b.nextSession))
        .slice(0, 5);
    
    const container = document.getElementById('upcomingScheduleList');
    
    if (upcomingSchedule.length === 0) {
        container.innerHTML = `
            <div class="text-center text-muted py-3">
                <i class="fas fa-calendar-times fa-2x mb-2"></i>
                <p>No upcoming classes scheduled</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    upcomingSchedule.forEach(enrollment => {
        const nextSession = new Date(enrollment.nextSession);
        const isToday = new Date().toDateString() === nextSession.toDateString();
        
        html += `
            <div class="schedule-item ${isToday ? 'upcoming-class' : ''}">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">${enrollment.className}</h6>
                        <small class="text-muted">
                            <i class="fas fa-user me-1"></i>${enrollment.instructor.name}
                        </small>
                    </div>
                    <div class="text-end">
                        <div class="fw-bold ${isToday ? 'text-success' : 'text-primary'}">
                            ${isToday ? 'Today' : nextSession.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <small class="text-muted">${nextSession.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</small>
                    </div>
                </div>
                <small class="text-muted">
                    <i class="fas fa-map-marker-alt me-1"></i>${enrollment.location}
                </small>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Action functions
function filterEnrollments(filter) {
    currentFilter = filter;
    
    document.querySelectorAll('.filter-buttons .btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    displayEnrollments();
}

function openCancelModal(enrollmentId) {
    const enrollment = enrollmentsData.find(e => e.id === enrollmentId);
    if (!enrollment) return;
    
    const modal = new bootstrap.Modal(document.getElementById('cancelEnrollmentModal'));
    document.getElementById('cancelClassName').textContent = enrollment.className;
    document.getElementById('cancelEnrollmentModal').dataset.enrollmentId = enrollmentId;
    
    modal.show();
}

function confirmCancelEnrollment() {
    const enrollmentId = parseInt(document.getElementById('cancelEnrollmentModal').dataset.enrollmentId);
    cancelEnrollment(enrollmentId);
    bootstrap.Modal.getInstance(document.getElementById('cancelEnrollmentModal')).hide();
}

function viewClassDetails(enrollmentId) {
    const enrollment = enrollmentsData.find(e => e.id === enrollmentId);
    if (!enrollment) return;
    
    const modal = new bootstrap.Modal(document.getElementById('classDetailsModal'));
    
    // Populate modal with enrollment data
    document.getElementById('classDetailsTitle').textContent = enrollment.className;
    document.getElementById('detailClassImage').src = enrollment.image;
    document.getElementById('detailClassName').textContent = enrollment.className;
    document.getElementById('detailClassDescription').textContent = enrollment.description;
    document.getElementById('detailInstructorName').textContent = enrollment.instructor.name;
    document.getElementById('detailDuration').textContent = enrollment.duration;
    document.getElementById('detailDifficulty').textContent = enrollment.difficulty;
    document.getElementById('detailSchedule').textContent = enrollment.schedule;
    document.getElementById('detailLocation').textContent = enrollment.location;
    
    // Set instructor avatar
    const instructorAvatar = document.getElementById('detailInstructorAvatar');
    instructorAvatar.className = 'instructor-avatar bg-primary text-white d-flex align-items-center justify-content-center me-2';
    instructorAvatar.textContent = enrollment.instructor.avatar;
    
    // Load upcoming sessions
    const sessionsList = document.getElementById('upcomingSessionsList');
    if (enrollment.nextSession) {
        const nextSession = new Date(enrollment.nextSession);
        sessionsList.innerHTML = `
            <div class="alert alert-info">
                <i class="fas fa-clock me-2"></i>
                Next session: ${nextSession.toLocaleDateString()} at ${nextSession.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </div>
        `;
    } else {
        sessionsList.innerHTML = '<p class="text-muted">No upcoming sessions scheduled.</p>';
    }
    
    modal.show();
}

function cancelEnrollment(enrollmentId) {
    const enrollmentIndex = enrollmentsData.findIndex(e => e.id === enrollmentId);
    if (enrollmentIndex === -1) return;
    
    enrollmentsData[enrollmentIndex].status = 'cancelled';
    enrollmentsData[enrollmentIndex].cancelledDate = new Date().toISOString();
    enrollmentsData[enrollmentIndex].nextSession = null;
    
    saveEnrollmentsToStorage();
    gymApp.showAlert('Enrollment cancelled successfully!', 'success');
    loadEnrollments();
}

function rescheduleEnrollment(enrollmentId) {
    gymApp.showAlert('Reschedule functionality coming soon!', 'info');
}

function downloadTrainingVideo(enrollmentId) {
    const enrollment = enrollmentsData.find(e => e.id === enrollmentId);
    if (!enrollment) {
        gymApp.showAlert('Enrollment not found!', 'error');
        return;
    }

    if (!enrollment.hasVideo) {
        gymApp.showAlert('No training video available for this class!', 'warning');
        return;
    }

    gymApp.showAlert(`Downloading: ${enrollment.videoTitle}`, 'info');
    
    // Simulate download
    setTimeout(() => {
        gymApp.showAlert(`Download completed: ${enrollment.videoTitle}`, 'success');
    }, 2000);
}

// Utility functions
function getStatusClass(status) {
    const statusClasses = {
        'active': 'bg-success',
        'upcoming': 'bg-primary',
        'completed': 'bg-secondary',
        'cancelled': 'bg-danger'
    };
    return statusClasses[status] || 'bg-secondary';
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

function getProgressBarClass(progress) {
    if (progress >= 80) return 'bg-success';
    if (progress >= 50) return 'bg-warning';
    return 'bg-primary';
}

// Make functions available globally
window.filterEnrollments = filterEnrollments;
window.openCancelModal = openCancelModal;
window.confirmCancelEnrollment = confirmCancelEnrollment;
window.viewClassDetails = viewClassDetails;
window.rescheduleEnrollment = rescheduleEnrollment;
window.downloadTrainingVideo = downloadTrainingVideo;