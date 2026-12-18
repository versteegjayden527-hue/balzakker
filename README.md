# Hairball Arena — Brainrot Update (4.0)

Alles uit de multiplayer-update blijft: solo en online (max. 12 echte spelers per kamer), openbare/privékamers, bots, power-ups, originele eindbal, mobiele beveiliging tegen onbedoeld zoomen en selecteren.

## Nieuw

Tien originele 3D-memewezens met eigen animaties, korte lokaal gegenereerde MP3-stemfragmenten, zeldzaamheid, massa en krachten. Alle woorden zijn verwerkt:

| Figuur | Beloning |
| --- | --- |
| Melk Melkomaat | +22 massa, schild |
| Borg Borgbunker | +35 massa, lang schild |
| Baat Boterham | +20 massa, dubbele snippermassa |
| Jaad Jaadwekker | +30 massa, brul-cooldown reset |
| Nogga Noppenbol | +48 massa, extra sprong |
| Blaad Blaadblazer | +22 massa, magneet |
| Barg Brombig | +32 massa, turbo |
| Targ Telescoop | +55 massa, gouden snipperregen |
| Mika Mikamagneet | +35 massa, dubbele massa en magneet |
| Mico Micromonster | +80 massa, turbo, schild en brul-reset |

- Nieuwe Brainrot-modus met 18 gelijktijdige verzamelobjecten, invasies om de 25 seconden na de eerste en meer actie.
- Alle gewone modi hebben ook de tien figuren (invasies minder vaak).
- Brainrot-album met verzamelteller, geluidspreview en gekozen emote. Vang alle tien voor een medaille.
- Opdrachten uitgebreid met het verzamelen van brainrots.
- Druk B of MEME-knop voor gekozen kreet; andere spelers in de buurt horen deze online. Vier seconden afkoeltijd.
- Online verzamelfiguren, beloningen, invasies en massawaarden zijn servergestuurd. Album blijft lokaal opgeslagen in de browser.
- De stemmen zijn origineel gegenereerd met Flite en verwerkt met pitch/tempo/echo. Geen gekopieerde meme-opnames, liedjes of bestaande personages.

Inspiratie: surrealistische fictieve figuren en nonsenskreten uit brainrot-memes (https://knowyourmeme.com/memes/italian-brainrot-ai-italian-animals). Alle namen, modellen en specifieke stemfragmenten in deze versie zijn nieuw gemaakt.

## Updaten op GitHub en Render

Pak de ZIP uit en upload alle bestanden, inclusief de volledige map assets, naar de hoofdmap van balzakker. Overschrijf bestaande bestanden. Het bestand brainrot-data.js en assets/sounds moeten ook worden geüpload.

Op Render gebruik je dezelfde Node **Web Service** als de Multiplayer Update:
- Branch: main
- Root Directory: leeg
- Build Command: npm install && npm run build
- Start Command: npm start

Klik indien nodig op Manual Deploy → Deploy latest commit. Gebruik de URL van de Web Service, niet die van de oude Static Site. De Static Site kan wel solo afspelen.

## Samen spelen en bediening

Vul een naam in. Kies de spelmodus. Solo: klik SOLO. Online: klik ONLINE SPELEN, maak een openbare/privékamer of join via zescijferige hex-code. De kamer is tijdelijk en verdwijnt als iedereen vertrekt of de server herstart.

PC: WASD/pijlen, Q/E of slepen draait de camera; Shift boost, R brul, Spatie spring, T praat, B meme, Esc menu.
Mobiel: joystick en vijf actieknoppen. Pinch- en dubbeltikzoom, ongewenste blauwe selectie en lange-drukmenu worden tegengegaan, behalve in normale invoervelden. Browser/OS-toegankelijkheidszoom kan niet door een site worden geblokkeerd.
Geluid aan/uit via de muziekknop rechtsboven; de MP3-bestanden werken zonder een browser-TTS-stem. Op mobiele browsers kan de eerste klik nodig zijn om audio te ontgrendelen.
