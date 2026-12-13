/**
 * File: not-found.component.ts
 * Author: Clifford Smith
 * Date: 12/12/2026
 * Description: Week 8 fix: friendly "page not found" screen so a mistyped URL shows a message
 *              and a way back instead of a blank page.
 */

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h1>Page Not Found</h1>
    <p>Sorry, that page does not exist.</p>
    <p><a routerLink="/" class="button">Back to Home</a></p>
  `,
  styles: ``
})
export class NotFoundComponent {}
