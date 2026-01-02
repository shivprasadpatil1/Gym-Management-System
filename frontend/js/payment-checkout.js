// Payment Checkout functionality with Razorpay
class PaymentCheckout {
    constructor() {
        this.enrollmentId = null;
        this.paymentData = null;
        this.currentPayment = null;
        this.razorpayOptions = null;
        this.init();
    }

    async init() {
        if (!gymApp.requireAuth('member')) return;
        
        // Get enrollment ID from URL parameters
        this.enrollmentId = this.getEnrollmentIdFromURL();
        
        if (!this.enrollmentId) {
            gymApp.showAlert('Invalid enrollment ID', 'danger');
            window.location.href = 'classes.html';
            return;
        }

        this.attachEventListeners();
        await this.loadOrderSummary();
        await this.loadRazorpayMethods();
    }

    getEnrollmentIdFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('enrollmentId');
    }

    attachEventListeners() {
        // Form submissions
        document.getElementById('cardPaymentForm').addEventListener('submit', (e) => this.handleRazorpayPayment(e, 'card'));
        document.getElementById('upiPaymentForm').addEventListener('submit', (e) => this.handleRazorpayPayment(e, 'upi'));
        document.getElementById('netbankingForm').addEventListener('submit', (e) => this.handleRazorpayPayment(e, 'netbanking'));
        document.getElementById('walletPaymentForm').addEventListener('submit', (e) => this.handleRazorpayPayment(e, 'wallet'));

        // Card number formatting
        document.getElementById('cardNumber').addEventListener('input', this.formatCardNumber.bind(this));
        document.getElementById('expiryDate').addEventListener('input', this.formatExpiryDate.bind(this));
        document.getElementById('cvv').addEventListener('input', this.formatCVV.bind(this));
    }

    async loadOrderSummary() {
        try {
            // Get enrollment details for order summary
            const response = await gymApp.apiCall(`/enrollments/my-enrollments`);
            
            if (response.success) {
                const enrollment = response.enrollments.find(e => e._id === this.enrollmentId);
                
                if (enrollment) {
                    this.renderOrderSummary(enrollment);
                } else {
                    gymApp.showAlert('Enrollment not found', 'danger');
                    window.location.href = 'classes.html';
                }
            }

        } catch (error) {
            console.error('Error loading order summary:', error);
            gymApp.showAlert('Error loading order details', 'danger');
        }
    }

    async loadRazorpayMethods() {
        try {
            const response = await gymApp.apiCall('/payments/razorpay-methods');
            if (response.success) {
                this.razorpayOptions = response;
                this.updatePaymentMethodsUI(response.methods);
            }
        } catch (error) {
            console.error('Error loading Razorpay methods:', error);
        }
    }

    updatePaymentMethodsUI(methods) {
        // Update netbanking options
        const bankSelect = document.getElementById('bankSelect');
        if (bankSelect && methods.netbanking) {
            bankSelect.innerHTML = '<option value="">Choose your bank</option>' +
                methods.netbanking.banks.map(bank => 
                    `<option value="${bank}">${this.getBankName(bank)}</option>`
                ).join('');
        }

        // Update wallet options
        const walletOptions = document.querySelector('.wallet-options');
        if (walletOptions && methods.wallet) {
            walletOptions.innerHTML = methods.wallet.wallets.map(wallet => `
                <div class="form-check mb-2">
                    <input class="form-check-input" type="radio" name="wallet" id="${wallet}" value="${wallet}">
                    <label class="form-check-label w-100" for="${wallet}">
                        <i class="${this.getWalletIcon(wallet)} me-2"></i>${this.getWalletName(wallet)}
                    </label>
                </div>
            `).join('');
        }
    }

    async handleRazorpayPayment(e, method) {
        e.preventDefault();
        
        let paymentData = {};

        switch (method) {
            case 'card':
                if (!this.validateCardForm()) return;
                paymentData = this.getCardFormData();
                break;
            
            case 'upi':
                const upiId = document.getElementById('upiId').value;
                if (!upiId || !upiId.includes('@')) {
                    gymApp.showAlert('Please enter a valid UPI ID', 'warning');
                    return;
                }
                paymentData = { upiId };
                break;
            
            case 'netbanking':
                const bank = document.getElementById('bankSelect').value;
                if (!bank) {
                    gymApp.showAlert('Please select your bank', 'warning');
                    return;
                }
                paymentData = { bank };
                break;
            
            case 'wallet':
                const wallet = document.querySelector('input[name="wallet"]:checked');
                if (!wallet) {
                    gymApp.showAlert('Please select a wallet', 'warning');
                    return;
                }
                paymentData = { wallet: wallet.value };
                break;
        }

        await this.processRazorpayPayment(method, paymentData);
    }

    async processRazorpayPayment(method, details = {}) {
        try {
            // Create Razorpay order
            const orderResponse = await gymApp.apiCall('/payments/create-razorpay-order', {
                method: 'POST',
                body: JSON.stringify({
                    enrollmentId: this.enrollmentId,
                    paymentMethod: method,
                    ...details
                })
            });

            if (!orderResponse.success) {
                throw new Error(orderResponse.message);
            }

            this.currentPayment = orderResponse.payment;

            // Razorpay checkout options
            const options = {
                key: orderResponse.key,
                amount: orderResponse.order.amount,
                currency: orderResponse.order.currency,
                name: "FitPro Gym",
                description: `Payment for ${this.currentPayment.class.name}`,
                image: "../../images/logo.png",
                order_id: orderResponse.order.id,
                handler: async (response) => {
                    await this.handleRazorpayResponse(response);
                },
                prefill: {
                    name: gymApp.user.name,
                    email: gymApp.user.email,
                    contact: gymApp.user.phone || ''
                },
                notes: {
                    enrollmentId: this.enrollmentId,
                    className: this.currentPayment.class.name
                },
                theme: {
                    color: "#3B82F6"
                },
                modal: {
                    ondismiss: () => {
                        gymApp.showAlert('Payment cancelled', 'info');
                    }
                }
            };

            // Add method-specific options
            if (method === 'netbanking' && details.bank) {
                options.method = 'netbanking';
                options.bank = details.bank;
            } else if (method === 'upi' && details.upiId) {
                options.method = 'upi';
                options.upi = {
                    vpa: details.upiId
                };
            } else if (method === 'wallet' && details.wallet) {
                options.method = 'wallet';
                options.wallet = details.wallet;
            }

            // Initialize Razorpay checkout
            const razorpayCheckout = new Razorpay(options);
            razorpayCheckout.open();

        } catch (error) {
            console.error('Razorpay payment error:', error);
            gymApp.showAlert('Error processing payment: ' + error.message, 'danger');
        }
    }

    async handleRazorpayResponse(response) {
        try {
            const processingModal = new bootstrap.Modal(document.getElementById('processingModal'));
            processingModal.show();

            // Verify payment with backend
            const verifyResponse = await gymApp.apiCall('/payments/verify-razorpay', {
                method: 'POST',
                body: JSON.stringify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    paymentId: this.currentPayment._id
                })
            });

            processingModal.hide();

            if (verifyResponse.success) {
                this.showSuccessModal(verifyResponse.payment);
            } else {
                this.showFailedModal(verifyResponse.message);
            }

        } catch (error) {
            console.error('Payment verification error:', error);
            processingModal.hide();
            this.showFailedModal('Payment verification failed. Please contact support.');
        }
    }

    // Existing helper methods remain the same...
    validateCardForm() {
        const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
        const expiryDate = document.getElementById('expiryDate').value;
        const cvv = document.getElementById('cvv').value;
        const cardHolder = document.getElementById('cardHolderName').value;

        if (!this.validateCardNumber(cardNumber)) {
            gymApp.showAlert('Please enter a valid card number', 'warning');
            return false;
        }

        if (!this.validateExpiryDate(expiryDate)) {
            gymApp.showAlert('Please enter a valid expiry date (MM/YY)', 'warning');
            return false;
        }

        if (!cvv || cvv.length !== 3) {
            gymApp.showAlert('Please enter a valid CVV', 'warning');
            return false;
        }

        if (!cardHolder) {
            gymApp.showAlert('Please enter cardholder name', 'warning');
            return false;
        }

        return true;
    }

    getCardFormData() {
        return {
            cardNumber: document.getElementById('cardNumber').value.replace(/\s/g, ''),
            expiryDate: document.getElementById('expiryDate').value,
            cvv: document.getElementById('cvv').value,
            cardHolderName: document.getElementById('cardHolderName').value
        };
    }

    validateCardNumber(number) {
        // Simple Luhn algorithm validation
        let sum = 0;
        let isEven = false;

        for (let i = number.length - 1; i >= 0; i--) {
            let digit = parseInt(number.charAt(i), 10);

            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }

            sum += digit;
            isEven = !isEven;
        }

        return (sum % 10) === 0 && number.length >= 13;
    }

    validateExpiryDate(expiry) {
        if (!expiry || !expiry.includes('/')) return false;
        
        const [month, year] = expiry.split('/').map(Number);
        const currentYear = new Date().getFullYear() % 100;
        const currentMonth = new Date().getMonth() + 1;

        if (month < 1 || month > 12) return false;
        if (year < currentYear) return false;
        if (year === currentYear && month < currentMonth) return false;

        return true;
    }

    formatCardNumber(e) {
        let value = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
        let formattedValue = '';

        for (let i = 0; i < value.length; i++) {
            if (i > 0 && i % 4 === 0) {
                formattedValue += ' ';
            }
            formattedValue += value[i];
        }

        e.target.value = formattedValue.substring(0, 19);
    }

    formatExpiryDate(e) {
        let value = e.target.value.replace(/\D/g, '');
        
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        
        e.target.value = value.substring(0, 5);
    }

    formatCVV(e) {
        let value = e.target.value.replace(/\D/g, '');
        e.target.value = value.substring(0, 3);
    }

    showSuccessModal(payment) {
        document.getElementById('successTransactionId').textContent = payment.gatewayPaymentId;
        document.getElementById('successAmount').textContent = `₹${payment.amount}`;
        document.getElementById('successDate').textContent = new Date().toLocaleDateString();

        const successModal = new bootstrap.Modal(document.getElementById('successModal'));
        successModal.show();
    }

    showFailedModal(message) {
        document.getElementById('failedMessage').textContent = message || 'Payment failed. Please try again.';
        
        const failedModal = new bootstrap.Modal(document.getElementById('failedModal'));
        failedModal.show();
    }

    renderOrderSummary(enrollment) {
        const summaryContainer = document.getElementById('orderSummary');
        const taxAmount = enrollment.paymentAmount * 0.18;
        const totalAmount = enrollment.paymentAmount + taxAmount;
        
        summaryContainer.innerHTML = `
            <div class="order-item">
                <div>
                    <h6 class="mb-1">${enrollment.class.name}</h6>
                    <small class="text-muted">${enrollment.class.description}</small>
                </div>
                <div class="text-end">
                    <div class="fw-bold">₹${enrollment.paymentAmount}</div>
                    <small class="text-muted">One-time</small>
                </div>
            </div>

            <div class="order-item">
                <div>
                    <small class="text-muted">Schedule</small>
                    <div class="small">${this.formatDay(enrollment.schedule.day)} at ${enrollment.schedule.time}</div>
                </div>
            </div>

            <div class="order-item">
                <div>
                    <small class="text-muted">Duration</small>
                    <div class="small">${enrollment.class.duration} minutes per session</div>
                </div>
            </div>

            <div class="order-item">
                <div>
                    <small class="text-muted">Trainer</small>
                    <div class="small">${enrollment.class.trainer.name}</div>
                </div>
            </div>

            <hr>

            <div class="order-item">
                <div class="fw-bold">Subtotal</div>
                <div class="fw-bold">₹${enrollment.paymentAmount}</div>
            </div>

            <div class="order-item">
                <div class="text-muted">Tax (18% GST)</div>
                <div class="text-muted">₹${taxAmount.toFixed(2)}</div>
            </div>

            <div class="order-item">
                <div class="fw-bold">Total Amount</div>
                <div class="order-total">₹${totalAmount.toFixed(2)}</div>
            </div>

            <div class="alert alert-info mt-3">
                <i class="fas fa-info-circle me-2"></i>
                <small>Your enrollment will be confirmed only after successful payment.</small>
            </div>
        `;
    }

    formatDay(day) {
        return day.charAt(0).toUpperCase() + day.slice(1);
    }

    getBankName(bankCode) {
        const banks = {
            'SBIN': 'State Bank of India',
            'HDFC': 'HDFC Bank',
            'ICIC': 'ICICI Bank',
            'AXIS': 'Axis Bank',
            'UTIB': 'Axis Bank', // Unified Payments Interface
            'YESB': 'Yes Bank',
            'BARB': 'Bank of Baroda',
            'CNRB': 'Canara Bank',
            'UBIN': 'Union Bank of India',
            'INDB': 'IndusInd Bank',
            'IOBA': 'Indian Overseas Bank',
            'PYTM': 'Paytm Payments Bank'
        };
        return banks[bankCode] || bankCode;
    }

    getWalletIcon(wallet) {
        const icons = {
            'paytm': 'fab fa-paypal text-primary',
            'freecharge': 'fas fa-bolt text-warning',
            'mobikwik': 'fas fa-mobile text-info',
            'olamoney': 'fas fa-wallet text-success'
        };
        return icons[wallet] || 'fas fa-wallet';
    }

    getWalletName(wallet) {
        const names = {
            'paytm': 'Paytm',
            'freecharge': 'FreeCharge',
            'mobikwik': 'MobiKwik',
            'olamoney': 'OLA Money'
        };
        return names[wallet] || wallet;
    }
}

// Initialize payment checkout when page loads
let paymentCheckout;
document.addEventListener('DOMContentLoaded', function() {
    paymentCheckout = new PaymentCheckout();
});