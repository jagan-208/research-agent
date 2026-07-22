@echo off
echo Building frontend...

REM Navigate to the frontend directory
cd ..\frontend

REM Install frontend dependencies
call npm install

REM Build the frontend
call npm run build

REM Navigate back to the backend directory
cd ..\backend

echo Frontend build complete!
