export class BroadcastResponse {
    id: number = 0;
    name: string = '';
    type: 'ONETIME' | 'REPEAT' = 'ONETIME'; // Matches backend
    isInstant: number = 1;
  
    // Age + Gender filters (used to select users)
    minAge: number = 0;
    maxAge: number = 0;
    gender: 'MALE' | 'FEMALE' | 'OTHER' | null = null;
  
    // Schedule for REPEAT type (multiple times)
    timeList: string[] = []; // Format: ["HH:mm"]
  
    // Start and End Date (used in both ONETIME and REPEAT)
    startDate!: string; // Format: yyyy-MM-dd
    endDate!: string;   // Format: yyyy-MM-dd
  
    // Optional for ONETIME events
    eventDate?: string; // optional field for scheduled ONETIME (may not be needed)
  
    // User selection
    isSelectAll: number = 0;  // 1 = all users; else use filters
    userUuids?: string[];     // optional, but deprecated now as per latest change
  
    // Template flags
    isEmail: number = 0; // 1 = selected
    isSms: number = 0;
    isPush: number = 0;
  
    // Template IDs
    emailTemplate?: number;
    smsTemplate?: number;
    pushTemplate?: number;
  
    // Optional for custom content (if you're supporting "Create Your Own")
    emailContent?: { subject: string; body: string; };
  
    smsContent?: {title: string;template: string; };
  
    pushContent?: {title: string; message: string; image: string;notificationUrl?: string;notificatioName?: string;};
  
    businessId!: number;        // used to find business
    statusId: number = 1;       // default to ACTIVE; backend expects it
  }
  