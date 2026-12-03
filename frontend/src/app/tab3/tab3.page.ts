import { Component } from '@angular/core';
import { NavController } from '@ionic/angular';
 import {  AlertController } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular'; // Asegúrate de importarlo


@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false,
})
export class Tab3Page {

constructor(
  private navCtrl: NavController,
  private alertCtrl: AlertController,
  private storage: Storage
) {}


async irAComidas(semana: number) {
  // Al inicio del método
const hoy = new Date();
const diaSemana = hoy.getDay(); // 1 = Lunes

if (semana > 1 && diaSemana !== 1) {
  const alerta = await this.alertCtrl.create({
    header: 'Espera al Lunes',
    message: `Podrás acceder a la Semana ${semana} a partir del próximo lunes.`,
    buttons: ['OK']
  });
  await alerta.present();
  return;
}

  await this.storage.create();
  const diasCompletados: boolean[] = await this.storage.get('diasCompletados') || [];

  const diasPorSemana = 7;
  
  // Para semana 1 no hay restricción
  if (semana > 1) {
    const inicio = (semana - 2) * diasPorSemana;
    const fin = inicio + diasPorSemana;

    // Si no hay suficientes días completados, bloquea el acceso
    const semanaAnteriorDias = diasCompletados.slice(inicio, fin);
    const completados = semanaAnteriorDias.length === diasPorSemana &&
                        semanaAnteriorDias.every(d => d === true);

    if (!completados) {
      const alerta = await this.alertCtrl.create({
        header: 'Acceso restringido',
        message: `Debes completar todos los días de la Semana ${semana - 1} antes de acceder a la Semana ${semana}.`,
        buttons: ['OK']
      });
      await alerta.present();
      return;
    }
  }

  this.navCtrl.navigateForward(`/tabs/tab3/comidas?semana=${semana}`);
}

}