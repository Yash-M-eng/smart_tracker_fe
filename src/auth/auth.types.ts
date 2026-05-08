export type SignupInput = {
  fullName: string;
  email: string;
  password: string;
};

export type SignupResponse = {
  message: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type LoginResponse = {
  message: string;
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
};

