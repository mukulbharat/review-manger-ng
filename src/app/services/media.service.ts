import { Injectable } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/storage';
import { finalize } from 'rxjs/operators';
import { Observable } from 'rxjs';
import * as uuid from 'uuid';

@Injectable({
  providedIn: 'root'
})
export class MediaService {

  isUploadingImage:boolean=false;

  constructor(private storage: AngularFireStorage) { }

  uploadFileAndGetURL(file: File,folder: string): Observable<string>{
    this.isUploadingImage=true;
    const filePath = `${folder}/${uuid.v4()}_${file.name}`;
    const fileRef = this.storage.ref(filePath);
    const task = this.storage.upload(filePath, file);
  
      return new Observable<string>((observer) => {
        task.snapshotChanges().pipe(
          finalize(() => {
            fileRef.getDownloadURL().subscribe({
              next: (downloadURL) => {
                observer.next(downloadURL);
                observer.complete();
                this.isUploadingImage=false;
              },
              error: (err) => {
                 this.isUploadingImage=false;
                observer.error(err)
              }
            });
          })
        ).subscribe();
      });
    }
}
