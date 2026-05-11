import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { finalize, Subscription } from 'rxjs';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import { smartFilter, paginate } from '../../shared/utils/smart-filter';
import { MessagesApiService, Message } from '../../core/services/messages-api.service';
import { FamilleApiService, ParentCompte } from '../../core/services/famille-api.service';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { UnreadMessagesService } from '../../core/services/unread-messages.service';
import { ChatSocketService, SocketNewMessage } from '../../core/services/chat-socket.service';
import { TranslationService } from '../../core/services/translation.service';

type DestMode = 'PARENT' | 'ENSEIGNANT' | 'tous';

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

  activeTab = signal<'inbox' | 'sent'>('inbox');
  inbox = signal<Message[]>([]);
  sent = signal<Message[]>([]);
  unreadCount = signal(0);
  showCompose = signal(false);

  newSujet        = signal('');
  newCorps        = signal('');
  newDestinataire = signal('');   // userId sélectionné

  // Sélecteur de destinataire
  destMode    = signal<DestMode>('PARENT');
  destSearch  = signal('');
  usersList   = signal<ParentCompte[]>([]);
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

  selectedUser = computed(() =>
    this.usersList().find((u) => u._id === this.newDestinataire()) ?? null,
  );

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
    this.destMode.set('tous');
    this.showCompose.set(true);
    this.usersLoading.set(true);
    this.familleApi.listUsers(undefined).subscribe({
      next: (users) => {
        this.usersList.set(users);
        this.usersLoading.set(false);
        const found = users.find(u => u._id === toId);
        if (found) this.newDestinataire.set(found._id);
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
      this.loadUsers(this.destMode());
    } else {
      this.newDestinataire.set('');
      this.newSujet.set('');
      this.newCorps.set('');
      this.destSearch.set('');
    }
  }

  setDestMode(mode: DestMode): void {
    this.destMode.set(mode);
    this.newDestinataire.set('');
    this.destSearch.set('');
    this.loadUsers(mode);
  }

  loadUsers(mode: DestMode): void {
    this.usersLoading.set(true);
    const role = mode === 'tous' ? undefined : mode;
    this.familleApi.listUsers(role).subscribe({
      next: (data) => { this.usersList.set(data); this.usersLoading.set(false); },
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
    if (!this.newDestinataire() || !this.newSujet() || !this.newCorps()) {
      return;
    }
    const ok = await this.confirmSvc.confirm({ title: 'Envoyer le message', message: `Envoyer "${this.newSujet()}" ?` });
    if (!ok) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.messagesApi
      .send({
        ecoleId: this.ecoleId,
        destinataireId: this.newDestinataire(),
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
