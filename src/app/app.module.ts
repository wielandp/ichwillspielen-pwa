import { BrowserModule } from '@angular/platform-browser';
import { NgModule, Injectable } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptorsFromDi } from "@angular/common/http";
import { ServiceWorkerModule } from '@angular/service-worker';
import { FormsModule } from "@angular/forms";
import { ClipboardModule } from '@angular/cdk/clipboard';

import { AppRoutingModule, routingComponents } from './app-routing.module';
import { AppComponent } from './app.component';
import { MaterialModule } from "./material/material.module";
import { EventService } from "./event.service";
import { environment } from '../environments/environment';
import { DialogEditComponent } from './dialog-edit/dialog-edit.component';
// import { DatePipe } from '@angular/common';
 
// import { //HammerGestureConfig, 
//         HAMMER_GESTURE_CONFIG } from '@angular/platform-browser';
// import { MyHammerConfig } from "./my-hammer.config";
import { AngularFireModule } from '@angular/fire/compat';
// import { AngularFireDatabaseModule } from '@angular/fire/database';
// import { AngularFireStorageModule } from '@angular/fire/storage';
import { AngularFirestore, AngularFirestoreModule //, AngularFirestoreDocument 
} from '@angular/fire/compat/firestore';
import { AngularFireAuthModule } from "@angular/fire/compat/auth";
import { SignInComponent } from './components/sign-in/sign-in.component';
import { AuthService } from "./services/auth.service";

import { PageNotFoundComponent } from './page-not-found/page-not-found.component';
import { DayCalComponent } from './day-cal/day-cal.component';
import { CodesListComponent } from './codes-list/codes-list.component';
import { UpdateComponent } from './update/update.component';
// import { MytransListComponent } from './mytrans-list/mytrans-list.component';

// // create a class that overrides hammer default config
// @Injectable()
// export class MyHammerConfig extends HammerGestureConfig  {
//   overrides = <any>{
//     'pinch': { enable: false },
//     'rotate': { enable: false }
//   }
// }

@NgModule({ declarations: [
    AppComponent,
    DialogEditComponent,
    SignInComponent,
    routingComponents,
    PageNotFoundComponent,
    DayCalComponent,
    CodesListComponent,
    UpdateComponent,
  ],
    bootstrap: [AppComponent], imports: [BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    MaterialModule,
    FormsModule,
    ClipboardModule,
    AngularFireModule.initializeApp(environment.firebase),
    // AngularFireDatabaseModule,
    AngularFireAuthModule,
    // AngularFirestore, 
    AngularFirestoreModule,
    // AngularFireStorageModule,
    // AngularFirestoreDocument,
        ServiceWorkerModule.register('ngsw-worker.js', { enabled: environment.production })], providers: [
    AuthService,
    // AngularFirestore, 
    // AngularFirestoreDocument, 
    EventService, 
        provideHttpClient(withInterceptorsFromDi()),
    ] })
export class AppModule { }
