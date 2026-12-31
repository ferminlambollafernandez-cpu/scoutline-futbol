# Scoutline

Base de jugadores de fútbol en HTML, CSS y JavaScript puro. Los archivos se sirven juntos, sin instalación ni proceso de compilación.

## Cobertura de ligas

La base incluye perfiles de la Copa de Primera de Paraguay, Primera Nacional de Argentina, Série B de Brasil, LigaPro de Ecuador, Liga BetPlay de Colombia, Liga 1 de Perú, División Profesional de Bolivia y Liga MX, además de la Premier League. La referencia de clubes y competiciones es la temporada 2026. Los ascensos, descensos y transferencias posteriores pueden cambiarla.

El filtro de liga se genera automáticamente a partir de `league`. En `outsideFC`, usa `false` para presencia documentada en FC 27, `true` para un candidato fuera de FC y `null` para estado sin verificar. Las fichas enlazan a sus fuentes de perfil cuando están disponibles. Las puntuaciones y los atributos son estimaciones editoriales, sin relación oficial con EA.

## Publicar en GitHub Pages

1. Crea un repositorio público y sube el contenido de esta carpeta a la raíz de la rama `main`.
2. En GitHub abre **Settings → Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**.
4. Elige **main** y **/(root)** y pulsa **Save**.
5. Cuando termine la publicación, usa **Visit site**. La dirección habitual es `https://TU_USUARIO.github.io/TU_REPOSITORIO/`.

Consulta la [documentación de GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Probar en local

Desde esta carpeta, si tienes Python instalado, ejecuta `python -m http.server 8000` y abre `http://localhost:8000`. También puedes usar cualquier servidor HTTP estático. Abrir el HTML con doble clic puede impedir la carga del JSON.

## Editar jugadores

Añade un objeto al array de `players.json`. Conserva las claves del ejemplo y usa un `id` único. `position` acepta POR, DEF, MED o DEL. `role` permite guardar el puesto específico. Escribe `birthDate` en formato AAAA-MM-DD, `heightCm` en centímetros y las puntuaciones como números enteros de 0 a 99. `stats` contiene los seis atributos de la tarjeta. Los grupos de `attributes` admiten nuevas claves con sus puntuaciones. El grupo opcional `goalkeeping` aparece en las fichas de porteros.

`outsideFC` activa el filtro de candidatos fuera de FC. Los datos de clubes corresponden a una referencia de 2026. OVR, POT y atributos son valoraciones editoriales ilustrativas. La presencia en FC 27 está documentada para los tres perfiles conocidos. Kadu y Hygor son candidatos de la Série B cuya ausencia en todas las modalidades y actualizaciones de FC 27 no se ha podido confirmar exhaustivamente. Revisa la edición y plantilla antes de marcar el estado como definitivo.

## Referencias de perfiles

- [EA: Virgil van Dijk](https://www.ea.com/games/ea-sports-fc/ratings/player-ratings/virgil-van-dijk/203376)
- [EA: Alisson](https://www.ea.com/games/ea-sports-fc/ratings/player-ratings/alisson/212831)
- [EA: Rodri](https://www.ea.com/games/ea-sports-fc/ratings/player-ratings/rodri/231866)
- [CBF: Kadu](https://www.cbf.com.br/futebol-brasileiro/atletas/campeonato-brasileiro/serie-d/2026/634555)
- [Ficha de Kadu](https://www.transfermarkt.com/kadu/profil/spieler/1115017)
- [Botafogo-SP: Hygor](https://botafogofutebolsa.com.br/essential_grid/hygor/)
- [Ficha de Hygor](https://www.sofascore.com/pt/football/player/hygor/832472)

Proyecto independiente sin afiliación con EA. Las siluetas son gráficos locales y no se necesitan servicios externos para usar la web.
