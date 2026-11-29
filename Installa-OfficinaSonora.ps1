# Installa la suite Officina Sonora nella cartella che scegli.
# Uso: powershell -ExecutionPolicy Bypass -File Installa-OfficinaSonora.ps1
# Copia il codice (mai secrets, state, modelli, file personali), crea le cartelle di lavoro, installa le
# dipendenze del gateway e spiega cosa manca. Non ferma e non riavvia nulla: la produzione resta com'e'.
# Senza sorgenti accanto, scarica l'ultima release da GitHub.
param(
  [string]$Destinazione,
  [string]$Sorgente,
  [string]$Origine = 'https://github.com/PaoloPrandoniTechnology/officina-sonora/releases/latest/download/officina-sonora.zip',
  [switch]$SenzaNpm,
  [switch]$NonChiedere
)
$ErrorActionPreference = 'Stop'
$PERCORSO_FISSO = 'E:\n8n\officina-sonora'

function Riga($stato, $testo) {
  $colore = @{ OK = 'Green'; MANCA = 'Red'; FACOLTATIVO = 'Yellow'; ATTENZIONE = 'Yellow' }[$stato]
  Write-Host ('  [{0,-11}] {1}' -f $stato, $testo) -ForegroundColor $colore
}
function Porta-Aperta($porta) {
  try {
    $c = New-Object Net.Sockets.TcpClient
    $attesa = $c.BeginConnect('127.0.0.1', $porta, $null, $null)
    $ok = $attesa.AsyncWaitHandle.WaitOne(500) -and $c.Connected
    $c.Close()
    return $ok
  } catch { return $false }
}

Write-Host 'Officina Sonora: installazione' -ForegroundColor Cyan

# 1. Node.js 22.5 o superiore (il gateway usa node:sqlite)
$nodeVer = $null
try { $nodeVer = (& node --version) } catch { }
$nodeOk = $nodeVer -match '^v(\d+)\.(\d+)' -and ([int]$Matches[1] -gt 22 -or ([int]$Matches[1] -eq 22 -and [int]$Matches[2] -ge 5))
if (-not $nodeOk) {
  Write-Host "`nNode.js 22.5 o superiore non trovato. Installa la versione LTS da https://nodejs.org (o: winget install OpenJS.NodeJS.LTS), poi riavvia questa finestra." -ForegroundColor Red
  exit 1
}

# 2. Cartella di installazione
if (-not $Destinazione) {
  if ($NonChiedere) { throw 'Con -NonChiedere serve -Destinazione.' }
  $r = (Read-Host "Cartella dove installare (Invio = $PERCORSO_FISSO)").Trim().Trim('"')
  if ($r) { $Destinazione = $r } else { $Destinazione = $PERCORSO_FISSO }
}
$Destinazione = [IO.Path]::GetFullPath($Destinazione)

# 3. Sorgenti: accanto allo script se ci sono, altrimenti dalla release
if (-not $Sorgente) {
  if (Test-Path (Join-Path $PSScriptRoot 'gateway\server.js')) {
    $Sorgente = $PSScriptRoot
  } else {
    $tmp = Join-Path $env:TEMP ('officina-sonora-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
    New-Item -ItemType Directory -Path $tmp | Out-Null
    Write-Host 'Scarico i sorgenti dalla release di GitHub...'
    Invoke-WebRequest -Uri $Origine -OutFile (Join-Path $tmp 'sorgenti.zip') -UseBasicParsing
    Expand-Archive -Path (Join-Path $tmp 'sorgenti.zip') -DestinationPath (Join-Path $tmp 'sorgenti')
    $Sorgente = Join-Path $tmp 'sorgenti'
  }
}
$Sorgente = [IO.Path]::GetFullPath($Sorgente)
if (-not (Test-Path (Join-Path $Sorgente 'gateway\server.js'))) { throw "Sorgenti non validi in $Sorgente" }
if ($Destinazione.StartsWith($Sorgente, [StringComparison]::OrdinalIgnoreCase)) {
  throw "La cartella scelta è dentro i sorgenti ($Sorgente): scegline un'altra."
}
if (Test-Path (Join-Path $Destinazione 'gateway\server.js')) {
  Write-Host "Nella cartella c'è già una installazione: aggiorno il codice; config, state e secrets restano."
  Write-Host 'Se il gateway è acceso, riavvialo tu dopo l''aggiornamento.' -ForegroundColor Yellow
  if (-not $NonChiedere -and (Read-Host 'Continuo? [s/N]') -notmatch '^[sS]') { exit 0 }
}

# 4. Copia del codice: niente segreti, stato, modelli, file personali
New-Item -ItemType Directory -Force -Path $Destinazione | Out-Null
robocopy $Sorgente $Destinazione /E /R:1 /W:1 /NFL /NDL /NJH /NJS /XD secrets state assets docs node_modules .git .claude .superpowers config /XF token.json telegram.json '*.dpapi' | Out-Null
if ($LASTEXITCODE -ge 8) { throw "Copia non riuscita (robocopy $LASTEXITCODE)" }
# config: copia solo i file che mancano, così le tue linee guida e i tuoi parametri restano tuoi
Get-ChildItem -Path (Join-Path $Sorgente 'config') -Recurse -File | Where-Object { $_.Name -ne 'telegram.json' } | ForEach-Object {
  $dst = Join-Path $Destinazione $_.FullName.Substring($Sorgente.Length).TrimStart('\')
  if (-not (Test-Path $dst)) { New-Item -ItemType Directory -Force -Path (Split-Path $dst) | Out-Null; Copy-Item $_.FullName $dst }
}
New-Item -ItemType Directory -Force -Path (Join-Path $Destinazione 'state'), (Join-Path $Destinazione 'secrets') | Out-Null

# 5. Dipendenze del gateway
if (-not $SenzaNpm) {
  if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'npm non trovato: viene con Node.js.' }
  Push-Location (Join-Path $Destinazione 'gateway')
  try { & npm ci --no-audit --no-fund; if ($LASTEXITCODE -ne 0) { throw 'npm ci non riuscito' } } finally { Pop-Location }
}

# 6. Cosa c'è e cosa manca
$segreti = Join-Path $Destinazione 'secrets'
$libreria = if ($env:OFS_LIBRERIA) { $env:OFS_LIBRERIA } else { 'E:\Musica di sottofondo' }
$chiaviTesto = @('gemini', 'groq', 'openrouter', 'cloudflare') | Where-Object { Test-Path (Join-Path $segreti "$_.dpapi") }
Write-Host "`nInstallato in: $Destinazione" -ForegroundColor Cyan
Write-Host 'Obbligatorio:'
Riga OK "Node.js $nodeVer"
if (Test-Path (Join-Path $Destinazione 'gateway\node_modules\mpg123-decoder')) { Riga OK 'Pacchetti del gateway installati' } else { Riga MANCA 'Pacchetti del gateway: esegui di nuovo senza -SenzaNpm' }
if ((Get-Command n8n -ErrorAction SilentlyContinue) -or (Test-Path 'E:\n8n\node_modules\.bin\n8n.cmd')) { Riga OK 'n8n' } else { Riga MANCA 'n8n 2.x, esegue il workflow di produzione: npm install -g n8n' }
if (Test-Path 'E:\MusicAI\YuE2 Studio') { Riga OK 'YuE2 Studio (motore della musica)' } else { Riga MANCA 'YuE2 Studio, motore che genera la musica: non è incluso, installalo a parte in E:\MusicAI\YuE2 Studio' }
if (Test-Path 'E:\MusicAI\ffmpeg\bin\ffmpeg.exe') { Riga OK 'ffmpeg (mastering)' } else { Riga MANCA 'ffmpeg (mastering e copertine): mettilo in E:\MusicAI\ffmpeg\bin' }
if (Test-Path $libreria) { Riga OK "Libreria dei brani: $libreria" } else { Riga MANCA "Libreria dei brani: crea $libreria o imposta OFS_LIBRERIA" }
Write-Host 'Facoltativo:'
if (Porta-Aperta 1234) { Riga OK 'LM Studio sulla porta 1234 (testi di ripiego)' } else { Riga FACOLTATIVO 'LM Studio (testi di ripiego, porta 1234)' }
if ($chiaviTesto.Count -gt 0) { Riga OK "Chiavi dei servizi di testo: $($chiaviTesto -join ', ')" } else { Riga FACOLTATIVO 'Chiavi dei servizi di testo: tools\chiavi.ps1' }
if (Test-Path (Join-Path $segreti 'ibroadcast-refresh.dpapi')) { Riga OK 'iBroadcast' } else { Riga FACOLTATIVO 'iBroadcast: ibroadcast-login.ps1' }
if (Test-Path (Join-Path $segreti 'telegram.dpapi')) { Riga OK 'Telegram' } else { Riga FACOLTATIVO 'Telegram: bot e token dalla dashboard' }
if (Test-Path 'E:\StableDiffusion\webui') { Riga OK 'Stable Diffusion WebUI (sfondi delle copertine)' } else { Riga FACOLTATIVO 'Stable Diffusion WebUI (sfondi delle copertine)' }

if ($Destinazione -ne $PERCORSO_FISSO) {
  Write-Host "`nAttenzione: il codice usa ancora percorsi fissi su E:\ (stato in $PERCORSO_FISSO, ffmpeg, YuE2, libreria)." -ForegroundColor Yellow
  Write-Host "Con un'altra cartella il gateway continua a leggere e scrivere lo stato in $PERCORSO_FISSO." -ForegroundColor Yellow
}
Write-Host "`nPer avviare la dashboard: cd nella cartella 'gateway' e lancia 'npm start', poi apri http://127.0.0.1:5790"

if ($tmp) { Remove-Item $tmp -Recurse -Force }
if (-not $NonChiedere) { Read-Host 'Invio per chiudere' | Out-Null }
