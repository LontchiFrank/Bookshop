import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

const GUTENDEX_API_URL = 'https://gutendex.com/books';

@Component({
  selector: 'app-details',
  imports: [CommonModule, RouterModule],
  templateUrl: './details.component.html',
  styleUrl: './details.component.scss',
})
export class Details {
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);

  book$: Observable<any> = this.route.params.pipe(
    switchMap((params) => {
      const url = `${GUTENDEX_API_URL}/${params['id']}`;
      return this.http.get<any>(url).pipe(
        map((response: any) => response)
      );
    })
  );
  
  // Mock data for comments and ratings (in a real app, this would come from a backend)
  comments = [
    { id: 1, user: 'John Doe', rating: 5, comment: 'Excellent book! Highly recommend.', date: '2024-01-15' },
    { id: 2, user: 'Jane Smith', rating: 4, comment: 'Great read, very engaging.', date: '2024-01-10' }
  ];
  
  averageRating = 4.5;
  isLoggedIn = false; // In a real app, this would check authentication status

  getAuthors(book: any): string {
    if (!book.authors || book.authors.length === 0) {
      return '';
    }
    return book.authors.map((a: any) => a.name).join(', ');
  }
}
