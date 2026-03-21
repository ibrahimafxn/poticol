import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { GalerieApiService, GaleriePhoto } from '../../core/services/galerie-api.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';

@Component({
  selector: 'app-galerie',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './galerie.component.html',
})
export class GalerieComponent implements OnInit {
  private galerieApi  = inject(GalerieApiService);
  private sectionsApi = inject(SectionsApiService);
  readonly auth       = inject(AuthService);
  private confirmSvc  = inject(ConfirmService);

  readonly ecoleId  = this.auth.currentUser()?.ecoleId ?? '';
  readonly isEditor = computed(() =>
    this.auth.hasRole('DIRECTEUR') || this.auth.hasRole('ADMIN') || this.auth.hasRole('ENSEIGNANT')
  );

  photos   = signal<GaleriePhoto[]>([]);
  sections = signal<Section[]>([]);
  loading  = signal(false);
  uploading = signal(false);
  error    = signal<string | null>(null);

  // Lightbox
  lightboxPhoto = signal<GaleriePhoto | null>(null);

  // Form
  showForm   = signal(false);
  formAlbum  = signal('');
  formLegende = signal('');
  formSection = signal('');
  selectedFile = signal<File | null>(null);
  previewUrl   = signal<string | null>(null);

  // Filtres
  filterAlbum   = signal('');
  filterSection = signal('');

  albums = computed(() => [...new Set(this.photos().map((p) => p.album))].sort());

  filteredPhotos = computed(() => {
    let list = this.photos();
    if (this.filterAlbum())   list = list.filter((p) => p.album === this.filterAlbum());
    if (this.filterSection()) list = list.filter((p) => p.sectionId === this.filterSection());
    return list;
  });

  // Groupement par album
  photosByAlbum = computed(() => {
    const map = new Map<string, GaleriePhoto[]>();
    for (const p of this.filteredPhotos()) {
      if (!map.has(p.album)) map.set(p.album, []);
      map.get(p.album)!.push(p);
    }
    return [...map.entries()].map(([album, photos]) => ({ album, photos }));
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.sectionsApi.getByEcole(this.ecoleId).subscribe({ next: (s) => this.sections.set(s) });
    this.galerieApi.getByEcole(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (photos) => this.photos.set(photos),
        error: () => this.error.set('Impossible de charger la galerie.'),
      });
  }

  onFileSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.selectedFile.set(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => this.previewUrl.set(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      this.previewUrl.set(null);
    }
  }

  async uploadPhoto(): Promise<void> {
    const file = this.selectedFile();
    if (!file || !this.formAlbum().trim()) return;

    const fd = new FormData();
    fd.append('photo', file);
    fd.append('ecoleId', this.ecoleId);
    fd.append('album', this.formAlbum().trim());
    if (this.formLegende().trim()) fd.append('legende', this.formLegende().trim());
    if (this.formSection()) fd.append('sectionId', this.formSection());

    this.uploading.set(true);
    this.galerieApi.addPhoto(fd)
      .pipe(finalize(() => this.uploading.set(false)))
      .subscribe({
        next: (photo) => {
          this.photos.update((list) => [photo, ...list]);
          this.showForm.set(false);
          this.formAlbum.set('');
          this.formLegende.set('');
          this.formSection.set('');
          this.selectedFile.set(null);
          this.previewUrl.set(null);
        },
        error: () => this.error.set('Erreur lors de l\'upload.'),
      });
  }

  async deletePhoto(p: GaleriePhoto): Promise<void> {
    const ok = await this.confirmSvc.confirm({
      title: 'Supprimer la photo',
      message: `Supprimer cette photo de l'album "${p.album}" ?`,
      confirmLabel: 'Supprimer',
      type: 'danger',
    });
    if (!ok) return;
    this.galerieApi.delete(p._id).subscribe({
      next: () => {
        this.photos.update((list) => list.filter((x) => x._id !== p._id));
        if (this.lightboxPhoto()?._id === p._id) this.lightboxPhoto.set(null);
      },
    });
  }

  openLightbox(p: GaleriePhoto): void  { this.lightboxPhoto.set(p); }
  closeLightbox(): void                { this.lightboxPhoto.set(null); }

  sectionNom(id: string | null): string {
    if (!id) return '';
    return this.sections().find((s) => s._id === id)?.nom ?? '';
  }
}
