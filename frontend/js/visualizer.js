// Visualizer module for rendering hash bucket structure
const Visualizer = {
    bucketsGrid: null,
    
    init() {
        this.bucketsGrid = document.getElementById('bucketsGrid');
    },
    
    renderBuckets(buckets) {
        if (!this.bucketsGrid) return;
        
        this.bucketsGrid.innerHTML = '';
        
        buckets.forEach(bucket => {
            const bucketElement = this.createBucketElement(bucket);
            this.bucketsGrid.appendChild(bucketElement);
        });
    },
    
    createBucketElement(bucket) {
        const div = document.createElement('div');
        div.className = 'bucket';
        
        // Determine bucket class based on entry count
        if (bucket.count === 0) {
            div.classList.add('empty');
        } else if (bucket.count === 1) {
            div.classList.add('low');
        } else if (bucket.count <= 3) {
            div.classList.add('medium');
        } else {
            div.classList.add('high');
        }
        
        // Bucket index
        const indexDiv = document.createElement('div');
        indexDiv.className = 'bucket-index';
        indexDiv.textContent = `Bucket ${bucket.index}`;
        div.appendChild(indexDiv);
        
        // Bucket count
        const countDiv = document.createElement('div');
        countDiv.className = 'bucket-count';
        countDiv.textContent = bucket.count;
        div.appendChild(countDiv);
        
        // Bucket label
        const labelDiv = document.createElement('div');
        labelDiv.className = 'bucket-label';
        labelDiv.textContent = bucket.count === 1 ? 'Entry' : 'Entries';
        div.appendChild(labelDiv);
        
        // Show entries if bucket is not empty
        if (bucket.count > 0) {
            const entriesDiv = document.createElement('div');
            entriesDiv.className = 'bucket-entries';
            
            bucket.entries.forEach((entry, idx) => {
                const entryDiv = document.createElement('div');
                entryDiv.className = 'bucket-entry';
                entryDiv.innerHTML = `
                    <span class="bucket-entry-key">${this.truncate(entry.key, 10)}</span>: 
                    <span class="bucket-entry-value">${this.truncate(entry.value, 10)}</span>
                `;
                entriesDiv.appendChild(entryDiv);
                
                // Show chain indicator if there are multiple entries
                if (idx < bucket.entries.length - 1) {
                    const chainIndicator = document.createElement('div');
                    chainIndicator.style.cssText = 'text-align: center; color: #94a3b8; font-size: 1.2rem;';
                    chainIndicator.textContent = '↓';
                    entriesDiv.appendChild(chainIndicator);
                }
            });
            
            div.appendChild(entriesDiv);
        }
        
        // Add click event for bucket details
        div.addEventListener('click', () => {
            this.showBucketDetails(bucket);
        });
        
        return div;
    },
    
    showBucketDetails(bucket) {
        if (bucket.count === 0) {
            this.showMessage('This bucket is empty.', 'info');
            return;
        }
        
        const details = `
            <strong>Bucket ${bucket.index} Details:</strong><br>
            Entries: ${bucket.count}<br>
            ${bucket.entries.map((e, idx) => 
                `${idx + 1}. ${e.key} = ${e.value}`
            ).join('<br>')}
        `;
        
        this.showMessage(details, 'info');
    },
    
    showMessage(message, type = 'info') {
        const resultDiv = document.getElementById('operationResult');
        if (!resultDiv) return;
        
        resultDiv.innerHTML = message;
        resultDiv.className = `result-message ${type}`;
        
        setTimeout(() => {
            if (resultDiv.className.includes(type)) {
                resultDiv.className = 'result-message';
                resultDiv.innerHTML = '';
            }
        }, 5000);
    },
    
    updateStats(stats) {
        // Update load factor
        const loadFactorEl = document.getElementById('loadFactor');
        const loadFactorItem = loadFactorEl?.closest('.stat-item');
        if (loadFactorEl) {
            loadFactorEl.textContent = stats.load_factor.toFixed(4);
            
            // Add visual warnings based on load factor
            if (loadFactorItem) {
                loadFactorItem.classList.remove('warning', 'danger');
                if (stats.load_factor >= 0.75) {
                    loadFactorItem.classList.add('danger');
                } else if (stats.load_factor >= 0.70) {
                    loadFactorItem.classList.add('warning');
                }
            }
        }
        
        // Update load factor bar
        const loadFactorFill = document.getElementById('loadFactorFill');
        if (loadFactorFill) {
            const percentage = (stats.load_factor * 100);
            loadFactorFill.style.width = `${percentage}%`;
        }
        
        // Update load factor note with warning
        const loadFactorNote = document.getElementById('loadFactorNote');
        if (loadFactorNote) {
            if (stats.load_factor >= 0.75) {
                loadFactorNote.textContent = '⚠️ At threshold! Rehashing...';
                loadFactorNote.style.color = 'var(--danger-color)';
            } else if (stats.load_factor >= 0.70) {
                loadFactorNote.textContent = '⚠️ Approaching threshold (0.75)';
                loadFactorNote.style.color = 'var(--warning-color)';
            } else {
                loadFactorNote.textContent = 'Threshold: 0.75';
                loadFactorNote.style.color = 'var(--text-muted)';
            }
        }
        
        // Update total entries
        const totalEntriesEl = document.getElementById('totalEntries');
        if (totalEntriesEl) {
            totalEntriesEl.textContent = stats.size;
        }
        
        // Update capacity
        const capacityEl = document.getElementById('capacity');
        if (capacityEl) {
            capacityEl.textContent = stats.capacity;
        }
        
        // Update collisions
        const collisionsEl = document.getElementById('collisions');
        if (collisionsEl) {
            collisionsEl.textContent = stats.collision_count;
        }
        
        // Update operations
        const operationsEl = document.getElementById('operations');
        if (operationsEl) {
            operationsEl.textContent = stats.operation_count;
        }
        
        // Update rehash count
        const rehashCountEl = document.getElementById('rehashCount');
        if (rehashCountEl) {
            rehashCountEl.textContent = stats.rehash_count;
        }
        
        // Update empty buckets
        const emptyBucketsEl = document.getElementById('emptyBuckets');
        if (emptyBucketsEl) {
            emptyBucketsEl.textContent = stats.empty_buckets;
        }
        
        // Update max chain length
        const maxChainEl = document.getElementById('maxChain');
        if (maxChainEl) {
            maxChainEl.textContent = stats.max_chain_length;
        }
        
        // Update entries until rehash
        const untilRehashEl = document.getElementById('untilRehash');
        const untilRehashItem = untilRehashEl?.closest('.stat-item');
        if (untilRehashEl && stats.entries_until_rehash !== undefined) {
            untilRehashEl.textContent = stats.entries_until_rehash;
            
            // Add visual warning when close to rehashing
            if (untilRehashItem) {
                untilRehashItem.classList.remove('warning', 'danger');
                if (stats.entries_until_rehash === 0) {
                    untilRehashItem.classList.add('danger');
                } else if (stats.entries_until_rehash <= 2) {
                    untilRehashItem.classList.add('warning');
                }
            }
        }
        
        // Update next rehash trigger
        const nextRehashEl = document.getElementById('nextRehash');
        const nextRehashNote = nextRehashEl?.nextElementSibling;
        if (nextRehashEl && stats.rehash_trigger_count !== undefined) {
            nextRehashEl.textContent = stats.rehash_trigger_count;
            
            if (nextRehashNote && stats.next_capacity !== undefined) {
                nextRehashNote.textContent = `entries (→ ${stats.next_capacity} buckets)`;
            }
        }
    },
    
    updateDataTable(entries) {
        const tbody = document.getElementById('dataTableBody');
        if (!tbody) return;
        
        if (entries.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4" class="no-data">No data yet. Add some key-value pairs to get started!</td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = '';
        
        entries.forEach(entry => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${this.escapeHtml(entry.key)}</td>
                <td>${this.escapeHtml(entry.value)}</td>
                <td>${entry.bucket_index}</td>
                <td>
                    <button class="delete-row-btn" data-key="${this.escapeHtml(entry.key)}">
                        Delete
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
        // Add event listeners to delete buttons
        tbody.querySelectorAll('.delete-row-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const key = e.target.dataset.key;
                if (window.API) {
                    window.API.deleteValue(key);
                }
            });
        });
    },
    
    showRehashIndicator() {
        const indicator = document.getElementById('rehashIndicator');
        if (indicator) {
            indicator.style.display = 'block';
            
            setTimeout(() => {
                indicator.style.display = 'none';
            }, 2000);
        }
    },
    
    truncate(str, maxLength) {
        str = String(str);
        return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
    },
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        Visualizer.init();
    });
} else {
    Visualizer.init();
}
