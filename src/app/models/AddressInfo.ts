export interface AddressInfo {
    address: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
    latitude?: number;  // Optional, if available
    longitude?: number; // Optional, if available
  }


  //for list of states.
  export interface StateList {
    id  : number;
    name : string;
  }

  export interface CityList{
    id: number;
    name:string;
    state:string; // name of state to which city belongs
  }