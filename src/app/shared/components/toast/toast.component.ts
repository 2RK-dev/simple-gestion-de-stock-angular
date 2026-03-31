import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast-' + toast.type" role="alert">
          <span class="toast-message">{{ toast.message }}</span>
          <button class="toast-close" (click)="toastService.remove(toast.id)" aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      pointer-events: none;
    }
    .toast {
      pointer-events: auto;
      min-width: 280px;
      max-width: 400px;
      padding: 0.75rem 1rem;
      border-radius: 6px;
      background: var(--surface-2);
      border: 1px solid var(--border-2);
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      animation: slideIn 0.2s ease;
    }
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    .toast-success {
      border-left: 4px solid var(--success);
    }
    .toast-error {
      border-left: 4px solid var(--danger);
    }
    .toast-info {
      border-left: 4px solid var(--accent);
    }
    .toast-warning {
      border-left: 4px solid var(--warning);
    }
    .toast-message {
      font-size: 0.875rem;
      color: var(--text);
    }
    .toast-close {
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      padding: 0.25rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.15s;
    }
    .toast-close:hover {
      color: var(--text);
    }
  `]
})
export class ToastComponent {
  protected readonly toastService = inject(ToastService);
}
