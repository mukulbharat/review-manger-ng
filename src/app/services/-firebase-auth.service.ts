import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/auth';

@Injectable({
  providedIn: "root"
})
export class FirebaseAuthService {
  constructor(private afAuth: AngularFireAuth) {
    this.signIn();
  }

  signIn() {
    this.afAuth.signInWithEmailAndPassword('realtimedatabase@gmail.com', 'realtimedatabase@12345678')
      .then(userCredential => {
      })
      .catch(error => {
        console.error('Login failed:', error);
      });
  }
}
