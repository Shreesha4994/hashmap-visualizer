# HashMap Visualizer - In-Memory Key-Value Store

A real-time web-based visualization of an in-memory key-value data store with custom hash map implementation, collision handling, and dynamic rehashing.

## Features

- **Custom HashMap Implementation**
  - Hash function using prime number multiplication
  - Separate chaining for collision resolution
  - Automatic rehashing when load factor exceeds 0.75
  - Initial capacity of 16 buckets

- **Real-Time Visualization**
  - Live bucket structure display
  - Color-coded buckets based on entry count
  - Interactive bucket details
  - Chain visualization for collisions

- **CRUD Operations**
  - SET: Add or update key-value pairs
  - GET: Retrieve values by key
  - DELETE: Remove key-value pairs
  - CLEAR: Remove all entries

- **Statistics Dashboard**
  - Load factor monitoring with visual indicator
  - Total entries and capacity
  - Collision count tracking
  - Operation count
  - Rehash count
  - Empty bucket count
  - Maximum chain length

- **Real-Time Updates**
  - WebSocket-based live synchronization
  - Instant updates across all connected clients
  - Rehashing notifications

## Tech Stack

- **Backend**: Python 3 with Flask
- **WebSocket**: Flask-SocketIO
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Data Structure**: Custom HashMap with linked list chaining

## Project Structure

```
Vizualisedb/
├── backend/
│   ├── app.py              # Flask server + Socket.IO
│   ├── hashmap.py          # Custom HashMap implementation
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── index.html          # Main dashboard
│   ├── css/
│   │   └── style.css      # Styling
│   └── js/
│       ├── main.js        # API and WebSocket logic
│       └── visualizer.js  # Visualization rendering
└── README.md
```

## Installation

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Setup

1. **Clone or navigate to the project directory**:
   ```bash
   cd Vizualisedb
   ```

2. **Install Python dependencies**:
   ```bash
   pip install -r backend/requirements.txt
   ```

## Running the Application

1. **Start the Flask server**:
   ```bash
   python backend/app.py
   ```

   The server will start on `http://localhost:5000`

2. **Open the web dashboard**:
   - Open your browser and navigate to: `http://localhost:5000`
   - The dashboard will automatically connect via WebSocket

## Usage

### Adding Data
1. Enter a key in the "Enter key" field
2. Enter a value in the "Enter value" field
3. Click **SET** button
4. Watch the bucket visualization update in real-time

### Retrieving Data
1. Enter the key you want to retrieve
2. Click **GET** button
3. The value and bucket location will be displayed

### Deleting Data
- **Single Entry**: Enter the key and click **DELETE**
- **From Table**: Click the delete button next to any entry
- **All Data**: Click **CLEAR ALL** (requires confirmation)

### Viewing Details
- Click on any bucket to see detailed information about its entries
- View collision chains with visual indicators
- Monitor statistics in real-time

## HashMap Implementation Details

### Hash Function
- Uses prime number (31) multiplication for better distribution
- Modulo operation to fit within current capacity
- Reduces collisions through balanced distribution

### Collision Handling
- **Separate Chaining**: Each bucket contains a linked list
- New collisions are added to the end of the chain
- Efficient for handling high load factors

### Rehashing
- Triggered when load factor ≥ 0.75
- New capacity = (old capacity × 2) + 1
- All entries are redistributed to new buckets
- Visual notification when rehashing occurs

### Load Factor Formula
```
Load Factor = Total Entries / Total Capacity
```

## API Endpoints

### REST API

- `POST /api/set` - Set a key-value pair
  ```json
  {
    "key": "example",
    "value": "data"
  }
  ```

- `GET /api/get/<key>` - Get value by key

- `DELETE /api/delete/<key>` - Delete a key-value pair

- `GET /api/all` - Get all entries

- `DELETE /api/clear` - Clear all data

- `GET /api/stats` - Get statistics

- `GET /api/buckets` - Get bucket structure

### WebSocket Events

- `connect` - Client connects to server
- `disconnect` - Client disconnects
- `hashmap_update` - Broadcast on any data change
  ```json
  {
    "buckets": [...],
    "stats": {...},
    "entries": [...]
  }
  ```

## Color Coding

- **Gray**: Empty bucket (0 entries)
- **Green**: Low load (1 entry)
- **Yellow**: Medium load (2-3 entries)
- **Red**: High load (4+ entries)

## Performance Metrics

The dashboard displays:
- **Load Factor**: Current ratio of entries to capacity
- **Total Entries**: Number of key-value pairs stored
- **Capacity**: Current number of buckets
- **Collisions**: Total number of collisions occurred
- **Operations**: Total CRUD operations performed
- **Rehash Count**: Number of times rehashing occurred
- **Empty Buckets**: Number of unused buckets
- **Max Chain**: Longest collision chain length

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Any modern browser with WebSocket support

## Development

### Modifying the Hash Function
Edit `backend/hashmap.py` in the `_hash()` method:
```python
def _hash(self, key):
    hash_value = 0
    prime = 31  # Modify this prime number
    for char in str(key):
        hash_value = (hash_value * prime + ord(char)) % self.capacity
    return hash_value
```

### Adjusting Load Factor Threshold
Modify in `backend/hashmap.py`:
```python
self.load_factor_threshold = 0.75  # Change threshold here
```

### Customizing Initial Capacity
Change in `backend/app.py`:
```python
hashmap = HashMap(initial_capacity=16)  # Modify initial capacity
```

## Troubleshooting

**Connection Issues**:
- Ensure the Flask server is running
- Check if port 5000 is available
- Verify firewall settings

**WebSocket Not Connecting**:
- Check browser console for errors
- Ensure Socket.IO client library is loading
- Verify CORS settings in `app.py`

**Data Not Updating**:
- Check browser console for errors
- Verify WebSocket connection status (bottom-right corner)
- Refresh the page to reconnect

## License

This project is open source and available for educational purposes.

## Author

Built as a demonstration of hash map data structures with real-time visualization capabilities.
