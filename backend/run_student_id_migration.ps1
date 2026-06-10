# PowerShell script to run student_id migration
Write-Host "Running student_id migration..."
Get-Content "migrations/20250410_add_student_id.sql" | mysql -u root -p elogbook
if ($LASTEXITCODE -eq 0) {
    Write-Host "Migration completed successfully!"
} else {
    Write-Host "Migration failed!"
}
Read-Host "Press Enter to exit"
