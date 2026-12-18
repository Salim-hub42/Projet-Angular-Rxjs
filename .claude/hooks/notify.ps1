# Hook Notification : affiche une notification Windows quand Claude attend une permission ou une réponse.
# Claude Code envoie l'événement en JSON sur stdin, ex. { "message": "Claude needs your permission to use Bash" }.
$event = [Console]::In.ReadToEnd() | ConvertFrom-Json
$message = if ($event.message) { $event.message } else { 'Claude attend ta réponse' }

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

$notify = New-Object System.Windows.Forms.NotifyIcon
$notify.Icon = [System.Drawing.SystemIcons]::Information
$notify.Visible = $true
$notify.ShowBalloonTip(5000, 'Claude Code — learn-rxjs', $message, [System.Windows.Forms.ToolTipIcon]::Info)

# Garder l'icône le temps que la notification s'affiche, puis la retirer de la barre des tâches.
Start-Sleep -Seconds 6
$notify.Dispose()
