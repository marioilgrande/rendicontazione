#!/bin/bash
# Accende l'invio delle mail e apre il portale. Doppio click per avviarlo.
cd "$(dirname "$0")/server" || { echo "Cartella server non trovata."; read -r; exit 1; }
[ -d node_modules ] || npm install
(sleep 2; open -a "Google Chrome" "https://rendicontazione.vercel.app" 2>/dev/null || open "https://rendicontazione.vercel.app") &
npm start
echo "Invio spento. Premi Invio per chiudere."
read -r
