export interface ISpace {
  _id: string;
  name: string;
  description: string;
  tags: string[];
  joinCode: string;
  visibility: "public" | "private";
  membersCount: number;
  createdBy: string;
}
