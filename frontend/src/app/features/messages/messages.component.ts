import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { finalize, Subscription } from 'rxjs';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import { smartFilter, paginate } from '../../shared/utils/smart-filter';
import { MessageRecipient, MessagesApiService, Message } from '../../core/services/messages-api.service';
import { FamilleApiService } from '../../core/services/famille-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { UnreadMessagesService } from '../../core/services/unread-messages.service';
import { ChatSocketService, SocketNewMessage } from '../../core/services/chat-socket.service';
import { TranslationService } from '../../core/services/translation.service';

type DestMode = 'PARENT' | 'ENSEIGNANT' | 'tous';

type RecipientOption = {
  _id: string;
  email: string;
  nom: string | null;
  prenom: string | null;
  roles: string[];
  reason?: string;
  channel?: string;
};

type ParentRecipientGroup = {
  key: string;
  title: string;
  description: string;
  emoji: string;
  items: RecipientOption[];
};

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, PaginationComponent],
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.scss'],
})
export class MessagesComponent implements OnInit, OnDestroy {
  private messagesApi    = inject(MessagesApiService);
  private familleApi     = inject(FamilleApiService);
  readonly auth          = inject(AuthService);
  private confirmSvc     = inject(ConfirmService);
  private unreadMessages = inject(UnreadMessagesService);
  private chatSocket     = inject(ChatSocketService);
  private route          = inject(ActivatedRoute);
  readonly ts            = inject(TranslationService);

  private socketSubs: Subscription[] = [];

  readonly ecoleId = this.auth.currentUser()?.ecoleId ?? '';
  readonly currentRoles = computed(() => this.auth.currentUser()?.roles ?? []);
  readonly isParentOnly = computed(() => {
    const roles = this.currentRoles();
    return roles.includes('PARENT') &&
      !roles.some((role) => ['ENSEIGNANT', 'DIRECTEUR', 'ADMIN', 'ATSEM'].includes(role));
  });

  activeTab = signal<'inbox' | 'sent'>('inbox');
  inbox = signal<Message[]>([]);
  sent = signal<Message[]>([]);
  unreadCount = signal(0);
  showCompose = signal(false);

  newSujet        = signal('');
  newCorps        = signal('');
  newDestinataire = signal('');   // userId sélectionné
  newDestinataires = signal<string[]>([]);

  // Sélecteur de destinataire
  destMode    = signal<DestMode>('PARENT');
  destSearch  = signal('');
  usersList   = signal<RecipientOption[]>([]);
  usersLoading = signal(false);

  readonly destModeOptions: { value: DestMode; label: string }[] = [
    { value: 'PARENT',     label: 'Parents' },
    { value: 'ENSEIGNANT', label: 'Enseignants' },
    { value: 'tous',       label: 'Tous les utilisateurs' },
  ];

  filteredUsers = computed(() => {
    const q = this.destSearch().toLowerCase();
    const myId = this.auth.currentUser()?.userId;
    return this.usersList().filter((u) =>
      u._id !== myId &&
      (!q ||
        u.email.toLowerCase().includes(q) ||
        (u.nom ?? '').toLowerCase().includes(q) ||
        (u.prenom ?? '').toLowerCase().includes(q)),
    );
  });
  parentRecipientGroups = computed<ParentRecipientGroup[]>(() => {
    if (!this.isParentOnly()) return [];
    const groups: Array<Omit<ParentRecipientGroup, 'items'>> = [
      {
        key: 'enseignant',
        title: 'Enseignant',
        description: 'Pour le suivi de classe, les devoirs et les absences.',
        emoji: '🧑‍🏫',
      },
      {
        key: 'direction',
        title: 'Direction',
        description: 'Pour les demandes administratives ou les situations sensibles.',
        emoji: '🏫',
      },
      {
        key: 'vie_scolaire',
        title: 'Vie scolaire',
        description: 'Pour le suivi quotidien, l’assiduité et l’organisation.',
        emoji: '📋',
      },
    ];

    return groups
      .map((group) => ({
        ...group,
        items: this.filteredUsers().filter((user) => (user.channel ?? 'general') === group.key),
      }))
      .filter((group) => group.items.length > 0);
  });

  selectedUser = computed(() =>
    this.usersList().find((u) => u._id === this.newDestinataire()) ?? null,
  );
  selectedUsers = computed(() => {
    const ids = new Set(this.newDestinataires());
    return this.usersList().filter((u) => ids.has(u._id));
  });

  composeTitle(): string {
    return this.isParentOnly() ? 'Contacter l’école' : this.ts.t('messages.composerTitre');
  }

  loading = signal(false);
  error   = signal<string | null>(null);
  success = signal<string | null>(null);

  searchInbox = signal('');
  searchSent  = signal('');
  inboxPage   = signal(1);
  sentPage    = signal(1);
  readonly PAGE_SIZE = 10;

  filteredInbox = computed(() => smartFilter(this.inbox(), this.searchInbox(), ['sujet', 'expediteurEmail', 'expediteurId']));
  filteredSent  = computed(() => smartFilter(this.sent(),  this.searchSent(),  ['sujet', 'destinataireEmail', 'destinataireId']));
  pagedInbox    = computed(() => paginate(this.filteredInbox(), this.inboxPage(), this.PAGE_SIZE));
  pagedSent     = computed(() => paginate(this.filteredSent(),  this.sentPage(),  this.PAGE_SIZE));

  onSearchInbox(q: string): void { this.searchInbox.set(q); this.inboxPage.set(1); }
  onSearchSent(q: string): void  { this.searchSent.set(q);  this.sentPage.set(1); }

  ngOnInit(): void {
    this.loadInbox();
    this.loadUnread();
    this.subscribeToSocket();
    this.handleQueryParams();
  }

  private handleQueryParams(): void {
    const toId = this.route.snapshot.queryParamMap.get('to');
    if (!toId) return;
    this.showCompose.set(true);
    if (this.isParentOnly()) {
      this.loadUsers(this.destMode(), toId);
      return;
    }
    this.destMode.set('tous');
    this.loadUsers('tous', toId);
  }

  private loadStaffUsers(mode: DestMode, selectUserId?: string): void {
    const role = mode === 'tous' ? undefined : mode;
    this.familleApi.listUsers(role).subscribe({
      next: (users) => {
        this.usersList.set(users);
        this.usersLoading.set(false);
        const found = users.find(u => u._id === selectUserId);
        if (found) {
          this.newDestinataire.set(found._id);
          this.newDestinataires.set([found._id]);
        }
      },
      error: () => this.usersLoading.set(false),
    });
  }

  ngOnDestroy(): void {
    this.socketSubs.forEach((s) => s.unsubscribe());
  }

  private subscribeToSocket(): void {
    const newMsgSub = this.chatSocket.newMessage$.subscribe((msg: SocketNewMessage) => {
      const myId = this.auth.currentUser()?.userId;
      if (msg.destinataireId !== myId) return;
      // Ajout en tête de boîte de réception sans recharger
      const asMessage: Message = {
        _id:             msg._id,
        sujet:           msg.sujet,
        corps:           msg.corps,
        expediteurId:    msg.expediteurId,
        expediteurEmail: msg.expediteurEmail,
        expediteurRole:  msg.expediteurRole,
        destinataireId:  msg.destinataireId,
        lu:              false,
        createdAt:       msg.createdAt,
      };
      this.inbox.update((msgs) => [asMessage, ...msgs]);
      this.unreadMessages.increment();
    });

    const readSub = this.chatSocket.messageRead$.subscribe(({ messageId }) => {
      this.sent.update((msgs) =>
        msgs.map((m) => m._id === messageId ? { ...m, lu: true } : m)
      );
    });

    this.socketSubs.push(newMsgSub, readSub);
  }

  openCompose(): void {
    this.showCompose.set(!this.showCompose());
    if (this.showCompose()) {
      this.loadUsers(this.isParentOnly() ? 'tous' : this.destMode());
    } else {
      this.newDestinataire.set('');
      this.newDestinataires.set([]);
      this.newSujet.set('');
      this.newCorps.set('');
      this.destSearch.set('');
    }
  }

  setDestMode(mode: DestMode): void {
    if (this.isParentOnly()) {
      return;
    }
    this.destMode.set(mode);
    this.newDestinataire.set('');
    this.newDestinataires.set([]);
    this.destSearch.set('');
    this.loadUsers(mode);
  }

  toggleDestinataire(id: string): void {
    this.newDestinataires.update((ids) =>
      ids.includes(id) ? ids.filter((current) => current !== id) : [...ids, id],
    );
    this.newDestinataire.set(id);
  }

  loadUsers(mode: DestMode, selectUserId?: string): void {
    this.usersLoading.set(true);
    if (!this.isParentOnly()) {
      this.loadStaffUsers(mode, selectUserId);
      return;
    }

    this.messagesApi.getAllowedRecipients().subscribe({
      next: (data) => {
        this.usersList.set(data);
        this.usersLoading.set(false);
        const found = data.find(u => u._id === selectUserId);
        if (found) {
          this.newDestinataire.set(found._id);
          this.newDestinataires.set([found._id]);
        } else if (selectUserId) {
          this.error.set("Ce destinataire n'est pas autorisé pour votre compte parent.");
        }
      },
      error: () => this.usersLoading.set(false),
    });
  }

  loadInbox(): void {
    this.loading.set(true);
    this.error.set(null);

    this.messagesApi
      .getInbox(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.inbox.set(data),
        error: () => this.error.set('Impossible de charger la boîte de réception.'),
      });
  }

  loadSent(): void {
    this.loading.set(true);
    this.error.set(null);

    this.messagesApi
      .getSent(this.ecoleId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.sent.set(data),
        error: () => this.error.set('Impossible de charger les messages envoyés.'),
      });
  }

  loadUnread(): void {
    this.unreadMessages.refresh(this.ecoleId);
  }

  switchTab(tab: 'inbox' | 'sent'): void {
    this.activeTab.set(tab);
    if (tab === 'inbox') {
      this.loadInbox();
    } else {
      this.loadSent();
    }
  }

  async sendMessage(): Promise<void> {
    const destinataireIds = this.newDestinataires().length ? this.newDestinataires() : this.newDestinataire() ? [this.newDestinataire()] : [];
    if (destinataireIds.length === 0 || !this.newSujet() || !this.newCorps()) {
      return;
    }
    const ok = await this.confirmSvc.confirm({ title: 'Envoyer le message', message: `Envoyer "${this.newSujet()}" à ${destinataireIds.length} destinataire(s) ?` });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.messagesApi
      .send({
        ecoleId: this.ecoleId,
        destinataireIds,
        sujet: this.newSujet(),
        corps: this.newCorps(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.success.set('Message envoyé.');
          this.showCompose.set(false);
          this.newSujet.set('');
          this.newCorps.set('');
          this.newDestinataire.set('');
          this.newDestinataires.set([]);
          this.loadUnread();
        },
        error: () => this.error.set("Impossible d'envoyer le message."),
      });
  }

  markRead(id: string): void {
    const msg = this.inbox().find(m => m._id === id);
    if (!msg || msg.lu) return;  // déjà lu, rien à faire

    this.messagesApi.markAsRead(id).subscribe({
      next: () => {
        this.inbox.update(msgs => msgs.map(m => m._id === id ? { ...m, lu: true } : m));
        this.unreadMessages.decrement();  // mise à jour immédiate du badge nav
      },
      error: () => {},
    });
  }

  async deleteMsg(id: string): Promise<void> {
    const ok = await this.confirmSvc.confirm({ title: 'Supprimer le message', message: 'Supprimer définitivement ce message ?', confirmLabel: 'Supprimer', type: 'danger' });
    if (!ok) return;
    this.messagesApi.deleteMessage(id).subscribe({
      next: () => {
        this.inbox.update((msgs) => msgs.filter((m) => m._id !== id));
        this.sent.update((msgs) => msgs.filter((m) => m._id !== id));
      },
      error: () => this.error.set('Impossible de supprimer le message.'),
    });
  }
}
