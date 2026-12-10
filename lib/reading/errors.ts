import { AppError } from "../errors.ts";

export class ReadingError extends AppError {
  readonly english: string;

  constructor(chinese: string, english: string, status = 400) {
    super(chinese, status);
    this.english = english;
  }
}
