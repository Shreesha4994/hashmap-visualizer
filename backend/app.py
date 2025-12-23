from flask import Flask, request, jsonify, send_from_directory
from flask_socketio import SocketIO, emit
from flask_cors import CORS
from hashmap import HashMap
import os

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Initialize the HashMap
hashmap = HashMap(initial_capacity=16)

def broadcast_update():
    """Broadcast hashmap state to all connected clients"""
    socketio.emit('hashmap_update', {
        'buckets': hashmap.get_bucket_structure(),
        'stats': hashmap.get_stats(),
        'entries': hashmap.get_all_entries()
    })

@app.route('/')
def index():
    """Serve the main HTML page"""
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/api/set', methods=['POST'])
def set_value():
    """Set a key-value pair"""
    data = request.json
    key = data.get('key')
    value = data.get('value')
    
    if key is None or value is None:
        return jsonify({'success': False, 'message': 'Key and value are required'}), 400
    
    result = hashmap.set(key, value)
    broadcast_update()
    return jsonify(result)

@app.route('/api/get/<key>', methods=['GET'])
def get_value(key):
    """Get value by key"""
    result = hashmap.get(key)
    return jsonify(result)

@app.route('/api/delete/<key>', methods=['DELETE'])
def delete_value(key):
    """Delete a key-value pair"""
    result = hashmap.delete(key)
    broadcast_update()
    return jsonify(result)

@app.route('/api/all', methods=['GET'])
def get_all():
    """Get all entries"""
    entries = hashmap.get_all_entries()
    return jsonify({'entries': entries})

@app.route('/api/clear', methods=['DELETE'])
def clear_all():
    """Clear all entries"""
    result = hashmap.clear()
    broadcast_update()
    return jsonify(result)

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get hashmap statistics"""
    stats = hashmap.get_stats()
    return jsonify(stats)

@app.route('/api/buckets', methods=['GET'])
def get_buckets():
    """Get bucket structure"""
    buckets = hashmap.get_bucket_structure()
    return jsonify({'buckets': buckets})

@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    print('Client connected')
    # Send initial state to newly connected client
    emit('hashmap_update', {
        'buckets': hashmap.get_bucket_structure(),
        'stats': hashmap.get_stats(),
        'entries': hashmap.get_all_entries()
    })

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    print('Client disconnected')

@socketio.on('request_update')
def handle_request_update():
    """Handle manual update request from client"""
    broadcast_update()

if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5000))
    socketio.run(app, debug=False, host='0.0.0.0', port=port)
