import { environment } from 'src/environments/environment';
import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.scss'],
  standalone: false
})
export class ResetPasswordPage {
  token: string = '';
  nuevaContrasena: string = '';
  isLoading = false;
  mensajeError = '';
  mensajeExito = '';

  constructor(private http: HttpClient,private route: ActivatedRoute, private router: Router) {}  

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'] || '';
      console.log('Token recibido:', this.token);
    });
  }

  resetPassword() {
    this.isLoading = true;
    this.mensajeError = '';
    this.mensajeExito = '';

    const body = {
      token: this.token,
      nueva_contrasena: this.nuevaContrasena
    };

    this.http.post(`${environment.apiUrl}/api/usuarios/reset-password`, body).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.mensajeExito = res.message;
        this.token = '';
        this.nuevaContrasena = '';
      },
      error: err => {
        this.isLoading = false;
        this.mensajeError = err.error?.message || 'Error al restablecer contraseña';
      }
    });
  }

  irLogin() {
    this.router.navigate(['/login']);
  }
}