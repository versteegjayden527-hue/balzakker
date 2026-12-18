# Hairball Arena — Multiplayer Update

De vorige Chaos Update blijft beschikbaar als solo-modus. Nieuw: online kamers met maximaal 12 menselijke spelers, gezamenlijke arena, bots (optioneel), ranglijst, gesynchroniseerde snippers, power-ups, brullen, springen, tekstballonnen, botsingen en echte servergestuurde massa. Herstart na je dood in dezelfde kamer. Iedere speler kan bij 900 massa zijn eigen eindbal verzamelen. De tijdrace stopt na drie minuten; opnieuw starten begint een nieuwe ronde voor de hele kamer.

## Installatie op Render (belangrijk)

Online spelen vereist een **Web Service**, geen Static Site of GitHub Pages. Een statische website kan alleen de solo-modus draaien. De multiplayer-server en bestanden zitten bij elkaar in deze ZIP. Geen externe database, npm-dependencies of API-sleutel nodig.

1. Pak de ZIP uit en upload alle bestanden, inclusief assets, naar de hoofdmap van je GitHub-repository balzakker.
2. Open Render, maak een **Web Service** aan (of gebruik je bestaande Node Web Service) en verbind de repository.
3. Kies:
   - Runtime: Node
   - Branch: main
   - Root Directory: leeg (index.html moet in de hoofdmap staan)
   - Build Command: npm install && npm run build
   - Start Command: npm start
4. Deploy. De server bindt automatisch aan de PORT van Render.
5. Open de URL van de Web Service. Als je een oude Static Site hebt, gebruik dan de URL van de nieuwe Web Service.

Voor lokaal testen: open de map in een terminal, voer npm start uit, bezoek http://localhost:3000 in twee aparte browservensters.

## Samen spelen

- Vul een naam in. Kies spelmodus, huidskleur, kapsel, aantal bots.
- Druk op **Online spelen → Kamer maken**. Privékamer is optioneel; openbare kamers zijn zichtbaar in de lijst.
- Geef de 6-tekens-kamercode aan je vriend. Laat hem dezelfde website openen, online spelen kiezen en de code invullen.
- De code en het aantal spelers staan tijdens het spel rechtsboven. Op de minimap zijn andere menselijke spelers blauw.
- Het online pauzemenu pauzeert jouw bediening, niet de gedeelde arena.
- Na doodgaan kun je opnieuw in dezelfde kamer beginnen. De kamers zijn tijdelijk: bij vertrek van de laatste speler of na een server-herstart verdwijnen ze. Niet bedoeld als grootschalige permanente server.

## Besturing

PC: WASD/pijltjes, Q/E of slepen om de camera te draaien; muiswiel zoomt op pc, Shift boost, R brul, Spatie spring, T praat, Esc menu.
Mobiel: joystick en vier knoppen. Slepen draait de camera. Onbedoeld knijpen, dubbeltik-zoom, tekstmarkering, lange-drukmenu en slepen van afbeeldingen worden tegengegaan. Naam- en codevelden blijven bewust bewerkbaar. De OS-toegankelijkheidszoom valt buiten de controle van de website.
