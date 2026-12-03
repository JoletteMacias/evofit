import { Component } from '@angular/core';
import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false,
})
export class Tab2Page {
  gruposMusculares = [
    { nombre: 'Piernas', imagen: 'assets/imgs/piernas.png' },
    { nombre: 'Brazos', imagen: 'assets/imgs/brazos.png' },
    { nombre: 'Hombros', imagen: 'assets/imgs/hombros.png' },
    { nombre: 'Espalda', imagen: 'assets/imgs/espalda.png' },
    { nombre: 'Pecho', imagen: 'assets/imgs/pecho.png' },
    { nombre: 'Abdomen', imagen: 'assets/imgs/abdomen.png' }
  ];

  constructor(private navCtrl: NavController, private router: Router) {}

  irAEjercicios(nombreGrupo: string) {
    const mapaGrupo: any = {
      'Piernas': 1,
      'Brazos': 2,
      'Hombros': 3,
      'Espalda': 4,
      'Pecho': 5,
      'Abdomen': 6
    };

    const id_grupo = mapaGrupo[nombreGrupo];
    if (id_grupo) {
      this.router.navigate(['/tabs/tab2/ejercicios', id_grupo]);
    } else {
      console.error('Grupo muscular no válido:', nombreGrupo);
    }
  }
}
