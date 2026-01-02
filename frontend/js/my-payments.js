// My Payments functionality
document.addEventListener('DOMContentLoaded', function() {
    const user = gymApp.getCurrentUser();
    if (user) {
        document.getElementById('userName').textContent = user.name;
    } else {
        window.location.href = '../auth/login.html';
        return;
    }

    loadPayments();
});

async function loadPayments() {
    try {
        // Show loading state
        document.getElementById('paymentsLoading').classList.remove('d-none');
        document.getElementById('paymentsContainer').classList.add('d-none');

        // Simulate API call delay
        setTimeout(() => {
            // Mock data - replace with actual API call
            const payments = [
                {
                    id: 1,
                    date: '2024-01-15',
                    description: 'Monthly Membership - January',
                    amount: 1500,
                    status: 'completed',
                    type: 'membership'
                },
                {
                    id: 2,
                    date: '2024-01-10',
                    description: 'Yoga Class Enrollment',
                    amount: 500,
                    status: 'completed',
                    type: 'class'
                },
                {
                    id: 3,
                    date: '2024-02-01',
                    description: 'Monthly Membership - February',
                    amount: 1500,
                    status: 'pending',
                    type: 'membership'
                }
            ];

            displayPayments(payments);
        }, 1000);

    } catch (error) {
        console.error('Error loading payments:', error);
        document.getElementById('paymentsLoading').innerHTML = `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                Failed to load payments. Please try again.
            </div>
        `;
    }
}

function displayPayments(payments) {
    const container = document.getElementById('paymentsContainer');
    const loading = document.getElementById('paymentsLoading');
    
    loading.classList.add('d-none');
    container.classList.remove('d-none');

    if (payments.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-credit-card fa-3x text-muted mb-3"></i>
                <h5>No Payments Found</h5>
                <p class="text-muted">You haven't made any payments yet.</p>
            </div>
        `;
        return;
    }

    let html = `
        <div class="table-responsive">
            <table class="table table-striped">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Receipt</th>
                    </tr>
                </thead>
                <tbody>
    `;

    payments.forEach(payment => {
        const statusClass = payment.status === 'completed' ? 'success' : 
                           payment.status === 'pending' ? 'warning' : 'danger';
        
        html += `
            <tr>
                <td>${new Date(payment.date).toLocaleDateString()}</td>
                <td>${payment.description}</td>
                <td>₹${payment.amount}</td>
                <td><span class="badge bg-${statusClass}">${payment.status}</span></td>
                <td>
                    ${payment.status === 'completed' ? 
                        `<button class="btn btn-sm btn-outline-primary" onclick="downloadReceipt(${payment.id})">
                            <i class="fas fa-download me-1"></i>Download
                        </button>` : 
                        `<button class="btn btn-sm btn-outline-secondary" onclick="makePayment(${payment.id})">
                            <i class="fas fa-credit-card me-1"></i>Pay Now
                        </button>`
                    }
                </td>
            </tr>
        `;
    });

    html += `
                </tbody>
            </table>
        </div>
    `;

    container.innerHTML = html;
}

function makePayment(paymentId = null) {
    gymApp.showAlert('Payment functionality will be implemented soon!', 'info');
}

function downloadReceipt(paymentId) {
    gymApp.showAlert('Receipt download functionality will be implemented soon!', 'info');
}