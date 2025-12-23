// Main application logic with API calls and WebSocket handling
const API = {
    baseURL: 'http://localhost:5000',
    socket: null,
    
    init() {
        this.setupSocketIO();
        this.setupEventListeners();
        this.updateConnectionStatus('connecting');
    },
    
    setupSocketIO() {
        // Initialize Socket.IO connection
        this.socket = io(this.baseURL);
        
        // Connection event handlers
        this.socket.on('connect', () => {
            console.log('Connected to server');
            this.updateConnectionStatus('connected');
        });
        
        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
            this.updateConnectionStatus('disconnected');
        });
        
        this.socket.on('connect_error', (error) => {
            console.error('Connection error:', error);
            this.updateConnectionStatus('disconnected');
        });
        
        // Listen for hashmap updates
        this.socket.on('hashmap_update', (data) => {
            console.log('Received hashmap update:', data);
            this.handleHashMapUpdate(data);
        });
    },
    
    setupEventListeners() {
        // SET button
        const setBtn = document.getElementById('setBtn');
        if (setBtn) {
            setBtn.addEventListener('click', () => this.handleSet());
        }
        
        // GET button
        const getBtn = document.getElementById('getBtn');
        if (getBtn) {
            getBtn.addEventListener('click', () => this.handleGet());
        }
        
        // DELETE button
        const deleteBtn = document.getElementById('deleteBtn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => this.handleDelete());
        }
        
        // CLEAR ALL button
        const clearBtn = document.getElementById('clearBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.handleClear());
        }
        
        // Enter key support for inputs
        const keyInput = document.getElementById('keyInput');
        const valueInput = document.getElementById('valueInput');
        
        if (keyInput) {
            keyInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    valueInput?.focus();
                }
            });
        }
        
        if (valueInput) {
            valueInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSet();
                }
            });
        }
    },
    
    async handleSet() {
        const keyInput = document.getElementById('keyInput');
        const valueInput = document.getElementById('valueInput');
        
        const key = keyInput?.value.trim();
        const value = valueInput?.value.trim();
        
        if (!key || !value) {
            Visualizer.showMessage('Please enter both key and value', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${this.baseURL}/api/set`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ key, value })
            });
            
            const data = await response.json();
            
            if (data.success) {
                let message = `✓ SET: ${key} = ${value}`;
                
                if (data.rehash_info) {
                    message += `<br>⚡ Rehashed! Capacity: ${data.rehash_info.old_capacity} → ${data.rehash_info.new_capacity}`;
                    Visualizer.showRehashIndicator();
                }
                
                Visualizer.showMessage(message, 'success');
                
                // Clear inputs
                if (keyInput) keyInput.value = '';
                if (valueInput) valueInput.value = '';
                keyInput?.focus();
            } else {
                Visualizer.showMessage(`Error: ${data.message}`, 'error');
            }
        } catch (error) {
            console.error('Error setting value:', error);
            Visualizer.showMessage('Failed to set value. Is the server running?', 'error');
        }
    },
    
    async handleGet() {
        const keyInput = document.getElementById('keyInput');
        const key = keyInput?.value.trim();
        
        if (!key) {
            Visualizer.showMessage('Please enter a key to get', 'error');
            return;
        }
        
        try {
            const response = await fetch(`${this.baseURL}/api/get/${encodeURIComponent(key)}`);
            const data = await response.json();
            
            if (data.success) {
                Visualizer.showMessage(
                    `✓ GET: ${key} = ${data.value} (Bucket ${data.hash_index})`,
                    'success'
                );
            } else {
                Visualizer.showMessage(`Key "${key}" not found`, 'error');
            }
        } catch (error) {
            console.error('Error getting value:', error);
            Visualizer.showMessage('Failed to get value. Is the server running?', 'error');
        }
    },
    
    async handleDelete() {
        const keyInput = document.getElementById('keyInput');
        const key = keyInput?.value.trim();
        
        if (!key) {
            Visualizer.showMessage('Please enter a key to delete', 'error');
            return;
        }
        
        await this.deleteValue(key);
    },
    
    async deleteValue(key) {
        try {
            const response = await fetch(`${this.baseURL}/api/delete/${encodeURIComponent(key)}`, {
                method: 'DELETE'
            });
            
            const data = await response.json();
            
            if (data.success) {
                Visualizer.showMessage(
                    `✓ DELETED: ${key} (from Bucket ${data.hash_index})`,
                    'success'
                );
                
                // Clear input if it matches the deleted key
                const keyInput = document.getElementById('keyInput');
                if (keyInput && keyInput.value.trim() === key) {
                    keyInput.value = '';
                }
            } else {
                Visualizer.showMessage(`Key "${key}" not found`, 'error');
            }
        } catch (error) {
            console.error('Error deleting value:', error);
            Visualizer.showMessage('Failed to delete value. Is the server running?', 'error');
        }
    },
    
    async handleClear() {
        if (!confirm('Are you sure you want to clear all data?')) {
            return;
        }
        
        try {
            const response = await fetch(`${this.baseURL}/api/clear`, {
                method: 'DELETE'
            });
            
            const data = await response.json();
            
            if (data.success) {
                Visualizer.showMessage('✓ All data cleared', 'success');
                
                // Clear inputs
                const keyInput = document.getElementById('keyInput');
                const valueInput = document.getElementById('valueInput');
                if (keyInput) keyInput.value = '';
                if (valueInput) valueInput.value = '';
            } else {
                Visualizer.showMessage('Failed to clear data', 'error');
            }
        } catch (error) {
            console.error('Error clearing data:', error);
            Visualizer.showMessage('Failed to clear data. Is the server running?', 'error');
        }
    },
    
    handleHashMapUpdate(data) {
        // Update visualization
        if (data.buckets) {
            Visualizer.renderBuckets(data.buckets);
        }
        
        // Update statistics
        if (data.stats) {
            Visualizer.updateStats(data.stats);
        }
        
        // Update data table
        if (data.entries) {
            Visualizer.updateDataTable(data.entries);
        }
    },
    
    updateConnectionStatus(status) {
        const statusDot = document.querySelector('.status-dot');
        const statusText = document.querySelector('.status-text');
        
        if (statusDot) {
            statusDot.className = 'status-dot';
            if (status === 'connected') {
                statusDot.classList.add('connected');
            } else if (status === 'disconnected') {
                statusDot.classList.add('disconnected');
            }
        }
        
        if (statusText) {
            const statusMessages = {
                'connecting': 'Connecting...',
                'connected': 'Connected',
                'disconnected': 'Disconnected'
            };
            statusText.textContent = statusMessages[status] || status;
        }
    }
};

// Expose API globally for use by visualizer
window.API = API;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        API.init();
    });
} else {
    API.init();
}
