// ============================================
// 11RCDG CADET REGISTRATION SYSTEM
// Real Database Implementation using localStorage
// ============================================

class CadetDatabase {
    constructor() {
        this.storageKey = 'smcti_11rcdg_cadet_registrations';
        this.initialize();
    }

    // Initialize database
    initialize() {
        if (!localStorage.getItem(this.storageKey)) {
            localStorage.setItem(this.storageKey, JSON.stringify([]));
            console.log('✓ Database initialized');
        } else {
            console.log('✓ Database connected');
            console.log(`📊 Current records: ${this.getAllRecords().length}`);
        }
    }

    // Generate unique ID
    generateId() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 9).toUpperCase();
        return `CADET-${timestamp}-${random}`;
    }

    // Get all records
    getAllRecords() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return JSON.parse(data) || [];
        } catch (error) {
            console.error('Error reading database:', error);
            return [];
        }
    }

    // Add new record
    addRecord(formData) {
        try {
            const records = this.getAllRecords();
            
            const newRecord = {
                id: this.generateId(),
                timestamp: new Date().toISOString(),
                dateSubmitted: new Date().toLocaleString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                }),
                ...formData
            };

            records.push(newRecord);
            localStorage.setItem(this.storageKey, JSON.stringify(records));

            console.log('✓ Record saved successfully');
            console.log('Registration ID:', newRecord.id);
            
            return {
                success: true,
                id: newRecord.id,
                record: newRecord
            };
        } catch (error) {
            console.error('Error saving record:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Get record by ID
    getRecordById(id) {
        const records = this.getAllRecords();
        return records.find(record => record.id === id);
    }

    // Search records
    searchRecords(searchTerm) {
        const records = this.getAllRecords();
        const term = searchTerm.toLowerCase();
        
        return records.filter(record => {
            return (
                record.familyName?.toLowerCase().includes(term) ||
                record.firstName?.toLowerCase().includes(term) ||
                record.retRank?.toLowerCase().includes(term) ||
                record.afpsnBrSvc?.toLowerCase().includes(term) ||
                record.id?.toLowerCase().includes(term)
            );
        });
    }

    // Delete record
    deleteRecord(id) {
        try {
            let records = this.getAllRecords();
            const initialLength = records.length;
            records = records.filter(record => record.id !== id);
            
            if (records.length === initialLength) {
                return { success: false, message: 'Record not found' };
            }
            
            localStorage.setItem(this.storageKey, JSON.stringify(records));
            return { success: true, message: 'Record deleted successfully' };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }

    // Get statistics
    getStatistics() {
        const records = this.getAllRecords();
        const today = new Date().toDateString();
        
        const todayRecords = records.filter(record => {
            const recordDate = new Date(record.timestamp).toDateString();
            return recordDate === today;
        });

        return {
            total: records.length,
            today: todayRecords.length,
            lastRegistration: records.length > 0 ? records[records.length - 1] : null
        };
    }

    // Export to JSON
    exportJSON() {
        const records = this.getAllRecords();
        const dataStr = JSON.stringify(records, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `11rcdg_cadet_registrations_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }

    // Export to CSV
    exportCSV() {
        const records = this.getAllRecords();
        if (records.length === 0) {
            alert('No records to export');
            return;
        }

        const headers = Object.keys(records[0]);
        const csvContent = [
            headers.join(','),
            ...records.map(record => 
                headers.map(header => {
                    const value = record[header] || '';
                    return `"${String(value).replace(/"/g, '""')}"`;
                }).join(',')
            )
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `11rcdg_cadet_registrations_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    }

    // Clear all data (use with caution)
    clearAllData() {
        if (confirm('⚠️ WARNING: This will permanently delete ALL records. Are you sure?')) {
            if (confirm('This action CANNOT be undone. Continue?')) {
                localStorage.removeItem(this.storageKey);
                this.initialize();
                return { success: true, message: 'All data cleared' };
            }
        }
        return { success: false, message: 'Operation cancelled' };
    }
}

// Initialize database
const cadetDB = new CadetDatabase();

// Make database available globally for admin panel
window.cadetDatabase = cadetDB;

// ============================================
// FORM HANDLING
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const successModal = document.getElementById('successModal');

    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Collect form data
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }

        // Save to database
        const result = cadetDB.addRecord(data);

        if (result.success) {
            // Show success modal
            document.getElementById('registrationId').textContent = result.id;
            successModal.classList.add('active');
            
            // Reset form
            form.reset();
            
            // Log to console
            console.log('═══════════════════════════════════════');
            console.log('✓ REGISTRATION SUCCESSFUL');
            console.log('═══════════════════════════════════════');
            console.log('Registration ID:', result.id);
            console.log('Cadet Name:', `${data.retRank} ${data.firstName} ${data.familyName}`);
            console.log('Total Records:', cadetDB.getAllRecords().length);
            console.log('═══════════════════════════════════════');
        } else {
            alert('Error saving registration: ' + result.error);
            console.error('Registration failed:', result.error);
        }
    });

    // Add visual feedback to form inputs
    const inputs = document.querySelectorAll('.input-field');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.style.background = 'rgba(200, 170, 110, 0.05)';
        });
        
        input.addEventListener('blur', function() {
            this.style.background = 'transparent';
        });
    });

    // Console branding
    console.log('%c═══════════════════════════════════════════════════════════', 'color: #c8aa6e');
    console.log('%c   11RCDG CADET REGISTRATION SYSTEM', 'color: #c8aa6e; font-size: 18px; font-weight: bold');
    console.log('%c   Saint Mary\'s College of Tagum, Inc.', 'color: #7a8954; font-size: 14px');
    console.log('%c═══════════════════════════════════════════════════════════', 'color: #c8aa6e');
    console.log('%c   ✓ Real Database System Active', 'color: #5a6b3d; font-weight: bold');
    console.log('%c   📊 Current Registrations: ' + cadetDB.getAllRecords().length, 'color: #8b984e');
    console.log('%c   🔑 Press Ctrl+Shift+A to access Admin Portal', 'color: #c4b896');
    console.log('%c═══════════════════════════════════════════════════════════', 'color: #c8aa6e');
});

// ============================================
// MODAL FUNCTIONS
// ============================================

function closeSuccessModal() {
    const modal = document.getElementById('successModal');
    modal.classList.remove('active');
}

// Close modal on background click
document.getElementById('successModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeSuccessModal();
    }
});

// ============================================
// KEYBOARD SHORTCUTS
// ============================================

document.addEventListener('keydown', function(e) {
    // Ctrl+Shift+A - Open Admin Portal
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        window.location.href = 'admin.html';
    }
    
    // ESC - Close modal
    if (e.key === 'Escape') {
        closeSuccessModal();
    }
});

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Format date for display
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Format timestamp
function formatTimestamp(timestamp) {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ============================================
// EXPORT FUNCTIONS (for console usage)
// ============================================

// Export functions accessible via console
window.exportToJSON = function() {
    cadetDB.exportJSON();
    console.log('✓ Data exported to JSON');
};

window.exportToCSV = function() {
    cadetDB.exportCSV();
    console.log('✓ Data exported to CSV');
};

window.showDatabaseStats = function() {
    const stats = cadetDB.getStatistics();
    console.log('%c═══════════════════════════════════', 'color: #c8aa6e');
    console.log('%c   DATABASE STATISTICS', 'color: #c8aa6e; font-weight: bold');
    console.log('%c═══════════════════════════════════', 'color: #c8aa6e');
    console.log('Total Registrations:', stats.total);
    console.log('Registered Today:', stats.today);
    if (stats.lastRegistration) {
        console.log('Last Registration:', stats.lastRegistration.id);
        console.log('Name:', `${stats.lastRegistration.retRank} ${stats.lastRegistration.firstName} ${stats.lastRegistration.familyName}`);
    }
    console.log('%c═══════════════════════════════════', 'color: #c8aa6e');
};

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
