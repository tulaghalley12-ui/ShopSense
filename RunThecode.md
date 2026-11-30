# Quick Shop - Local Development Quickstart

## 1. Setup Environment
- Ensure `server/.env` is configured with your `MONGODB_URI` and `JWT_SECRET`:
  ```
  PORT=5000
  MONGODB_URI=your_mongodb_connection_string
  JWT_SECRET=your_jwt_secret
  CLIENT_ORIGIN=http://localhost:3000
  ```
- Ensure `client/.env` is configured:
  ```
  REACT_APP_API_URL=http://localhost:5000/api
  ```

## 2. Seed Database (Optional / Automatic)
```bash
cd server
npm run seed
```

## 3. Run Backend (Terminal 1)
```bash
cd server
npm start
```
Runs on `http://localhost:5000`

## 4. Run Frontend (Terminal 2)
```bash
cd client
npm start
```
Runs on `http://localhost:3000`

## 5. Test Credentials
- **Admin**: `admin@quickshop.bt` / `AdminPassword123!`
- **Student**: `karma@college.edu.bt` / `StudentPassword123!`

## 6. Run Tests
- Backend tests: `cd server && npm test`
- Frontend tests: `cd client && npm test -- --watchAll=false`
