# Estrutura de pastas para app de clima (HTML + JavaScript)

Este documento descreve uma estrutura de pastas clara e organizada para um aplicativo simples de clima em HTML e JavaScript puro (sem bundler). O app recebe o nome da cidade, busca dados meteorológicos na API Open-Meteo e exibe em um formato amigável.

## Estrutura sugerida

```
- public/
  - index.html            # página principal; containers da UI
  - favicon.ico
  - assets/
    - icons/              # ícones, SVGs
    - images/             # imagens estáticas
- src/
  - js/
    - main.js             # entrypoint: inicializa app, conecta UI e serviços
    - api/
      - http.js           # wrapper de fetch: timeout, erros, JSON seguro
      - openMeteoClient.js# chamadas de previsão à Open-Meteo
      - geocodingClient.js# cidade -> lat/lon via Open-Meteo Geocoding
    - services/
      - weatherService.js # orquestra: cidade -> geo -> forecast -> normaliza dados
    - ui/
      - components/
        - SearchForm.js   # gera/gerencia o formulário de busca
        - WeatherCard.js  # renderiza dados do clima
        - Loader.js       # indicador de carregamento
        - ErrorMessage.js # exibição de erros
      - dom.js            # helpers para manipular DOM, delegação de eventos
    - utils/
      - format.js         # formatadores: temperatura, vento, datas, i18n pt-BR
  - css/
    - styles.css          # estilos globais e layout
    - components/
      - searchForm.css
      - weatherCard.css
      - feedback.css      # loader/erros
- tests/
  - unit/
    - utils/format.test.js
    - services/weatherService.test.js
    - api/openMeteoClient.test.js
- .vscode/
  - settings.json         # formatador, ESLint/Prettier opcionais
- .editorconfig           # padronização de whitespace/encoding
- .gitignore
- README.md               # este documento
```

## Papéis por camada

- public: serve o HTML e recursos estáticos. `index.html` referencia CSS/JS de `src`.
- src/js/api: comunicação com a rede, desacoplada de regras de negócio.
- src/js/services: casos de uso; combina chamadas de API e normaliza respostas para a UI.
- src/js/ui: componentes de interface focados em renderização e eventos.
- src/js/utils: funções puras e reutilizáveis (formatação, helpers).
- src/css: estilos globais e por componente para manter coesão visual.
- tests: testes unitários onde fizer sentido (utils/services/api).

## Fluxo típico de dados

1. `SearchForm` emite o evento de submit com o nome da cidade.
2. `weatherService` resolve lat/lon (geocoding) e busca previsão (forecast) na Open-Meteo.
3. O service normaliza os dados para um ViewModel simples.
4. A UI atualiza: mostra `Loader` durante a busca, renderiza `WeatherCard` ou `ErrorMessage`.

## Convenções e práticas

- Nomes de arquivos em camelCase para JS e kebab-case para CSS (ou padronize um único estilo e mantenha-o).
- Cada componente de UI em seu próprio arquivo JS e CSS correspondente.
- Centralize tratamento de erros e timeout em `api/http.js`.
- Mantenha funções de formatação puras e testáveis em `utils/format.js`.

## Como rodar localmente (sem bundler)

- Use um servidor simples (ex.: extensão "Live Server" do VS Code) apontando para `public/index.html`.
- No `index.html`, referencie os arquivos com caminhos relativos, por exemplo:
  - CSS: `../src/css/styles.css`
  - JS: `../src/js/main.js`

## Extensões futuras

- Internacionalização (i18n) de textos.
- Tema claro/escuro.
- Cache simples em `sessionStorage/localStorage`.
- Testes end-to-end (Cypress/Playwright).

## API Open-Meteo (referências úteis)

- Geocoding: https://geocoding-api.open-meteo.com/v1/search?name=Lisbon&count=1&language=pt&format=json
- Forecast: https://api.open-meteo.com/v1/forecast?latitude=38.72&longitude=-9.14&current=temperature_2m,wind_speed_10m&hourly=temperature_2m&timezone=auto

## Exemplo mínimo de index.html

Serve como referência de como organizar os imports (ajuste caminhos conforme sua estrutura real):

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Clima</title>
    <link rel="stylesheet" href="../src/css/styles.css" />
  </head>
  <body>
    <main id="app">
      <section>
        <h1>Previsão do Tempo</h1>
        <div id="search-container"></div>
        <div id="feedback"></div>
        <div id="result"></div>
      </section>
    </main>
    <script type="module" src="../src/js/main.js"></script>
  </body>
</html>
```

## Dicas de implementação rápida

- `src/js/api/http.js`: crie um helper `fetchJson(url, { timeoutMs })` com `AbortController` para timeout e checagem de `response.ok`.
- `src/js/api/geocodingClient.js`: função `geocodeCity(name)` retornando `{ latitude, longitude, name, country }` (primeiro resultado).
- `src/js/api/openMeteoClient.js`: função `getForecast(lat, lon)` retornando dados atuais e próximos horários.
- `src/js/services/weatherService.js`: função `getWeatherByCity(cityName)` que usa as duas acima e devolve um objeto pronto para a UI.
- `src/js/ui/components/*`: funções puras que retornam elementos DOM (ex.: `renderSearchForm(onSubmit)`), e renderizadores para `WeatherCard`, `Loader` e `ErrorMessage`.

---

Copie esta estrutura e ajuste conforme necessário para o seu projeto. Este documento pode ser aberto diretamente no VS Code para consulta.