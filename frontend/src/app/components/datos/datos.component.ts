import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Storage } from '@ionic/storage-angular';
import { FormulariosService } from '../../services/formularios.service';

@Component({
  selector: 'app-datos',
  templateUrl: './datos.component.html',
  styleUrls: ['./datos.component.scss'],
  standalone: false,
})
export class DatosComponent implements OnInit {
  formulario!: FormGroup;
  mostrarFormulario: boolean = false;
  storageReady: boolean = false;
  id_member: number | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private storage: Storage,
    private formulariosService: FormulariosService
  ) {}

  async ngOnInit() {
    await this.storage.create();
    this.storageReady = true;

    this.id_member = await this.storage.get('id_member');

    if (!this.id_member) {
      alert('No se encontró el usuario. Intenta iniciar sesión.');
      await this.storage.clear();
      this.router.navigate(['/login']);
      return;
    }

    const tienePerfil = await this.verificarPerfil(this.id_member);

    if (tienePerfil) {
      this.router.navigate(['/plan']);
    } else {
      this.mostrarFormulario = true;
      this.inicializarFormulario();
    }
  }

  inicializarFormulario() {
    this.formulario = this.fb.group({
      edad: ['', Validators.required],
      genero: ['', Validators.required],
      peso: ['', Validators.required],
      estatura: ['', Validators.required],
      objetivo: ['', Validators.required],
    });
  }

  async verificarPerfil(id_member: number): Promise<boolean> {
    try {
      const respuesta: any = await this.formulariosService.verificarPerfil({ id_member }).toPromise();
      return respuesta?.tienePerfil === true;
    } catch (error) {
      console.error('❌ Error verificando perfil:', error);
      return false;
    }
  }

  async continuar() {
    if (!this.storageReady || !this.formulario.valid || !this.id_member) {
      alert('Completa todos los campos correctamente.');
      return;
    }

    const { edad, genero, peso, estatura, objetivo } = this.formulario.value;
    const id_genero = this.mapGeneroToId(genero);
    const id_objetivo = this.mapObjetivoToId(objetivo);

    try {
      await this.formulariosService.guardarPerfil({
        id_member: this.id_member,
        edad,
        peso,
        altura: estatura,
        id_genero
      }).toPromise();

      await this.formulariosService.guardarPlan({
        id_member: this.id_member,
        id_objetivo
      }).toPromise();

      await this.storage.set('perfilRegistrado', true);
      await this.storage.set('id_genero', id_genero);

      alert('Datos guardados correctamente.');
      this.router.navigate(['/plan']);
    } catch (error) {
      console.error('❌ Error al guardar datos:', error);
      alert('Error al guardar los datos');
    }
  }

  mapGeneroToId(genero: string): number {
    switch (genero.toLowerCase()) {
      case 'hombre': return 1;
      case 'mujer': return 2;
      default: return 3;
    }
  }

  mapObjetivoToId(objetivo: string): number {
    switch (objetivo.toLowerCase()) {
      case 'perder_peso': return 1;
      case 'ganar_masa': return 2;
      case 'mantener': return 3;
      default: return 0;
    }
  }

  async volver() {
    await this.storage.clear(); 
    this.router.navigate(['/login']);
  }
}
