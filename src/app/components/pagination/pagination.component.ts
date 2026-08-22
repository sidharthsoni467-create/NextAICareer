import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss'
})
export class PaginationComponent implements OnChanges {
  @Input() currentPage: number = 1;
  @Input() totalPages: number = 1;
  @Input() total: number = 0;
  @Input() itemsPerPage: number = 10;
  @Input() showInfo: boolean = true;
  @Input() showJumpToPage: boolean = false;
  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  visiblePages: (number | string)[] = [];
  jumpToPageInput: number = 1;

  // Common page size options
  pageSizeOptions = [5, 10, 20, 50];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['currentPage'] || changes['totalPages']) {
      this.visiblePages = this.getVisiblePages();
      this.jumpToPageInput = this.currentPage;
    }
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }

  onPageSizeChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    const newSize = target?.value ? +target.value : this.itemsPerPage;
    if (newSize !== this.itemsPerPage) {
      this.pageSizeChange.emit(newSize);
    }
  }

  onJumpToPage() {
    const page = Math.max(1, Math.min(this.totalPages, this.jumpToPageInput));
    if (page !== this.currentPage) {
      this.onPageChange(page);
    }
  }

  getVisiblePages(): (number | string)[] {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 7;

    if (this.totalPages <= maxVisiblePages) {
      // Show all pages if total pages is small
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      // Calculate start and end pages around current page
      let start = Math.max(2, this.currentPage - 2);
      let end = Math.min(this.totalPages - 1, this.currentPage + 2);

      // Adjust start and end to show more pages when possible
      if (end - start < 4) {
        if (start === 2) {
          end = Math.min(this.totalPages - 1, start + 4);
        } else if (end === this.totalPages - 1) {
          start = Math.max(2, end - 4);
        }
      }

      // Add ellipsis before start if needed
      if (start > 2) {
        pages.push('...');
      }

      // Add pages around current page
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      // Add ellipsis after end if needed
      if (end < this.totalPages - 1) {
        pages.push('...');
      }

      // Always show last page
      if (this.totalPages > 1) {
        pages.push(this.totalPages);
      }
    }

    return pages;
  }

  getStartItem(): number {
    return (this.currentPage - 1) * this.itemsPerPage + 1;
  }

  getEndItem(): number {
    const end = this.currentPage * this.itemsPerPage;
    return end > this.total ? this.total : end;
  }

  // Navigation methods
  goToFirst() {
    this.onPageChange(1);
  }

  goToLast() {
    this.onPageChange(this.totalPages);
  }

  goToPrevious() {
    this.onPageChange(this.currentPage - 1);
  }

  goToNext() {
    this.onPageChange(this.currentPage + 1);
  }

  // Utility methods
  get hasPrevious(): boolean {
    return this.currentPage > 1;
  }

  get hasNext(): boolean {
    return this.currentPage < this.totalPages;
  }

  get isFirstPage(): boolean {
    return this.currentPage === 1;
  }

  get isLastPage(): boolean {
    return this.currentPage === this.totalPages;
  }
}