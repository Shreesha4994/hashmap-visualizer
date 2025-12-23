class HashNode:
    """Node for storing key-value pairs in a linked list (for collision handling)"""
    def __init__(self, key, value):
        self.key = key
        self.value = value
        self.next = None

class HashMap:
    """Custom HashMap implementation with load-factor monitoring, collision handling, and rehashing"""
    
    def __init__(self, initial_capacity=16):
        self.capacity = initial_capacity
        self.size = 0
        self.buckets = [None] * self.capacity
        self.load_factor_threshold = 0.75
        self.collision_count = 0
        self.operation_count = 0
        self.rehash_count = 0
        
    def _hash(self, key):
        """Custom hash function using prime number multiplication for better distribution"""
        hash_value = 0
        prime = 31
        for char in str(key):
            hash_value = (hash_value * prime + ord(char)) % self.capacity
        return hash_value
    
    def get_load_factor(self):
        """Calculate current load factor"""
        return self.size / self.capacity if self.capacity > 0 else 0
    
    def _should_rehash(self):
        """Check if rehashing is needed"""
        return self.get_load_factor() >= self.load_factor_threshold
    
    def _rehash(self):
        """Rehash the hashmap by doubling capacity and redistributing entries"""
        old_buckets = self.buckets
        old_capacity = self.capacity
        
        # Double capacity and add 1 (helps maintain prime-like properties)
        self.capacity = self.capacity * 2 + 1
        self.buckets = [None] * self.capacity
        self.size = 0
        self.collision_count = 0
        self.rehash_count += 1
        
        # Redistribute all entries
        for bucket in old_buckets:
            current = bucket
            while current:
                self._insert_node(current.key, current.value, count_operation=False)
                current = current.next
        
        return {
            'old_capacity': old_capacity,
            'new_capacity': self.capacity,
            'rehash_number': self.rehash_count
        }
    
    def _insert_node(self, key, value, count_operation=True):
        """Internal method to insert a node"""
        index = self._hash(key)
        
        # Check if bucket is empty
        if self.buckets[index] is None:
            self.buckets[index] = HashNode(key, value)
            self.size += 1
        else:
            # Collision detected - traverse the chain
            current = self.buckets[index]
            collision_occurred = True
            
            # Check if key already exists (update case)
            while current:
                if current.key == key:
                    current.value = value
                    collision_occurred = False
                    return False  # Updated existing key
                if current.next is None:
                    break
                current = current.next
            
            # Add new node to end of chain
            current.next = HashNode(key, value)
            self.size += 1
            
            if collision_occurred and count_operation:
                self.collision_count += 1
        
        return True  # New key inserted
    
    def set(self, key, value):
        """Set a key-value pair"""
        self.operation_count += 1
        
        # Insert the node
        is_new = self._insert_node(key, value)
        
        # Check if rehashing is needed
        rehash_info = None
        if self._should_rehash():
            rehash_info = self._rehash()
        
        return {
            'success': True,
            'key': key,
            'value': value,
            'hash_index': self._hash(key),
            'is_new': is_new,
            'rehash_info': rehash_info
        }
    
    def get(self, key):
        """Get value by key"""
        self.operation_count += 1
        index = self._hash(key)
        
        current = self.buckets[index]
        while current:
            if current.key == key:
                return {
                    'success': True,
                    'key': key,
                    'value': current.value,
                    'hash_index': index
                }
            current = current.next
        
        return {
            'success': False,
            'key': key,
            'message': 'Key not found'
        }
    
    def delete(self, key):
        """Delete a key-value pair"""
        self.operation_count += 1
        index = self._hash(key)
        
        current = self.buckets[index]
        prev = None
        
        while current:
            if current.key == key:
                if prev is None:
                    # Deleting head node
                    self.buckets[index] = current.next
                else:
                    prev.next = current.next
                
                self.size -= 1
                return {
                    'success': True,
                    'key': key,
                    'hash_index': index
                }
            prev = current
            current = current.next
        
        return {
            'success': False,
            'key': key,
            'message': 'Key not found'
        }
    
    def clear(self):
        """Clear all entries"""
        self.buckets = [None] * self.capacity
        self.size = 0
        self.collision_count = 0
        return {'success': True}
    
    def get_all_entries(self):
        """Get all key-value pairs"""
        entries = []
        for index, bucket in enumerate(self.buckets):
            current = bucket
            while current:
                entries.append({
                    'key': current.key,
                    'value': current.value,
                    'bucket_index': index
                })
                current = current.next
        return entries
    
    def get_bucket_structure(self):
        """Get detailed structure of all buckets for visualization"""
        bucket_data = []
        for index, bucket in enumerate(self.buckets):
            entries = []
            current = bucket
            while current:
                entries.append({
                    'key': current.key,
                    'value': current.value
                })
                current = current.next
            
            bucket_data.append({
                'index': index,
                'count': len(entries),
                'entries': entries
            })
        return bucket_data
    
    def get_stats(self):
        """Get statistics about the hashmap"""
        # Calculate bucket distribution
        bucket_lengths = []
        max_chain_length = 0
        empty_buckets = 0
        
        for bucket in self.buckets:
            length = 0
            current = bucket
            while current:
                length += 1
                current = current.next
            bucket_lengths.append(length)
            max_chain_length = max(max_chain_length, length)
            if length == 0:
                empty_buckets += 1
        
        # Calculate rehash threshold information
        rehash_trigger_count = int(self.capacity * self.load_factor_threshold)
        entries_until_rehash = max(0, rehash_trigger_count - self.size)
        next_capacity = self.capacity * 2 + 1
        next_rehash_trigger = int(next_capacity * self.load_factor_threshold)
        
        return {
            'capacity': self.capacity,
            'size': self.size,
            'load_factor': round(self.get_load_factor(), 4),
            'load_factor_threshold': self.load_factor_threshold,
            'collision_count': self.collision_count,
            'operation_count': self.operation_count,
            'rehash_count': self.rehash_count,
            'empty_buckets': empty_buckets,
            'max_chain_length': max_chain_length,
            'bucket_distribution': bucket_lengths,
            'rehash_trigger_count': rehash_trigger_count,
            'entries_until_rehash': entries_until_rehash,
            'next_capacity': next_capacity,
            'next_rehash_trigger': next_rehash_trigger
        }
