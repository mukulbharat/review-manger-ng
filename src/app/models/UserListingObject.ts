import { UserObject } from "./UserObject";

export class UserListingObject{
    usersList: UserObject[]=[];
    activeUsers!: number;
    inactiveUsers!: number;
    totalItem!: number;
    webCount!: number;
    // appCount!: number;
    androidCount!: number;
    iosCount!: number;
    refCodeCount!: number;
}