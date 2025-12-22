import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, of, Subject, combineLatest } from 'rxjs';
import { map, switchMap, catchError, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';

const OPEN_LIBRARY_API_URL = 'https://openlibrary.org/subjects';

@Component({
  selector: 'app-search',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class Search implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private http = inject(HttpClient);
  private searchQuery$ = new BehaviorSubject<string>('');
  private selectedCategory$ = new BehaviorSubject<string>('fiction');
  private selectedSubjectFilter$ = new BehaviorSubject<string>('');
  
  allBooks$: Observable<any> = of([]);
  filteredBooks$: Observable<any> = of([]);
  categories: string[] = ['fiction', 'science', 'history', 'biography', 'philosophy', 'poetry', 'drama', 'mystery'];
  allSubjects: string[] = [];
  loading = false;
  selectedCategory = 'fiction';

  constructor() {
    console.log('Search component constructor called');
  }

  ngOnInit(): void {
    console.log('Search component ngOnInit called');
    
    // Load books by category
    this.allBooks$ = combineLatest([this.selectedCategory$, this.searchQuery$]).pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((result: [string, string]) => {
        const [category, query] = result;
        this.loading = true;
        const url = `${OPEN_LIBRARY_API_URL}/${category}.json?limit=50`;
        console.log('Fetching books from:', url);
        
        return this.http.get<any>(url).pipe(
          map((response: any) => {
            this.loading = false;
            console.log('Full API Response:', response);
            
            if (response?.works) {
              let books = response.works;
              
              // Extract all unique subjects
              const subjectsSet = new Set<string>();
              books.forEach((book: any) => {
                if (book.subject) {
                  book.subject.forEach((subj: string) => {
                    if (subj && typeof subj === 'string' && subj.length < 50) {
                      subjectsSet.add(subj);
                    }
                  });
                }
              });
              this.allSubjects = [...subjectsSet].sort().slice(0, 100);
              
              // Filter by search query if provided
              if (query && query.trim()) {
                const queryLower = query.toLowerCase();
                books = books.filter((book: any) => 
                  book.title?.toLowerCase().includes(queryLower) ||
                  book.authors?.some((a: any) => a.name?.toLowerCase().includes(queryLower))
                );
              }
              
              console.log('Books Results:', books);
              console.log('Number of books:', books.length);
              return books;
            }
            console.warn('No books works found in response');
            return [];
          }),
          catchError((error: HttpErrorResponse) => {
            this.loading = false;
            console.error('Error fetching books:', error);
            return of([]);
          })
        );
      }),
      takeUntil(this.destroy$)
    );

    // Apply subject filter
    this.filteredBooks$ = combineLatest([this.allBooks$, this.selectedSubjectFilter$]).pipe(
      map((result: [any[], string]) => {
        const [books, subjectFilter] = result;
        if (!subjectFilter) {
          return books;
        }
        const filterLower = subjectFilter.toLowerCase();
        return books.filter((book: any) => 
          book.subject?.some((subj: any) => {
            if (typeof subj === 'string') {
              return subj.toLowerCase().includes(filterLower);
            }
            return false;
          })
        );
      }),
      takeUntil(this.destroy$)
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  search(query: string): void {
    console.log('Search method called with query:', query);
    this.searchQuery$.next(query || '');
  }

  selectCategory(category: string): void {
    console.log('Category selected:', category);
    this.selectedCategory = category;
    this.selectedCategory$.next(category);
    this.selectedSubjectFilter$.next(''); // Reset subject filter when category changes
  }

  filterBySubject(subject: string): void {
    console.log('Subject filter selected:', subject);
    this.selectedSubjectFilter$.next(subject);
  }

  clearFilters(): void {
    this.selectedSubjectFilter$.next('');
    this.searchQuery$.next('');
  }

  getAuthors(book: any): string {
    if (!book.authors || book.authors.length === 0) {
      return 'Unknown Author';
    }
    return book.authors.map((a: any) => a.name).join(', ');
  }

  getCoverImage(book: any): string {
    if (book.cover_id) {
      return `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`;
    }
    return 'https://via.placeholder.com/200x300?text=No+Image';
  }

  getBookUrl(book: any): string {
    if (book.key) {
      return `https://openlibrary.org${book.key}`;
    }
    return '#';
  }

  getSubjects(book: any): string[] {
    if (!book.subject || !(book.subject instanceof Array)) {
      return [];
    }
    return book.subject.slice(0, 3); // Show first 3 subjects
  }
}
