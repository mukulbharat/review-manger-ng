import { SubCategoryObject } from "./SubCategoryObject";

export class CategoryObject{
    id: number=0 ;
    name!: string ;
    description!: string ;
    subCategories!: SubCategoryObject[] ;
    url!: string ;
    count: number=0;
    showSubCategories:boolean=false;
}