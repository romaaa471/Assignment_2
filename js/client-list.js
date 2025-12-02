/**
 * FitCRM - Client List JavaScript
 * Handles client list display, search, edit, delete, and navigation
 */

let clients = [];
let editingClientId = null;
let currentView = 'grid'; // Default to grid view

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadClients();
    setupEditForm();
    updateStats();
});

/**
 * Load clients from localStorage and render
 */
function loadClients() {
    const clientsJson = localStorage.getItem('clients');
    clients = clientsJson ? JSON.parse(clientsJson) : [];
    renderClients(clients);
}

/**
 * Render clients based on current view (grid or list)
 */
function renderClients(clientsToRender) {
    const emptyState = document.getElementById('emptyState');
    const gridView = document.getElementById('gridView');
    const tableView = document.getElementById('tableView');
    const tbody = document.getElementById('clientTableBody');
    
    if (clientsToRender.length === 0) {
        emptyState.classList.remove('hidden');
        gridView.innerHTML = '';
        tbody.innerHTML = '';
        if (tableView) tableView.classList.add('hidden');
        if (gridView) gridView.classList.add('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    if (currentView === 'grid') {
        renderGridView(clientsToRender);
        if (tableView) tableView.classList.add('hidden');
        if (gridView) gridView.classList.remove('hidden');
    } else {
        renderTableView(clientsToRender);
        if (gridView) gridView.classList.add('hidden');
        if (tableView) tableView.classList.remove('hidden');
    }
}

/**
 * Render clients in grid view
 */
function renderGridView(clientsToRender) {
    const gridView = document.getElementById('gridView');
    if (!gridView) return;
    
    gridView.innerHTML = '';
    
    clientsToRender.forEach(client => {
        const card = document.createElement('div');
        card.className = 'client-card';
        card.innerHTML = `
            <div class="card-header">
                <div class="client-info">
                    <div class="client-avatar">${escapeHtml(client.name.charAt(0).toUpperCase())}</div>
                    <div class="client-name-age">
                        <h3>${escapeHtml(client.name)}</h3>
                    </div>
                </div>
                <div class="card-actions">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" onclick="event.stopPropagation(); editClient('${client.id}')">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" onclick="event.stopPropagation(); deleteClient('${client.id}')">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </div>
            </div>
            <div class="card-body">
                <div class="card-item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                        <polyline points="22,6 12,13 2,6"></polyline>
                    </svg>
                    <span>${escapeHtml(client.email)}</span>
                </div>
                <div class="card-item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                    <span>${escapeHtml(client.phone)}</span>
                </div>
                <div class="card-item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <circle cx="12" cy="12" r="6"></circle>
                        <circle cx="12" cy="12" r="2"></circle>
                    </svg>
                    <span><span class="badge ${getBadgeColor(client.fitnessGoal)}">${escapeHtml(client.fitnessGoal)}</span></span>
                </div>
                <div class="card-item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>Started ${formatDate(client.membershipStart)}</span>
                </div>
            </div>
        `;
        
        // Make card clickable to view client
        card.addEventListener('click', function(e) {
            if (!e.target.closest('.card-actions')) {
                viewClient(client.id);
            }
        });
        
        gridView.appendChild(card);
    });
}

/**
 * Render clients in table view
 */
function renderTableView(clientsToRender) {
    const tbody = document.getElementById('clientTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    clientsToRender.forEach(client => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(client.name)}</td>
            <td>${escapeHtml(client.email)}</td>
            <td>${escapeHtml(client.phone)}</td>
            <td><span class="badge ${getBadgeColor(client.fitnessGoal)}">${escapeHtml(client.fitnessGoal)}</span></td>
            <td>${formatDate(client.membershipStart)}</td>
            <td>
                <button class="btn-action btn-view" onclick="viewClient('${client.id}')">View</button>
                <button class="btn-action btn-edit" onclick="editClient('${client.id}')">Edit</button>
                <button class="btn-action btn-delete" onclick="deleteClient('${client.id}')">Delete</button>
            </td>
        `;
        
        // Make row clickable to view client
        row.addEventListener('click', function(e) {
            if (!e.target.classList.contains('btn-action')) {
                viewClient(client.id);
            }
        });
        
        tbody.appendChild(row);
    });
}

/**
 * Search clients by name
 * Fetches and filters clients by name in real-time as user types
 */
function searchClients() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
    
    // If search is empty, show all clients
    if (!searchTerm) {
        renderClients(clients);
        return;
    }
    
    // Filter clients by name (case-insensitive)
    const filtered = clients.filter(client => 
        client.name.toLowerCase().includes(searchTerm)
    );
    
    // Display filtered results
    renderClients(filtered);
}

/**
 * View client details
 * Navigates to Page 3 (client-view.html) with the client ID
 * @param {string} id - The client ID to view
 */
function viewClient(id) {
    if (!id) {
        console.error('Client ID is required to view client details');
        return;
    }
    
    // Navigate to client view page with client ID as URL parameter
    window.location.href = `client-view.html?id=${id}`;
}

/**
 * Edit client - open modal with pre-filled data
 * Repopulates the edit form with existing client data
 * @param {string} id - The client ID to edit
 */
function editClient(id) {
    if (!id) {
        console.error('Client ID is required to edit client');
        return;
    }
    
    editingClientId = id;
    const client = clients.find(c => c.id === id);
    
    if (!client) {
        alert('Client not found');
        return;
    }
    
    // Pre-fill form with existing client data
    document.getElementById('editName').value = client.name || '';
    document.getElementById('editEmail').value = client.email || '';
    document.getElementById('editPhone').value = client.phone || '';
    document.getElementById('editFitnessGoal').value = client.fitnessGoal || '';
    document.getElementById('editMembershipStart').value = client.membershipStart || '';
    
    // Clear any previous errors
    clearAllErrors();
    
    // Show edit modal
    document.getElementById('editModal').classList.add('active');
}

/**
 * Setup edit form validation and submission
 */
function setupEditForm() {
    const form = document.getElementById('editForm');
    
    // Real-time validation
    document.getElementById('editName').addEventListener('blur', () => validateEditField('editName', 'editNameError', 'Name is required'));
    document.getElementById('editEmail').addEventListener('blur', () => validateEditEmail());
    document.getElementById('editPhone').addEventListener('blur', () => validateEditPhone());
    
    // Form submission
    form.addEventListener('submit', handleEditSubmit);
    
    // Close modal when clicking outside
    document.getElementById('editModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeEditModal();
        }
    });
}

/**
 * Validate edit field
 */
function validateEditField(fieldId, errorId, errorMessage) {
    const value = document.getElementById(fieldId).value.trim();
    if (!value) {
        showError(errorId, errorMessage);
        return false;
    }
    clearError(errorId);
    return true;
}

/**
 * Validate edit email
 */
function validateEditEmail() {
    const email = document.getElementById('editEmail').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
        showError('editEmailError', 'Email is required');
        return false;
    }
    
    if (!emailRegex.test(email)) {
        showError('editEmailError', 'Please enter a valid email address');
        return false;
    }
    
    clearError('editEmailError');
    return true;
}

/**
 * Validate edit phone
 */
function validateEditPhone() {
    const phone = document.getElementById('editPhone').value.trim();
    const phoneRegex = /^[0-9]+$/;
    
    if (!phone) {
        showError('editPhoneError', 'Phone is required');
        return false;
    }
    
    if (!phoneRegex.test(phone)) {
        showError('editPhoneError', 'Phone must contain only numbers');
        return false;
    }
    
    clearError('editPhoneError');
    return true;
}

/**
 * Handle edit form submission
 * Updates client details in localStorage upon saving
 */
function handleEditSubmit(e) {
    e.preventDefault();
    
    // Validate all fields
    const isNameValid = validateEditField('editName', 'editNameError', 'Name is required');
    const isEmailValid = validateEditEmail();
    const isPhoneValid = validateEditPhone();
    
    const fitnessGoal = document.getElementById('editFitnessGoal').value;
    const membershipStart = document.getElementById('editMembershipStart').value;
    
    let isValid = true;
    
    if (!fitnessGoal) {
        showError('editFitnessGoalError', 'Fitness goal is required');
        isValid = false;
    } else {
        clearError('editFitnessGoalError');
    }
    
    if (!membershipStart) {
        showError('editMembershipStartError', 'Membership start date is required');
        isValid = false;
    } else {
        clearError('editMembershipStartError');
    }
    
    // If validation fails, don't proceed
    if (!isNameValid || !isEmailValid || !isPhoneValid || !isValid) {
        return;
    }
    
    // Find the client to update
    const clientIndex = clients.findIndex(c => c.id === editingClientId);
    if (clientIndex === -1) {
        alert('Client not found');
        return;
    }
    
    // Update client data (preserve id, trainingHistory, nextSessionExercises)
    clients[clientIndex] = {
        ...clients[clientIndex],
        name: document.getElementById('editName').value.trim(),
        email: document.getElementById('editEmail').value.trim(),
        phone: document.getElementById('editPhone').value.trim(),
        fitnessGoal: fitnessGoal,
        membershipStart: membershipStart
    };
    
    // Save updated clients array to localStorage
    localStorage.setItem('clients', JSON.stringify(clients));
    
    // Refresh the display to show updated data
    renderClients(clients);
    updateStats();
    
    // Close the edit modal
    closeEditModal();
    
    // Show success message
    alert('Client updated successfully!');
}

/**
 * Delete client with confirmation
 * Removes client from list and localStorage after user confirmation
 * @param {string} id - The client ID to delete
 */
function deleteClient(id) {
    if (!id) {
        console.error('Client ID is required to delete client');
        return;
    }
    
    const client = clients.find(c => c.id === id);
    if (!client) {
        alert('Client not found');
        return;
    }
    
    // Prompt confirmation before deleting
    if (confirm('Are you sure you want to delete this client?')) {
        // Remove client from array
        clients = clients.filter(c => c.id !== id);
        
        // Update localStorage with the new clients array
        localStorage.setItem('clients', JSON.stringify(clients));
        
        // Refresh the display to reflect the deletion
        renderClients(clients);
        updateStats();
        
        // Show success message
        alert('Client deleted successfully!');
    }
    // If user cancels, do nothing
}

/**
 * Close edit modal
 */
function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
    document.getElementById('editForm').reset();
    editingClientId = null;
    clearAllErrors();
}

/**
 * Show error message
 */
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

/**
 * Clear error message
 */
function clearError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
}

/**
 * Clear all error messages
 */
function clearAllErrors() {
    clearError('editNameError');
    clearError('editEmailError');
    clearError('editPhoneError');
    clearError('editFitnessGoalError');
    clearError('editMembershipStartError');
}

/**
 * Get badge color based on goal
 */
function getBadgeColor(goal) {
    const colors = {
        'Weight Loss': 'badge-blue',
        'Muscle Gain': 'badge-green',
        'General Fitness': 'badge-purple',
        'Endurance': 'badge-orange'
    };
    return colors[goal] || 'badge-blue';
}

/**
 * Format date
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

/**
 * Switch between grid and list view
 */
function switchView(view) {
    currentView = view;
    const gridViewBtn = document.getElementById('gridViewBtn');
    const listViewBtn = document.getElementById('listViewBtn');
    
    if (view === 'grid') {
        gridViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
    } else {
        listViewBtn.classList.add('active');
        gridViewBtn.classList.remove('active');
    }
    
    renderClients(clients);
}

/**
 * Update statistics cards
 */
function updateStats() {
    // Total clients
    document.getElementById('totalClients').textContent = clients.length;
    
    // New clients this month
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    const newThisMonth = clients.filter(client => {
        if (!client.membershipStart) return false;
        const startDate = new Date(client.membershipStart);
        return startDate.getMonth() === currentMonth && startDate.getFullYear() === currentYear;
    }).length;
    document.getElementById('newClients').textContent = newThisMonth;
    
    // Top goals
    const weightLoss = clients.filter(c => c.fitnessGoal === 'Weight Loss').length;
    const muscleGain = clients.filter(c => c.fitnessGoal === 'Muscle Gain').length;
    document.getElementById('weightLossCount').textContent = weightLoss;
    document.getElementById('muscleGainCount').textContent = muscleGain;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

