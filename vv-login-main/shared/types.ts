export interface PublicUser {
  id: string;
  name: string;
  email: string;
  dept: string;
}

export interface SignupBody {
  name: string;
  email: string;
  dept: string;
  password: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface UpdateProfileBody {
  id: string;
  name: string;
  email: string;
  dept: string;
  currentPassword: string;
  newPassword?: string;
}

export interface ApiResponse {
  message: string;
  user?: PublicUser;
}

