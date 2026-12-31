import { Routes } from '@angular/router';

export const rotas: Routes = [
  { path: '', loadComponent: () => import('./abertura/abertura.page').then(m => m.AberturaPage) },
  { path: 'menu', loadComponent: () => import('./menu/menu.page').then(m => m.MenuPage) },
  { path: 'truco', loadComponent: () => import('./jogos/truco.page').then(m => m.TrucoPage) },
  { path: 'domino', loadComponent: () => import('./jogos/domino.page').then(m => m.DominoPage) },
  { path: 'rodadas/:jogo', loadComponent: () => import('./jogos/rodadas.page').then(m => m.RodadasPage) },
  { path: 'pingue-pongue', loadComponent: () => import('./jogos/pingue.page').then(m => m.PinguePage) },
  { path: 'livre', loadComponent: () => import('./jogos/livre.page').then(m => m.LivrePage) },
  { path: '**', redirectTo: '' }
];
