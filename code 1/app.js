/**
 * KU Sport Buddy - Application Logic
 */

// --- State Management ---
const State = {
    booking: {
        sport: null,
        time: null
    },
    scores: {
        red: 0,
        blue: 0
    },
    parties: []
};

// Initialize from LocalStorage
function init() {
    // Load Scores
    const savedScores = localStorage.getItem('ku_scores');
    if (savedScores) {
        State.scores = JSON.parse(savedScores);
    }
    updateScoreUI();

    // Load Parties
    const savedParties = localStorage.getItem('ku_parties');
    if (savedParties) {
        State.parties = JSON.parse(savedParties);
    } else {
        // Mock initial data if empty
        State.parties = [
            { id: 1, sport: 'Badminton', title: 'Need 1 more for doubles', needed: 1, time: '17:00', joined: false },
            { id: 2, sport: 'Basketball', title: 'Casual 3v3', needed: 3, time: '18:30', joined: false }
        ];
        saveParties();
    }
    renderParties();

    // Setup Time Slots
    generateTimeSlots();
}

// --- Routing / Navigation ---
function navigate(viewId) {
    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('bg-ku', 'text-white', 'shadow-md');
        btn.classList.add('text-gray-500', 'hover:bg-gray-100', 'hover:text-gray-900');
    });
    const activeBtn = document.getElementById(`nav-${viewId}`);
    activeBtn.classList.remove('text-gray-500', 'hover:bg-gray-100', 'hover:text-gray-900');
    activeBtn.classList.add('bg-ku', 'text-white', 'shadow-md');

    // Update views
    document.querySelectorAll('.view-section').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(`view-${viewId}`).classList.add('active');
}

// --- Booking Logic ---
function selectSport(sport, element) {
    State.booking.sport = sport;
    State.booking.time = null; // reset time
    
    // UI Update
    document.querySelectorAll('.sport-card').forEach(card => card.classList.remove('border-ku', 'ring-2', 'ring-ku/20'));
    element.classList.add('border-ku', 'ring-2', 'ring-ku/20');
    
    document.getElementById('selected-sport-label').textContent = sport;
    document.getElementById('booking-details').classList.remove('hidden');
    
    // Reset slots
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('bg-ku', 'text-white', 'border-ku');
        slot.classList.add('bg-white', 'text-gray-700', 'border-gray-200');
    });
    
    updateBookingBtn();
}

function selectTimeSlot(time, element) {
    State.booking.time = time;
    
    // UI Update
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('bg-ku', 'text-white', 'border-ku');
        slot.classList.add('bg-white', 'text-gray-700', 'border-gray-200');
    });
    
    element.classList.remove('bg-white', 'text-gray-700', 'border-gray-200');
    element.classList.add('bg-ku', 'text-white', 'border-ku');
    
    updateBookingBtn();
}

function updateBookingBtn() {
    const btn = document.getElementById('btn-proceed-booking');
    btn.disabled = !(State.booking.sport && State.booking.time);
}

function generateTimeSlots() {
    const container = document.getElementById('time-slots');
    const times = ['16:00', '17:00', '18:00', '19:00', '20:00', '21:00'];
    
    container.innerHTML = times.map(time => `
        <button onclick="selectTimeSlot('${time}', this)" class="time-slot py-3 rounded-xl border border-gray-200 bg-white text-gray-700 font-medium hover:border-ku/50 transition-all">
            ${time}
        </button>
    `).join('');
}

// --- Payment Modal ---
function openPaymentModal() {
    document.getElementById('checkout-sport').textContent = State.booking.sport;
    document.getElementById('checkout-time').textContent = State.booking.time;
    
    const modal = document.getElementById('modal-payment');
    modal.classList.remove('hidden');
    // slight delay for transition
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.children[0].classList.remove('scale-95');
    }, 10);
}

function confirmBooking() {
    closeModal('modal-payment');
    
    // Mock save booking
    let myBookings = JSON.parse(localStorage.getItem('ku_my_bookings') || '[]');
    myBookings.push({
        id: Date.now(),
        sport: State.booking.sport,
        time: State.booking.time,
        date: new Date().toLocaleDateString()
    });
    localStorage.setItem('ku_my_bookings', JSON.stringify(myBookings));
    
    showToast('Booking Confirmed! Check email for receipt.');
    
    // Reset
    setTimeout(() => {
        document.getElementById('booking-details').classList.add('hidden');
        document.querySelectorAll('.sport-card').forEach(card => card.classList.remove('border-ku', 'ring-2', 'ring-ku/20'));
        State.booking.sport = null;
        State.booking.time = null;
    }, 500);
}


// --- Party Matchmaking Logic ---
function renderParties() {
    const container = document.getElementById('party-feed');
    if (State.parties.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center text-gray-500 py-12">No active parties found. Be the first to create one!</div>`;
        return;
    }

    container.innerHTML = State.parties.map(party => `
        <div class="bento-card flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
                <div class="flex justify-between items-start mb-3">
                    <span class="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-full uppercase tracking-wider">${party.sport}</span>
                    <span class="text-gray-500 text-sm font-semibold flex items-center gap-1">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        ${party.time}
                    </span>
                </div>
                <h4 class="text-lg font-bold text-gray-900 mb-2 leading-snug">${party.title}</h4>
                <p class="text-sm text-gray-600 mb-4 flex items-center gap-2">
                    <svg class="w-4 h-4 text-ku" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                    Need <span class="font-bold text-gray-900">${party.needed}</span> more players
                </p>
            </div>
            <button onclick="toggleJoinParty(${party.id})" class="w-full py-2.5 rounded-lg font-bold transition-all ${party.joined ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' : 'bg-ku/10 text-ku hover:bg-ku hover:text-white'}">
                ${party.joined ? 'Leave Party' : 'Join Party'}
            </button>
        </div>
    `).reverse().join('');
}

function openCreatePartyModal() {
    const modal = document.getElementById('modal-party');
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.children[0].classList.remove('scale-95');
    }, 10);
}

function submitParty(e) {
    e.preventDefault();
    
    const newParty = {
        id: Date.now(),
        sport: document.getElementById('input-party-sport').value,
        title: document.getElementById('input-party-title').value,
        needed: parseInt(document.getElementById('input-party-needed').value),
        time: document.getElementById('input-party-time').value,
        joined: true // Creator automatically joins
    };
    
    State.parties.push(newParty);
    saveParties();
    renderParties();
    
    closeModal('modal-party');
    e.target.reset();
    showToast('Party created successfully!');
}

function toggleJoinParty(id) {
    const party = State.parties.find(p => p.id === id);
    if (party) {
        party.joined = !party.joined;
        if(party.joined) {
            party.needed = Math.max(0, party.needed - 1);
            showToast('Joined party!');
        } else {
            party.needed += 1;
            showToast('Left party.');
        }
        saveParties();
        renderParties();
    }
}

function saveParties() {
    localStorage.setItem('ku_parties', JSON.stringify(State.parties));
}


// --- Scoreboard Logic ---
function incrementScore(team) {
    State.scores[team]++;
    updateScoreUI();
    saveScores();
    
    // Add pop animation
    const el = document.getElementById(`score-${team}`);
    el.classList.add('scale-110');
    setTimeout(() => el.classList.remove('scale-110'), 150);
}

function resetScore() {
    if(confirm('Are you sure you want to reset the scores?')) {
        State.scores.red = 0;
        State.scores.blue = 0;
        updateScoreUI();
        saveScores();
        showToast('Scores reset to 0');
    }
}

function updateScoreUI() {
    document.getElementById('score-red').textContent = State.scores.red;
    document.getElementById('score-blue').textContent = State.scores.blue;
    
    // Make numbers smooth transition
    document.getElementById('score-red').style.transition = 'transform 0.1s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    document.getElementById('score-blue').style.transition = 'transform 0.1s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
}

function saveScores() {
    localStorage.setItem('ku_scores', JSON.stringify(State.scores));
}


// --- Shared Utilities ---
function closeModal(id) {
    const modal = document.getElementById(id);
    modal.classList.add('opacity-0');
    modal.children[0].classList.add('scale-95');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

let toastTimeout;
function showToast(message) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-message').textContent = message;
    
    toast.classList.remove('translate-y-20', 'opacity-0');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 3000);
}

// Boot up
window.onload = init;
