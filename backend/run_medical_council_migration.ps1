# PowerShell script to run medical_council migration
Write-Host "Running medical_council migration..."
Get-Content "migrations/20250410_add_medical_council.sql" | mysql -u root -p elogbook
if ($LASTEXITCODE -eq 0) {
    Write-Host "Migration completed successfully!"
} else {
    Write-Host "Migration failed!"
}
Read-Host "Press Enter to exit"
