import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';
import { NavComponent } from './shared/nav/nav.component';
import { ConfirmModalComponent } from './shared/confirm-modal/confirm-modal.component';
import { ParentHeroComponent } from './shared/parent-hero/parent-hero.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavComponent, ConfirmModalComponent, ParentHeroComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly auth = inject(AuthService);
}
