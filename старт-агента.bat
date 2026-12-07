@echo off
chcp 65001 >nul
cd /d C:\opt-market
set PYTHONIOENCODING=utf-8
set NODE_OPTIONS=--max-old-space-size=4096
call qwen
