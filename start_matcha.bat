@echo off
title Matcha V2 System Launcher
echo =========================================
echo       Starting Matcha V2 System...
echo =========================================

echo Starting Discord Bot...
start "Matcha Bot" cmd /c "cd /d f:\Discordbot && node index.js"

echo Starting Backend API Server...
start "Matcha Backend API" cmd /c "cd /d f:\WebMatcha\backend && backend.exe"

echo Starting Web Gateway...
start "Matcha Web Gateway" cmd /c "cd /d f:\WebMatcha\gateway && gateway.exe"

echo Starting Cloudflare Tunnel (Public URL)...
start "Matcha Cloudflare Tunnel" cmd /c "cd /d f:\WebMatcha && cloudflared.exe tunnel --url http://localhost:8082"

echo =========================================
echo All systems have been started in separate windows!
echo - Local Secure URL: https://Bot-MatchaV2.com
echo - Public URL: Check the Cloudflare Tunnel window.
echo =========================================
pause
