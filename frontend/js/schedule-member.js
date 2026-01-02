// Schedule Member functionality
document.addEventListener('DOMContentLoaded', function() {
    const user = gymApp.getCurrentUser();
    if (!user) {
        window.location.href = '../auth/login.html';
        return;
    }

    // Set default week to current week
    const today = new Date();
    const year = today.getFullYear();
    const week = getWeekNumber(today);
    document.getElementById('weekSelector').value = `${year}-W${week.toString().padStart(2, '0')}`;

    loadSchedule();
    
    // Add event listeners
    document.getElementById('weekSelector').addEventListener('change', loadSchedule);
    document.getElementById('classFilter').addEventListener('change', loadSchedule);
});

function getWeekNumber(date) {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

function loadSchedule() {
    try {
        const weekValue = document.getElementById('weekSelector').value;
        const classFilter = document.getElementById('classFilter').value;

        document.getElementById('scheduleLoading').classList.remove('d-none');
        document.getElementById('scheduleContainer').classList.add('d-none');

        setTimeout(() => {
            const schedule = getSampleSchedule();
            displaySchedule(schedule, classFilter);
        }, 1000);

    } catch (error) {
        console.error('Error loading schedule:', error);
        document.getElementById('scheduleLoading').innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                Failed to load schedule. Please try again.
            </div>
        `;
    }
}

function getSampleSchedule() {
    return [
        { 
            day: 'Monday', 
            time: '06:00 - 07:00', 
            className: 'Morning Yoga', 
            trainer: 'Sarah Johnson', 
            type: 'yoga', 
            enrolled: true,
            capacity: 20,
            enrolledCount: 15,
            description: 'Start your day with peaceful yoga session'
        },
        { 
            day: 'Monday', 
            time: '17:00 - 18:00', 
            className: 'Cardio Blast', 
            trainer: 'Mike Chen', 
            type: 'cardio', 
            enrolled: false,
            capacity: 25,
            enrolledCount: 20,
            description: 'High-intensity cardio workout'
        },
        { 
            day: 'Wednesday', 
            time: '07:00 - 08:00', 
            className: 'Strength Training', 
            trainer: 'David Wilson', 
            type: 'strength', 
            enrolled: true,
            capacity: 15,
            enrolledCount: 12,
            description: 'Build muscle and strength'
        },
        { 
            day: 'Friday', 
            time: '18:00 - 19:00', 
            className: 'Zumba Dance', 
            trainer: 'Emma Rodriguez', 
            type: 'dance', 
            enrolled: false,
            capacity: 30,
            enrolledCount: 25,
            description: 'Fun dance workout with Latin music'
        },
        { 
            day: 'Saturday', 
            time: '09:00 - 10:00', 
            className: 'HIIT Training', 
            trainer: 'James Brown', 
            type: 'hiit', 
            enrolled: false,
            capacity: 20,
            enrolledCount: 18,
            description: 'High-intensity interval training'
        }
    ];
}

function displaySchedule(schedule, filter) {
    const container = document.getElementById('scheduleContainer');
    const loading = document.getElementById('scheduleLoading');
    
    loading.classList.add('d-none');
    container.classList.remove('d-none');

    const filteredSchedule = filter === 'all' ? schedule : schedule.filter(cls => cls.type === filter);

    if (filteredSchedule.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-calendar-times fa-3x text-muted mb-3"></i>
                <h5>No Classes Scheduled</h5>
                <p class="text-muted">No classes found for the selected criteria.</p>
            </div>
        `;
        return;
    }

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    let html = '<div class="row">';
    
    days.forEach(day => {
        const dayClasses = filteredSchedule.filter(cls => cls.day === day);
        
        html += `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card h-100">
                    <div class="card-header bg-light d-flex justify-content-between align-items-center">
                        <h6 class="mb-0">${day}</h6>
                        <span class="badge bg-primary">${dayClasses.length} classes</span>
                    </div>
                    <div class="card-body p-3">
        `;

        if (dayClasses.length === 0) {
            html += `
                <div class="text-center text-muted py-3">
                    <i class="fas fa-calendar-plus fa-2x mb-2"></i>
                    <p class="mb-0 small">No classes scheduled</p>
                </div>
            `;
        } else {
            dayClasses.forEach(cls => {
                const badgeClass = cls.enrolled ? 'success' : 'outline-primary';
                const typeClass = getTypeBadgeClass(cls.type);
                const spotsLeft = cls.capacity - cls.enrolledCount;
                
                html += `
                    <div class="class-card border rounded p-3 mb-3">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <div>
                                <strong class="d-block">${cls.className}</strong>
                                <small class="text-muted">${cls.time}</small>
                            </div>
                            <span class="badge ${typeClass}">${cls.type}</span>
                        </div>
                        
                        <div class="mb-2">
                            <small class="text-muted">
                                <i class="fas fa-user me-1"></i>${cls.trainer}
                            </small>
                        </div>
                        
                        <p class="small text-muted mb-2">${cls.description}</p>
                        
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <small class="text-muted">
                                <i class="fas fa-users me-1"></i>
                                ${cls.enrolledCount}/${cls.capacity}
                            </small>
                            <small class="${spotsLeft < 5 ? 'text-danger' : 'text-success'}">
                                ${spotsLeft} spots left
                            </small>
                        </div>
                        
                        ${!cls.enrolled ? `
                            <button class="btn btn-primary btn-sm w-100" onclick="enrollInClass('${cls.className}')">
                                <i class="fas fa-plus me-1"></i>Enroll Now
                            </button>
                        ` : `
                            <button class="btn btn-success btn-sm w-100" disabled>
                                <i class="fas fa-check me-1"></i>Already Enrolled
                            </button>
                        `}
                    </div>
                `;
            });
        }

        html += `
                    </div>
                </div>
            </div>
        `;
    });

    html += '</div>';
    container.innerHTML = html;
}

function enrollInClass(className) {
    // Get existing enrollments
    const enrollments = JSON.parse(localStorage.getItem('memberEnrollments')) || [];
    
    // Check if already enrolled
    const alreadyEnrolled = enrollments.some(e => e.className === className && (e.status === 'active' || e.status === 'upcoming'));
    if (alreadyEnrolled) {
        gymApp.showAlert(`You are already enrolled in ${className}!`, 'warning');
        return;
    }

    // Create new enrollment
    const sampleClass = getSampleSchedule().find(cls => cls.className === className);
    if (!sampleClass) {
        gymApp.showAlert('Class not found!', 'error');
        return;
    }

    const newEnrollment = {
        id: gymApp.generateId(),
        classId: Date.now(),
        className: sampleClass.className,
        description: sampleClass.description,
        instructor: { name: sampleClass.trainer, avatar: sampleClass.trainer.split(' ').map(n => n[0]).join('') },
        type: sampleClass.type,
        schedule: `${sampleClass.day} - ${sampleClass.time}`,
        duration: '1 hour',
        difficulty: 'Intermediate',
        location: 'Main Hall',
        status: 'upcoming',
        progress: 0,
        nextSession: getNextSessionDate(sampleClass.day, sampleClass.time),
        totalSessions: 8,
        attendedSessions: 0,
        enrollmentDate: new Date().toISOString().split('T')[0],
        price: 0,
        image: getClassImage(sampleClass.type),
        hasVideo: true,
        videoUrl: '#',
        videoTitle: `${sampleClass.className} Training Video`
    };

    enrollments.push(newEnrollment);
    localStorage.setItem('memberEnrollments', JSON.stringify(enrollments));
    
    gymApp.showAlert(`Successfully enrolled in ${className}!`, 'success');
    
    // Reload schedule to update enrollment status
    setTimeout(() => loadSchedule(), 1000);
}

function getNextSessionDate(day, time) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const targetDay = days.indexOf(day);
    const today = new Date();
    const currentDay = today.getDay();
    
    let daysToAdd = targetDay - currentDay;
    if (daysToAdd <= 0) daysToAdd += 7;
    
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + daysToAdd);
    
    // Set time
    const [startTime] = time.split(' - ');
    const [hours, minutes] = startTime.split(':').map(Number);
    nextDate.setHours(hours, minutes, 0, 0);
    
    return nextDate.toISOString();
}

function getClassImage(type) {
    const images = {
        'yoga': 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'cardio': 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'strength': 'https://images.unsplash.com/photo-1534367507877-0edd93bd013b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'dance': 'https://images.unsplash.com/photo-1518611012118-696072aa579a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        'hiit': 'https://images.unsplash.com/photo-1574680178050-55c6a6a96e0a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
    };
    return images[type] || images['yoga'];
}

function getTypeBadgeClass(type) {
    const typeClasses = {
        'yoga': 'bg-info',
        'cardio': 'bg-warning',
        'strength': 'bg-success',
        'dance': 'bg-danger',
        'hiit': 'bg-dark'
    };
    return typeClasses[type] || 'bg-secondary';
}