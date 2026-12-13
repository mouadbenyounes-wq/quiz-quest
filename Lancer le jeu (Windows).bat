@echo off
rem Double-clique ce fichier pour lancer Quiz Quest. Ferme cette fenetre pour arreter le jeu.
cd /d "%~dp0"
set PORT=8000
echo Quiz Quest demarre sur http://localhost:%PORT% ...
start "" "http://localhost:%PORT%"
where py >nul 2>nul && (py -m http.server %PORT%) || (python -m http.server %PORT%)
pause
