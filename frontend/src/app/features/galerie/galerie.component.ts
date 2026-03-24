import { Component, inject, signal, computed, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { firstValueFrom, finalize } from 'rxjs';
import { GalerieApiService, GaleriePhoto } from '../../core/services/galerie-api.service';
import { SectionsApiService, Section } from '../../core/services/sections-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';

interface FileItem { file: File; legende: string; preview: string }

@Component({
  selector: 'app-galerie',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './galerie.component.html',
})
export class GalerieComponent implements OnInit, OnDestroy {
  private galerieApi  = inject(GalerieApiService);
  private sectionsApi = inject(SectionsApiService);
  readonly auth       = inject(AuthService);
  private confirmSvc  = inject(ConfirmService);

  readonly ecoleId  = this.auth.currentUser()?.ecoleId ?? '';
  readonly isEditor = computed(() =>
    this.auth.hasRole('DIRECTEUR') || this.auth.hasRole('ADMIN') || this.auth.hasRole('ENSEIGNANT')
  );
  readonly isParent = computed(() => this.auth.hasRole('PARENT'));

  photos    = signal<GaleriePhoto[]>([]);
  sections  = signal<Section[]>([]);
  loading   = signal(false);
  uploading = signal(false);
  error     = signal<string | null>(null);

  // Vue : 'grille' ou 'blog'
  viewMode = signal<'grille' | 'blog'>('grille');

  // Blog : album ouvert en détail
  selectedAlbum = signal<string | null>(null);

  // Diaporama
  slideshowIndex = signal<number>(0);
  private slideshowTimer: ReturnType<typeof setInterval> | null = null;

  // Lightbox
  lightboxIndex = signal<number>(-1);

  // Form
  showForm    = signal(false);
  formAlbum   = signal('');
  formSection = signal('');

  // Sélection multiple de fichiers
  selectedFiles  = signal<FileItem[]>([]);
  uploadProgress = signal<{ done: number; total: number } | null>(null);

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

  photosByAlbum = computed(() => {
    const map = new Map<string, GaleriePhoto[]>();
    for (const p of this.filteredPhotos()) {
      if (!map.has(p.album)) map.set(p.album, []);
      map.get(p.album)!.push(p);
    }
    return [...map.entries()].map(([album, photos]) => ({ album, photos }));
  });

  // Blog : album vedette (le plus récent)
  blogFeatured = computed(() => this.photosByAlbum()[0] ?? null);

  // Blog : reste des albums (après le premier)
  blogAlbums = computed(() =>
    this.photosByAlbum().slice(1).map(g => ({
      album: g.album,
      cover: g.photos[0],
      count: g.photos.length,
    }))
  );

  // Blog : photos de l'album sélectionné
  albumDetailPhotos = computed(() => {
    const album = this.selectedAlbum();
    if (!album) return [];
    return this.filteredPhotos().filter(p => p.album === album);
  });

  // Contexte de navigation lightbox
  lightboxContext = computed(() => {
    const album = this.selectedAlbum();
    return album
      ? this.filteredPhotos().filter(p => p.album === album)
      : this.filteredPhotos();
  });

  lightboxPhoto = computed(() => {
    const idx = this.lightboxIndex();
    if (idx < 0) return null;
    return this.lightboxContext()[idx] ?? null;
  });

  ngOnInit(): void {
    if (this.isParent()) this.viewMode.set('blog');
    this.loadData();
  }

  ngOnDestroy(): void { this.stopSlideshow(); }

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

  // ── Diaporama ────────────────────────────────────────────────────────

  startSlideshow(): void {
    this.stopSlideshow();
    this.slideshowTimer = setInterval(() => {
      const n = this.albumDetailPhotos().length;
      if (n > 1) this.slideshowIndex.update(i => (i + 1) % n);
    }, 4000);
  }

  stopSlideshow(): void {
    if (this.slideshowTimer) { clearInterval(this.slideshowTimer); this.slideshowTimer = null; }
  }

  goToSlide(i: number): void {
    this.slideshowIndex.set(i);
    this.startSlideshow();
  }

  nextSlide(): void {
    const n = this.albumDetailPhotos().length;
    this.slideshowIndex.update(i => (i + 1) % n);
    this.startSlideshow();
  }

  prevSlide(): void {
    const n = this.albumDetailPhotos().length;
    this.slideshowIndex.update(i => (i - 1 + n) % n);
    this.startSlideshow();
  }

  // ── Album ─────────────────────────────────────────────────────────────

  openAlbum(album: string): void {
    this.selectedAlbum.set(album);
    this.slideshowIndex.set(0);
    this.startSlideshow();
  }

  closeAlbum(): void {
    this.selectedAlbum.set(null);
    this.stopSlideshow();
  }

  // ── Upload ───────────────────────────────────────────────────────────

  onFileSelect(event: Event): void {
    const files = Array.from((event.target as HTMLInputElement).files ?? []);
    const items: FileItem[] = files.map(file => ({
      file,
      legende: '',
      preview: URL.createObjectURL(file),
    }));
    this.selectedFiles.update(existing => [...existing, ...items]);
    (event.target as HTMLInputElement).value = '';
  }

  updateLegende(index: number, value: string): void {
    this.selectedFiles.update(list => {
      const copy = [...list];
      copy[index] = { ...copy[index], legende: value };
      return copy;
    });
  }

  removeFile(index: number): void {
    this.selectedFiles.update(list => {
      URL.revokeObjectURL(list[index].preview);
      return list.filter((_, i) => i !== index);
    });
  }

  async uploadPhotos(): Promise<void> {
    const files = this.selectedFiles();
    if (!files.length || !this.formAlbum().trim()) return;

    this.uploading.set(true);
    this.uploadProgress.set({ done: 0, total: files.length });
    const added: GaleriePhoto[] = [];

    const album  = this.formAlbum().trim();
    const section = this.formSection();
    const secNom  = this.sectionNom(section || null);

    for (let i = 0; i < files.length; i++) {
      const { file, legende } = files[i];
      const legendeFinale = legende.trim() ||
        [album, secNom, `Photo ${i + 1}`].filter(Boolean).join(' · ');

      const fd = new FormData();
      fd.append('photo', file);
      fd.append('ecoleId', this.ecoleId);
      fd.append('album', album);
      fd.append('legende', legendeFinale);
      if (section) fd.append('sectionId', section);

      try {
        const photo = await firstValueFrom(this.galerieApi.addPhoto(fd));
        added.push(photo);
      } catch {
        this.error.set(`Erreur lors de l'upload de "${file.name}".`);
      }
      this.uploadProgress.set({ done: i + 1, total: files.length });
    }

    if (added.length) this.photos.update(list => [...added.reverse(), ...list]);
    this.showForm.set(false);
    this.formAlbum.set('');
    this.formSection.set('');
    this.selectedFiles.set([]);
    this.uploadProgress.set(null);
    this.uploading.set(false);
  }

  // ── Photo ────────────────────────────────────────────────────────────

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
        if (this.lightboxPhoto()?._id === p._id) this.lightboxIndex.set(-1);
      },
    });
  }

  openLightbox(p: GaleriePhoto): void {
    const idx = this.lightboxContext().findIndex(x => x._id === p._id);
    this.lightboxIndex.set(idx >= 0 ? idx : 0);
  }

  closeLightbox(): void { this.lightboxIndex.set(-1); }

  prevPhoto(): void {
    const n = this.lightboxContext().length;
    if (n === 0) return;
    this.lightboxIndex.update(i => (i - 1 + n) % n);
  }

  nextPhoto(): void {
    const n = this.lightboxContext().length;
    if (n === 0) return;
    this.lightboxIndex.update(i => (i + 1) % n);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    if (this.lightboxIndex() >= 0) {
      if (e.key === 'ArrowRight') this.nextPhoto();
      if (e.key === 'ArrowLeft')  this.prevPhoto();
      if (e.key === 'Escape')     this.closeLightbox();
      return;
    }
    if (this.selectedAlbum()) {
      if (e.key === 'ArrowRight') this.nextSlide();
      if (e.key === 'ArrowLeft')  this.prevSlide();
      if (e.key === 'Escape')     this.closeAlbum();
    }
  }

  sectionNom(id: string | null): string {
    if (!id) return '';
    return this.sections().find((s) => s._id === id)?.nom ?? '';
  }
}
