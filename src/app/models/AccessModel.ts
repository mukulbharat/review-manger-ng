export interface AccessModule{
    module : string; //stores module name
    description : string; //store url path
    rx : boolean; // true if user has read operation rights
    wx : boolean; // true if user has write operation rights
}
