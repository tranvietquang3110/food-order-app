import { GenreResponse } from './genre-response';
import { LabelResponse } from './label-response';

export interface FoodResponse {
  foodId: number;
  name: string;
  imageUrl: string;
  description: string;
  duration: string;
  genre: GenreResponse;
  label: LabelResponse;
  price: string;
}
