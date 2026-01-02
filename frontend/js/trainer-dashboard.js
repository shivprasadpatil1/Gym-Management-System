// ===============================================
// Trainer Dashboard functionality (Diet & Nutrition Focus)
// ===============================================

let nutritionChart;
let currentPeriod = 'weekly';
let selectedTemplate = null;

// When the page loads
document.addEventListener('DOMContentLoaded', function() {
    const user = gymApp.getCurrentUser();
    if (user) {
        document.getElementById('userName').textContent = user.name;
    } else {
        window.location.href = '../auth/login.html';
        return;
    }

    // Load all dashboard data
    loadDashboardStats();
    initializeDietCharts();
    setupEventListeners();
    loadRecentDietPlans(); // NEW: Load recent plans
});

// ===============================================
// EVENT LISTENERS SETUP
// ===============================================
function setupEventListeners() {
    // Weekly/Monthly toggle buttons
    const toggleButtons = document.querySelectorAll('.btn-view-toggle');
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            toggleButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            currentPeriod = this.getAttribute('data-period');
            updateNutritionChart();
        });
    });

    // Macronutrient percentage validation
    const carbsInput = document.getElementById('carbsPercent');
    const proteinInput = document.getElementById('proteinPercent');
    const fatsInput = document.getElementById('fatsPercent');
    
    if (carbsInput && proteinInput && fatsInput) {
        carbsInput.addEventListener('change', validateMacros);
        proteinInput.addEventListener('change', validateMacros);
        fatsInput.addEventListener('change', validateMacros);
    }
}

// ===============================================
// MODAL FUNCTIONS - FIXED
// ===============================================
function openCreateDietPlanModal() {
    const modalElement = document.getElementById('createDietPlanModal');
    if (!modalElement) {
        console.error('Create diet plan modal not found');
        gymApp.showAlert('Error: Modal not found. Please refresh the page.', 'danger');
        return;
    }
    
    try {
        const modal = new bootstrap.Modal(modalElement);
        
        // Reset form
        const form = document.getElementById('dietPlanForm');
        if (form) {
            form.reset();
        }
        
        // Set default values
        document.getElementById('targetCalories').value = '2000';
        document.getElementById('proteinTarget').value = '120';
        document.getElementById('duration').value = '4';
        document.getElementById('carbsPercent').value = '40';
        document.getElementById('proteinPercent').value = '30';
        document.getElementById('fatsPercent').value = '30';
        document.getElementById('classDuration').value = '1';
        document.getElementById('classMaxParticipants').value = '15';
        document.getElementById('classPrice').value = '500';
        document.getElementById('classLocation').value = 'Main Hall';
        
        modal.show();
    } catch (error) {
        console.error('Error opening create diet plan modal:', error);
        gymApp.showAlert('Error opening diet plan form. Please try again.', 'danger');
    }
}

function openAddNewPlanModal() {
    const modalElement = document.getElementById('addNewPlanModal');
    if (!modalElement) {
        console.error('Add new plan modal not found');
        gymApp.showAlert('Error: Modal not found. Please refresh the page.', 'danger');
        return;
    }
    
    try {
        const modal = new bootstrap.Modal(modalElement);
        selectedTemplate = null;
        modal.show();
    } catch (error) {
        console.error('Error opening add new plan modal:', error);
        gymApp.showAlert('Error opening template selector. Please try again.', 'danger');
    }
}

function selectTemplate(templateType) {
    selectedTemplate = templateType;
    
    // Close the template selection modal
    const addNewModal = bootstrap.Modal.getInstance(document.getElementById('addNewPlanModal'));
    if (addNewModal) {
        addNewModal.hide();
    }
    
    // Open the create diet plan modal with template data
    setTimeout(() => {
        openCreateDietPlanModal();
        applyTemplate(selectedTemplate);
    }, 300);
}

function applyTemplate(templateType) {
    const templateData = {
        'weight-loss': {
            name: 'Weight Loss Starter',
            type: 'weight-loss',
            description: 'A balanced calorie-deficit diet plan for gradual and sustainable weight loss.',
            calories: 1600,
            protein: 110,
            carbs: 35,
            proteinPct: 30,
            fatsPct: 25
        },
        'muscle-gain': {
            name: 'Muscle Building Pro',
            type: 'muscle-gain',
            description: 'High-protein diet plan to support muscle growth and recovery.',
            calories: 2800,
            protein: 180,
            carbs: 45,
            proteinPct: 35,
            fatsPct: 20
        },
        'keto': {
            name: 'Keto Fat Burner',
            type: 'keto',
            description: 'Low-carb, high-fat ketogenic diet for rapid fat loss.',
            calories: 1800,
            protein: 120,
            carbs: 10,
            proteinPct: 30,
            fatsPct: 60
        },
        'vegan': {
            name: 'Plant Power Vegan',
            type: 'vegan',
            description: 'Complete plant-based nutrition plan with all essential nutrients.',
            calories: 2000,
            protein: 90,
            carbs: 50,
            proteinPct: 25,
            fatsPct: 25
        },
        'athletic': {
            name: 'Elite Performance',
            type: 'athletic',
            description: 'High-energy diet optimized for athletic performance and endurance.',
            calories: 3200,
            protein: 160,
            carbs: 50,
            proteinPct: 25,
            fatsPct: 25
        }
    };
    
    const data = templateData[templateType];
    if (!data) {
        gymApp.showAlert('Template not found!', 'warning');
        return;
    }
    
    // Safely set values
    const planName = document.getElementById('planName');
    const planType = document.getElementById('planType');
    const planDescription = document.getElementById('planDescription');
    const targetCalories = document.getElementById('targetCalories');
    const proteinTarget = document.getElementById('proteinTarget');
    const carbsPercent = document.getElementById('carbsPercent');
    const proteinPercent = document.getElementById('proteinPercent');
    const fatsPercent = document.getElementById('fatsPercent');
    const mealPlan = document.getElementById('mealPlan');
    
    if (planName) planName.value = data.name;
    if (planType) planType.value = data.type;
    if (planDescription) planDescription.value = data.description;
    if (targetCalories) targetCalories.value = data.calories;
    if (proteinTarget) proteinTarget.value = data.protein;
    if (carbsPercent) carbsPercent.value = data.carbs;
    if (proteinPercent) proteinPercent.value = data.proteinPct;
    if (fatsPercent) fatsPercent.value = data.fatsPct;
    if (mealPlan) mealPlan.value = getSampleMealPlan(templateType);
    
    gymApp.showAlert(`"${data.name}" template loaded successfully!`, 'success');
}

function getSampleMealPlan(templateType) {
    const mealPlans = {
        'weight-loss': `Breakfast: 2 eggs, 1 slice whole grain toast, 1/2 avocado
Lunch: Grilled chicken salad with mixed greens and vinaigrette
Dinner: Baked salmon with steamed broccoli and quinoa
Snacks: Greek yogurt, apple with almond butter`,
        
        'muscle-gain': `Breakfast: 3-egg omelette with cheese, 2 slices whole grain toast
Lunch: Chicken breast with brown rice and mixed vegetables
Dinner: Lean steak with sweet potato and asparagus
Snacks: Protein shake, mixed nuts, banana`,
        
        'keto': `Breakfast: 3 eggs cooked in butter with bacon
Lunch: Chicken Caesar salad (no croutons)
Dinner: Salmon with cauliflower mash and green beans
Snacks: Cheese slices, avocado, handful of almonds`,
        
        'vegan': `Breakfast: Oatmeal with berries, nuts, and plant-based milk
Lunch: Quinoa bowl with roasted vegetables and tahini dressing
Dinner: Lentil curry with brown rice
Snacks: Hummus with veggie sticks, mixed nuts, fruit`,
        
        'athletic': `Breakfast: 4-egg scramble with toast and fruit
Lunch: Turkey sandwich on whole grain with side salad
Dinner: Grilled fish with roasted potatoes and vegetables
Snacks: Protein bar, banana, Greek yogurt`
    };
    
    return mealPlans[templateType] || 'Custom meal plan will be developed based on client needs.';
}

// ===============================================
// FORM VALIDATION - FIXED
// ===============================================
function validateMacros() {
    const carbsInput = document.getElementById('carbsPercent');
    const proteinInput = document.getElementById('proteinPercent');
    const fatsInput = document.getElementById('fatsPercent');
    
    if (!carbsInput || !proteinInput || !fatsInput) {
        return false;
    }
    
    const carbs = parseInt(carbsInput.value) || 0;
    const protein = parseInt(proteinInput.value) || 0;
    const fats = parseInt(fatsInput.value) || 0;
    
    const total = carbs + protein + fats;
    
    if (total !== 100) {
        carbsInput.classList.add('is-invalid');
        proteinInput.classList.add('is-invalid');
        fatsInput.classList.add('is-invalid');
        
        gymApp.showAlert(`Macronutrient percentages must total 100% (currently ${total}%)`, 'warning', 5000);
        return false;
    } else {
        carbsInput.classList.remove('is-invalid');
        proteinInput.classList.remove('is-invalid');
        fatsInput.classList.remove('is-invalid');
        return true;
    }
}

// ===============================================
// SAVE DIET PLAN - FIXED
// ===============================================
function saveDietPlan() {
    // Get form elements safely
    const planName = document.getElementById('planName');
    const planType = document.getElementById('planType');
    const planDescription = document.getElementById('planDescription');
    
    if (!planName || !planType || !planDescription) {
        gymApp.showAlert('Form elements not found. Please refresh the page.', 'danger');
        return;
    }
    
    // Validate required fields
    if (!planName.value.trim() || !planType.value || !planDescription.value.trim()) {
        gymApp.showAlert('Please fill in all required fields', 'danger');
        return;
    }
    
    // Validate macronutrients
    if (!validateMacros()) {
        return;
    }
    
    try {
        // Get form data
        const planData = {
            id: Date.now(),
            name: planName.value.trim(),
            type: planType.value,
            description: planDescription.value.trim(),
            calories: document.getElementById('targetCalories')?.value || '2000',
            protein: document.getElementById('proteinTarget')?.value || '120',
            carbsPercent: document.getElementById('carbsPercent')?.value || '40',
            proteinPercent: document.getElementById('proteinPercent')?.value || '30',
            fatsPercent: document.getElementById('fatsPercent')?.value || '30',
            duration: document.getElementById('duration')?.value || '4',
            mealPlan: document.getElementById('mealPlan')?.value || '',
            includeShoppingList: document.getElementById('includeShoppingList')?.checked || false,
            created: new Date().toISOString(),
            template: selectedTemplate || 'custom'
        };
        
        // Save to localStorage
        savePlanToStorage(planData);
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('createDietPlanModal'));
        if (modal) {
            modal.hide();
        }
        
        // Show success message
        gymApp.showAlert(`"${planData.name}" diet plan created successfully!`, 'success');
        
        // Update dashboard stats
        updateStatsAfterPlanCreation();
        
        // Reset selected template
        selectedTemplate = null;
        
        // Reload recent plans
        loadRecentDietPlans();
        
    } catch (error) {
        console.error('Error saving diet plan:', error);
        gymApp.showAlert('Error saving diet plan. Please try again.', 'danger');
    }
}

function savePlanToStorage(planData) {
    try {
        // Get existing plans or initialize empty array
        const existingPlans = JSON.parse(localStorage.getItem('trainerDietPlans') || '[]');
        
        // Add new plan
        existingPlans.push(planData);
        
        // Save back to localStorage
        localStorage.setItem('trainerDietPlans', JSON.stringify(existingPlans));
        
        console.log('Diet plan saved:', planData);
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        throw error;
    }
}

function updateStatsAfterPlanCreation() {
    try {
        // Update the diet plans created count
        const plansCountElement = document.getElementById('dietPlansCreated');
        if (plansCountElement) {
            const currentCount = parseInt(plansCountElement.textContent) || 0;
            plansCountElement.textContent = currentCount + 1;
        }
        
        // Update monthly meal plans count
        const monthlyPlansElement = document.getElementById('monthlyMealPlans');
        if (monthlyPlansElement) {
            const monthlyCount = parseInt(monthlyPlansElement.textContent) || 0;
            monthlyPlansElement.textContent = monthlyCount + 1;
        }
        
        // Update active clients count (mock increase)
        const activeClientsElement = document.getElementById('activeClients');
        if (activeClientsElement && Math.random() > 0.7) { // 30% chance to increase
            const currentClients = parseInt(activeClientsElement.textContent) || 0;
            activeClientsElement.textContent = currentClients + 1;
        }
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

// ===============================================
// LOAD RECENT DIET PLANS - NEW FUNCTION
// ===============================================
function loadRecentDietPlans() {
    try {
        const recentPlansContainer = document.getElementById('recentPlansContainer');
        if (!recentPlansContainer) return;
        
        const dietPlans = JSON.parse(localStorage.getItem('trainerDietPlans') || '[]');
        const recentPlans = dietPlans.slice(-3).reverse(); // Get last 3 plans
        
        if (recentPlans.length === 0) {
            recentPlansContainer.innerHTML = `
                <div class="text-center py-4">
                    <i class="fas fa-utensils fa-3x text-muted mb-3"></i>
                    <h5>No Diet Plans Created</h5>
                    <p class="text-muted">Create your first diet plan to get started.</p>
                </div>
            `;
            return;
        }
        
        let html = '<div class="list-group">';
        recentPlans.forEach(plan => {
            const typeBadge = getPlanTypeBadge(plan.type);
            html += `
                <div class="list-group-item">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="mb-1">${plan.name}</h6>
                            <p class="mb-1 small text-muted">${plan.description}</p>
                            <small class="text-muted">
                                <i class="fas fa-fire me-1"></i>${plan.calories} cal • 
                                <i class="fas fa-dumbbell me-1"></i>${plan.protein}g protein
                            </small>
                        </div>
                        <div>
                            ${typeBadge}
                            <br>
                            <small class="text-muted">${new Date(plan.created).toLocaleDateString()}</small>
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        
        recentPlansContainer.innerHTML = html;
    } catch (error) {
        console.error('Error loading recent diet plans:', error);
    }
}

function getPlanTypeBadge(type) {
    const typeConfig = {
        'weight-loss': { class: 'bg-success', text: 'Weight Loss' },
        'muscle-gain': { class: 'bg-primary', text: 'Muscle Gain' },
        'keto': { class: 'bg-info', text: 'Keto' },
        'vegan': { class: 'bg-success', text: 'Vegan' },
        'athletic': { class: 'bg-warning', text: 'Athletic' },
        'maintenance': { class: 'bg-secondary', text: 'Maintenance' }
    };
    
    const config = typeConfig[type] || { class: 'bg-secondary', text: type };
    return `<span class="badge ${config.class}">${config.text}</span>`;
}

// ===============================================
// DASHBOARD STATS - FIXED
// ===============================================
async function loadDashboardStats() {
    try {
        // Load stats from localStorage or use defaults
        const savedStats = JSON.parse(localStorage.getItem('trainerStats'));
        const dietPlans = JSON.parse(localStorage.getItem('trainerDietPlans') || '[]');
        
        const stats = savedStats || {
            activeClients: 24,
            dietPlansCreated: dietPlans.length,
            avgClientProgress: 3.2,
            clientSatisfaction: 92,
            pendingDietReviews: 3,
            monthlyMealPlans: dietPlans.filter(plan => {
                const planDate = new Date(plan.created);
                const now = new Date();
                return planDate.getMonth() === now.getMonth() && planDate.getFullYear() === now.getFullYear();
            }).length
        };

        // Update stats cards safely
        updateStatElement('activeClients', stats.activeClients);
        updateStatElement('dietPlansCreated', stats.dietPlansCreated);
        updateStatElement('avgClientProgress', stats.avgClientProgress + ' kg');
        updateStatElement('clientSatisfaction', stats.clientSatisfaction + '%');
        updateStatElement('pendingDietReviews', stats.pendingDietReviews);
        updateStatElement('monthlyMealPlans', stats.monthlyMealPlans);

        // Save updated stats
        localStorage.setItem('trainerStats', JSON.stringify(stats));

    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

function updateStatElement(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

// ===============================================
// DIET & NUTRITION CHARTS - FIXED
// ===============================================
function initializeDietCharts() {
    // Nutrition Plan Compliance Chart
    const nutritionCtx = document.getElementById('nutritionChart');
    if (nutritionCtx) {
        // Destroy existing chart if it exists
        if (nutritionChart) {
            nutritionChart.destroy();
        }
        
        nutritionChart = new Chart(nutritionCtx, {
            type: 'bar',
            data: getNutritionChartData('weekly'),
            options: {
                responsive: true,
                plugins: {
                    legend: { 
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 15
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: context => `${context.dataset.label}: ${context.raw}g`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { 
                            display: true, 
                            text: 'Grams (g)',
                            font: {
                                weight: 'bold'
                            }
                        },
                        grid: {
                            color: 'rgba(0,0,0,0.05)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                animation: {
                    duration: 1000
                }
            }
        });
    }
}

// ===============================================
// UPDATE CHART BASED ON PERIOD - FIXED
// ===============================================
function updateNutritionChart() {
    if (!nutritionChart) {
        initializeDietCharts();
        return;
    }
    
    const newData = getNutritionChartData(currentPeriod);
    nutritionChart.data = newData;
    nutritionChart.update();
    
    gymApp.showAlert(`Showing ${currentPeriod} nutrition data`, 'info', 2000);
}

function getNutritionChartData(period) {
    if (period === 'weekly') {
        return {
            labels: ['Carbs', 'Protein', 'Fats', 'Fiber', 'Sugar', 'Sodium'],
            datasets: [{
                label: 'Target (g)',
                data: [300, 150, 70, 35, 25, 2300],
                backgroundColor: 'rgba(13, 110, 253, 0.7)',
                borderColor: '#0d6efd',
                borderWidth: 1,
                borderRadius: 5
            }, {
                label: 'Average Client Intake (g)',
                data: [320, 140, 65, 28, 35, 2500],
                backgroundColor: 'rgba(255, 193, 7, 0.7)',
                borderColor: '#ffc107',
                borderWidth: 1,
                borderRadius: 5
            }]
        };
    } else {
        return {
            labels: ['Carbs', 'Protein', 'Fats', 'Fiber', 'Sugar', 'Sodium'],
            datasets: [{
                label: 'Target (g)',
                data: [290, 155, 65, 38, 22, 2200],
                backgroundColor: 'rgba(13, 110, 253, 0.7)',
                borderColor: '#0d6efd',
                borderWidth: 1,
                borderRadius: 5
            }, {
                label: 'Average Client Intake (g)',
                data: [310, 145, 70, 32, 30, 2450],
                backgroundColor: 'rgba(255, 193, 7, 0.7)',
                borderColor: '#ffc107',
                borderWidth: 1,
                borderRadius: 5
            }]
        };
    }
}

// ===============================================
// QUICK ACTIONS - NEW FUNCTIONALITY
// ===============================================
function quickCreateWeightLossPlan() {
    selectTemplate('weight-loss');
}

function quickCreateMuscleGainPlan() {
    selectTemplate('muscle-gain');
}

// ===============================================
// GLOBAL FUNCTION EXPORTS - UPDATED
// ===============================================
window.openCreateDietPlanModal = openCreateDietPlanModal;
window.openAddNewPlanModal = openAddNewPlanModal;
window.selectTemplate = selectTemplate;
window.saveDietPlan = saveDietPlan;
window.validateMacros = validateMacros;
window.quickCreateWeightLossPlan = quickCreateWeightLossPlan;
window.quickCreateMuscleGainPlan = quickCreateMuscleGainPlan;

console.log('Trainer dashboard JS loaded successfully');