import { Injectable } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/storage';

@Injectable({
  providedIn: 'root'
})
export class FirebaseStorageService {

  constructor(private storage : AngularFireStorage) { }

  // // Uploads a file to: business/yyyy-MM-dd/filename
  // async uploadImage(file: File, folder: string, name: string): Promise<string> {

  //   const dateStr = new Date().toISOString().split('T')[0]; // e.g., 2025-05-27
  //   const filePath = `business/${dateStr}/${folder}/${name}`;
  //   const fileRef = this.storage.ref(filePath);

  //   // Upload file
  //   await this.storage.upload(filePath, file).snapshotChanges().toPromise();

  //   // Get and return the download URL
  //   return await fileRef.getDownloadURL().toPromise();
  // }
    // Uploads a file to: business/yyyy-MM-dd/filename
    async uploadImage(file: File, filePath : string): Promise<string> {

      const fileRef = this.storage.ref(filePath);
  
      // Upload file
      await this.storage.upload(filePath, file).snapshotChanges().toPromise();
  
      // Get and return the download URL
      return await fileRef.getDownloadURL().toPromise();
    }

  // Deletes file from given full path
  async deleteImage(fullPath: string): Promise<void> {
    const fileRef = this.storage.ref(fullPath);
    await fileRef.delete().toPromise();
  }

  // firebase-storage.service.ts

/**
 * Uploads a generic file (e.g., Excel, PDF) to a given path.
 * Stores file at: uploads/yyyy-MM-dd/originalFileName_timestamp.ext
 */
async uploadExcelFile(file: File): Promise<{ downloadUrl: string; path: string }> {
  const dateStr = new Date().toISOString().split('T')[0]; // e.g., 2025-07-08
  const timestamp = Date.now();

  const originalName = file.name.replace(/\s/g, '_'); // e.g., sampleFile.xlsx
  const dotIndex = originalName.lastIndexOf('.');
  const baseName = dotIndex !== -1 ? originalName.substring(0, dotIndex) : originalName;
  const extension = dotIndex !== -1 ? originalName.substring(dotIndex) : '';
  const fileNameWithTimestamp = `${baseName}_${timestamp}${extension}`;
  const filePath = `bulk-uploads/uploaded/${fileNameWithTimestamp}`;
  const fileRef = this.storage.ref(filePath);

  await this.storage.upload(filePath, file).snapshotChanges().toPromise();
  const downloadUrl = await fileRef.getDownloadURL().toPromise();

  return { downloadUrl, path: filePath };
}

async uploadErrorExcelToFirebase(blob: Blob): Promise<{ downloadUrl: string; path: string }> {
  const dateStr = new Date().toISOString().split('T')[0]; // e.g., 2025-07-14
  const timestamp = Date.now();
  const fileName = `Invalid_Rows_${dateStr}_${timestamp}.xlsx`;
  const filePath = `bulk-uploads/error/${fileName}`;

  const fileRef = this.storage.ref(filePath);

  await this.storage.upload(filePath, blob).snapshotChanges().toPromise();
  const downloadUrl = await fileRef.getDownloadURL().toPromise();

  return { downloadUrl, path: filePath };
}

}
