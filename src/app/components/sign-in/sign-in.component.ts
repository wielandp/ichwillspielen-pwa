import { Component, OnInit, AfterViewInit, OnDestroy, Inject, NgZone } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
// import {FormBuilder, FormControl } from '@angular/forms';
// import { AuthService } from "./services/auth.service";
import { AuthService } from "../../services/auth.service";
import { EventService } from '../../event.service';
import { Observable, Subscription } from 'rxjs';
import * as firebaseui from 'firebaseui';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';

@Component({
  selector: 'app-sign-in',
  templateUrl: './sign-in.component.html',
    styleUrls: ['./sign-in.component.scss'],
    standalone: false
})
export class SignInComponent implements OnInit, AfterViewInit, OnDestroy {
  layout: string;
  codes: any;
  loginname: string;
  loginpw: string;
  // autoReload: boolean;

  private ui: firebaseui.auth.AuthUI | null = null;
  private authSubscription: Subscription;

  constructor(
    public _eventServer: EventService,
    public auth: AuthService,
    // public dialogRef: MatDialogRef<SignInComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private ngZone: NgZone,
  ) {
    this.codes = this.auth.codes();
    // console.log("layout="+data.layout);
    this.auth.afAuth.authState.subscribe(this.firebaseAuthChangeListener);
    this.authSubscription = this.auth.afAuth.authState.subscribe(user => {
      if (!user) {
        // Let Angular render the guest view and its FirebaseUI container first.
        setTimeout(() => this.startFirebaseUi());
      }
    });
  }

  private startFirebaseUi() {
    const container = document.getElementById('firebaseui-auth-container');
    if (!container || container.childElementCount > 0) {
      return;
    }

    if (!this.ui) {
      this.ui = firebaseui.auth.AuthUI.getInstance()
        ?? new firebaseui.auth.AuthUI(firebase.auth());
    }

    this.ui.start(container, {
      signInFlow: 'popup',
      signInOptions: [
        firebase.auth.GoogleAuthProvider.PROVIDER_ID,
        {
          requireDisplayName: false,
          provider: firebase.auth.EmailAuthProvider.PROVIDER_ID,
        },
      ],
      tosUrl: 'https://tklhalle.de/tos',
      privacyPolicyUrl: 'https://tklhalle.de/privacy',
      callbacks: {
        signInSuccessWithAuthResult: (authResult, redirectUrl) => {
          this.ngZone.run(() => {
            this.successCallback({ authResult, redirectUrl });
          });
          return false;
        },
        signInFailure: (error) => {
          this.ngZone.run(() => {
            this.errorCallback({
              code: error.code,
              credential: error.credential,
            });
          });
          return Promise.reject();
        },
      },
    });
  }

  ngOnDestroy() {
    this.authSubscription?.unsubscribe();
  }

  ngAfterViewInit() {
    this.startFirebaseUi();
  }

  // async codes() {
  //   console.log("show codes");
  //   let codes = this.auth.codes();
  //   console.log("codes="+codes);
  // }

  private firebaseAuthChangeListener(response) {
    // if needed, do a redirect in here
    if (response) {
      let pref = localStorage.getItem('TKL-Halle-Login');
      let o;
      if (pref) {
        o = JSON.parse(pref);
        // console.log("login pref=", o);
      }
      if (!o) { o = {name: "", pw: ""} }
      // console.log('firebaseAuthChangeListener Logged in with '+o.name+', '+o.pw+' :) ', response.user);
  
      if (this.auth) {
        this.auth.updateUserData(response.user, o.name, o.pw);
      }
    } else {
      // console.log('firebaseAuthChangeListener Logged out :(');
    }
  }

  async login1(user:string, pw:string) {
    console.log("login1");
    localStorage.setItem('TKL-Halle-Login', JSON.stringify({
      name: user,
      pw: pw
    }));
    return this.login(user, pw);
  }

  async login(user:string, pw:string) {
    if (typeof user === 'undefined' || typeof pw === 'undefined') {
      let u;
      await this.auth.user$.subscribe( (v) => {u = v; });
      if (u) {
        // console.log("login ohne u/p uid=", u.uid);
        // return this.afs.doc<User>(`users/${user.uid}`).valueChanges();

      } else {
        // console.log("login ohne un/pw");
        return;
      }
    }
    if (this._eventServer.isAdmin) {  // already logged in -> logout
      this._eventServer.logout().subscribe(
        data => {
          this._eventServer.isAdmin = false;
          console.log("logout success!", data);
          // console.log("olduid="+this.old)
          // this.refresh();
        },
        error => {
          this._eventServer.isAdmin = true;
          console.log("logout error!", error);
          // this._snackBar.open("Fehler beim Speichern: "+error.error.text, "Ok");
        },
      );
    } else {
    this._eventServer.login(user, pw).subscribe(
      data => {
        this._eventServer.isAdmin = true;
          console.log("login success! "+pw, data);
        // console.log("olduid="+this.old)
        // this.refresh();
      },
      error => {
        this._eventServer.isAdmin = false;
        console.log("login error!", error);
        // this._snackBar.open("Fehler beim Speichern: "+error.error.text, "Ok");
      },
    );
    }
  }

  successCallback(event:any) {
    // console.log("successCallback "+this.loginname+", "+this.loginpw, event);
    // let uid = event.uid;
    let pref = localStorage.getItem('TKL-Halle-Login');
    let o;
    if (pref) {
      o = JSON.parse(pref);
      console.log("login pref=", o);
    }
    if (o) {
      console.log('pref '+o.name+', '+o.pw+' :) ');
      if (o.name.length < 2) { o.name = "" }
      if (o.pw.length < 2) { o.pw = "" }
    } else { o = {name: "", pw: ""} }

    if (this.loginname.length > 1) { o.name = this.loginname; }
    if (this.loginpw.length > 1) { o.pw = this.loginpw; }

    return this.auth.updateUserData(event.authResult.user, o.name, o.pw);
  }

  errorCallback(event) {
    console.log("errorCallback ", event);
  }

  // onChangeAutoReload(newReload: boolean) {
  //   console.log("reload changed ", newReload);
  // }

  onChangeLayout(newLayout:string) {
    console.log("onChangeLayout() "+newLayout);
    // this.auth.user$.subscribe( user => {
    //   console.log("onChangeLayout() uid="+user.uid);
    //   if (user.layout !== newLayout) {
    //     this.auth.changeUserCfg(user.uid, newLayout);
    //   }
    // });
    localStorage.setItem('TKL-Halle-Layout', JSON.stringify({
      layout: newLayout,
    }));
  }

  ngOnInit() {
    let pref = localStorage.getItem('TKL-Halle-Layout');
    let o: any;
    if (pref) {
      o = JSON.parse(pref);
      // console.log("refresh layout=", o);
      this.layout = o.layout;
    }

    pref = localStorage.getItem('TKL-Halle-Login');
    if (pref) {
      o = JSON.parse(pref);
      // console.log("refresh login pref=", o);
      this.loginname = o.name;
      this.loginpw = o.pw;
    }
  }

}
