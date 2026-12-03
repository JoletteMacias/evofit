import { environment } from 'src/environments/environment';
import { Component, OnInit } from '@angular/core';
import { AlertController, NavController } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Storage } from '@ionic/storage-angular';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-tab4',
  templateUrl: './tab4.page.html',
  styleUrls: ['./tab4.page.scss'],
  standalone: false,
})
export class Tab4Page implements OnInit {
  nombreUsuario: string = '';
  emailUsuario: string = '';
  fotoPerfil: string = 'assets/icon/favicon.png';

  constructor(
    private alertController: AlertController,
    private navCtrl: NavController,
    private storage: Storage,
    private http: HttpClient
  ) {}

  async ngOnInit() {
    await this.storage.create();

    const nombre = await this.storage.get('nombreUsuario');
    const email = await this.storage.get('userEmail');
    const id = await this.storage.get('id_member');

    if (nombre) this.nombreUsuario = nombre;
    if (email) this.emailUsuario = email;
    if (id) {
      const fotoGuardada = await this.storage.get(`fotoPerfil_${id}`);
      if (fotoGuardada) this.fotoPerfil = fotoGuardada;
    }
  }

  async editarInformacion() {
    const alert = await this.alertController.create({
      header: 'Editar información',
      cssClass: 'custom-alert',
      buttons: [
        { text: 'Cambiar foto de perfil', handler: () => this.cambiarFotoPerfil() },
        { text: 'Editar nombre', handler: () => this.editarNombre() },
        { text: 'Cancelar', role: 'cancel' }
      ]
    });
    await alert.present();
  }

  async cambiarFotoPerfil() {
    const alert = await this.alertController.create({
      header: 'Cambiar foto de perfil',
      cssClass: 'custom-alert',
      buttons: [
        { text: 'Cámara', handler: () => this.obtenerFoto(CameraSource.Camera) },
        { text: 'Galería', handler: () => this.obtenerFoto(CameraSource.Photos) },
        { text: 'Cancelar', role: 'cancel' }
      ]
    });
    await alert.present();
  }

  async obtenerFoto(source: CameraSource) {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: source
      });

      this.fotoPerfil = image.dataUrl!;
      const id = await this.storage.get('id_member');
      if (id) {
        await this.storage.set(`fotoPerfil_${id}`, this.fotoPerfil);
      }
    } catch (error) {
      console.error('Error al obtener foto:', error);
    }
  }

  async editarNombre() {
    const alert = await this.alertController.create({
      header: 'Editar nombre',
      cssClass: 'custom-alert',
      inputs: [
        {
          name: 'nombre',
          type: 'text',
          placeholder: 'Nuevo nombre',
          value: this.nombreUsuario
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: async data => {
            const nuevoNombre = data.nombre.trim();
            if (!nuevoNombre) return;

            const id_member = await this.storage.get('id_member');
            if (!id_member) {
              console.error('❌ No se encontró id_member');
              return;
            }

            try {
              const response: any = await this.http.post(`${environment.apiUrl}/api/usuarios/actualizar-nombre`, {
                id_member,
                nuevo_nombre: nuevoNombre
              }).toPromise();

              if (response.success) {
                this.nombreUsuario = nuevoNombre;
                await this.storage.set('nombreUsuario', nuevoNombre);
              } else {
                console.log('❌ Error al actualizar:', response.message);
              }

            } catch (err) {
              console.error('❌ Error al conectar con backend:', err);

              if (err instanceof HttpErrorResponse) {
                if (err.status === 404) {
                  console.error('🔎 La ruta /actualizar-nombre no fue encontrada');
                } else if (err.status === 400) {
                  console.error('⚠️ Backend indica que faltan datos');
                } else {
                  console.error(`❗ Error HTTP ${err.status}`);
                }
              } else {
                console.error('❓ Error desconocido:', err);
              }
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async cambiarContrasena() {
    const alert = await this.alertController.create({
      header: 'Cambiar contraseña',
      cssClass: 'custom-alert',
      inputs: [
        { name: 'oldPassword', type: 'password', placeholder: 'Contraseña actual' },
        { name: 'newPassword', type: 'password', placeholder: 'Nueva contraseña' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Aceptar',
          handler: async data => {
            const oldPass = data.oldPassword.trim();
            const newPass = data.newPassword.trim();
            const email = await this.storage.get('userEmail');

            if (!oldPass || !newPass || !email) {
              this.mostrarAlerta('Faltan datos para cambiar la contraseña.');
              return;
            }

            try {
              const response: any = await this.http.post(`${environment.apiUrl}/api/usuarios/cambiar-contrasena`, {
                email,
                contrasena_actual: oldPass,
                nueva_contrasena: newPass
              }).toPromise();

              if (response.success) {
                this.mostrarAlerta('✅ Tu contraseña fue actualizada exitosamente.');
              } else {
                this.mostrarAlerta('❌ ' + response.message);
              }
            } catch (error) {
              console.error('Error:', error);
              this.mostrarAlerta('❌ Error al conectar con el servidor.');
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async mostrarAlerta(mensaje: string) {
    const alert = await this.alertController.create({
      header: 'Aviso',
      message: mensaje,
      buttons: ['OK'],
    });
    await alert.present();
  }

  async cerrarSesion() {
    const alert = await this.alertController.create({
      header: 'Cerrar sesión',
      message: '¿Estás seguro de que quieres cerrar sesión?',
      cssClass: 'custom-alert',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Sí',
          handler: async () => {

            await this.storage.remove('id_member');
            await this.storage.remove('nombreUsuario');
            await this.storage.remove('diasCompletados');
            await this.storage.remove('semana_completada');
            await this.storage.remove('comidas_ultimo_dia_completado');
            await this.storage.remove('userEmail');
            await this.storage.remove('userData');
            await this.storage.remove('perfilRegistrado');
            await this.storage.remove('id_genero');
            await this.storage.remove('rutinaGenerada');
            
            console.log('Sesión cerrada');
            this.navCtrl.navigateRoot('/login');
          },
        },
      ],
    });
    await alert.present();
  }
}
