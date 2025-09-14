export interface BusinessHours { 
    day: number;
    dayName: string// 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    openAt: string; // Format: "HH:mm"
    closeAt: string;
    isClosed: boolean;
  }