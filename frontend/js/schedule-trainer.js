// Schedule Trainer functionality
let currentWeekStart = new Date();
let currentDailyViewDate = new Date();
let scheduleData = [];
let currentEditingSlot = null;

document.addEventListener('DOMContentLoaded', function() {
    const user = gymApp.getCurrentUser();
    if (user) {
        document.getElementById('userName').textContent = user.name;
    } else {
        window.location.href = '../auth/login.html';
        return;
    }

    initializeSchedule();
    setupEventListeners();
});

function initializeSchedule() {
    // Set current week to start from Monday
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    currentWeekStart = new Date(today.setDate(diff));
    currentWeekStart.setHours(0, 0, 0, 0);
    
    currentDailyViewDate = new Date();

    loadSchedule();
    loadUpcomingClasses();
}

function setupEventListeners() {
    // Schedule view toggle - FIXED: Use proper event listeners
    const weeklyViewRadio = document.getElementById('weeklyView');
    const dailyViewRadio = document.getElementById('dailyView');
    
    if (weeklyViewRadio) {
        weeklyViewRadio.addEventListener('change', function() {
            if (this.checked) {
                showWeeklyView();
            }
        });
    }
    
    if (dailyViewRadio) {
        dailyViewRadio.addEventListener('change', function() {
            if (this.checked) {
                showDailyView();
            }
        });
    }

    // Day header clicks for weekly view
    document.querySelectorAll('.day-header').forEach(header => {
        header.addEventListener('click', function() {
            const dayIndex = Array.from(this.parentNode.children).indexOf(this) - 1;
            if (dayIndex >= 0) {
                showDailyViewForDay(dayIndex);
            }
        });
    });
}

function showWeeklyView() {
    console.log('Switching to Weekly View');
    document.getElementById('weeklyViewContainer').classList.remove('d-none');
    document.getElementById('dailyViewContainer').classList.add('d-none');
    loadWeeklySchedule();
}

function showDailyView() {
    console.log('Switching to Daily View');
    document.getElementById('weeklyViewContainer').classList.add('d-none');
    document.getElementById('dailyViewContainer').classList.remove('d-none');
    
    // Set to today if not already set
    if (!currentDailyViewDate) {
        currentDailyViewDate = new Date();
    }
    loadDailySchedule();
}

function showDailyViewForDay(dayOffset) {
    console.log('Showing daily view for day:', dayOffset);
    
    // Switch to daily view radio button
    document.getElementById('dailyView').checked = true;
    
    // Calculate the target date
    const targetDate = new Date(currentWeekStart);
    targetDate.setDate(targetDate.getDate() + dayOffset);
    currentDailyViewDate = targetDate;
    
    showDailyView();
}

async function loadSchedule() {
    try {
        document.getElementById('scheduleLoading').classList.remove('d-none');
        document.getElementById('weeklyViewContainer').classList.add('d-none');
        document.getElementById('dailyViewContainer').classList.add('d-none');
        document.getElementById('emptySchedule').classList.add('d-none');

        // Load from localStorage or use mock data
        setTimeout(() => {
            const savedSchedule = localStorage.getItem('trainerSchedule');
            if (savedSchedule) {
                scheduleData = JSON.parse(savedSchedule);
            } else {
                // Initial mock data
                scheduleData = [
                    {
                        id: 1,
                        day: 1, // Monday (0=Sunday, 1=Monday, ...)
                        hour: 9,
                        className: 'Morning Yoga',
                        description: 'A relaxing yoga class to start your day',
                        duration: 1,
                        maxParticipants: 15,
                        location: 'Yoga Studio',
                        participants: 8
                    },
                    {
                        id: 2,
                        day: 1, // Monday
                        hour: 17,
                        className: 'Strength Training',
                        description: 'Build muscle and strength with weights',
                        duration: 1,
                        maxParticipants: 15,
                        location: 'Main Hall',
                        participants: 12
                    },
                    {
                        id: 3,
                        day: 3, // Wednesday
                        hour: 17,
                        className: 'Strength Training',
                        description: 'Build muscle and strength with weights',
                        duration: 1,
                        maxParticipants: 15,
                        location: 'Main Hall',
                        participants: 10
                    }
                ];
                saveScheduleToStorage();
            }

            updateWeekDisplay();
            loadWeeklySchedule();
            loadUpcomingClasses();
            
            document.getElementById('scheduleLoading').classList.add('d-none');
            
            // Show appropriate view based on radio button
            if (document.getElementById('dailyView').checked) {
                showDailyView();
            } else {
                showWeeklyView();
            }
            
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

function saveScheduleToStorage() {
    localStorage.setItem('trainerSchedule', JSON.stringify(scheduleData));
}

function updateWeekDisplay() {
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    const options = { month: 'short', day: 'numeric' };
    const startStr = currentWeekStart.toLocaleDateString('en-US', options);
    const endStr = weekEnd.toLocaleDateString('en-US', options);
    
    document.getElementById('currentWeek').textContent = 
        `Week of ${startStr} - ${endStr}`;
}

function loadWeeklySchedule() {
    const scheduleBody = document.getElementById('weeklyScheduleBody');
    
    if (!scheduleBody) {
        console.error('Weekly schedule body not found');
        return;
    }
    
    // Generate time slots from 6:00 AM to 10:00 PM
    let html = '';
    for (let hour = 6; hour <= 22; hour++) {
        const timeLabel = `${hour.toString().padStart(2, '0')}:00`;
        
        html += `<tr>`;
        html += `<td class="text-center fw-bold bg-light">${formatTime(hour)}</td>`;
        
        // Generate cells for each day of the week (0=Sunday, 1=Monday, ... 6=Saturday)
        for (let day = 1; day <= 7; day++) {
            const dayIndex = day % 7; // Convert to 0-6 where 0=Sunday, 1=Monday, etc.
            const scheduleSlot = getScheduleForDayAndTime(dayIndex, hour);
            html += `<td class="schedule-cell" data-day="${dayIndex}" data-hour="${hour}" 
                      onclick="handleCellClick(${dayIndex}, ${hour})">`;
            
            if (scheduleSlot) {
                html += `
                    <div class="schedule-slot bg-success text-white p-2 rounded small">
                        <div class="fw-bold">${scheduleSlot.className}</div>
                        <small>${scheduleSlot.location}</small>
                        <div class="mt-1">
                            <small>${scheduleSlot.participants} students</small>
                        </div>
                        <div class="mt-1">
                            <button class="btn btn-sm btn-outline-light btn-xs me-1" 
                                    onclick="event.stopPropagation(); editScheduleSlot(${scheduleSlot.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-light btn-xs" 
                                    onclick="event.stopPropagation(); openCancelSlotModal(${scheduleSlot.id})">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                `;
            } else {
                html += `
                    <div class="empty-slot">
                        <i class="fas fa-plus"></i>
                    </div>
                `;
            }
            
            html += `</td>`;
        }
        
        html += `</tr>`;
    }
    
    scheduleBody.innerHTML = html;
}

function loadDailySchedule() {
    console.log('Loading daily schedule for:', currentDailyViewDate);
    
    const dailyDateElement = document.getElementById('dailyViewDate');
    const dailyContent = document.getElementById('dailyScheduleContent');
    
    if (!dailyDateElement || !dailyContent) {
        console.error('Daily view elements not found');
        return;
    }
    
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayIndex = currentDailyViewDate.getDay(); // 0=Sunday, 1=Monday, etc.
    const dateStr = currentDailyViewDate.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    dailyDateElement.textContent = dateStr;
    
    // Get schedule for this specific day
    const dailySchedule = scheduleData.filter(slot => slot.day === dayIndex);
    
    console.log(`Found ${dailySchedule.length} classes for ${dayNames[dayIndex]}`);
    
    if (dailySchedule.length === 0) {
        dailyContent.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-calendar-day fa-3x text-muted mb-3"></i>
                <h5>No Classes Scheduled</h5>
                <p class="text-muted">You don't have any classes scheduled for ${dayNames[dayIndex]}.</p>
                <button class="btn btn-success" onclick="openAddSlotModalForDay(${dayIndex})">
                    <i class="fas fa-plus me-1"></i>Add Schedule Slot
                </button>
            </div>
        `;
        return;
    }
    
    // Sort by hour
    dailySchedule.sort((a, b) => a.hour - b.hour);
    
    let html = '';
    dailySchedule.forEach(slot => {
        const endHour = slot.hour + slot.duration;
        const statusClass = slot.participants > 0 ? 'success' : 'secondary';
        
        html += `
            <div class="card mb-3 border-${statusClass}">
                <div class="card-body">
                    <div class="row align-items-center">
                        <div class="col-md-3">
                            <h5 class="text-primary">${formatTime(slot.hour)} - ${formatTime(endHour)}</h5>
                            <span class="badge bg-${statusClass}">
                                ${slot.participants} enrolled
                            </span>
                        </div>
                        <div class="col-md-5">
                            <h6 class="mb-1">${slot.className}</h6>
                            <p class="text-muted mb-1 small">${slot.description}</p>
                            <small class="text-muted">
                                <i class="fas fa-map-marker-alt me-1"></i>${slot.location}
                            </small>
                            <br>
                            <small class="text-muted">
                                <i class="fas fa-users me-1"></i>Max: ${slot.maxParticipants} participants
                            </small>
                        </div>
                        <div class="col-md-4 text-end">
                            <button class="btn btn-sm btn-outline-primary me-1" onclick="editScheduleSlot(${slot.id})">
                                <i class="fas fa-edit me-1"></i>Edit
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="openCancelSlotModal(${slot.id})">
                                <i class="fas fa-times me-1"></i>Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    dailyContent.innerHTML = html;
}

function loadUpcomingClasses() {
    const upcomingList = document.getElementById('upcomingClassesList');
    
    if (!upcomingList) return;
    
    // Get upcoming classes (next 7 days)
    const today = new Date();
    const upcomingClasses = scheduleData
        .filter(slot => {
            const slotDate = new Date(currentWeekStart);
            slotDate.setDate(slotDate.getDate() + (slot.day - today.getDay() + 7) % 7);
            return slotDate >= today;
        })
        .slice(0, 5) // Show next 5 classes
        .map(slot => {
            const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const slotDate = new Date(currentWeekStart);
            slotDate.setDate(slotDate.getDate() + (slot.day - today.getDay() + 7) % 7);
            
            return {
                ...slot,
                date: slotDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
                time: `${formatTime(slot.hour)} - ${formatTime(slot.hour + slot.duration)}`,
                dayName: dayNames[slot.day]
            };
        });
    
    if (upcomingClasses.length === 0) {
        upcomingList.innerHTML = `
            <div class="text-center py-3">
                <p class="text-muted">No upcoming classes scheduled.</p>
            </div>
        `;
        return;
    }
    
    let html = '<div class="list-group">';
    upcomingClasses.forEach(cls => {
        html += `
            <div class="list-group-item">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <h6 class="mb-1">${cls.className}</h6>
                        <small class="text-muted">
                            <i class="fas fa-calendar me-1"></i>${cls.date} (${cls.dayName}) • 
                            <i class="fas fa-clock me-1"></i>${cls.time}
                        </small>
                        <br>
                        <small class="text-muted">
                            <i class="fas fa-map-marker-alt me-1"></i>${cls.location}
                        </small>
                    </div>
                    <div>
                        <span class="badge bg-primary me-2">${cls.participants} students</span>
                        <button class="btn btn-sm btn-outline-primary" onclick="editScheduleSlot(${cls.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    upcomingList.innerHTML = html;
}

// Cell click handler - FIXED
function handleCellClick(day, hour) {
    console.log('Cell clicked - Day:', day, 'Hour:', hour);
    const existingSlot = getScheduleForDayAndTime(day, hour);
    if (existingSlot) {
        editScheduleSlot(existingSlot.id);
    } else {
        openAddSlotModal(day, hour);
    }
}

// Modal functions - FIXED
function openAddSlotModal(day = null, hour = null) {
    console.log('Opening add slot modal - Day:', day, 'Hour:', hour);
    const modalElement = document.getElementById('addSlotModal');
    if (!modalElement) {
        console.error('Add slot modal not found');
        return;
    }
    
    const modal = new bootstrap.Modal(modalElement);
    document.getElementById('addSlotModalTitle').textContent = 'Add Schedule Slot';
    document.getElementById('scheduleSlotForm').reset();
    document.getElementById('slotId').value = '';
    
    if (day !== null && hour !== null) {
        document.getElementById('slotDay').value = day;
        document.getElementById('slotHour').value = hour;
        
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        document.getElementById('scheduleDetails').textContent = 
            `Day: ${dayNames[day]}, Time: ${formatTime(hour)}`;
    }
    
    currentEditingSlot = null;
    modal.show();
}

function openAddSlotModalForDay(day) {
    console.log('Opening add slot modal for day:', day);
    // Open modal for specific day with default time 9 AM
    openAddSlotModal(day, 9);
}

function editScheduleSlot(slotId) {
    console.log('Editing schedule slot:', slotId);
    const slot = scheduleData.find(s => s.id === slotId);
    if (!slot) {
        console.error('Slot not found:', slotId);
        return;
    }
    
    const modalElement = document.getElementById('addSlotModal');
    if (!modalElement) {
        console.error('Add slot modal not found');
        return;
    }
    
    const modal = new bootstrap.Modal(modalElement);
    document.getElementById('addSlotModalTitle').textContent = 'Edit Schedule Slot';
    
    // Fill form with existing data
    document.getElementById('slotId').value = slot.id;
    document.getElementById('slotDay').value = slot.day;
    document.getElementById('slotHour').value = slot.hour;
    document.getElementById('className').value = slot.className;
    document.getElementById('classDescription').value = slot.description || '';
    document.getElementById('duration').value = slot.duration;
    document.getElementById('maxParticipants').value = slot.maxParticipants;
    document.getElementById('location').value = slot.location;
    
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    document.getElementById('scheduleDetails').textContent = 
        `Day: ${dayNames[slot.day]}, Time: ${formatTime(slot.hour)}`;
    
    currentEditingSlot = slot;
    modal.show();
}

function openCancelSlotModal(slotId) {
    console.log('Opening cancel modal for slot:', slotId);
    const slot = scheduleData.find(s => s.id === slotId);
    if (!slot) return;
    
    const modalElement = document.getElementById('cancelSlotModal');
    if (!modalElement) {
        console.error('Cancel slot modal not found');
        return;
    }
    
    const modal = new bootstrap.Modal(modalElement);
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    document.getElementById('cancelSlotDetails').innerHTML = `
        <div class="alert alert-info">
            <strong>${slot.className}</strong><br>
            ${dayNames[slot.day]} at ${formatTime(slot.hour)}<br>
            ${slot.participants} participants enrolled
        </div>
    `;
    
    modalElement.dataset.slotId = slotId;
    modal.show();
}

function confirmCancelSlot() {
    const slotId = parseInt(document.getElementById('cancelSlotModal').dataset.slotId);
    console.log('Confirming cancel for slot:', slotId);
    cancelScheduleSlot(slotId);
    const modal = bootstrap.Modal.getInstance(document.getElementById('cancelSlotModal'));
    if (modal) {
        modal.hide();
    }
}

function saveScheduleSlot() {
    const slotId = document.getElementById('slotId').value;
    const day = parseInt(document.getElementById('slotDay').value);
    const hour = parseInt(document.getElementById('slotHour').value);
    const className = document.getElementById('className').value.trim();
    const description = document.getElementById('classDescription').value.trim();
    const duration = parseFloat(document.getElementById('duration').value);
    const maxParticipants = parseInt(document.getElementById('maxParticipants').value);
    const location = document.getElementById('location').value.trim();
    
    if (!className) {
        gymApp.showAlert('Please enter a class name', 'danger');
        return;
    }
    
    if (slotId) {
        // Update existing slot
        const index = scheduleData.findIndex(s => s.id === parseInt(slotId));
        if (index !== -1) {
            scheduleData[index] = {
                ...scheduleData[index],
                className,
                description,
                duration,
                maxParticipants,
                location
            };
            gymApp.showAlert('Schedule slot updated successfully!', 'success');
        }
    } else {
        // Create new slot
        const newSlot = {
            id: Date.now(), // Simple ID generation
            day,
            hour,
            className,
            description,
            duration,
            maxParticipants,
            location,
            participants: Math.floor(Math.random() * maxParticipants) // Mock participants
        };
        scheduleData.push(newSlot);
        gymApp.showAlert('Schedule slot created successfully!', 'success');
    }
    
    saveScheduleToStorage();
    const modal = bootstrap.Modal.getInstance(document.getElementById('addSlotModal'));
    if (modal) {
        modal.hide();
    }
    loadSchedule();
}

function cancelScheduleSlot(slotId) {
    console.log('Cancelling slot:', slotId);
    scheduleData = scheduleData.filter(slot => slot.id !== slotId);
    saveScheduleToStorage();
    gymApp.showAlert('Schedule slot cancelled successfully!', 'success');
    loadSchedule();
}

// Utility functions
function formatTime(hour) {
    if (hour === 12) return '12:00 PM';
    if (hour === 0) return '12:00 AM';
    return hour > 12 ? `${hour - 12}:00 PM` : `${hour}:00 AM`;
}

function getScheduleForDayAndTime(day, hour) {
    return scheduleData.find(slot => slot.day === day && slot.hour === hour);
}

// Navigation functions - FIXED
function changeWeek(direction) {
    currentWeekStart.setDate(currentWeekStart.getDate() + (direction * 7));
    loadSchedule();
}

function goToToday() {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    currentWeekStart = new Date(today.setDate(diff));
    currentWeekStart.setHours(0, 0, 0, 0);
    currentDailyViewDate = new Date();
    loadSchedule();
}

function changeDailyViewDay(direction) {
    if (!currentDailyViewDate) {
        currentDailyViewDate = new Date();
    }
    currentDailyViewDate.setDate(currentDailyViewDate.getDate() + direction);
    loadDailySchedule();
}

function refreshSchedule() {
    loadSchedule();
}

// Make functions globally available for HTML onclick
window.handleCellClick = handleCellClick;
window.openAddSlotModal = openAddSlotModal;
window.openAddSlotModalForDay = openAddSlotModalForDay;
window.editScheduleSlot = editScheduleSlot;
window.openCancelSlotModal = openCancelSlotModal;
window.confirmCancelSlot = confirmCancelSlot;
window.saveScheduleSlot = saveScheduleSlot;
window.cancelScheduleSlot = cancelScheduleSlot;
window.changeWeek = changeWeek;
window.goToToday = goToToday;
window.changeDailyViewDay = changeDailyViewDay;
window.refreshSchedule = refreshSchedule;
window.showDailyViewForDay = showDailyViewForDay;