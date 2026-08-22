import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonCard } from '@ionic/angular/standalone';

@Component({
  selector: 'app-match-score',
  standalone: true,
  imports: [IonCard, CommonModule],
  templateUrl: './match-score.component.html',
  styleUrl: './match-score.component.scss'
})
export class MatchScoreComponent {
  @Input() score: any = 0;
  @Input() matchType: any = 'GOOD MATCH';
  @Input() additionalInfo?: string;

  // Constant radius of the circle
  readonly radius = 26;

  // Circumference of the progress circle
  get circumference(): number {
    return 2 * Math.PI * this.radius;
  }

  // Rounded score getter
  get roundedScore(): number {
    return Math.round(this.score);
  }

  // Stroke dash offset for the circular progress
  get strokeOffset(): number {
    return this.circumference - (this.roundedScore / 100) * this.circumference;
  }

  // CSS class based on rounded score
  getScoreClass(): string {
    if (this.roundedScore >= 95) return 'perfect-match';
    if (this.roundedScore >= 90) return 'strong-match';
    return 'good-match';
  }
}
