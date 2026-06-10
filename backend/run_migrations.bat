@echo off
echo Running student_id migration...
mysql -u root -p elogbook < migrations/20250410_add_student_id.sql
echo.
echo Running medical_council migration...
mysql -u root -p elogbook < migrations/20250410_add_medical_council.sql
echo.
echo All migrations completed!
pause
