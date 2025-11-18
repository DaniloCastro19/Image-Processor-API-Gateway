export interface ProjectReadUserDTO {
  id: string;
  username: string;
  email: string;
}

export interface ProjectReadModel {
  id: string;
  name: string;
  user: ProjectReadUserDTO | null;
}
