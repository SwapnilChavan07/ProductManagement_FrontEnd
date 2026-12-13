// import { Component } from '@angular/core';
// import { RouterOutlet } from '@angular/router';

// @Component({
//   selector: 'app-root',
//   imports: [RouterOutlet],
//   templateUrl: './app.html',
//   styleUrl: './app.css'
// })
// export class App {
//   title = 'ProductManagement';
// }

import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Loading } from './shared/loading/loading';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    Loading
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}