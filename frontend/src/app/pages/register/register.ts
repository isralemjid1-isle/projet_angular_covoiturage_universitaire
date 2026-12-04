import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FieldError } from '../../components/field-error/field-error';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import {
  emailUniversitaireValidator,
  motsDePasseIdentiquesValidator,
  telephoneValidator,
} from '../../validators/covoit-validators';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, FieldError],
  templateUrl: './register.html',
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private notifications = inject(NotificationService);

  protected envoi = signal(false);

  protected form = this.fb.nonNullable.group(
    {
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(40)]],
      email: ['', [Validators.required, Validators.email, emailUniversitaireValidator()]],
      telephone: ['', [Validators.required, telephoneValidator()]],
      motDePasse: ['', [Validators.required, Validators.minLength(6)]],
      confirmation: ['', [Validators.required]],
    },
    { validators: motsDePasseIdentiquesValidator('motDePasse', 'confirmation') },
  );

  inscription() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nom, email, telephone, motDePasse } = this.form.getRawValue();
    this.envoi.set(true);
    this.auth
      .register({ nom: nom.trim(), email, telephone: telephone.replace(/\s/g, ''), motDePasse }).subscribe({
      next: ({ user }) => {
        this.notifications.succes(`Compte créé, bienvenue ${user.nom} !`);
        this.router.navigate(['/trajets']);
      },
      error: () => this.envoi.set(false),
    });
  }
}
