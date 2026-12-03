import { environment } from 'src/environments/environment';
import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
  standalone: false
})
export class ForgotPasswordPage {
  email: string = '';
  isLoading = false;
  mensajeExito = '';
  mensajeError = '';

  constructor(private http: HttpClient,private router: Router) {}

  solicitarReset() {
    this.isLoading = true;
    this.mensajeError = '';
    this.mensajeExito = '';

    this.http.post(`${environment.apiUrl}/api/usuarios/solicitar-reset`, { email: this.email }).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.mensajeExito = res.message;
        this.email = '';

        setTimeout(() => {
        this.router.navigate(['/login']);
      }, 3000);
      },
      error: err => {
        this.isLoading = false;
        this.mensajeError = err.error?.message || 'Error al enviar correo';
      }
    });
  }
}