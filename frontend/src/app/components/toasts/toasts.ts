import { Component, inject } from '@angular/core';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-toasts',
  template: `
    <div class="toasts" aria-live="polite">
      @for (n of notifications.notifications(); track n.id) {
        <div class="toast toast-{{ n.type }}" role="status">
          <span>{{ n.message }}</span>
          <button type="button" aria-label="Fermer" (click)="notifications.fermer(n.id)">×</button>
        </div>
      }
    </div>  <!-- affiche les msg "reservation confirme" ou "erreur " -->
  `,
})
export class Toasts {
  protected notifications = inject(NotificationService);
}
