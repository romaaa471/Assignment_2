/**
 * FitCRM - Main JavaScript for New Client Form
 * Handles form validation, localStorage operations, and navigation
 */

// Initialize form on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    setupFormValidation();
});

/**
 * Initialize the form with default values
 */
function initializeForm() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('membershipStart').value = today;
}

/**
 * Setup form validation and submission handler
 */
function setupFormValidation() {
    const form = document.getElementById('clientForm');

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const ageInput = document.getElementById('age');
    const genderInput = document.getElementById('gender');

    nameInput.addEventListener('blur', validateName);
    emailInput.addEventListener('blur', validateEmail);
    phoneInput.addEventListener('blur', validatePhone);
    ageInput.addEventListener('blur', validateAge);
    genderInput.addEventListener('blur', validateGender);

    form.addEventListener('submit', handleFormSubmit);
}

/**
 * Validation functions
 */
function validateName() {
    const name = document.getElementById('name').value.trim();
    if (!name) {
        showError('nameError', 'Name is required');
        return false;
    }
    clearError('nameError');
    return true;
}

function validateEmail() {
    const email = document.getElementById('email').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        showError('emailError', 'Email is required');
        return false;
    }
    if (!emailRegex.test(email)) {
        showError('emailError', 'Please enter a valid email address');
        return false;
    }
    clearError('emailError');
    return true;
}

function validatePhone() {
    const phone = document.getElementById('phone').value.trim();
    const phoneRegex = /^[0-9]+$/;
    if (!phone) {
        showError('phoneError', 'Phone is required');
        return false;
    }
    if (!phoneRegex.test(phone)) {
        showError('phoneError', 'Phone must contain only numbers');
        return false;
    }
    clearError('phoneError');
    return true;
}

function validateAge() {
    const age = document.getElementById('age').value.trim();
    if (!age) {
        showError('ageError', 'Age is required');
        return false;
    }
    if (isNaN(age) || Number(age) <= 0) {
        showError('ageError', 'Age must be greater than 0');
        return false;
    }
    clearError('ageError');
    return true;
}

function validateGender() {
    const gender = document.getElementById('gender').value;
    if (!gender) {
        showError('genderError', 'Gender is required');
        return false;
    }
    clearError('genderError');
    return true;
}

/**
 * Show/clear errors
 */
function showError(id, message) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
    }
}

function clearError(id) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = '';
        el.style.display = 'none';
    }
}

/**
 * Generate unique ID
 */
function generateClientId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Handle form submission
 */
function handleFormSubmit(e) {
    e.preventDefault();

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    const isAgeValid = validateAge();
    const isGenderValid = validateGender();

    const fitnessGoal = document.getElementById('fitnessGoal').value;
    const membershipStart = document.getElementById('membershipStart').value;

    let isValid = true;

    if (!fitnessGoal) {
        showError('fitnessGoalError', 'Fitness goal is required');
        isValid = false;
    } else {
        clearError('fitnessGoalError');
    }

    if (!membershipStart) {
        showError('membershipStartError', 'Membership start date is required');
        isValid = false;
    } else {
        clearError('membershipStartError');
    }

    if (!isNameValid || !isEmailValid || !isPhoneValid || !isAgeValid || !isGenderValid || !isValid) {
        return;
    }

    const client = {
        id: generateClientId(),
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        age: document.getElementById('age').value.trim(),
        gender: document.getElementById('gender').value,
        fitnessGoal: fitnessGoal,
        membershipStart: membershipStart,
        trainingHistory: [],
        nextSessionExercises: []
    };

    saveClientToLocalStorage(client);
    window.location.href = 'client-list.html';
}

/**
 * LocalStorage functions
 */
function saveClientToLocalStorage(client) {
    const clients = getClientsFromLocalStorage();
    clients.push(client);
    localStorage.setItem('clients', JSON.stringify(clients));
}

function getClientsFromLocalStorage() {
    const clientsJson = localStorage.getItem('clients');
    return clientsJson ? JSON.parse(clientsJson) : [];
}
