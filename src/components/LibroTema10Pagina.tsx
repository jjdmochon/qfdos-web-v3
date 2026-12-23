import { useEffect } from 'react';
import { recurso } from '../services/rutas';

export const rutaLibroTema10 = '#/libro/tema-10';
export const archivoLibroTema10 = 'libros/transporte-membranas-3d.html';

export function LibroTema10Pagina() {
  const href = recurso(archivoLibroTema10);
  useEffect(() => { window.location.replace(href); }, [href]);
  return <main><a href={href}>Abrir el libro interactivo 3D del Tema 10</a></main>;
}
