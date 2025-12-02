/**
 * FitCRM - Client View JavaScript
 * Displays client details and fetches exercises from WGER API
 */

let currentClient = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadClientDetails();
});

/**
 * Get client ID from URL parameters
 */
function getClientIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

/**
 * Load client details from localStorage
 */
function loadClientDetails() {
    const clientId = getClientIdFromUrl();
    
    if (!clientId) {
        showError('Client ID not found in URL');
        return;
    }
    
    const clientsJson = localStorage.getItem('clients');
    const clients = clientsJson ? JSON.parse(clientsJson) : [];
    currentClient = clients.find(c => c.id === clientId);
    
    if (!currentClient) {
        showError('Client not found');
        return;
    }
    
    // Display client details first
    displayClientDetails();
    
    // Always fetch new random exercises on each page load
    setTimeout(() => {
        fetchAndSaveExercises();
    }, 0);
}

/**
 * Display client details
 */
function displayClientDetails() {
    if (!currentClient) return;
    
    const detailsContainer = document.getElementById('clientDetails');
    
    detailsContainer.innerHTML = `
        <h2>${escapeHtml(currentClient.name)}</h2>
        
        <div class="detail-section">
            <h3>Personal Information</h3>
            <div class="detail-item">
                <label>Name:</label>
                <span>${escapeHtml(currentClient.name)}</span>
            </div>
            <div class="detail-item">
                <label>Email:</label>
                <span>${escapeHtml(currentClient.email)}</span>
            </div>
            <div class="detail-item">
                <label>Phone:</label>
                <span>${escapeHtml(currentClient.phone)}</span>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Fitness Information</h3>
            <div class="detail-item">
                <label>Fitness Goal:</label>
                <span><span class="badge ${getBadgeColor(currentClient.fitnessGoal)}">${escapeHtml(currentClient.fitnessGoal)}</span></span>
            </div>
            <div class="detail-item">
                <label>Membership Start Date:</label>
                <span>${formatDate(currentClient.membershipStart)}</span>
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Training History</h3>
            <div id="trainingHistory">
                ${currentClient.trainingHistory && currentClient.trainingHistory.length > 0 
                    ? currentClient.trainingHistory.map(session => `
                        <div class="detail-item">
                            <span>${formatDate(session.date)} - ${escapeHtml(session.notes || 'No notes')}</span>
                        </div>
                    `).join('')
                    : '<div class="empty-state">No training history recorded yet.</div>'
                }
            </div>
        </div>
        
        <div class="detail-section">
            <h3>Exercises for Next Session</h3>
            <div id="exercisesContainer">
                <div class="loading">Loading exercises...</div>
            </div>
        </div>
    `;
}

/**
 * Fetch exercises from WGER API and save to client
 * Uses WGER REST API: https://wger.de/api/v2/
 * Documentation: https://wger.readthedocs.io/en/latest/api/api.html
 */
async function fetchAndSaveExercises() {
    try {
        const exercisesContainer = document.getElementById('exercisesContainer');
        if (!exercisesContainer) {
            console.error('Exercises container not found');
            return;
        }
        
        exercisesContainer.innerHTML = '<div class="loading">Fetching exercises from WGER API...</div>';
        
        // WGER API structure:
        // - /exercise/ endpoint returns only metadata (id, category, muscles, equipment) - NO NAMES
        // - /exerciseinfo/ endpoint is the read-only endpoint with ALL exercise information including names
        // - /exercise-translation/ endpoint has the actual names and descriptions
        // Use exercise-translation endpoint with language=2 (English) to get English exercises only
        const corsProxy = 'https://corsproxy.io/?';
        // language=2 is English (en), status=2 means approved exercises only
        // IMPORTANT: Filter by language=2 to get ONLY English translations
        const apiUrl = corsProxy + encodeURIComponent('https://wger.de/api/v2/exercise-translation/?language=2&limit=500');
        
        console.log('Fetching from WGER API:', apiUrl);
        
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`WGER API returned ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('WGER API Response:', data);
        
        if (!data.results || data.results.length === 0) {
            throw new Error('No exercises found in WGER API response');
        }
        
        // Log first exercise to see its structure
        if (data.results.length > 0) {
            console.log('Sample exercise structure:', JSON.stringify(data.results[0], null, 2));
        }
        
        // Process exercises from WGER exercise-translation endpoint
        // Filter to ensure we ONLY get English exercises (language=2)
        // The API should return only English translations when language=2 is specified
        // But we'll add client-side filtering as a safety measure
        const processedExercises = data.results
            .filter(ex => {
                // Double-check: ensure this is an English translation
                // language field should be 2 (English) or the URL parameter should have filtered it
                const langId = ex.language || ex.language_id;
                if (langId !== undefined && langId !== 2 && langId !== '2' && langId !== 'en') {
                    console.log('Filtering out non-English exercise. Language ID:', langId, 'Exercise:', ex.name || 'Unknown');
                    return false; // Skip non-English translations
                }
                return true; // Keep English exercises
            })
            .map(ex => {
                // Get exercise name - exercise-translation endpoint has 'name' field directly
                // Since we filtered by language=2, names should be in English
                let name = null;
                
                // Try direct name field (primary field in exercise-translation, should be English)
                if (ex.name && typeof ex.name === 'string' && ex.name.trim() !== '') {
                    name = ex.name.trim();
                }
                // Fallback: try name_en (English name field)
                else if (ex.name_en && typeof ex.name_en === 'string' && ex.name_en.trim() !== '') {
                    name = ex.name_en.trim();
                }
                // Try name_translations object - look for English (language code 2 or 'en')
                else if (ex.name_translations && typeof ex.name_translations === 'object') {
                    // Try English first (language code 2)
                    if (ex.name_translations['2'] && typeof ex.name_translations['2'] === 'string') {
                        name = ex.name_translations['2'].trim();
                    }
                    // Try 'en' key
                    else if (ex.name_translations.en && typeof ex.name_translations.en === 'string') {
                        name = ex.name_translations.en.trim();
                    }
                }
                
                // If still no name found, skip this exercise
                if (!name || name.trim() === '') {
                    console.warn('Could not extract English name from exercise translation:', ex);
                    return null;
                }
                
                // Ensure name is properly formatted (remove any HTML, trim whitespace)
                name = name.replace(/<[^>]*>/g, '').trim();
                
                // Additional check: if name contains non-English characters (heuristic check)
                // This is a fallback to catch any non-English names that slipped through
                // We'll keep it simple and trust the API filter, but log if we see suspicious names
                if (name.length > 0) {
                    // Basic check: if name looks like it might be in another language
                    // (This is just for logging, we'll still use the name)
                    console.log('Exercise name:', name, 'Language ID:', ex.language);
                }
                
                // Description is in ex.description (may contain HTML)
                // exercise-translation endpoint has description field directly (should be in English)
                let description = 'No description available';
                if (ex.description) {
                    // Remove HTML tags and get clean text
                    description = String(ex.description).replace(/<[^>]*>/g, '').trim();
                    // Remove extra whitespace
                    description = description.replace(/\s+/g, ' ').trim();
                    // Truncate if too long
                    if (description.length > 200) {
                        description = description.substring(0, 200) + '...';
                    }
                    if (description.length === 0) {
                        description = 'No description available';
                    }
                }
                // Try description_translations if description is not available (shouldn't be needed with language=2)
                else if (ex.description_translations && typeof ex.description_translations === 'object') {
                    // Try English first (language code 2)
                    if (ex.description_translations['2'] && typeof ex.description_translations['2'] === 'string') {
                        description = String(ex.description_translations['2']).replace(/<[^>]*>/g, '').trim();
                        if (description.length > 200) {
                            description = description.substring(0, 200) + '...';
                        }
                    }
                    // Try 'en' key
                    else if (ex.description_translations.en && typeof ex.description_translations.en === 'string') {
                        description = String(ex.description_translations.en).replace(/<[^>]*>/g, '').trim();
                        if (description.length > 200) {
                            description = description.substring(0, 200) + '...';
                        }
                    }
                }
                
                // Get exercise base ID for reference
                const exerciseBaseId = ex.exercise_base || ex.id;
                
                return {
                    id: exerciseBaseId,
                    name: name,
                    description: description,
                    category: ex.category ? (typeof ex.category === 'object' ? ex.category.name : ex.category) : null,
                    muscles: ex.muscles || []
                };
            })
            .filter(ex => ex !== null); // Filter out null entries
        
        console.log('Processed exercises count:', processedExercises.length);
        console.log('First 3 processed exercises:', processedExercises.slice(0, 3));
        
        if (processedExercises.length === 0) {
            throw new Error('No valid exercises could be processed from WGER API');
        }
        
        // Get 5 random exercises
        const randomExercises = getRandomExercises(processedExercises, 5);
        
        // Save exercises to client object
        currentClient.nextSessionExercises = randomExercises;
        
        // Update localStorage to persist the exercises
        updateClientInLocalStorage();
        
        // Display the exercises on the page
        displayExercises(randomExercises);
        
    } catch (error) {
        console.error('Error fetching exercises from WGER API:', error);
        const exercisesContainer = document.getElementById('exercisesContainer');
        if (exercisesContainer) {
            exercisesContainer.innerHTML = `
                <div class="empty-state">
                    <p><strong>Error loading exercises from WGER API:</strong> ${escapeHtml(error.message)}</p>
                    <p>This could be due to:</p>
                    <ul style="text-align: left; margin: 10px 0; padding-left: 20px;">
                        <li>CORS (Cross-Origin) restrictions - WGER API may not allow browser requests</li>
                        <li>API rate limiting or temporary unavailability</li>
                        <li>Network connectivity issues</li>
                    </ul>
                    <p><em>Note: The WGER API may require server-side requests or authentication for browser access.</em></p>
                </div>
            `;
        }
    }
}

/**
 * Get random exercises from array
 */
function getRandomExercises(exercises, count) {
    if (!exercises || exercises.length === 0) {
        return [];
    }
    
    // Shuffle array and take first 'count' exercises
    const shuffled = [...exercises].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, exercises.length));
}

/**
 * Display exercises
 */
function displayExercises(exercises) {
    const exercisesContainer = document.getElementById('exercisesContainer');
    
    if (!exercises || exercises.length === 0) {
        exercisesContainer.innerHTML = '<div class="empty-state">No exercises available.</div>';
        return;
    }
    
    exercisesContainer.innerHTML = `
        <div class="exercise-list">
            ${exercises.map(exercise => `
                <div class="exercise-card">
                    <h4>${escapeHtml(exercise.name)}</h4>
                    <p>${escapeHtml(exercise.description)}</p>
                </div>
            `).join('')}
        </div>
    `;
}

/**
 * Update client in localStorage
 */
function updateClientInLocalStorage() {
    if (!currentClient) return;
    
    const clientsJson = localStorage.getItem('clients');
    const clients = clientsJson ? JSON.parse(clientsJson) : [];
    
    const clientIndex = clients.findIndex(c => c.id === currentClient.id);
    if (clientIndex !== -1) {
        clients[clientIndex] = currentClient;
        localStorage.setItem('clients', JSON.stringify(clients));
    }
}

/**
 * Show error message
 */
function showError(message) {
    const detailsContainer = document.getElementById('clientDetails');
    detailsContainer.innerHTML = `
        <div class="empty-state">
            <h2>Error</h2>
            <p>${escapeHtml(message)}</p>
            <p><a href="client-list.html">← Back to Client List</a></p>
        </div>
    `;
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
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}