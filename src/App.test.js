import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';

import App from './App';
import theme from './theme';
import site, { formatPrice } from './config/site';

const renderApp = () =>
  render(
    <ThemeProvider theme={theme}>
      <App />
    </ThemeProvider>
  );

test('muestra el titular del hero', () => {
  renderApp();
  expect(screen.getAllByText(new RegExp(site.hero.title, 'i')).length).toBeGreaterThan(0);
});

test('muestra los planes configurados en el .env', () => {
  renderApp();
  site.pricing.plans.forEach((plan) => {
    expect(screen.getAllByText(plan.name).length).toBeGreaterThan(0);
  });
});

/*
 * El precio se escribe UNA sola vez en el .env (REACT_APP_PLAN_1_PRICE) y el
 * resto de los textos lo heredan con el marcador {precio}. Estas dos pruebas
 * avisan si alguien vuelve a escribirlo a mano o si un marcador queda suelto.
 */
describe('marcadores del .env', () => {
  /** Todos los textos de la configuración que el visitante llega a leer. */
  const visibleText = () => {
    const out = [];
    const walk = (value) => {
      if (typeof value === 'string') out.push(value);
      else if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') Object.values(value).forEach(walk);
    };
    walk(site);
    return out;
  };

  test('no queda ningún marcador sin resolver', () => {
    const sinResolver = visibleText().filter((text) => /\{\w+\}/.test(text));
    expect(sinResolver).toEqual([]);
  });

  test('el precio del plan se propaga a los textos que lo mencionan', () => {
    const precio = formatPrice(site.pricing.plans[0].price);
    expect(precio).not.toBe('');

    const mencionan = visibleText().filter((text) => text.includes(precio));
    // Cinta promocional, pregunta frecuente y descripción SEO, como mínimo
    expect(mencionan.length).toBeGreaterThanOrEqual(3);
  });
});
