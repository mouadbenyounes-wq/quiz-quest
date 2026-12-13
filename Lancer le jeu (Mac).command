#!/bin/bash
# Double-clique ce fichier pour lancer Quiz Quest. Ferme cette fenêtre pour arrêter le jeu.
cd "$(dirname "$0")"
PORT=8000
echo "Quiz Quest démarre sur http://localhost:$PORT ..."
( sleep 1 && open "http://localhost:$PORT" ) &
python3 -m http.server $PORT
