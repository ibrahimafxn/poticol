import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="app-footer">
      <span class="footer-logo">LadoniSô ENT</span>
      <span class="footer-sep">·</span>
      <span class="footer-version">v0.0.1</span>
      <span class="footer-sep">·</span>
      <span class="footer-credit">ADAMAS COP2026 🌍</span>
    </footer>
  `,
})
export class FooterComponent {}
