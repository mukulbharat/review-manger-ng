export class UserObject{
    uuid!:string;
    userName!:string;
    email!:string;
    password!:string;
    phoneNumber!:string;
    createdAt!: Date;
    statusId!:number;
    reviewsSubmitted!:number;
    gender!: string;
    age!: number;
    dob!: Date;
    address!: string;
    source!: string;
    refCode!: string;
}

export interface MonthlyUserSourceStats{
    monthYear: string;
    webCount: number;
    // appCount: number;
    androidCount: number;
    iosCount: number;
}

export interface WeeklyUserSourceStats{
    weekRange: string;
    webCount: number;
    // appCount: number;
    androidCount: number;
    iosCount: number;
}

export interface DailyUserSourceStats{
    day: number;
    webCount: number;
    // appCount: number;
    androidCount: number;
    iosCount: number;
}

export interface GenderCount{
    gender: string;
    count: number;
}

export interface AgeGroupResponse {
  ageGroup: string | null;
  count: number;
}

//object for employee object (users with custom roles)
export interface Employee {
    uuid: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    createdAt: string;
    isActive:string;
  }
  
