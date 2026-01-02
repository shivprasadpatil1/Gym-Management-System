// Member Dashboard functionality
let fitnessProgressChart;
let workoutDistributionChart;
let currentPeriod = 'weekly';

document.addEventListener('DOMContentLoaded', function() {
    const user = gymApp.getCurrentUser();
    if (!user) {
        window.location.href = '../auth/login.html';
        return;
    }

    // Load all dashboard data
    loadDashboardStats();
    initializeCharts();
    loadUpcomingClasses();
    loadRecentActivity();
    loadGoals();
    loadAchievements();
    setupEventListeners();
});

function setupEventListeners() {
    // Weekly/Monthly toggle buttons
    const toggleButtons = document.querySelectorAll('.btn-view-toggle');
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            toggleButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            currentPeriod = this.getAttribute('data-period');
            updateFitnessProgressChart();
        });
    });
}

function loadDashboardStats() {
    try {
        const stats = JSON.parse(localStorage.getItem('memberStats')) || {
            enrolledClasses: 3,
            upcomingClasses: 2,
            attendanceRate: 85,
            workoutsThisMonth: 12,
            weightLoss: 3.2,
            muscleGain: 1.5,
            streak: 7
        };

        // Update stats cards
        document.getElementById('enrolledClasses').textContent = stats.enrolledClasses;
        document.getElementById('upcomingClasses').textContent = stats.upcomingClasses;
        document.getElementById('attendanceRate').textContent = stats.attendanceRate + '%';
        document.getElementById('workoutsThisMonth').textContent = stats.workoutsThisMonth;

    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

function initializeCharts() {
    // Fitness Progress Chart
    const fitnessCtx = document.getElementById('fitnessProgressChart');
    if (fitnessCtx) {
        fitnessProgressChart = new Chart(fitnessCtx, {
            type: 'line',
            data: getFitnessProgressData('weekly'),
            options: {
                responsive: true,
                plugins: {
                    legend: { 
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 15
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { 
                            display: true, 
                            text: 'Progress'
                        }
                    }
                }
            }
        });
    }

    // Workout Distribution Chart
    const workoutCtx = document.getElementById('workoutDistributionChart');
    if (workoutCtx) {
        workoutDistributionChart = new Chart(workoutCtx, {
            type: 'doughnut',
            data: {
                labels: ['Strength', 'Cardio', 'Yoga', 'HIIT', 'Recovery'],
                datasets: [{
                    data: [35, 25, 20, 15, 5],
                    backgroundColor: ['#0d6efd', '#198754', '#6c757d', '#ffc107', '#fd7e14'],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { 
                        position: 'bottom'
                    }
                },
                cutout: '60%'
            }
        });
    }
}

function updateFitnessProgressChart() {
    if (!fitnessProgressChart) return;
    
    const newData = getFitnessProgressData(currentPeriod);
    fitnessProgressChart.data = newData;
    fitnessProgressChart.update();
    
    gymApp.showAlert(`Showing ${currentPeriod} progress data`, 'info', 2000);
}

function getFitnessProgressData(period) {
    if (period === 'weekly') {
        return {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Calories Burned',
                data: [450, 520, 480, 600, 550, 300, 400],
                borderColor: '#0d6efd',
                backgroundColor: 'rgba(13, 110, 253, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Workout Duration (min)',
                data: [45, 60, 50, 75, 60, 30, 45],
                borderColor: '#198754',
                backgroundColor: 'rgba(25, 135, 84, 0.1)',
                tension: 0.4,
                fill: true
            }]
        };
    } else {
        return {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Calories Burned',
                data: [2800, 3200, 3000, 3500],
                borderColor: '#0d6efd',
                backgroundColor: 'rgba(13, 110, 253, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Workout Duration (min)',
                data: [300, 350, 320, 380],
                borderColor: '#198754',
                backgroundColor: 'rgba(25, 135, 84, 0.1)',
                tension: 0.4,
                fill: true
            }]
        };
    }
}

function loadUpcomingClasses() {
    const enrollments = JSON.parse(localStorage.getItem('memberEnrollments')) || [];
    const upcomingClasses = enrollments
        .filter(e => e.status === 'active' || e.status === 'upcoming')
        .filter(e => e.nextSession)
        .slice(0, 3)
        .map(enrollment => ({
            id: enrollment.id,
            name: enrollment.className,
            time: new Date(enrollment.nextSession).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            trainer: enrollment.instructor.name,
            date: getRelativeDate(new Date(enrollment.nextSession)),
            type: enrollment.type
        }));

    const container = document.getElementById('upcomingClassesList');
    
    if (upcomingClasses.length === 0) {
        container.innerHTML = `
            <div class="list-group-item text-center text-muted py-4">
                <i class="fas fa-calendar-times fa-2x mb-2"></i>
                <p class="mb-0">No upcoming classes</p>
                <a href="schedule-member.html" class="btn btn-sm btn-primary mt-2">Browse Classes</a>
            </div>
        `;
        return;
    }

    let html = '';
    upcomingClasses.forEach(cls => {
        const typeClass = getTypeBadgeClass(cls.type);
        
        html += `
            <div class="list-group-item">
                <div class="d-flex justify-content-between align-items-start">
                    <div class="flex-grow-1">
                        <div class="d-flex justify-content-between align-items-center mb-1">
                            <h6 class="mb-0">${cls.name}</h6>
                            <span class="badge ${typeClass}">${cls.type}</span>
                        </div>
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">
                                <i class="fas fa-user me-1"></i>${cls.trainer}
                            </small>
                            <small class="text-muted">
                                <i class="fas fa-clock me-1"></i>${cls.time}
                            </small>
                        </div>
                    </div>
                </div>
                <div class="mt-2">
                    <span class="badge bg-light text-dark">
                        <i class="fas fa-calendar me-1"></i>${cls.date}
                    </span>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function loadRecentActivity() {
    const activities = JSON.parse(localStorage.getItem('memberActivities')) || [
        {
            type: 'workout',
            description: 'Completed Strength Training',
            time: '2 hours ago',
            icon: 'dumbbell',
            color: 'primary'
        },
        {
            type: 'class',
            description: 'Attended Morning Yoga',
            time: 'Yesterday',
            icon: 'user-friends',
            color: 'success'
        },
        {
            type: 'progress',
            description: 'Updated weight: -1.2kg',
            time: '2 days ago',
            icon: 'weight',
            color: 'warning'
        }
    ];

    const container = document.getElementById('recentActivityList');
    
    let html = '';
    activities.forEach(activity => {
        html += `
            <div class="list-group-item">
                <div class="d-flex align-items-center">
                    <div class="avatar-circle bg-${activity.color} text-white me-3">
                        <i class="fas fa-${activity.icon}"></i>
                    </div>
                    <div class="flex-grow-1">
                        <p class="mb-1">${activity.description}</p>
                        <small class="text-muted">${activity.time}</small>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function loadGoals() {
    const goals = JSON.parse(localStorage.getItem('memberGoals')) || [
        {
            id: 1,
            title: 'Lose 5kg',
            progress: 60,
            deadline: '2024-03-15',
            type: 'weight-loss'
        },
        {
            id: 2,
            title: 'Run 5km',
            progress: 80,
            deadline: '2024-02-28',
            type: 'fitness'
        },
        {
            id: 3,
            title: 'Attend 20 classes',
            progress: 45,
            deadline: '2024-03-31',
            type: 'attendance'
        }
    ];

    const container = document.getElementById('goalsList');
    
    let html = '';
    goals.forEach(goal => {
        const progressClass = goal.progress >= 80 ? 'bg-success' : 
                            goal.progress >= 50 ? 'bg-warning' : 'bg-primary';
        
        html += `
            <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <h6 class="mb-0">${goal.title}</h6>
                    <small class="text-muted">${goal.progress}%</small>
                </div>
                <div class="progress progress-thin mb-2">
                    <div class="progress-bar ${progressClass}" style="width: ${goal.progress}%"></div>
                </div>
                <small class="text-muted">
                    <i class="fas fa-calendar me-1"></i>Due: ${new Date(goal.deadline).toLocaleDateString()}
                </small>
            </div>
        `;
    });

    container.innerHTML = html;
}

function loadAchievements() {
    const achievements = JSON.parse(localStorage.getItem('memberAchievements')) || [
        {
            title: 'First Week Complete',
            description: 'Completed 5 workouts in first week',
            icon: 'trophy',
            color: 'warning',
            unlocked: true
        },
        {
            title: 'Yoga Enthusiast',
            description: 'Attended 10 yoga classes',
            icon: 'spa',
            color: 'success',
            unlocked: true
        },
        {
            title: 'Early Bird',
            description: 'Attended 5 morning classes',
            icon: 'sun',
            color: 'info',
            unlocked: false
        }
    ];

    const container = document.getElementById('achievementsList');
    
    let html = '';
    achievements.forEach(achievement => {
        const opacityClass = achievement.unlocked ? '' : 'opacity-50';
        
        html += `
            <div class="d-flex align-items-center mb-3 ${opacityClass}">
                <div class="avatar-circle bg-${achievement.color} text-white me-3">
                    <i class="fas fa-${achievement.icon}"></i>
                </div>
                <div class="flex-grow-1">
                    <h6 class="mb-0">${achievement.title}</h6>
                    <small class="text-muted">${achievement.description}</small>
                </div>
                ${achievement.unlocked ? 
                    '<i class="fas fa-check text-success"></i>' : 
                    '<i class="fas fa-lock text-muted"></i>'
                }
            </div>
        `;
    });

    container.innerHTML = html;
}

// Helper functions
function getRelativeDate(date) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    
    return date.toLocaleDateString('en-US', { weekday: 'long' });
}

function getTypeBadgeClass(type) {
    const typeClasses = {
        'yoga': 'bg-info',
        'strength': 'bg-success',
        'cardio': 'bg-warning',
        'dance': 'bg-danger',
        'boxing': 'bg-dark',
        'general': 'bg-secondary'
    };
    return typeClasses[type] || 'bg-secondary';
}

// Action functions
function bookPersonalTraining() {
    gymApp.showAlert('Personal training booking feature coming soon!', 'info');
}

function setNewGoal() {
    gymApp.showAlert('Goal setting feature coming soon!', 'info');
}

// Expose functions globally
window.bookPersonalTraining = bookPersonalTraining;
window.setNewGoal = setNewGoal;