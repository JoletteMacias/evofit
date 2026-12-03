import { environment } from 'src/environments/environment';

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RecetasService {

  private apiUrl = `${environment.apiUrl}/api/recetas`;

  constructor(private http: HttpClient) { }

obtenerRecetasPersonalizadas(queryParams: string): Observable<any> {
  const url = queryParams ? `${this.apiUrl}/personalizadas?${queryParams}` : `${this.apiUrl}/personalizadas`;
  return this.http.get<any>(url);
}

}