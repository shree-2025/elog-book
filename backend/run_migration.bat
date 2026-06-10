@echo off
mysql -u root -p elogbook < migrations/20250410_add_medical_council.sql
pause
