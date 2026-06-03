import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { NotificationSettingsComponent } from './notification-settings.component';
import {
  NotificationsApiService,
  NotificationSettings,
} from '../../core/services/notifications-api.service';
import { NotificationsRealtimeService } from '../../core/services/notifications-realtime.service';
import { AuthService } from '../../core/auth/auth.service';

const SETTINGS: NotificationSettings = {
  presence: true,
  absence: true,
  photo: true,
  message: true,
  evenement: true,
  devoir: true,
};

describe('NotificationSettingsComponent', () => {
  let fixture: ComponentFixture<NotificationSettingsComponent>;
  let api: { getSettings: jest.Mock; updateSettings: jest.Mock };

  beforeEach(async () => {
    api = {
      getSettings: jest.fn().mockReturnValue(of(SETTINGS)),
      updateSettings: jest.fn().mockReturnValue(of({ ...SETTINGS, photo: false })),
    };

    await TestBed.configureTestingModule({
      imports: [NotificationSettingsComponent],
      providers: [
        { provide: NotificationsApiService, useValue: api },
        {
          provide: NotificationsRealtimeService,
          useValue: { settingsUpdated$: new Subject<NotificationSettings>() },
        },
        { provide: AuthService, useValue: { currentUser: () => ({ ecoleId: 'ecole-1' }) } },
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationSettingsComponent);
    fixture.detectChanges();
  });

  it('affiche les six préférences', () => {
    const rows = fixture.debugElement.queryAll(By.css('.pref-row'));
    expect(rows).toHaveLength(6);
    expect(fixture.nativeElement.textContent).toContain('Photos');
  });

  it('enregistre une préférence modifiée', () => {
    const photoInput = fixture.debugElement.queryAll(By.css('.pref-input'))[2]
      .nativeElement as HTMLInputElement;
    photoInput.checked = false;
    photoInput.dispatchEvent(new Event('change'));

    expect(api.updateSettings).toHaveBeenCalledWith('ecole-1', { photo: false });
  });
});
