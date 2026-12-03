param(
  [Parameter(Mandatory=$true)][string]$ScriptFile,
  [Parameter(Mandatory=$true)][string]$OutputFolder
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$scriptData = Get-Content -Raw -Encoding UTF8 -LiteralPath $ScriptFile | ConvertFrom-Json
$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
  $voice.SelectVoice($scriptData.languages.ko.voice)
  foreach ($cue in $scriptData.cues) {
    $voice.SetOutputToWaveFile((Join-Path $OutputFolder ($cue.id + '.wav')))
    $voice.Speak($cue.ko)
    $voice.SetOutputToNull()
  }
} finally {
  $voice.Dispose()
}
