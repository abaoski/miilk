import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private tree: any = null;

  constructor(private http: HttpClient) {}

  async getTree() {
    if (!this.tree) {
      this.tree = await firstValueFrom(this.http.get(`${environment.apiUrl}location/tree`));
    }
    return this.tree;
  }

  async getRegions() {
    const tree = await this.getTree();
    return Object.keys(tree).sort();
  }

  async getProvinces(region: string) {
    const tree = await this.getTree();
    if (!tree[region]) return [];
    return Object.keys(tree[region])
      .filter(key => key !== 'population' && key !== 'class')
      .sort();
  }

  async getCities(region: string, province: string) {
    const tree = await this.getTree();
    if (!tree[region] || !tree[region][province]) return [];
    return Object.keys(tree[region][province])
      .filter(key => key !== 'population' && key !== 'class')
      .sort();
  }

  async getBarangays(region: string, province: string, city: string) {
    const tree = await this.getTree();
    if (!tree[region] || !tree[region][province] || !tree[region][province][city]) return [];
    return Object.keys(tree[region][province][city])
      .filter(key => key !== 'population' && key !== 'class')
      .sort();
  }
}
