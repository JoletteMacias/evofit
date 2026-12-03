import { environment } from 'src/environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FormulariosService {

  private API_URL = `${environment.apiUrl}/api`;

  constructor(private http: HttpClient) { }

  //Guardar Dieta
  guardarDieta(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/guardar-dieta`, data);
  }
  verificarDieta(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/verificar-dieta`, data);
  }
  //Guardar Perfil
  guardarPerfil(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/guardar-perfil`, data);
  }
  verificarPerfil(data: any) {
  return this.http.post(`${this.API_URL}/verificar-perfil`, data);
}

  //Guardar Plan Alimenticio
  guardarPlan(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/guardar-plan`, data);
  }
  //Guardar Rutina
  guardarRutina(data: any): Observable<any> {
    return this.http.post(`${this.API_URL}/guardar-rutina`, data);
  }
  // Generar rutina personalizada y automática
  generarRutina(data: any) {
  return this.http.post(`${this.API_URL}/generar-rutina`, data);
  }
  verificarRutinaGenerada(data: any): Observable<any> {
  return this.http.post(`${this.API_URL}/verificar-rutina-generada`, data);
}


}
