import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

const OPEN_LIBRARY_API_URL = 'https://openlibrary.org/subjects';

@Component({
  selector: 'app-landing',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class Landing implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  latestBooks$: Observable<any> = of([]);
  discoverBooks$: Observable<any> = of([]);
  editorsPick$: Observable<any> = of([]);
  bestSeller$: Observable<any> = of([]);
  categories = [
    { name: 'Religion & Spirituality', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400' },
    { name: 'Teen & Young Adult', image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400' },
    { name: 'Biographies & Memoirs', image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400' },
    { name: 'Literature & Fiction', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400' },
    { name: 'Crime & Suspense', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400' },
    { name: 'Mystery & Thriller', image: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400' }
  ];
  
  email = '';

  ngOnInit(): void {
    // Load latest books (fiction)
    this.latestBooks$ = this.http.get<any>(`${OPEN_LIBRARY_API_URL}/fiction.json?limit=4`).pipe(
      map(res => res.works?.slice(0, 4) || []),
      catchError(() => of([]))
    );

    // Load discover books (fiction)
    this.discoverBooks$ = this.http.get<any>(`${OPEN_LIBRARY_API_URL}/fiction.json?limit=8`).pipe(
      map(res => res.works?.slice(0, 8) || []),
      catchError(() => of([]))
    );

    // Load editors pick (mystery)
    this.editorsPick$ = this.http.get<any>(`${OPEN_LIBRARY_API_URL}/mystery.json?limit=4`).pipe(
      map(res => res.works?.slice(0, 4) || []),
      catchError(() => of([]))
    );

    // Load best seller (fiction)
    this.bestSeller$ = this.http.get<any>(`${OPEN_LIBRARY_API_URL}/fiction.json?limit=1`).pipe(
      map(res => res.works?.[0] || null),
      catchError(() => of(null))
    );
  }

  getCoverImage(book: any): string {
    if (book?.cover_id) {
      return `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`;
    }
    return 'https://via.placeholder.com/200x300?text=No+Image';
  }

  getAuthors(book: any): string {
    if (!book?.authors || book.authors.length === 0) {
      return 'Unknown Author';
    }
    return book.authors.map((a: any) => a.name).join(', ');
  }

  getBookUrl(book: any): string {
    if (book?.key) {
      return `https://openlibrary.org${book.key}`;
    }
    return '#';
  }

  navigateToSearch(): void {
    this.router.navigate(['/search']);
  }

  subscribe(): void {
    if (this.email) {
      console.log('Subscribing with email:', this.email);
      // In a real app, this would send to a backend
      alert('Thank you for subscribing!');
      this.email = '';
    }
  }
}
