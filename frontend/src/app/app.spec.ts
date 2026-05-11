import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

// jsdom n'a pas fetch — on le mocke globalement pour les composants qui l'utilisent
global.fetch = jest.fn().mockResolvedValue({ blob: () => Promise.resolve(new Blob()) }) as jest.Mock;

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
