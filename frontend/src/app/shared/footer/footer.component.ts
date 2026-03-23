import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="app-footer">
      <span class="footer-logo">LadoniSô ENT</span>
      <div class="footer-meta">
        <span class="footer-version">v0.0.1</span>
        <span class="footer-sep">·</span>
        <span class="footer-credit">ADAMAS ©2026 🌍</span>
      </div>
    </footer>
  `,
})
export class FooterComponent {}
