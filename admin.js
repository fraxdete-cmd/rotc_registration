// ============================================
// ADMIN PORTAL JAVASCRIPT
// Management System for Cadet Registrations
// ============================================

let currentRecordId = null;

// ============================================
// PAGE INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    loadDashboard();
    setupEventListeners();
    
    console.log('%c═══════════════════════════════════════════════════════════', 'color: #c8aa6e');
    console.log('%c   ADMIN PORTAL LOADED', 'color: #c8aa6e; font-size: 18px; font-weight: bold');
    console.log('%c═══════════════════════════════════════════════════════════', 'color: #c8aa6e');
    console.log('%c   ✓ Database Connected', 'color: #5a6b3d; font-weight: bold');
    console.log('%c   📊 Records: ' + window.cadetDatabase.getAllRecords().length, 'color: #8b984e');
    console.log('%c   🔑 Keyboard Shortcuts:', 'color: #c4b896');
    console.log('%c      Ctrl+F - Focus Search', 'color: #999');
    console.log('%c      Ctrl+R - Refresh Data', 'color: #999');
    console.log('%c      ESC - Close Modal', 'color: #999');
    console.log('%c═══════════════════════════════════════════════════════════', 'color: #c8aa6e');
});

// ============================================
// LOAD DASHBOARD DATA
// ============================================

function loadDashboard() {
    updateStatistics();
    displayRecords();
}

function updateStatistics() {
    const stats = window.cadetDatabase.getStatistics();
    
    document.getElementById('totalRegistrations').textContent = stats.total;
    document.getElementById('todayRegistrations').textContent = stats.today;
}

function displayRecords(records = null) {
    const recordsList = document.getElementById('recordsList');
    const allRecords = records || window.cadetDatabase.getAllRecords();
    
    // Update count
    document.getElementById('displayCount').textContent = allRecords.length;
    
    // Check if empty
    if (allRecords.length === 0) {
        recordsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <div class="empty-text">No Cadet Registrations Found</div>
                <div class="empty-subtext">Records will appear here once cadets register</div>
            </div>
        `;
        return;
    }
    
    // Sort by newest first
    const sortedRecords = [...allRecords].sort((a, b) => 
        new Date(b.timestamp) - new Date(a.timestamp)
    );
    
    // Generate HTML
    recordsList.innerHTML = sortedRecords.map(record => createRecordHTML(record)).join('');
}

function createRecordHTML(record) {
    const name = `${record.retRank} ${record.firstName} ${record.familyName}`;
    const timestamp = formatTimestamp(record.timestamp);
    
    return `
        <div class="record-item">
            <div class="record-header-info">
                <div>
                    <div class="record-name">${name}</div>
                    <div class="record-id">ID: ${record.id}</div>
                </div>
                <div class="record-timestamp">${timestamp}</div>
            </div>
            
            <div class="record-details-grid">
                <div class="detail-item">
                    <div class="detail-label">AFPSN & Branch</div>
                    <div class="detail-value">${record.afpsnBrSvc || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Status</div>
                    <div class="detail-value">${record.status || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Email</div>
                    <div class="detail-value">${record.email || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Phone</div>
                    <div class="detail-value">${record.cellPhone || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Last Unit</div>
                    <div class="detail-value">${record.lastUnit || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Location</div>
                    <div class="detail-value">${record.unitLocation || 'N/A'}</div>
                </div>
            </div>
            
            <div class="record-actions">
                <button class="record-btn view-btn" onclick="viewRecordDetails('${record.id}')">
                    👁️ View Full Details
                </button>
                <button class="record-btn delete-btn" onclick="deleteRecord('${record.id}')">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `;
}

// ============================================
// RECORD DETAILS VIEW
// ============================================

function viewRecordDetails(recordId) {
    const record = window.cadetDatabase.getRecordById(recordId);
    
    if (!record) {
        alert('Record not found');
        return;
    }
    
    currentRecordId = recordId;
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <div class="detail-section">
            <div class="detail-section-title">Personal Information</div>
            <div class="detail-grid">
                <div class="detail-item">
                    <div class="detail-label">Retired Rank</div>
                    <div class="detail-value">${record.retRank || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Family Name</div>
                    <div class="detail-value">${record.familyName || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">First Name</div>
                    <div class="detail-value">${record.firstName || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Middle Initial</div>
                    <div class="detail-value">${record.mi || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">AFPSN & Branch Service</div>
                    <div class="detail-value">${record.afpsnBrSvc || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Date of Birth</div>
                    <div class="detail-value">${formatDate(record.dateOfBirth)}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Status</div>
                    <div class="detail-value">${record.status || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Spouse Name</div>
                    <div class="detail-value">${record.spouseName || 'N/A'}</div>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <div class="detail-section-title">Contact Information</div>
            <div class="detail-grid">
                <div class="detail-item">
                    <div class="detail-label">Home Address</div>
                    <div class="detail-value">${record.homeAddress || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Cell Phone Number</div>
                    <div class="detail-value">${record.cellPhone || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Email Address</div>
                    <div class="detail-value">${record.email || 'N/A'}</div>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <div class="detail-section-title">Military Service Records</div>
            <div class="detail-grid">
                <div class="detail-item">
                    <div class="detail-label">Date Entered Military Service</div>
                    <div class="detail-value">${formatDate(record.dateEntered)}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Entry Location</div>
                    <div class="detail-value">${record.entryLocation || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">11RCDU/HDU</div>
                    <div class="detail-value">${record.rcduHdu || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">11RCDG</div>
                    <div class="detail-value">${record.rcdg || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Last Unit Assignment</div>
                    <div class="detail-value">${record.lastUnit || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Unit Location</div>
                    <div class="detail-value">${record.unitLocation || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Retirement Authority</div>
                    <div class="detail-value">${record.retirementAuthority || 'N/A'}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Date of Admission</div>
                    <div class="detail-value">${formatDate(record.admissionDate)}</div>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <div class="detail-section-title">System Information</div>
            <div class="detail-grid">
                <div class="detail-item">
                    <div class="detail-label">Registration ID</div>
                    <div class="detail-value">${record.id}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Submission Date & Time</div>
                    <div class="detail-value">${record.dateSubmitted}</div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('detailModal').classList.add('active');
}

function closeDetailModal() {
    document.getElementById('detailModal').classList.remove('active');
    currentRecordId = null;
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.trim();
    
    if (!searchTerm) {
        displayRecords();
        return;
    }
    
    const results = window.cadetDatabase.searchRecords(searchTerm);
    displayRecords(results);
    
    if (results.length === 0) {
        alert(`No records found matching: "${searchTerm}"`);
    } else {
        console.log(`Found ${results.length} record(s) matching: "${searchTerm}"`);
    }
}

// ============================================
// DATA MANAGEMENT
// ============================================

function refreshData() {
    const searchInput = document.getElementById('searchInput');
    searchInput.value = '';
    
    loadDashboard();
    
    // Visual feedback
    const btn = event.target;
    const originalText = btn.innerHTML;
    btn.innerHTML = '✓ Refreshed';
    btn.style.background = '#5a6b3d';
    
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
    }, 2000);
    
    console.log('✓ Dashboard refreshed');
}

function deleteRecord(recordId) {
    const record = window.cadetDatabase.getRecordById(recordId);
    
    if (!record) {
        alert('Record not found');
        return;
    }
    
    const name = `${record.retRank} ${record.firstName} ${record.familyName}`;
    const confirmMsg = `⚠️ DELETE RECORD\n\n` +
                      `Are you sure you want to delete this record?\n\n` +
                      `Name: ${name}\n` +
                      `ID: ${record.id}\n\n` +
                      `This action CANNOT be undone.`;
    
    if (confirm(confirmMsg)) {
        const result = window.cadetDatabase.deleteRecord(recordId);
        
        if (result.success) {
            alert('✓ Record deleted successfully');
            loadDashboard();
            console.log('✓ Record deleted:', recordId);
        } else {
            alert('Error deleting record: ' + result.message);
        }
    }
}

function deleteCurrentRecord() {
    if (currentRecordId) {
        closeDetailModal();
        deleteRecord(currentRecordId);
    }
}

function clearDatabase() {
    const totalRecords = window.cadetDatabase.getAllRecords().length;
    
    if (totalRecords === 0) {
        alert('No records to clear');
        return;
    }
    
    const confirmMsg = `⚠️ CLEAR ALL DATA\n\n` +
                      `This will permanently delete ALL ${totalRecords} cadet registration(s).\n\n` +
                      `This action CANNOT be undone!\n\n` +
                      `Are you absolutely sure?`;
    
    if (confirm(confirmMsg)) {
        if (confirm(`FINAL WARNING!\n\nDelete all ${totalRecords} records?`)) {
            const result = window.cadetDatabase.clearAllData();
            
            if (result.success) {
                alert('✓ All data has been cleared');
                loadDashboard();
                console.log('✓ Database cleared');
            }
        }
    }
}

// ============================================
// EXPORT FUNCTIONS
// ============================================

function exportJSON() {
    window.cadetDatabase.exportJSON();
    alert('✓ Data exported to JSON file');
    console.log('✓ Exported to JSON');
}

function exportCSV() {
    window.cadetDatabase.exportCSV();
    alert('✓ Data exported to CSV file');
    console.log('✓ Exported to CSV');
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Search on Enter key
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    // Close modal on background click
    document.getElementById('detailModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeDetailModal();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl+F - Focus search
        if (e.ctrlKey && e.key === 'f') {
            e.preventDefault();
            document.getElementById('searchInput').focus();
        }
        
        // Ctrl+R - Refresh
        if (e.ctrlKey && e.key === 'r') {
            e.preventDefault();
            refreshData();
        }
        
        // ESC - Close modal
        if (e.key === 'Escape') {
            closeDetailModal();
        }
    });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatTimestamp(timestamp) {
    if (!timestamp) return 'N/A';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ============================================
// PAGE LOAD ANIMATION
// ============================================

window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(function() {
        document.body.style.opacity = '1';
    }, 100);
});
