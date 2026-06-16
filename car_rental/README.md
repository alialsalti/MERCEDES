# DPMBD - Mercedes-Benz Platform

A full-stack web application for a Mercedes-Benz dealer platform with features for car showcases, test drive bookings, and user authentication.

## Tech Stack

- **Frontend**: React 19 + Vite with React Router
- **Backend**: Express.js 5 with Node.js
- **Database**: MySQL with Sequelize ORM
- **Authentication**: JWT + bcrypt

## Prerequisites

Before running the application, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** (comes with Node.js)
- **MySQL Server** (v8.0 or higher)

## Project Structure

```
DPMBD/
├── client/              # React frontend (Vite)
│   ├── src/
│   ├── package.json
│   └── vite.config.js
└── server/              # Express backend
    ├── src/
    ├── package.json
    └── index.js
```

## Setup Instructions

### 1. Database Setup

Before starting the application, you need to set up the MySQL database:

```bash
# Open MySQL shell
mysql -u root -p

# Create the database
CREATE DATABASE mercedes_platform;

# Verify it was created
SHOW DATABASES;

# Exit MySQL
EXIT;
```

**Note**: The default connection uses:

- Host: `127.0.0.1`
- Port: `3306`
- Username: `root`
- Password: `1234`
- Database: `mercedes_platform`

If your MySQL credentials differ, update them in `server/src/config/db.js`.

### 2. Server Setup

Navigate to the server directory and install dependencies:

```bash
cd server
npm install
```

Start the development server:

```bash
npm run dev
```

The server will run on `http://localhost:3000` (or the port specified in `server/src/index.js`).

You should see:

```
MySQL connected via Sequelize
Server running on port 3000
```

### 3. Client Setup

In a new terminal, navigate to the client directory and install dependencies:

```bash
cd client
npm install
```

Start the development server:

```bash
npm run dev
```

The client will be available at `http://localhost:5173` (Vite's default port).

## Running Both Servers

For development, you need to run both the server and client:

**Terminal 1 (Server):**

```bash
cd server
npm run dev
```

**Terminal 2 (Client):**

```bash
cd client
npm run dev
```

Then open your browser and navigate to `http://localhost:5173`

## Available Scripts

### Server Scripts

- `npm run dev` - Start server with hot reload (uses nodemon)
- `npm start` - Start server in production mode

### Client Scripts

- `npm run dev` - Start development server with HMR (Hot Module Replacement)
- `npm run build` - Build for production
- `npm run preview` - Preview the production build locally
- `npm run lint` - Run ESLint checks

## Environment Configuration

The application uses hardcoded database credentials in `server/src/config/db.js`:

```javascript
const connectionString = 'mysql://root:1234@127.0.0.1:3306/mercedes_platform';
```

To use environment variables instead, create a `.env` file in the `server` directory:

```
DB_USER=root
DB_PASSWORD=1234
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=mercedes_platform
PORT=3000
```

Then update `server/src/config/db.js` to read from these variables.

## Features

- **User Authentication**: Sign up and login with secure JWT tokens
- **Car Showcase**: Browse available Mercedes-Benz vehicles
- **Test Drive Booking**: Schedule test drives for vehicles
- **Favorites**: Save favorite vehicles
- **Dealer Dashboard**: Manage listings and inquiries
- **User Dashboard**: View bookings and saved vehicles

## Troubleshooting

### MySQL Connection Error

- Ensure MySQL server is running
- Check credentials in `server/src/config/db.js`
- Verify the database `mercedes_platform` exists

### Port Already in Use

- Server (port 3000): `npx kill-port 3000`
- Client (port 5173): `npx kill-port 5173`

### Dependencies Not Installing

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and lock file
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### CORS Issues

- Ensure the server is running and accessible from the client
- Check CORS configuration in `server/src/index.js`

## API Endpoints

The backend provides the following main endpoint groups:

- `/api/auth` - Authentication routes (login, signup)
- `/api/test-drive` - Test drive booking routes
- `/api/favourite` - Favorite management routes
- `/api/user` - User profile routes
- `/api/data` - Data retrieval routes

## Production Build

To build for production:

```bash
# Client
cd client
npm run build

# Server is already production-ready
# Run with: npm start
```

## Support

For issues or questions, refer to the project structure and configuration files mentioned above.



http://localhost:3000/api
http://localhost:3000/api/data/cars

 npm run dev