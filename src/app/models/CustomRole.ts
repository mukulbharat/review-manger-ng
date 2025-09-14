export interface Submodule {
    id: number;
    name: string;
    canRead: boolean;
    canWrite: boolean;
  }
  
  export interface Module {
    id: number;
    name: string;
    submodules: Submodule[];
  }
  
  export interface RoleData {
    name: string;
    description: string;
    modules: Module[];
  }

  export interface RolesListResponse {
    id: number;
    name: string;
  }