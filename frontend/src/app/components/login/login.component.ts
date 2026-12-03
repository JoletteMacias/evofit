import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: false
})
export class LoginComponent {
  modoRegistro = false;

  nombre = '';
  email = '';
  password = '';
  confirmarPassword = '';
  isLoading = false;
  mensajeError = '';

  constructor(
    private router: Router,
    private storage: Storage,
    private authService: AuthService
  ) {
    this.storage.create();
  }

  cambiarModo() {
    this.modoRegistro = !this.modoRegistro;
    this.mensajeError = '';
    this.password = '';
    this.confirmarPassword = '';
  }

  enviar() {
    this.modoRegistro ? this.registrarse() : this.iniciarSesion();
  }

  iniciarSesion() {
    this.mensajeError = '';
    if (!this.email.trim() || !this.password) {
      this.mensajeError = 'Escribe tu correo y contraseña';
      return;
    }

    this.isLoading = true;
    this.authService.login(this.email.trim(), this.password).subscribe({
      next: (res: any) => this.guardarSesion(res?.user),
      error: (err) => {
        this.isLoading = false;
        this.mensajeError = this.textoError(err, 'Correo o contraseña incorrectos');
      }
    });
  }

  registrarse() {
    this.mensajeError = '';
    const nombre = this.nombre.trim();
    const email = this.email.trim();

    if (!nombre || !email || !this.password || !this.confirmarPassword) {
      this.mensajeError = 'Completa todos los campos';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.mensajeError = 'Escribe un correo válido';
      return;
    }
    if (this.password.length < 6) {
      this.mensajeError = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }
    if (this.password !== this.confirmarPassword) {
      this.mensajeError = 'Las contraseñas no coinciden';
      return;
    }

    this.isLoading = true;
    this.authService.registro(nombre, email, this.password).subscribe({
      next: (res: any) => this.guardarSesion(res?.user),
      error: (err) => {
        this.isLoading = false;
        this.mensajeError = this.textoError(err, 'No se pudo crear la cuenta');
      }
    });
  }

  private async guardarSesion(user: any) {
    if (!user?.id) {
      this.isLoading = false;
      this.mensajeError = 'No se pudo obtener el usuario';
      return;
    }

    // Si entra otra cuenta en el mismo celular, limpia el avance de la anterior
    const anterior = await this.storage.get('id_member_anterior');
    if (anterior && anterior !== user.id) {
      for (const k of ['diasCompletados', 'semana_completada', 'comidas_ultimo_dia_completado']) {
        await this.storage.remove(k);
      }
    }

    await this.storage.set('id_member', user.id);
    await this.storage.set('id_member_anterior', user.id);
    await this.storage.set('nombreUsuario', user.name);
    await this.storage.set('userEmail', user.email);
    await this.storage.set('userData', user);
    if (user.id_genero) await this.storage.set('id_genero', user.id_genero);

    this.isLoading = false;
    this.nombre = this.password = this.confirmarPassword = '';
    (document.activeElement as HTMLElement)?.blur();
    this.router.navigate(['/']);
  }

  private textoError(err: any, porDefecto: string): string {
    if (err?.status === 0) return 'No hay conexión con el servidor. Verifica que el backend esté encendido.';
    return err?.error?.message || porDefecto;
  }
}
