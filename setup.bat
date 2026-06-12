@echo off
echo Setting up TaskFlow Enterprise...

cd C:\Users\kumar\OneDrive\Desktop
mkdir TaskFlow_Enterprise
cd TaskFlow_Enterprise

echo Creating backend...
mkdir backend
cd backend
npm init -y
npm install express mongoose bcryptjs jsonwebtoken cors dotenv express-validator socket.io nodemon

cd ..

echo Creating frontend...
npx create-react-app frontend --use-npm
cd frontend
npm install axios socket.io-client react-hot-toast framer-motion react-icons

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To start the application:
echo 1. Start MongoDB
echo 2. Open Terminal 1: cd backend && npm run dev
echo 3. Open Terminal 2: cd frontend && npm start
echo.
pause