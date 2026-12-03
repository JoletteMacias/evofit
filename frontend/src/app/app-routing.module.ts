import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

import { LoginComponent } from './components/login/login.component';
import { DietaComponent } from './components/dieta/dieta.component';
import { DatosComponent } from './components/datos/datos.component';
import { PlanComponent } from './components/plan/plan.component';
import { EjerciciosComponent } from './tab2/ejercicios/ejercicios.component'; 
import { DuracionComponent } from './tab2/duracion/duracion.component';
import { RedirectGuard } from './guards/redirect.guard';

const routes: Routes = [
  { path: '', canActivate: [RedirectGuard], component: LoginComponent},
  { path: 'login', component: LoginComponent},
  { path: 'dieta', component: DietaComponent },
  { path: 'datos', component: DatosComponent},
  { path: 'plan', component: PlanComponent},
  { path: 'duracion', component: DuracionComponent},

  { path: 'tabs/tab2/ejercicios/:id_grupo', component: EjerciciosComponent },

  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: 'tab4',
    loadChildren: () => import('./tab4/tab4.module').then( m => m.Tab4PageModule)
  },
  {
    path: 'forgot-password',
    loadChildren: () => import('./forgot-password/forgot-password.module').then( m => m.ForgotPasswordPageModule)
  },
  {
    path: 'reset-password',
    loadChildren: () => import('./reset-password/reset-password.module').then( m => m.ResetPasswordPageModule)
  }
  
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
