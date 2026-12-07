import { Component, OnInit } from '@angular/core';
import { EventService } from '../event.service';
import { BUILD_DATE } from '../generated/build-info';

@Component({
  selector: 'app-update',
  templateUrl: './update.component.html',
    styleUrls: ['./update.component.scss'],
    standalone: false
})
export class UpdateComponent implements OnInit {

  readonly buildDate = new Date(BUILD_DATE).toLocaleString('de-DE');

  constructor(
    public _eventServer: EventService,
  ) { }

  ngOnInit(): void {
  }

}
