/**
 * Tests for js/app.js using Jest (jsdom environment)
 */

// We'll set up DOM elements needed by app.js
function setupDOM() {
  document.body.innerHTML = `
    <form id="weather-form">
      <input id="city-input" />
      <button type="submit">Buscar</button>
    </form>
    <div id="weather-display"></div>
  `;
}

// Load the script after setting up DOM in each test
function loadApp() {
  jest.isolateModules(() => {
    // eslint-disable-next-line global-require
    require('../js/app');
  });
}

beforeEach(() => {
  jest.resetModules();
  setupDOM();
  global.fetch = jest.fn();
});


describe('Weather App behaviors', () => {
  test('Should ignore submit when input is empty or whitespace', async () => {
    const form = document.getElementById('weather-form');
    const display = document.getElementById('weather-display');

    // Empty case
    document.getElementById('city-input').value = '   ';
    loadApp();
    form.dispatchEvent(new Event('submit'));
    expect(fetch).not.toHaveBeenCalled();
    expect(display.innerHTML).toBe('');
  });

  test('Should show loading then render weather for a valid city', async () => {
    const form = document.getElementById('weather-form');
    const display = document.getElementById('weather-display');

    // Mock fetch for geocoding and weather
    fetch
      .mockResolvedValueOnce({
        json: () => Promise.resolve({ results: [{ latitude: 10, longitude: 20, name: 'CityX' }] }),
      })
      .mockResolvedValueOnce({
        json: () => Promise.resolve({ current_weather: { temperature: 22, weathercode: 3, windspeed: 15 } }),
      });

    document.getElementById('city-input').value = 'CityX';
    loadApp();

    const submitEvent = new Event('submit');
    form.dispatchEvent(submitEvent);

    // Loading state should be set synchronously after async function starts
    expect(display.innerHTML).toBe('Carregando...');

    // Flush microtasks
    await Promise.resolve();
    await Promise.resolve();

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(display.innerHTML).toContain('<h2>CityX</h2>');
    expect(display.innerHTML).toContain('Temperatura: 22°C');
    expect(display.innerHTML).toContain('Condições: Nublado');
    expect(display.innerHTML).toContain('Velocidade do vento: 15 km/h');
  });

  test('Should show not found message when geocoding returns no results', async () => {
    const form = document.getElementById('weather-form');
    const display = document.getElementById('weather-display');

    fetch.mockResolvedValueOnce({ json: () => Promise.resolve({ results: [] }) });

    document.getElementById('city-input').value = 'Unknown';
    loadApp();
    form.dispatchEvent(new Event('submit'));

    await Promise.resolve();

    expect(display.innerHTML).toBe('Cidade não encontrada.');
  });

  test('Should map unknown weather code to Desconhecido', async () => {
    const form = document.getElementById('weather-form');
    const display = document.getElementById('weather-display');

    fetch
      .mockResolvedValueOnce({
        json: () => Promise.resolve({ results: [{ latitude: 1, longitude: 2, name: 'X' }] }),
      })
      .mockResolvedValueOnce({
        json: () => Promise.resolve({ current_weather: { temperature: 10, weathercode: 1234, windspeed: 5 } }),
      });

    document.getElementById('city-input').value = 'X';
    loadApp();
    form.dispatchEvent(new Event('submit'));

    await Promise.resolve();
    await Promise.resolve();

    expect(display.innerHTML).toContain('Condições: Desconhecido');
  });

  test('Should show error message on fetch failure and log error', async () => {
    const form = document.getElementById('weather-form');
    const display = document.getElementById('weather-display');

    const error = new Error('Network down');
    fetch.mockRejectedValueOnce(error);

    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    document.getElementById('city-input').value = 'CityY';
    loadApp();
    form.dispatchEvent(new Event('submit'));

    await Promise.resolve();

    expect(display.innerHTML).toBe('Erro ao buscar dados meteorológicos.');
    expect(consoleSpy).toHaveBeenCalledWith(error);

    consoleSpy.mockRestore();
  });
});
