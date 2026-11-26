# Snoekie-stats

Webapp (PWA) om verkeersongevallen en -inbreuken vast te leggen: foto's per partij, fotodossier (PDF), samenvatting van de documenten en verzending naar de werkmailbox.

Alles draait lokaal in de browser. Foto's en gegevens blijven op het toestel tot ze verstuurd worden; er staan geen persoonsgegevens in deze repository.

## Wat de app doet

- **Verkeersongeval**: overzichtsfoto's, per partij de documenten (inschrijving, verzekering, keuring, rijbewijs) en voertuigfoto's, passagiers, schade openbaar domein, eigen reeksen.
- **Verkeersinbreuk**: foto's voor het fotodossier en boorddocumenten/identiteitskaart/rijbewijs van de bestuurder.
- **Fotodossier** als PDF volgens het sjabloon (voorblad, kop en voet, genummerde foto's, PV-nummer) en een **samenvatting** van de gegevens.
- **Verzenden** via het deelmenu van de gsm naar de eigen mailapp: alles in één mail, of in meerdere mails als het te groot is.
- **Dossiers in wacht**: een tweede vaststelling beginnen terwijl de eerste bewaard blijft.

## Opslag en werken zonder internet

- Elke foto wordt meteen apart bewaard op het toestel (IndexedDB, databank `vaststelling2`); het dossier overleeft herladen, sluiten en een lege batterij. Een dossier van de vorige versie (databank `vaststelling`) wordt bij de eerste start overgenomen.
- `sw.js` bewaart de app en de hulpbibliotheken (jsPDF, JSZip, pdf-lib, pdf.js, tesseract.js, geladen van cdnjs/jsDelivr), zodat alles ook zonder internet werkt nadat de app één keer met internet geopend is. Bij een nieuwe versie: verhoog `C` in `sw.js` en `VERSIE` in `index.html`.
- Het enige dat het toestel verlaat zonder dat de gebruiker zelf verstuurt: de GPS-positie naar OpenStreetMap om straat en gemeente op te zoeken (uit te zetten bij ⚙️), en de spraak naar de spraakherkenning van de browser als de 🎤-knop gebruikt wordt.

## Lokaal starten

`start.bat` (of `python -m http.server 8080 --bind 127.0.0.1`) en dan `http://localhost:8080/index.html`.
