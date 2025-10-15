# ExpressJS + TypeScript CRUD Backend

A professional backend service built with ExpressJS and TypeScript, implementing full CRUD operations with SQLite database using TypeORM.

## Features

- **Full CRUD Operations** - Create, Read, Update, Delete resources
- **TypeScript** - Type-safe codebase with modern ES modules
- **TypeORM** - Powerful ORM with SQLite database
- **Input Validation** - Request validation using class-validator
- **Error Handling** - Centralized error handling middleware
- **Query Filtering** - Advanced filtering and pagination
- **Clean Architecture** - Separation of concerns (Controllers, Services, Repositories)
- **ESLint & Prettier** - Code quality and formatting

## Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**

## Installation

1. **Clone the repository** (or navigate to the project directory)

2. **Install dependencies**
   ```bash
   npm install
   ```

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```
This will start the server with hot-reload using `tsx watch`.

### Production Mode
```bash
npm run build

The server will start on **http://localhost:3000**
If 3000 port is alread used in other process, this project will use 3001 port

Base URL: `http://localhost:3000/api/items`

### 1. Create a Resource
**POST** `/api/items`

**Request Body:**
```json
{
  "name": "Laptop",
  "description": "High-performance laptop for development",
  "price": 1299.99,
  "quantity": 10,
  "isActive": true
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "name": "Laptop",
    "description": "High-performance laptop for development",
    "price": 1299.99,
    "quantity": 10,
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "Item created successfully"
}
```

---

### 2. List Resources (with filters)
**GET** `/api/items`

**Query Parameters:**
- `name` (string, optional) - Filter by name (partial match)
- `isActive` (boolean, optional) - Filter by active status
- `limit` (number, optional) - Number of items per page (default: 10)
- `offset` (number, optional) - Number of items to skip (default: 0)

**Example Requests:**
```bash
# Get all items
GET /api/items

# Filter by name
GET /api/items?name=laptop

# Filter by active status
GET /api/items?isActive=true

# Pagination
GET /api/items?limit=5&offset=10

# Combined filters
GET /api/items?name=laptop&isActive=true&limit=20&offset=0
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-1",
      "name": "Laptop",
      "description": "High-performance laptop",
      "price": 1299.99,
      "quantity": 10,
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "meta": {
    "total": 1,
    "limit": 10,
    "offset": 0
  }
}
```

---

### 3. Get Resource Details
**GET** `/api/items/:id`

**Example:**
```bash
GET /api/items/123e4567-e89b-12d3-a456-426614174000
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Laptop",
    "description": "High-performance laptop",
    "price": 1299.99,
    "quantity": 10,
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Item not found"
}
```

---

### 4. Update Resource
**PUT** `/api/items/:id`

**Request Body:**
```json
{
  "name": "Gaming Laptop",
  "price": 1499.99,
  "quantity": 5
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "name": "Gaming Laptop",
    "description": "High-performance laptop",
    "price": 1499.99,
    "quantity": 5,
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:45:00.000Z"
  },
  "message": "Item updated successfully"
}
```

---

### 5. Delete Resource
**DELETE** `/api/items/:id`

**Example:**
```bash
DELETE /api/items/123e4567-e89b-12d3-a456-426614174000
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Item deleted successfully"
}
```

---

## Database

- **Database:** SQLite
- **ORM:** TypeORM
- **Database File:** `database.sqlite` (auto-generated)

The database is automatically created and synchronized when the server starts. No manual setup required!

### Database Schema

**Items Table:**
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| name | VARCHAR(255) | Item name |
| description | TEXT | Item description |
| price | DECIMAL(10,2) | Item price |
| quantity | INTEGER | Available quantity |
| isActive | BOOLEAN | Active status |
| createdAt | TIMESTAMP | Creation timestamp |
| updatedAt | TIMESTAMP | Last update timestamp |

---

## Testing with cURL

### Create an item
```bash
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{
    "name": "MacBook Pro",
    "description": "Apple MacBook Pro 16-inch",
    "price": 2499.99,
    "quantity": 5,
    "isActive": true
  }'
```

### Get all items
```bash
curl http://localhost:3000/api/items
```

### Get item by ID
```bash
curl http://localhost:3000/api/items/{id}
```

### Update an item
```bash
curl -X PUT http://localhost:3000/api/items/{id} \
  -H "Content-Type: application/json" \
  -d '{
    "price": 2299.99,
    "quantity": 3
  }'
```

### Delete an item
```bash
curl -X DELETE http://localhost:3000/api/items/{id}
```

---

## Technologies Used

- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **TypeORM** - Object-Relational Mapping
- **SQLite** - Lightweight database
- **class-validator** - Validation decorators
- **class-transformer** - Object transformation
- **ESLint** - Code linting
- **Prettier** - Code formatting

---

## Available Scripts

```bash
# Development
npm run dev          # Start development server with hot-reload

# Production
npm run build        # Build TypeScript to JavaScript
npm start            # Run production build

# Code Quality
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
```

---

## Configuration

