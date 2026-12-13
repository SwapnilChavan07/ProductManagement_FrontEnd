import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges
} from '@angular/core';

@Component({
  selector: 'app-toast',
  standalone: true,
  templateUrl: './toast.html',
  styleUrl: './toast.css'
})
export class Toast implements OnChanges, OnDestroy {

  @Input() message = '';
  @Input() type: 'success' | 'error' = 'success';

  @Output() closed = new EventEmitter<void>();

  private timer?: ReturnType<typeof setTimeout>;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['message'] && this.message) {

      clearTimeout(this.timer);

      this.timer = setTimeout(() => {
        this.closed.emit();
      }, 3000);
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }
}