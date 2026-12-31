# Aniwell

Website van DAP Aniwell in gewone HTML, CSS en JavaScript. Er is geen build, framework of installatie nodig.

## Structuur

- `home/index.html`: home, diensten en praktijk (`/home`)
- `photos/index.html`: foto's (`/photos`)
- `index.html`: stuurt `/` door naar `/home`
- `css/style.css`: alle opmaak
- `js/main.js`: mobiel menu, carrousel en fotoviewer
- `assets/`: afbeeldingen en het icoonlettertype (Bootstrap Icons)
- `docs/`: teksten die niet op de site staan

De navigatie en de footer staan in beide pagina's. Pas ze dus op beide plaatsen aan.

## Lokaal bekijken

Start een eenvoudige webserver in deze map, bijvoorbeeld met `python -m http.server 8000`, en open `http://localhost:8000/`.

## Online zetten

Zet alles behalve `docs/` en `README.md` in de hoofdmap van de webserver.
