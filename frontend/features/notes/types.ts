interface Author {
  username: string;
}

export interface Note {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: Author;
  lastEditedBy2?: Author[];
}
